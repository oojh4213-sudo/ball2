# 볼 배틀 오토 - 8인 경제 시뮬레이터 (대략 모델)
# 전투 결과는 실험실 '등급×레벨 비교' 결과에 맞춘 힘 모델로 근사한다.
import random, statistics, sys, json

GRADES = {1: 8, 2: 8, 3: 6, 4: 5}                     # 등급별 공 수 (조정안)
JOBS = ['knight', 'assassin', 'engineer', 'farmer', 'chef', 'psychic', 'sports']
# 공 목록: (id, grade, job)  — 실제 조정안 등급
BALLS = [
 ('bigsword',1,'knight'),('spear',1,'knight'),('archer',2,'knight'),('lancer',4,'knight'),
 ('dagger',2,'assassin'),('reaper',2,'assassin'),('sniper',3,'assassin'),('shuriken',4,'assassin'),
 ('turretball',1,'engineer'),('mine',1,'engineer'),('cyber',2,'engineer'),('flame',4,'engineer'),
 ('apple',1,'farmer'),('mango',2,'farmer'),('watermelon',2,'farmer'),('durian',3,'farmer'),
 ('japanese',1,'chef'),('chinese',3,'chef'),('korean',3,'chef'),
 ('laser',3,'psychic'),('hypno',2,'psychic'),('copy',3,'psychic'),('doom',4,'psychic'),
 ('bowling',2,'sports'),('baseball',1,'sports'),('billiards',1,'sports'),('basketball',4,'sports'),
]
ODDS = {1:[100,0,0,0],2:[80,20,0,0],3:[65,30,5,0],4:[45,40,14,1],5:[30,40,25,5],6:[20,35,33,12],7:[15,25,37,23]}
def level_of(r):  # 라운드 → 출전 수
    if r<=1: return 1
    if r<=2: return 2
    if r<=4: return 3
    if r<=7: return 4
    if r<=11: return 5
    if r<=16: return 6
    return 7
# 힘 모델: 실험실 등급×레벨 4대4 결과(1성Lv2≈4성Lv1보다 약간 셈, Lv3 > 모든 Lv2)에 맞춤
GV = {1:1.0, 2:1.2, 3:1.45, 4:1.7}
LVV = {1:1.0, 2:2.0, 3:4.5}
K = 3.0

class P:
    def __init__(s, i, cfg):
        s.i=i; s.life=100; s.gold=cfg['start_gold']; s.units=[]  # [id, grade, job, lv]
        s.streak=0; s.alive=True; s.jobs=random.sample(JOBS,2); s.rolls=0; s.interest=0; s.income=0
        s.style=random.choice(['econ','econ','reroll','tempo'])
        s.dead_round=None

def strength(u): return GV[u[1]]*LVV[u[3]]

def board(p, cap):
    return sorted(p.units, key=strength, reverse=True)[:cap]

def team_power(units):
    if not units: return 0.01
    pw=sum(strength(u) for u in units)
    # 직업 시너지 대략: 같은 직업 2개 +6%, 4개 +15%
    cnt={}
    for u in {(u[0],u[2]) for u in units}: cnt[u[1]]=cnt.get(u[1],0)+1
    bonus=sum(0.15 if c>=4 else 0.06 if c>=2 else 0 for c in cnt.values())
    return pw*(1+bonus)

class Game:
    def __init__(s, cfg):
        s.cfg=cfg
        s.pool={b[0]:cfg['pool'][b[1]] for b in BALLS}
        s.info={b[0]:b for b in BALLS}
        s.players=[P(i,cfg) for i in range(8)]
        s.by_grade={g:[b[0] for b in BALLS if b[1]==g] for g in GRADES}
        s.stats={'lv3':0,'lv3_4star':0,'rolls':0,'gold_income':0,'interest':0,'streak_gold':0}
        s.round=0
    def roll_one(s, lv):
        o=s.cfg.get('odds',ODDS)[lv]; x=random.uniform(0,100); acc=0; g=1
        for gi,pct in enumerate(o):
            acc+=pct
            if x<acc: g=gi+1; break
        # 등급 안에서 남은 장수 비율로 뽑기
        ids=s.by_grade[g]; w=[s.pool[i] for i in ids]
        if sum(w)==0:
            return None
        return random.choices(ids, weights=w)[0]
    def shop(s, lv): return [s.roll_one(lv) for _ in range(s.cfg['shop_slots'])]
    def copies(s, p, bid, lv=1): return sum(1 for u in p.units if u[0]==bid and u[3]==lv)
    def merge(s, p):
        changed=True
        while changed:
            changed=False
            for lv in (1,2):
                ids={u[0] for u in p.units if u[3]==lv}
                for bid in ids:
                    same=[u for u in p.units if u[0]==bid and u[3]==lv]
                    if len(same)>=3:
                        for u in same[:3]: p.units.remove(u)
                        b=s.info[bid]; p.units.append([bid,b[1],b[2],lv+1]); changed=True
                        if lv+1==3:
                            s.stats['lv3']+=1
                            if b[1]==4: s.stats['lv3_4star']+=1
    def sell(s, p, u):
        p.units.remove(u); n=3**(u[3]-1); p.gold+=u[1]*n; s.pool[u[0]]+=n
    def buy(s, p, bid):
        b=s.info[bid]; p.gold-=b[1]; s.pool[bid]-=1; p.units.append([bid,b[1],b[2],1]); s.merge(p)
    def want(s, p, bid, cap):
        b=s.info[bid]
        if any(u[0]==bid and u[3]<3 for u in p.units): return 3            # 합성 재료
        if len(p.units)<cap: return 2                                          # 빈 자리
        if b[2] in p.jobs and len(p.units)<cap+s.cfg['bench']: return 1        # 원하는 직업
        if b[1]>=max([u[1] for u in board(p,cap)]+[0]) and len(p.units)<cap+s.cfg['bench']: return 1
        return 0
    def reserve(s, p):
        r=s.round
        if p.life<=35: return 0
        if p.style=='reroll': return 0 if r>=6 else 20
        if p.style=='tempo': return 10
        return 50 if r>=6 else (20 if r>=3 else 0)
    def prep(s, p):
        cap=level_of(s.round); res=s.reserve(p)
        shop=s.shop(cap)
        while True:
            for k,bid in enumerate(shop):
                if bid is None or s.pool[bid]<=0: continue
                w=s.want(p,bid,cap); cost=s.info[bid][1]
                if w and p.gold>=cost and (p.gold-cost>=res or w>=3 and p.gold>=cost):
                    s.buy(p,bid); shop[k]=None
            # 넘치면 가장 약한 공 팔기
            while len(p.units)>cap+s.cfg['bench']:
                s.sell(p,min(p.units,key=strength))
            # 리롤: 합성 노릴 재료가 있고 여유 골드가 있으면
            pairs=any(s.copies(p,u[0],u[3])>=2 and u[3]<3 for u in p.units)
            if p.gold-s.cfg['reroll']>=res and (pairs or len(p.units)<cap) and p.rolls_this<s.cfg['max_rolls']:
                p.gold-=s.cfg['reroll']; p.rolls+=1; p.rolls_this+=1; s.stats['rolls']+=1; shop=s.shop(cap)
            else: break
    def fight(s, a, b, ghost=False):
        cap=level_of(s.round)
        A=board(a,cap); B=board(b,cap)
        pa=team_power(A); pb=team_power(B)
        win_a=random.random() < pa**K/(pa**K+pb**K)
        w,l,W,Lb,pw,pl=(a,b,A,B,pa,pb) if win_a else (b,a,B,A,pb,pa)
        frac=max(0.0, 1-(pl/pw)**1.5)
        n=max(1, round(len(W)*min(1,frac*1.6)))
        surv=sorted(W,key=strength,reverse=True)[:n]
        dmg=s.cfg['base_dmg'](s.round)+sum(s.cfg['unit_dmg'](u) for u in surv)
        return w,l,dmg
    def income(s, p, won):
        c=s.cfg; inc=c['base_income'](s.round)
        it=min(c['int_cap'], p.gold//10) if c['interest'] else 0
        st=c['streak'](abs(p.streak))
        inc+=it+st+(c['win_gold'] if won else 0)
        p.gold+=inc; s.stats['gold_income']+=inc; s.stats['interest']+=it; s.stats['streak_gold']+=st
    def run(s):
        # 1라운드 시작: 무작위 1성 1개 지급
        for p in s.players:
            bid=random.choice(s.by_grade[1]); s.pool[bid]-=1; b=s.info[bid]; p.units.append([bid,1,b[2],1])
        snap={}
        first_dead=None
        while sum(p.alive for p in s.players)>1 and s.round<60:
            s.round+=1
            alive=[p for p in s.players if p.alive]
            for p in alive: p.rolls_this=0; s.prep(p)
            # 보상 선택 라운드: 골드 상당 보상으로 근사
            if s.round in s.cfg.get('choice_rounds',()):
                for p in alive: p.gold+=s.cfg.get('choice_gold',8)
            # 야생 볼 라운드: PvP 없음, 보상만
            if s.round in s.cfg.get('pve_rounds',()):
                for p in alive:
                    if random.random()<0.5: p.gold+=random.choice([2,3,4])
                    else:
                        g=1 if s.round<=3 else 2
                        ids=[i for i in s.by_grade[g] if s.pool[i]>0]
                        if ids and len(p.units)<level_of(s.round)+s.cfg['bench']:
                            bid=random.choice(ids); s.pool[bid]-=1; b=s.info[bid]; p.units.append([bid,b[1],b[2],1]); s.merge(p)
                    s.income(p,True)
                continue
            random.shuffle(alive)
            pairs=[(alive[i],alive[i+1]) for i in range(0,len(alive)-1,2)]
            if len(alive)%2: pairs.append((alive[-1],random.choice(alive[:-1])))  # 홀수: 유령전(상대는 피해 없음)
            results={}
            for k,(a,b) in enumerate(pairs):
                ghost = len(alive)%2==1 and k==len(pairs)-1
                w,l,dmg=s.fight(a,b)
                if ghost and l is not alive[-1]:
                    results.setdefault(w.i,True); continue
                results[w.i]=results.get(w.i,True) and True
                results[l.i]=False
                l.life-=dmg
            for p in alive:
                won=results.get(p.i,True)
                p.streak = (p.streak+1 if p.streak>=0 else 1) if won else (p.streak-1 if p.streak<=0 else -1)
                if p.life<=0:
                    p.alive=False; p.dead_round=s.round
                    if first_dead is None: first_dead=s.round
                    for u in list(p.units): s.pool[u[0]]+=3**(u[3]-1)
                    p.units=[]
                else:
                    s.income(p,won)
            if s.round in (5,10,15,20,25):
                al=[p for p in s.players if p.alive]
                bs=[board(p,level_of(s.round)) for p in al]
                snap[s.round]={'lv2':statistics.mean(sum(1 for u in b if u[3]==2) for b in bs),
                               'lv3':statistics.mean(sum(1 for u in b if u[3]==3) for b in bs),
                               'grade':statistics.mean(statistics.mean(u[1] for u in b) for b in bs if b),
                               'gold':statistics.mean(p.gold for p in al), 'alive':len(al)}
        return {'end':s.round,'first_dead':first_dead,'snap':snap,'stats':s.stats,
                'dead_rounds':sorted(p.dead_round for p in s.players if p.dead_round)}

def base_cfg():
    return dict(start_gold=3, shop_slots=5, bench=8, reroll=2, max_rolls=12,
        pool={1:22,2:18,3:13,4:9},
        base_income=lambda r: 3 if r==1 else 4 if r==2 else 5,
        interest=True, int_cap=5, win_gold=1,
        streak=lambda n: 0 if n<2 else 1 if n<=3 else 2 if n<=4 else 3,
        base_dmg=lambda r: 1+(r-1)//4,
        unit_dmg=lambda u: u[1]+u[3]-1)

def run(cfg, n=400, seed=1):
    random.seed(seed); R=[Game(cfg).run() for _ in range(n)]
    out={'end':statistics.mean(x['end'] for x in R), 'end_p10':sorted(x['end'] for x in R)[n//10], 'end_p90':sorted(x['end'] for x in R)[9*n//10],
         'first_dead':statistics.mean(x['first_dead'] for x in R if x['first_dead']),
         'lv3_per_game':statistics.mean(x['stats']['lv3'] for x in R),
         'games_with_4star_lv3':sum(1 for x in R if x['stats']['lv3_4star']>0)/n,
         'rolls_per_game':statistics.mean(x['stats']['rolls'] for x in R),
         'interest_share':sum(x['stats']['interest'] for x in R)/max(1,sum(x['stats']['gold_income'] for x in R)),
         'streak_share':sum(x['stats']['streak_gold'] for x in R)/max(1,sum(x['stats']['gold_income'] for x in R))}
    for r in (10,15,20):
        xs=[x['snap'][r] for x in R if r in x['snap']]
        if xs: out[f'r{r}']={k:round(statistics.mean(v[k] for v in xs),2) for k in xs[0]}
    # 탈락 시점 분포 (8등→2등)
    pos=list(zip(*[x['dead_rounds'][:7] for x in R if len(x['dead_rounds'])>=7]))
    out['elim_rounds_avg']=[round(statistics.mean(p),1) for p in pos]
    return out

if __name__=='__main__':
    which=sys.argv[1] if len(sys.argv)>1 else 'base'
    cfgs={}
    c=base_cfg(); cfgs['base']=c
    c=base_cfg(); c['reroll']=1; cfgs['reroll1']=c
    c=base_cfg(); c['int_cap']=3; cfgs['intcap3']=c
    c=base_cfg(); c['base_dmg']=lambda r: 2+(r-1)//3; cfgs['dmg_up']=c
    c=base_cfg(); c['base_dmg']=lambda r: (r-1)//5; cfgs['dmg_down']=c
    c=base_cfg(); c['base_income']=lambda r: 3 if r==1 else 4; cfgs['income4']=c
    c=base_cfg(); c['pool']={1:18,2:15,3:12,4:9}; cfgs['pool_small']=c
    # 추천안 후보: 피해 상향 + 야생 볼 라운드 + 보상 선택 라운드
    c=base_cfg(); c['base_dmg']=lambda r: 2+(r-1)//3; c['pve_rounds']=(1,2,3,9,15,21); c['choice_rounds']=(5,12,17); cfgs['final']=c
    c=base_cfg(); c['base_dmg']=lambda r: 2+(r-1)//3; c['pve_rounds']=(1,2,3,9,15,21); c['choice_rounds']=(5,12,17); c['int_cap']=3; cfgs['final_ic3']=c
    c=base_cfg(); c['base_dmg']=lambda r: 3+(r-1)//3; c['pve_rounds']=(1,2,3,9,15,21); c['choice_rounds']=(5,12,17); cfgs['final_dmg3']=c
    O2={1:[100,0,0,0],2:[80,20,0,0],3:[65,30,5,0],4:[45,40,14,1],5:[32,40,24,4],6:[22,37,33,8],7:[17,30,38,15]}
    def fin(**kw):
        c=base_cfg(); c['base_dmg']=lambda r: 3+(r-1)//3; c['pve_rounds']=(1,2,3,9,15,21); c['choice_rounds']=(5,12,17); c['choice_gold']=5; c.update(kw); return c
    cfgs['F1']=fin(odds=O2)
    cfgs['F2']=fin(odds=O2, reroll=3)
    cfgs['F3']=fin(odds=O2, base_income=lambda r: 3 if r==1 else 4)
    cfgs['F4']=fin(odds=O2, int_cap=3, base_income=lambda r: 3 if r==1 else 4)
    for k in (which.split(',') if which!='all' else cfgs):
        print(k, json.dumps(run(cfgs[k]), ensure_ascii=False))

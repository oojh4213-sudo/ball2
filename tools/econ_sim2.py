# 볼 배틀 오토 - 8인 경제 시뮬레이터 v2 (2026-11-30)
# 5차 업데이트용: 등급 5단계(Ⅰ~Ⅴ), 플레이어 Lv.10, 경험치 구매, 레벨별 출전 수.
# 전투는 힘 모델로 근사 (실험실 4 대 4 무작위 팀 승률: Ⅰ 41 / Ⅱ 43 / Ⅲ 49 / Ⅳ 55 / Ⅴ 66%).
# 봇 행동은 game.html의 botPrep과 같은 규칙.
import random, statistics, sys, json

BALLS = [
 ('bigsword',1,'knight'),('spear',1,'knight'),('archer',2,'knight'),('paladin',3,'knight'),('lancer',4,'knight'),('axe',2,'knight'),
 ('dagger',1,'assassin'),('reaper',4,'assassin'),('sniper',3,'assassin'),('shuriken',4,'assassin'),('poison',2,'assassin'),('killer',3,'assassin'),('judge',5,'assassin'),
 ('turretball',1,'engineer'),('mine',1,'engineer'),('cyber',2,'engineer'),('flame',4,'engineer'),('napalm',5,'engineer'),
 ('apple',1,'farmer'),('mango',2,'farmer'),('watermelon',2,'farmer'),('durian',3,'farmer'),('scarecrow',5,'farmer'),('pumpkin',2,'farmer'),
 ('japanese',1,'chef'),('chinese',2,'chef'),('korean',3,'chef'),('fusion',4,'chef'),
 ('laser',3,'psychic'),('thunder',2,'psychic'),('copy',3,'psychic'),('doom',5,'psychic'),('time',4,'psychic'),('ice',1,'psychic'),
 ('bowling',2,'sports'),('baseball',1,'sports'),('golf',1,'sports'),('basketball',3,'sports'),('soccer',4,'sports'),
 ('violin',1,'musician'),('horn',2,'musician'),('viola',3,'musician'),('cello',4,'musician'),('contrabass',5,'musician'),
]
JOBS = sorted({b[2] for b in BALLS})
GV = {1:1.0, 2:1.15, 3:1.35, 4:1.6, 5:1.95}
LVV = {1:1.0, 2:2.0, 3:4.5}
K = 3.0
CAP = {1:1,2:2,3:3,4:4,5:5,6:5,7:6,8:7,9:7,10:8}   # 플레이어 Lv → 최대 출전 수 (최대 8, 2026-11-30 피드백)

def strength(u): return GV[u[1]]*LVV[u[3]]

class P:
    def __init__(s, i, cfg):
        s.i=i; s.life=100; s.gold=cfg['start_gold']; s.units=[]
        s.streak=0; s.alive=True; s.jobs=random.sample(JOBS,2)
        s.style=random.choice(['econ','econ','reroll','tempo'])
        s.dead_round=None; s.level=1; s.xp=0; s.first={4:None,5:None}

class Game:
    def __init__(s, cfg):
        s.cfg=cfg; s.pool={b[0]:cfg['pool'][b[1]] for b in BALLS}; s.info={b[0]:b for b in BALLS}
        s.players=[P(i,cfg) for i in range(8)]
        s.by_grade={g:[b[0] for b in BALLS if b[1]==g] for g in range(1,6)}
        s.stats={'lv3':0,'lv3_g4':0,'lv3_g5':0,'first_buy':{4:None,5:None}}; s.round=0
    def cap(s,p): return CAP[p.level]
    def add_xp(s,p,n):
        need=s.cfg['xp_need']
        if p.level>=10: return
        p.xp+=n
        while p.level<10 and p.xp>=need[p.level]: p.xp-=need[p.level]; p.level+=1
    def roll_one(s, lv):
        o=s.cfg['odds'][lv]; x=random.uniform(0,100); acc=0; g=1
        for gi,pct in enumerate(o):
            acc+=pct
            if x<acc: g=gi+1; break
        ids=s.by_grade[g]; w=[s.pool[i] for i in ids]
        if sum(w)==0: return None
        return random.choices(ids, weights=w)[0]
    def merge(s, p):
        changed=True
        while changed:
            changed=False
            for lv in (1,2):
                for bid in {u[0] for u in p.units if u[3]==lv}:
                    same=[u for u in p.units if u[0]==bid and u[3]==lv]
                    if len(same)>=3:
                        for u in same[:3]: p.units.remove(u)
                        b=s.info[bid]; p.units.append([bid,b[1],b[2],lv+1]); changed=True
                        if lv+1==3:
                            s.stats['lv3']+=1
                            if b[1]==4: s.stats['lv3_g4']+=1
                            if b[1]==5: s.stats['lv3_g5']+=1
    def sell(s,p,u): p.units.remove(u); n=3**(u[3]-1); p.gold+=round(u[1]*n*0.4); s.pool[u[0]]+=n
    def buy(s,p,bid):
        b=s.info[bid]; p.gold-=b[1]; s.pool[bid]-=1; p.units.append([bid,b[1],b[2],1])
        for g in (4,5):
            if b[1]==g:
                if p.first[g] is None: p.first[g]=s.round
                if s.stats['first_buy'][g] is None: s.stats['first_buy'][g]=s.round
        s.merge(p)
    def reserve(s,p):
        r=s.round
        if p.life<=35: return 0
        if p.style=='reroll': return 0 if r>=6 else 20
        if p.style=='tempo': return 10
        return 50 if r>=6 else (20 if r>=3 else 0)
    def prep(s,p):
        res=s.reserve(p); xc=s.cfg['xp_cost']
        while p.level<10 and p.gold>=xc and ((p.style=='tempo' and p.gold-xc>=res) or (p.style=='econ' and p.gold-xc>=54) or (p.life<=40 and p.level<8)):
            p.gold-=xc; s.add_xp(p,4)
        cap=s.cap(p); shop=[s.roll_one(p.level) for _ in range(5)]; rolls=0
        def want(bid):
            if any(u[0]==bid and u[3]<3 for u in p.units): return 3
            if len(p.units)<cap: return 2
            if s.info[bid][2] in p.jobs and len(p.units)<cap+7: return 1
            return 0
        while True:
            for k,bid in enumerate(shop):
                if bid is None or s.pool[bid]<=0: continue
                w=want(bid); cost=s.info[bid][1]
                if w and p.gold>=cost and (p.gold-cost>=res or w==3): s.buy(p,bid); shop[k]=None
            while len(p.units)>cap+8: s.sell(p,min(p.units,key=strength))
            pairs=any(u[3]<3 and sum(1 for x in p.units if x[0]==u[0] and x[3]==u[3])>=2 for u in p.units)
            if rolls<10 and p.gold-2>=res and (pairs or len(p.units)<cap): p.gold-=2; rolls+=1; shop=[s.roll_one(p.level) for _ in range(5)]
            else: break
    def board(s,p): return sorted(p.units,key=strength,reverse=True)[:s.cap(p)]
    def power(s,units):
        if not units: return 0.01
        pw=sum(strength(u) for u in units); cnt={}
        for u in {(u[0],u[2]) for u in units}: cnt[u[1]]=cnt.get(u[1],0)+1
        return pw*(1+sum(0.15 if c>=4 else 0.06 if c>=2 else 0 for c in cnt.values()))
    def fight(s,a,b):
        A=s.board(a); B=s.board(b); pa=s.power(A); pb=s.power(B)
        win_a=random.random()<pa**K/(pa**K+pb**K)
        w,l,W,pw,pl=(a,b,A,pa,pb) if win_a else (b,a,B,pb,pa)
        frac=max(0.0,1-(pl/pw)**1.5); n=max(1,round(len(W)*min(1,frac*1.6)))
        surv=sorted(W,key=strength,reverse=True)[:n]
        return w,l,(3+(s.round-1)//3)+sum(u[1]+u[3]-1 for u in surv)
    def income(s,p,won):
        r=s.round+1; inc=(3 if r==1 else 4 if r==2 else 5)+min(5,p.gold//10)
        n=abs(p.streak); inc+=0 if n<2 else 1 if n<=3 else 2 if n<=4 else 3
        p.gold+=inc+(1 if won else 0)
    def run(s):
        for p in s.players:
            bid=random.choice(s.by_grade[1]); s.pool[bid]-=1; b=s.info[bid]; p.units.append([bid,1,b[2],1])
        snap={}; first_dead=None
        while sum(p.alive for p in s.players)>1 and s.round<60:
            s.round+=1; alive=[p for p in s.players if p.alive]
            if s.round>1:
                for p in alive: s.add_xp(p,2)
            if s.round in (5,12,17):   # 보상 선택: 골드 상당으로 근사 (일부는 XP 6)
                for p in alive:
                    if random.random()<0.25: s.add_xp(p,6)
                    else: p.gold+=5
            for p in alive: s.prep(p)
            if s.round in (1,2,3,9,15,21):
                for p in alive:
                    if random.random()<0.5: p.gold+=random.choice([2,3,4])
                    s.income(p,True)
                continue
            random.shuffle(alive); pairs=[(alive[i],alive[i+1]) for i in range(0,len(alive)-1,2)]
            if len(alive)%2: pairs.append((alive[-1],random.choice(alive[:-1])))
            results={}
            for k,(a,b) in enumerate(pairs):
                ghost=len(alive)%2==1 and k==len(pairs)-1
                w,l,dmg=s.fight(a,b)
                if ghost and l is not alive[-1]: results.setdefault(w.i,True); continue
                results[w.i]=results.get(w.i,True); results[l.i]=False; l.life-=dmg
            for p in alive:
                won=results.get(p.i,True)
                p.streak=(p.streak+1 if p.streak>=0 else 1) if won else (p.streak-1 if p.streak<=0 else -1)
                if p.life<=0:
                    p.alive=False; p.dead_round=s.round; first_dead=first_dead or s.round
                    for u in list(p.units): s.pool[u[0]]+=3**(u[3]-1)
                    p.units=[]
                else: s.income(p,won)
            if s.round in (5,10,15,20,25):
                al=[p for p in s.players if p.alive]
                snap[s.round]={'level':statistics.mean(p.level for p in al),'lv_max':max(p.level for p in al),
                    'cap':statistics.mean(s.cap(p) for p in al),
                    'grade':statistics.mean(statistics.mean(u[1] for u in s.board(p)) for p in al if s.board(p)),
                    'own4+':statistics.mean(sum(1 for u in s.board(p) if u[1]>=4) for p in al),
                    'own5':statistics.mean(sum(1 for u in s.board(p) if u[1]==5) for p in al)}
        firsts={g:[p.first[g] for p in s.players if p.first[g]] for g in (4,5)}
        return {'end':s.round,'first_dead':first_dead,'snap':snap,'stats':s.stats,'firsts':firsts,
                'max_level':[p.level for p in s.players]}

def run(cfg,n=300,seed=1):
    random.seed(seed); R=[Game(cfg).run() for _ in range(n)]
    m=statistics.mean
    out={'end':round(m(x['end'] for x in R),1),'first_dead':round(m(x['first_dead'] for x in R if x['first_dead']),1),
         'game_first_IV':round(m(x['stats']['first_buy'][4] for x in R if x['stats']['first_buy'][4]),1),
         'game_first_V':round(m(x['stats']['first_buy'][5] for x in R if x['stats']['first_buy'][5]),1),
         'player_first_IV':round(m(r for x in R for r in x['firsts'][4]),1) if any(x['firsts'][4] for x in R) else None,
         'player_first_V':round(m(r for x in R for r in x['firsts'][5]),1) if any(x['firsts'][5] for x in R) else None,
         'players_ever_V':round(m(len(x['firsts'][5]) for x in R),2),
         'games_IV_3star':round(sum(1 for x in R if x['stats']['lv3_g4'])/n,3),
         'games_V_3star':round(sum(1 for x in R if x['stats']['lv3_g5'])/n,3),
         'reach_lv10':round(m(sum(1 for l in x['max_level'] if l>=10) for x in R),2)}
    for r in (10,15,20,25):
        xs=[x['snap'][r] for x in R if r in x['snap']]
        if xs: out[f'r{r}']={k:round(m(v[k] for v in xs),2) for k in xs[0]}
    return out

ODDS_DRAFT={1:[100,0,0,0,0],2:[100,0,0,0,0],3:[75,25,0,0,0],4:[55,35,10,0,0],5:[45,35,18,2,0],6:[33,38,24,5,0],
            7:[25,33,30,10,2],8:[18,27,33,18,4],9:[12,20,30,28,10],10:[5,15,30,32,18]}
OLD_XP={1:2,2:2,3:4,4:6,5:8,6:10,7:12,8:14,9:16}
def cfg(**kw):
    c=dict(start_gold=3,xp_cost=4,pool={1:22,2:18,3:13,4:10,5:9},odds=ODDS_DRAFT,xp_need=OLD_XP); c.update(kw); return c

if __name__=='__main__':
    ODDS_FINAL=dict(ODDS_DRAFT); ODDS_FINAL.update({8:[20,28,32,16,4],9:[14,22,30,24,10],10:[8,17,30,27,18]})
    XP_FINAL={1:2,2:2,3:4,4:8,5:12,6:16,7:24,8:32,9:40}
    C={
     'final':cfg(xp_need=XP_FINAL,odds=ODDS_FINAL),   # 채택안 (2026-11-30)
     'old_xp':cfg(),
     'xpA':cfg(xp_need={1:2,2:2,3:6,4:8,5:12,6:20,7:28,8:36,9:48}),
     'xpB':cfg(xp_need={1:2,2:2,3:4,4:8,5:12,6:16,7:24,8:32,9:40}),
     'xpC':cfg(xp_need={1:2,2:4,3:6,4:10,5:16,6:24,7:32,8:40,9:50}),
    }
    for k in (sys.argv[1].split(',') if len(sys.argv)>1 else C):
        print(k, json.dumps(run(C[k]),ensure_ascii=False))

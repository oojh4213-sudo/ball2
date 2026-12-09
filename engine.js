// 볼 배틀 오토 - 전투 엔진 (실험실·본게임 공용)
'use strict';
// ---------- 페이지가 바꿔 끼우는 연결부 ----------
const HOOK={synOn:()=>true, lv:()=>1, lineup:()=>[], ffa:()=>false, onSetup:null, noBanner:false, synMod:null};

// ---------- 말 → 숫자 기준표 ----------
const SPEED={'매우 느림':80,'느림':120,'보통':170,'빠름':230,'매우 빠름':300};
const RANGE={'매우 짧음':15,'짧음':30,'보통':50,'김':75,'매우 김':9999};
const ASPD={'매우 느림':0.5,'느림':0.8,'보통':1.0,'빠름':1.4,'매우 빠름':2.0,'매우 매우 빠름':2.8};

// ---------- 속성 / 직업 시너지 ----------
const TRAITS={
 '노력':{t:[2,4,6,8],d:['체력 +20%','체력 +40%','체력 +60%','체력 +150%'],note:'2026-12-01 대개편(작성자). 이전 2/4/6 = 20/40/80%'},
 '용맹':{t:[3,6],d:['받는 투사체 피해 -20%','받는 투사체 피해 -50%'],note:'2026-12-01 대개편(작성자). 이전: 체력 75% 이하일 때 공격·이동·피해 감소'},
 '바늘':{t:[2,4,6],d:['체력 60% 이하 적에게 2배 피해','체력 60% 이하 적에게 2.5배 피해','체력 60% 이하 적에게 3배 피해'],note:'2026-11-30: 조건 50→60% 이하, 배율 1.5/2/3 → 2/2.5/3 (작성자 결정, 측정 +1~2%p로 약함)'},
 '흡수':{t:[3],d:['흡수 볼이 적에게 준 피해의 40%만큼 회복'],note:'2026-12-01 대개편(작성자): 출혈 삭제 후 새 속성'},
 '인내':{t:[4],d:['모든 아군 볼 스킬 쿨타임 -40%'],note:'2026-12-01 추가 패치(작성자). 이전 (3,5): 인내 볼만 -30/-50%'},
 '풀':{t:[2,4,6],d:['초당 최대 체력의 1% 회복','초당 최대 체력의 3% 회복','초당 최대 체력의 5% 회복'],note:'2026-12-01 대개편(작성자). 이전 1/3/5 = 1/2/3.5%'},
 '저격':{t:[2,4,6,8],d:['공격 시 약하게 밀쳐냄 + 공격속도 +35%','밀쳐냄 + 공격속도 +50%','밀쳐냄 + 공격속도 +70%','강하게 밀쳐냄 + 공격속도 +200%'],note:'2/4/6/8. 8단계 +200%(작성자). 2026-11-30 실전 측정으로 2·4·6단계 공속 상향(작성자 선택)'},
 '즉발':{t:[3],d:['라운드 시작하자마자 스킬 사용'],note:'이름 즉사 → 즉발 (작성자 결정)'},
 '돌진':{t:[3,7],d:['이동속도 +30%, 스킬을 쓰면 5초 동안 받는 피해 -30%','이동속도 +100%, 스킬을 쓰면 5초 동안 받는 피해 -90%'],note:'2026-12-01 대개편(작성자). 이전 (3,6): 이동속도 비례 피해'},
 '공포':{t:[2,4],d:['공포 볼마다 첫 공격이 적을 1.5초 기절시킴','모든 아군 볼마다 첫 공격이 적을 1.5초 기절시킴'],note:'2026-12-01 대개편(작성자). 이전 (2): 모든 아군'},
 '화염':{t:[1,3,5],d:['화상: 5초간 초당 대상 최대 체력의 1%','화상: 5초간 초당 최대 체력의 2%','화상: 5초간 초당 최대 체력의 5%'],note:'2026-12-01 대개편(작성자): 5단계 3→5%'},
 '무자비':{t:[2,3],d:['무자비 볼에게 맞은 적은 4초 동안 치유 효과 -50%','무자비 볼에게 맞은 적은 4초 동안 치유 효과 -90%'],note:'2026-12-01 추가 패치(작성자). 이전 (3) 50%, 그 전 (1,3,5) = 30/60/90%'},
 '기계':{t:[2,4],d:['재부팅: 처음 쓰러지면 1.5초 뒤 최대 체력 30%로 다시 일어남 (라운드당 1번)','재부팅: 처음 쓰러지면 1.5초 뒤 최대 체력 70%로 다시 일어남 (라운드당 1번)'],note:'2026-12-01 대개편(작성자): (2) → (2,4)'},
 '강철':{t:[2,4],d:['넉백·밀쳐내기·날려 보내기 면역 + 받는 투사체 피해 -30%','위 효과 + 이동방해(기절·둔화·홀림·김치·공포) 면역'],note:'원거리 볼이 많아져서 근접·회전 볼용으로 새로 만듦. 2026-11-30 투사체 피해 -15% 추가 (측정 +3%p로 약함)'},
 '가혹':{t:[1,2,4],d:['대가: 스킬을 2번 쓰면 즉사','대가: 스킬을 3번 쓰면 즉사','대가 없음 (스킬 99번)'],note:'2026-12-01 추가 패치(작성자). 이전 (1,2,3,4) = 2/3/4/99번. 즉사는 무적·보호막으로 못 막음, 피날레로 쓴 스킬은 안 셈'},
};
const HARSH_LIMIT=[2,3,99];
const JOBS={knight:'기사단',assassin:'암살자',engineer:'엔지니어',farmer:'농부',chef:'요리사',psychic:'초능력자',sports:'스포츠단',musician:'뮤지션'};
const JOBSYN={
 knight:{t:[2,4,6],d:['기사단 공격력 +30%, 체력 +30%','기사단 공격력 +50%, 체력 +50%','기사단 공격력 +70%, 체력 +70%'],note:'2026-12-01 대개편(작성자). 이전 (2,4) = 공격 +40/70%·체력 +30/40%'},
 assassin:{t:[3,7],d:['암살자 볼이 적을 처치하면 스킬 쿨타임 70% 감소','처치하면 스킬 쿨타임 90% 감소 + 다음 스킬 피해 150% 증가'],note:'작성자 개편 (2026-11-30). 이전: 처치 골드·볼 보상'},
 engineer:{t:[3,5],d:['엔지니어 볼이 스킬을 2번씩 사용 (고속이동은 지속시간 늘어남)','엔지니어 볼이 스킬을 3번씩 사용'],note:'작성자 개편 (2026-11-30): 3 → 3·5'},
 farmer:{t:[2,6],d:['누적 회복 10000 이상이면 최대 출전 +1, 모든 농부 볼 체력 +30%','누적 회복 20000 이상이면 최대 출전 +1 더, 모든 농부 볼 체력 +90%'],note:'2026-12-02 마지막 밸런스 패치(작성자). 이전 (2,4,6) 3500/7000/12000·체력 +10/20/80%, 그 전 (3,4,5) 3000/6000/10000. 출전 보너스는 단계마다 쌓임 (최대 +3)'},
 chef:{t:[4],d:['요리의 대가 소환 (출전 수 무시)'],note:'작성자 개편 (2026-11-30): 3 → 4, 퓨전볼 추가'},
 psychic:{t:[3,6],d:['모든 적 볼의 스킬 쿨타임 +40%','모든 적 볼의 스킬 쿨타임 +100%'],note:'작성자 개편 (2026-11-30): (3,5) → (3,6), 아이스볼 추가'},
 sports:{t:[3,5],d:['스포츠단 볼에게 맞은 적이 벽에 부딪히면 적 최대 체력 15% 추가 피해 (적 체력 500 이상이면 2배)','추가 피해가 최대 체력 30% (적 체력 500 이상이면 2배)'],note:'같은 적은 1초에 1번. 2026-12-02 마지막 패치(작성자): 체력 500 이상 2배 추가. 이전 2026-12-01 대개편: 10/20 → 15/30%'},
 musician:{t:[3,5],d:['뮤지션이 아군에게 주는 회복 2배 + 적에게 주는 피해 1.5배','뮤지션이 아군에게 주는 회복 2.5배 + 적에게 주는 피해 2배'],note:'2026-12-01 대개편(작성자). 이전: 체력 조건(70/99% 미만), 5단계 피해 1.6배'},
};
const SPORTS_PCT=[0.15,0.30];   // 2026-11-30 작성자: 운 요소가 심해서 (2,5)→(3,5), 15/30→10/20%
const FLAME_LEN=340;   // 불길 길이 (2026-11-30 300→340)
const TIME_AMP=1.4;
const RUSH_CAP=2.5;
const POISON_R=81;   // 독약볼 독 웅덩이 반지름 (2026-12-09 작성자: 62→81, +30%)
const PALADIN_WAVE_SIZE=1.6;   // 성기사 검기 크기 배율 (2026-12-09 작성자: 크기 증가)
const NAPALM_R=126;   // 2026-12-09 작성자: 140→126 (-10%). 2026-12-01 작성자: 120→140   // 지옥폭탄 범위 (2026-11-30 작성자: 95→120)
const PALADIN_WAVE=0.6;   // 성기사 검기 = 공격력 × 이 값 (2026-11-30: 1.4→74%, 1.0→70%로 너무 셈. 여러 적을 꿰뚫어서)   // 돌진 피해 배율 상한
const KICK_R=36;   // 불꽃킥 크기 (2026-11-30 20→36, 작성자 요청: 더 크게)   // 시간정지로 멈춘 적이 받는 피해 배율 (작성자 결정 2026-11-30)   // 화염작렬 2줄 사이 반각 (라디안)
const MUSIC_DMG=[1.5,2];
const BIGTEAM_N=6, BIGTEAM_BONUS=0.15;   // 출전 6명 이상 팀의 Ⅳ·Ⅴ는 체력·공격력 +15% (8 대 8에서 Ⅳ가 Ⅲ과 비슷해지는 문제, 2026-11-30)

// ---------- 공 (작성자 원안) ----------
const BALLS=[
 {id:'bigsword',job:'knight',grade:1,name:'빅소드볼',color:'#7fa7d9',hp:160,atk:25,traits:['강철','용맹'],spd:'느림',type:'회전',range:'김',aspd:'느림',skill:'회전베기',cd:6,r:24,p:{dmg:30},desc:p=>`검을 360도 휘둘러 주변에 ${p.dmg} 피해`},
 {id:'spear',job:'knight',grade:1,name:'스피어볼',color:'#f0a04b',hp:140,atk:25,traits:['용맹','돌진'],spd:'보통',type:'근접',range:'김',aspd:'보통',skill:'일망타진',cd:7,r:22,p:{dmg:40},desc:p=>`일직선 돌격, 닿는 모든 적에게 ${p.dmg} 피해`},
 {id:'paladin',job:'knight',grade:3,name:'성기사볼',color:'#fff3bf',hp:200,atk:30,traits:['강철','인내'],spd:'보통',type:'근접',range:'김',aspd:'보통',skill:'신성의 힘',cd:10,r:24,p:{dur:5},desc:p=>`${p.dur}초 동안 근접 공격 대신 적을 꿰뚫는 검기를 날림 (한 명당 공격력의 60%)`},
 {id:'archer',job:'knight',grade:2,name:'아처볼',color:'#6cc76a',hp:90,atk:8,traits:['저격','풀'],spd:'보통',type:'저격',range:'매우 김',aspd:'빠름',skill:'속사',cd:9,r:20,p:{dur:3,mul:1.5},desc:p=>`${p.dur}초 동안 공격속도 ${p.mul}배`},
 {id:'lancer',job:'knight',grade:4,name:'랜서볼',color:'#e0605a',hp:130,atk:10,traits:['돌진','강철'],spd:'느림',type:'근접',range:'짧음',aspd:'매우 느림',skill:'일격필살',cd:16,r:22,p:{dmg:60,inc:60},desc:p=>`체력 가장 낮은 적에게 매우매우 빠르게 돌격해 ${p.dmg} 피해, 쓸 때마다 +${p.inc}. 목표를 꿰뚫고 지나가며 길 위의 적에게 절반 피해`},
 {id:'dagger',job:'assassin',grade:1,name:'대거볼',color:'#b48cff',hp:70,atk:15,traits:['바늘','흡수'],spd:'매우 빠름',type:'근접',range:'짧음',aspd:'매우 빠름',skill:'두번찌르기',cd:4,r:18,p:{dmg:15},desc:p=>`가까운 적에게 돌진해 ${p.dmg} 피해 2번`},
 {id:'reaper',job:'assassin',grade:4,name:'사신볼',color:'#c9c9d9',hp:30,hpLv:[30,40,150],atk:999,traits:['돌진','공포'],spd:'보통',type:'근접',range:'짧음',aspd:'매우 느림',skill:'다가오는 죽음',cd:1,r:20,p:{},desc:p=>`1초마다 자기 체력 2 감소`},
 {id:'sniper',job:'assassin',grade:3,name:'스나이퍼볼',color:'#7fbf9f',hp:65,atk:40,traits:['저격','바늘'],spd:'매우 느림',type:'저격',range:'매우 김',aspd:'매우 느림',skill:'장전',cd:5,r:19,p:{},desc:p=>`2초 동안 공격 불가`},
 {id:'shuriken',job:'assassin',grade:4,name:'표창볼',color:'#ff7ad9',hp:80,atk:10,traits:['바늘','저격'],spd:'매우 빠름',type:'저격',typeNote:'벽에 튕김, 3초 유지',range:'김',aspd:'빠름',skill:'대형표창',cd:15,r:19,p:{dps:60,dur:5},desc:p=>`커다란 튕기는 표창, ${p.dur}초 유지, 닿은 적에게 초당 ${p.dps}`},
 {id:'turretball',job:'engineer',grade:1,name:'터렛볼',color:'#d9c27f',hp:85,atk:10,traits:['기계','강철'],spd:'보통',type:'근접',range:'짧음',rangeGuess:true,aspd:'느림',skill:'포탑설치',cd:10,r:22,p:{thp:30,tatk:5},desc:p=>`자동 공격 포탑 설치 (체력 ${p.thp}, 공격력 ${p.tatk})`},
 {id:'mine',job:'engineer',grade:1,name:'지뢰볼',color:'#a68a5b',hp:100,atk:10,traits:['강철','즉발'],spd:'보통',type:'근접',range:'짧음',rangeGuess:true,aspd:'느림',skill:'매설',cd:5,r:22,p:{dmg:35},desc:p=>`적이 밟으면 터지는 지뢰, 주변 적에게 ${p.dmg} 피해`},
 {id:'cyber',job:'engineer',grade:2,name:'사이버볼',color:'#4fd1e8',hp:180,atk:30,traits:['기계','돌진'],spd:'빠름',type:'근접',range:'매우 짧음',aspd:'빠름',skill:'고속이동',cd:9,r:25,p:{dur:3,mul:3},desc:p=>`${p.dur}초 동안 이동속도 ${p.mul}배`},
 {id:'flame',job:'engineer',grade:4,name:'화염방사볼',color:'#ff6a2a',hp:150,atk:22,traits:['화염','기계'],spd:'느림',type:'방사',range:'보통',aspd:'느림',skill:'화염작렬',cd:11,r:24,p:{dps:22,dur:5},desc:p=>`적을 향해 넓은 일직선 불길, ${p.dur}초 유지, 초당 ${p.dps}. 화염 3: 피해 +60%·2초 더 / 화염 5: +120%·4초 더·두껍게`},
 {id:'apple',job:'farmer',grade:1,name:'사과볼',color:'#ff5a5f',hp:100,atk:10,traits:['풀','저격'],spd:'느림',type:'저격',range:'김',aspd:'느림',skill:'사과투척',cd:12,r:21,p:{heal:20},desc:p=>`다친 아군마다 사과로 ${p.heal} 회복 (없으면 자신)`},
 {id:'mango',job:'farmer',grade:1,name:'망고볼',color:'#ffb627',hp:150,atk:15,traits:['풀','노력'],spd:'느림',type:'저격',range:'김',aspd:'느림',skill:'망고파티',cd:14,r:24,p:{ally:45,enemy:10},desc:p=>`넓은 원 안 회복: 자신·아군 ${p.ally}, 적 ${p.enemy}`},
 {id:'watermelon',job:'farmer',grade:2,name:'수박볼',color:'#2fbf71',hp:175,atk:30,traits:['풀','노력'],spd:'느림',type:'근접',range:'보통',aspd:'보통',skill:'과즙풍만',cd:15,r:26,p:{dur:6,mul:1.5},desc:p=>`${p.dur}초 동안 받는 회복 ${p.mul}배`},
 {id:'durian',job:'farmer',grade:4,name:'두리안볼',color:'#b5a642',hp:220,atk:10,traits:['노력','바늘'],spd:'매우 느림',type:'방사',range:'보통',aspd:'보통',skill:'과일의 왕',cd:8,r:28,p:{pct:0.1},desc:p=>`남은 체력의 ${Math.round(p.pct*100)}%를 공격력으로 바꿈 (누적)`},
 {id:'japanese',job:'chef',grade:1,name:'일식볼',color:'#f3ead7',hp:100,atk:15,traits:['흡수','돌진'],spd:'보통',type:'근접',range:'보통',aspd:'느림',skill:'와사비스텝',cd:3,r:21,p:{},desc:p=>`매우 빠르게 회전하며 적에게 짧게 돌진`},
 {id:'chinese',job:'chef',grade:2,name:'중식볼',color:'#c92a2a',hp:160,atk:30,traits:['화염','무자비'],spd:'보통',type:'방사',range:'김',aspd:'보통',skill:'볶음밥점프',cd:7,r:24,p:{dmg:30,stun:2},desc:p=>`점프해 주변 적에게 ${p.dmg} 피해 + ${p.stun}초 기절`},
 {id:'korean',job:'chef',grade:3,name:'한식볼',color:'#ff8787',hp:100,atk:20,traits:['화염','노력'],spd:'보통',type:'저격',range:'김',aspd:'느림',skill:'김치폭탄',cd:10,r:20,p:{dur:4},desc:p=>`무작위 적에게 김치: ${p.dur}초 동안 이동 -66% + 스킬 봉인`},
 {id:'laser',job:'psychic',grade:1,name:'레이저볼',color:'#a9e34b',hp:90,atk:10,traits:['저격','즉발'],spd:'보통',type:'회전',typeNote:'레이저',range:'매우 김',aspd:'매우 느림',skill:'죽음의 광선',cd:7,r:19,p:{add:10,dur:3},desc:p=>`${p.dur}초 동안 레이저 강화: 공격력 +${p.add}, 굵기 증가`},
 {id:'thunder',job:'psychic',grade:2,name:'썬더볼',color:'#ffe066',hp:125,atk:20,traits:['공포','즉발'],spd:'느림',type:'방사',range:'보통',aspd:'보통',skill:'천벌',cd:11,r:22,p:{per:30,stun:1},desc:p=>`레벨(등급)이 가장 높은 적에게 번개: 등급 × ${p.per} 피해 (Ⅰ ${p.per} ~ Ⅴ ${p.per*5}) + ${p.stun}초 기절. 등급당 피해는 성급에 따라 커짐 (★★ 54 / ★★★ 97)`},   // 2026-12-02 작성자: 최면볼 → 썬더볼 리메이크. 상향: 체력 100→125, 쿨 12→11
 {id:'copy',job:'psychic',grade:3,name:'복사볼',color:'#74c0fc',hp:110,atk:30,traits:['기계','용맹'],spd:'빠름',type:'방사',range:'보통',aspd:'보통',skill:'Ctrl+V',cd:6,r:22,p:{},desc:p=>`현재 체력·공격력을 본뜬 복사본 생성`},
 {id:'doom',job:'psychic',grade:5,name:'파멸볼',color:'#5f3dc4',hp:130,atk:1,traits:['공포','즉발'],spd:'매우 느림',type:'방사',range:'짧음',aspd:'매우 느림',skill:'파멸! 파멸!',cd:18,r:23,p:{dps:50,dur:6,n:5,r:55},desc:p=>`큰 블랙홀 ${p.n}개 난사, ${p.dur}초 유지, 초당 ${p.dps} + 이동 -50%. 쿨타임 감소(인내·증강)에 따라 +2개 안팎, 쓸 때마다 +1개·크기 +20%·피해 +15% 누적 (최대 10개)`},
 {id:'bowling',job:'sports',grade:2,name:'볼링볼',color:'#343a40',hp:170,atk:15,traits:['용맹','돌진'],spd:'느림',type:'근접',range:'보통',aspd:'보통',skill:'스트라이크!',cd:9,r:25,p:{dmg:30},desc:p=>`일직선으로 굴러가며 닿는 적을 크게 튕겨내고 ${p.dmg} 피해, 굴러가는 동안 안 밀림`},
 {id:'baseball',job:'sports',grade:1,name:'야구볼',color:'#f8f9fa',hp:110,atk:20,traits:['노력','용맹'],spd:'보통',type:'회전',range:'김',aspd:'보통',skill:'홈런',cd:7,r:21,p:{dmg:50,stun:2},desc:p=>`다음 공격이 적을 멀리 날림, 벽에 부딪히면 ${p.dmg} 피해 + ${p.stun}초 기절`},
 {id:'golf',job:'sports',grade:1,name:'골프볼',color:'#f8f9fa',hp:95,atk:14,traits:['풀','저격'],spd:'보통',type:'저격',range:'김',aspd:'보통',skill:'아이언샷',cd:8,r:19,p:{dmg:40},desc:p=>`가장 가까운 적에게 강한 샷: 벽에 3번까지 튕기는 공이 맞은 적에게 ${p.dmg} 피해 + 멀리 날려 보냄`},   // 2026-12-01 작성자 신규 (당구볼 대체)
 {id:'axe',job:'knight',grade:2,name:'도끼볼',color:'#a0522d',hp:145,atk:20,traits:['무자비','공포'],spd:'보통',type:'근접',range:'김',aspd:'느림',skill:'부메랑 도끼',cd:6,r:22,p:{dmg:45},desc:p=>`도끼를 부메랑처럼 던져 닿는 적에게 ${p.dmg} 관통 피해, 돌아올 때도 피해`},   // 2026-12-01 작성자 신규
 {id:'pumpkin',job:'farmer',grade:2,name:'호박볼',color:'#ff922b',hp:160,atk:10,traits:['풀','흡수'],spd:'느림',type:'방사',range:'보통',aspd:'보통',skill:'호박죽',cd:12,r:24,p:{heal:10,pct:1.5,dur:6},desc:p=>`${p.dur}초 동안 호박죽 지대: 안에 있는 아군은 초당 ${p.heal} + 최대 체력 ${p.pct}% 회복`},   // 2026-12-01 작성자 신규
 {id:'basketball',job:'sports',grade:3,name:'농구볼',color:'#f76707',hp:240,atk:30,traits:['노력','돌진'],spd:'느림',type:'근접',range:'짧음',aspd:'느림',skill:'불꽃 덩크',skillGuess:true,cd:10,cdGuess:true,r:27,p:{dmg:40},desc:p=>`높이 점프(무적) → 체력 가장 많은 적에게 내리꽂아 주변 ${p.dmg} 피해 + 멀리 밀쳐냄`},
 // ---- 5차 업데이트 (2026-11-30): 신규 암살자·농부 + 8번째 직업 뮤지션 ----
 {id:'poison',job:'assassin',grade:2,name:'독약볼',color:'#7bd34a',hp:300,atk:30,traits:['가혹','무자비'],spd:'느림',type:'방사',range:'보통',aspd:'보통',skill:'독투척!',cd:6,r:25,p:{dps:50,dur:4,slow:25},desc:p=>`무작위 적 근처에 독약병을 던져 원형 독 지형 생성 (${p.dur}초 유지): 적에게 초당 ${p.dps} + 이동 -${p.slow}%`},
 {id:'killer',job:'assassin',grade:3,name:'송곳볼',color:'#212529',hp:170,atk:20,traits:['가혹','바늘'],spd:'매우 빠름',type:'회전',range:'보통',aspd:'매우 매우 빠름',spinMul:2.6,skill:'꿰뚫기',cd:10,r:20,p:{dmg:70},desc:p=>`체력 가장 낮은 적에게 돌진해 ${p.dmg} 피해`},
 {id:'scarecrow',job:'farmer',grade:5,name:'허수아비볼',color:'#d4a259',hp:250,atk:40,traits:['풀','흡수'],spd:'보통',type:'근접',range:'보통',aspd:'보통',skill:'풍요기원',cd:10,r:26,p:{heal:50,pct:15},desc:p=>`모든 아군 ${p.heal} + 최대 체력 ${p.pct}% 회복. 허수아비는 눈에 띄어서 근처 적이 먼저 노림`},
 {id:'violin',job:'musician',grade:1,name:'바이올린볼',color:'#c2703d',hp:120,atk:13,traits:['저격','바늘'],spd:'보통',type:'저격',range:'매우 김',aspd:'느림',skill:'더블 스토핑',cd:3,cdLv:[3,2,1],r:20,p:{},desc:p=>`빠르게 기본 공격 2번 (쿨타임 ★ 3초 / ★★ 2초 / ★★★ 1초)`},
 {id:'horn',job:'musician',grade:2,name:'호른볼',color:'#f2c14e',hp:155,atk:20,traits:['용맹','노력'],spd:'보통',type:'방사',range:'김',aspd:'보통',skill:'오버 블로잉',cd:7,r:23,p:{dmg:30,heal:30},desc:p=>`큰 부채꼴로 연주: 적에게 ${p.dmg} 피해, 아군에게 ${p.heal} 회복`},
 {id:'viola',job:'musician',grade:3,name:'비올라볼',color:'#a8553a',hp:150,atk:7,traits:['저격','가혹'],spd:'매우 빠름',type:'저격',range:'김',aspd:'매우 빠름',skill:'용기',cd:9,r:20,p:{},perLv:[3,6,9],desc:p=>`살아 있는 아군 뮤지션 하나당 공격력 +3 (★★ +6 / ★★★ +9), 쓸 때마다 누적`},
 {id:'cello',job:'musician',grade:4,name:'첼로볼',color:'#7a3b1f',hp:160,atk:35,traits:['저격','인내'],spd:'보통',type:'저격',range:'매우 김',aspd:'느림',skill:'엔드핀 사격',cd:9,r:24,p:{},nLv:[6,8,14],desc:p=>`부채꼴 6갈래 공격 (★★ 8 / ★★★ 14갈래, 한 갈래 = 공격력의 60%), 3초 유지·벽에 튕김`},
 {id:'time',job:'psychic',grade:4,name:'타임볼',color:'#9ec5fe',hp:200,atk:20,traits:['인내','무자비'],spd:'느림',type:'저격',range:'보통',aspd:'느림',skill:'시간정지',cd:11,r:25,p:{dur:3},desc:p=>`${p.dur}초 동안 시간 정지: 초능력자를 뺀 모든 볼(아군 포함)이 멈춤. 멈춘 적은 받는 피해 +40%`},
 {id:'soccer',job:'sports',grade:4,name:'축구볼',color:'#f1f3f5',hp:260,atk:40,traits:['공포','화염'],spd:'보통',type:'저격',range:'김',aspd:'느림',skill:'불꽃킥',cd:10,r:24,p:{dps:70,dur:1},desc:p=>`적들을 꿰뚫는 불꽃킥: 맞은 적은 강하게 밀려나고 ${p.dur}초 동안 초당 ${p.dps} 불꽃 피해`},
 {id:'napalm',job:'engineer',grade:5,name:'네이팜탄볼',color:'#7d5a3c',hp:250,atk:60,traits:['화염','즉발'],spd:'느림',type:'저격',range:'짧음',fireR:200,aspd:'느림',skill:'지옥폭탄',cd:13,r:27,p:{dmg:60,dps:60,dur:5},desc:p=>`적이 몰린 곳에 큰 포격: 즉시 ${p.dmg} 피해 + ${p.dur}초 동안 초당 ${p.dps} 불바다. 기본 공격은 가까운 적(200 이내)에게만`},
 {id:'judge',job:'assassin',grade:5,name:'심판볼',color:'#d4b46a',hp:260,atk:25,traits:['가혹','저격'],spd:'빠름',type:'저격',typeNote:'은탄·흑탄 번갈아, 관통',range:'매우 김',aspd:'매우 느림',skill:'심판의 시간',cd:12,r:23,p:{pct:9,add:25,dmg:90,dur:5,base:10,max:30},desc:p=>`(지속) 은탄: 최대 체력 ${p.pct}% + ${p.add} · 흑탄: ${p.dmg} 피해 + 2초간 50% 둔화, 번갈아 발사. (스킬) 멈춰 서서 주위에 총을 쉬지 않고 연속 난사 (기본 ${p.base}발, 공격속도에 비례해 최대 ${p.max}발)`},
 {id:'fusion',job:'chef',grade:4,name:'퓨전볼',color:'#f783ac',hp:250,atk:40,traits:['화염','공포'],spd:'보통',type:'근접',range:'김',aspd:'보통',skill:'퓨전요리',cd:1e9,r:24,p:{},desc:p=>`다른 요리사 볼이 스킬을 쓰면 똑같이 따라 씀 (쿨타임 없음)`},
 {id:'ice',job:'psychic',grade:1,name:'아이스볼',color:'#a5d8ff',hp:90,atk:15,traits:['가혹','인내'],spd:'보통',type:'근접',range:'보통',aspd:'느림',skill:'빙결',cd:4,r:20,p:{stun:1},desc:p=>`무작위 적 하나를 얼려 ${p.stun}초 기절`},
 {id:'contrabass',job:'musician',grade:5,name:'콘트라베이스볼',color:'#5c3317',hp:450,atk:30,traits:['인내','노력'],spd:'느림',type:'방사',range:'보통',aspd:'느림',skill:'피날레',cd:15,r:30,p:{},desc:p=>`모든 아군 뮤지션 볼의 스킬을 발동 (★★ 2번 / ★★★ 3번). 쿨타임 15초 고정`},
];
const MASTER={id:'master',job:'chef',grade:0,name:'요리의 대가',color:'#ffe8cc',hp:260,atk:55,traits:[],spd:'보통',type:'근접',range:'짧음',aspd:'보통',skill:'절대미각',cd:10,r:26,p:{freeze:1.4},desc:p=>`모든 적을 ${p.freeze}초 멈추고, 아주 빠르게 한 명씩 베어 공격력만큼 피해`};   // 2026-11-30 작성자 개편
const MINE_RULE={allyHit:false};   // 지뢰 폭발이 아군도 맞히는지 (작성자 결정: 적만 밟고, 터질 때도 적만)
const TURRET={id:'turret',job:'engineer',name:'포탑',color:'#d9c27f',hp:30,atk:5,type:'저격',r:13,cd:1,traits:[]};

// ---------- 레벨 (같은 공 3개 → Lv.2, 9개 → Lv.3). 작성자 선택: B안 TFT식 강한 성장 ----------
const LV={hp:[1,1.8,3.24],atk:[1,1.8,3.24],skill:[1,1.8,3.24],r:[1,1.1,1.2]};
const SCALE_KEYS=['dmg','inc','dps','heal','ally','enemy','thp','tatk','add','per'];   /* per: 썬더볼 천벌 등급당 피해 (2026-12-02 작성자: 성급도 반영) */   // 레벨에 따라 커지는 스킬 수치 (지속시간·확률·개수는 그대로)
function scaleP(p,lv){ const k=LV.skill[(lv||1)-1], q={...p}; for(const key of SCALE_KEYS) if(q[key]!==undefined) q[key]=Math.round(q[key]*k); return q; }
// Lv.3 특수 능력 (능력치와 별개)
const LV3={
 judge:{name:'최후의 심판',desc:'은탄 피해가 최대 체력 9% → 14%'},
 reaper:{name:'영혼 수확',d:'적을 처치하면 체력이 최대치로 차고, 다음 공격을 바로 할 수 있음 (연속 처치)'},
 thunder:{name:'심판의 번개',d:'천벌이 레벨이 가장 높은 적 2명에게 떨어짐'},
 lancer:{name:'관통 일격',d:'일격필살이 지나가는 모든 적에게 절반이 아닌 같은 피해, 더 멀리 달림'},
 shuriken:{name:'표창 폭풍',d:'대형표창을 부채꼴로 3개 동시에 던짐'},
 flame:{name:'지옥불',d:'화염작렬이 십자(4방향)로 뻗음'},
 doom:{name:'사건의 지평선',d:'블랙홀이 주변 적을 중심으로 끌어당김'},
 basketball:{name:'앨리웁',d:'덩크를 3번 연속 (★2는 2번): 착지 직후 다음으로 체력 많은 적에게 또 덩크'},
 // killer(송곳볼): Ⅱ로 내려가며 ★★★ 특수 삭제
 scarecrow:{name:'대풍년',d:'풍요기원이 회복량만큼 아군 최대 체력도 늘림'},
 cello:{name:'현의 폭풍',d:'엔드핀 사격을 앞뒤 양쪽으로 동시에 쏨'},
 time:{name:'영원의 순간',d:'시간정지가 5초로 늘어남'},
 soccer:{name:'해트트릭',d:'불꽃킥을 부채꼴로 3번 동시에 참'},
 napalm:{name:'융단폭격',d:'지옥폭탄이 다른 적 무리에게 2발 더 떨어짐'},
 fusion:{name:'풀코스',d:'따라 쓴 요리를 0.4초 뒤 한 번 더'},
 contrabass:{name:'앙코르',d:'뮤지션 볼 스킬을 3번 발동'},
};

// ---------- Claude 조정안 (등급·능력치) ----------
// 무작위 4 대 4 약 2200판 + 1대1 리그로 맞춤 (2026-11-29). 목표: 등급이 오를수록 팀 승률이 올라가게 (1성 ~42%, 2성 ~46%, 3성 ~55%, 4성 ~60%)
const TUNE={
 ice:{hp:130,atk:20,cd:3,p:{stun:1.3},why:'2026-12-01 작성자 요청 상향: 43%(561) → 1차 체력 115·빙결 1.3초에도 42%(588) → 체력 130, 쿨 4→3. 이전: 빙판 → 빙결, 90/15 → 105/18'},
 poison:{hp:270,atk:27,p:{dps:60},why:'2026-12-09 작성자 패치: 독 웅덩이 범위 +30% (반지름 62→81, POISON_R), 초당 피해 +20% (50→60). 이전: 2026-12-01 대개편(작성자): Ⅲ→Ⅱ, 체력 300→270·공격력 30→27 (가혹 고려해 약간만)'},
 // 등급 이동 (1성 11·2성 6·3성 4·4성 6 → 8·8·6·5)
 laser:{grade:3,atk:5,why:'2026-11-30 작성자: 너무 다재다능 → 공격력 6→5 (원안 10)'},
 mango:{grade:2,hp:175,p:{ally:45,enemy:0},why:'2026-12-01 대개편(작성자): 적 회복 삭제. 이전: 1성 중 가장 강해서 2성, 체력 150→175, 아군 회복 45'},
 dagger:{grade:1,hp:77,atk:20,p:{dmg:20},why:'2026-12-02 작성자: 체력 -10% (85→77). 이전 2026-11-30: Ⅱ→Ⅰ로 하향, 능력치는 그대로 (체력 85·공격력 20·두번찌르기 20)'},
 durian:{grade:3,hp:300,spd:'느림',p:{pct:0.12},why:'Ⅲ레벨. 체력 220→250→300(2026-11-30 작성자 +20%), 이동속도 매우 느림→느림, 공격력 전환 10→12%'},
 // 1성: 너무 약한 공 보강
 turretball:{hp:150,cd:11,p:{thp:72,tatk:5},why:'2026-12-09 작성자 패치: 쿨 10→11초, 포탑 체력 -20% (90→72). 이전: 1성 최하위권. 본체 체력 85→150, 포탑 체력 30→90 (2026-11-30 실전 43%)'},
 japanese:{hp:120,atk:25,aspd:'보통',why:'1성 최하위권(36%). 공격력 15→25, 공속 느림→보통'},
 // 2성
 watermelon:{hp:260,atk:44,why:'2성치고 약함. 체력 175→260, 공격력 30→44 (2026-11-30 실전형 측정 38%로 재상향)'},
 reaper:{why:'2026-12-02 작성자: 실제 체력은 성급별 표 ★30/★★40/★★★150 그대로 (예전 조정값 체력 70은 성급별 표에 가려져 한 번도 적용 안 됐음 → 지움). Ⅲ→Ⅳ (능력치 그대로). 이전: 2026-11-30 작성자: 초당 자해 1→2, Ⅱ→Ⅲ (능력치는 그대로)'},
 thunder:{hp:100,p:{stun:0.5},why:'2026-12-09 작성자 패치: 체력 -20% (125→100), 천벌 기절 1→0.5초'},
 // hypno(최면볼) 조정값은 썬더볼 리메이크로 지움 (2026-12-02). 이전: 체력 70→175, 쿨 6, 홀림 7초
 bowling:{hp:235,atk:29,range:'김',p:{dmg:50},why:'2026-12-02 작성자: 공격범위 보통→김, 공격력 26→29 (+10%). 이전: 2성치고 약함. 체력 170→235, 공격력 15→26, 스트라이크 30→50 (2026-11-30 Ⅰ≈Ⅱ 문제로 재상향)'},
 cyber:{hp:187,atk:40,why:'2026-12-09 작성자 패치: 체력 -15% (220→187). 이전: 2성치고 약함. 체력 180→220, 공격력 30→40 (2026-11-30 Ⅰ≈Ⅱ 문제로 재상향)'},
 archer:{hp:105,atk:12,why:'2성 기준에 못 미침(39%). 체력 90→105, 공격력 8→12'},
 // 3성
 chinese:{range:'보통',hp:140,atk:22,p:{dmg:20,stun:1.2},why:'2026-11-30 작성자 결정으로 Ⅱ레벨로 하향 → 체력 160→140, 공격력 30→22, 볶음밥점프 25→20·기절 1.5→1.2초 (예전: 3성 중 너무 강해 사거리 김→보통)'},
 copy:{hp:165,cd:8,why:'2026-12-02 작성자: 공격방식 근접→방사, 체력 150→165. 이전: 2026-12-01 추가 패치(작성자): 체력 +15% (130→150). 이전: 2026-12-01 작성자 요청 상향 (대개편 뒤 실전 약함): 33%(39). 체력 110→130, 쿨 10→8 (노력 → 용맹으로 체력 보너스 잃음). 이전: 쿨 6→10'},
 sniper:{hp:85,why:'3성 중 약간 약함(50%). 체력 65→85'},
 korean:{hp:120,why:'팀에서 3성치고 약간 약함. 체력 100→120'},
 // 4성: 의도된 강캐가 4성다운 값을 하도록
 flame:{hp:170,atk:20,p:{dps:44,dur:5},why:'2026-11-30 작성자: 2줄→1줄(폭 30·길이 340). 1줄로 줄며 4대4 53→44%가 돼서 불길 초당 30→44 (예전 혼자 너무 강해 약화했던 볼). 화염 3·5에서 불길 강화, 엔지니어 3이면 두 번째 불길이 다른 적에게'},
 doom:{hp:270,p:{dps:75,dur:5,n:6,r:55},why:'2026-12-09 작성자 패치: 스킬 피해 +10% (초당 68→75). 이전: 2026-12-01 작성자 요청 상향 (대개편 뒤 실전 약함): 30%(37). 체력 230→270, 블랙홀 5→6개, 초당 58→68 (인내 볼이 줄어 인내 보너스를 덜 받음). 이전: 130→230, 50→58'},
 shuriken:{hp:156,atk:15,p:{dps:95,dur:5},why:'2026-12-02 작성자: 체력 +20% (130→156). 이전: 4성치고 약함. 체력 80→130, 공격력 10→15, 대형표창 초당 60→95 (8 대 8에서 Ⅲ보다 약해서 2026-11-30 재상향)'},
 lancer:{hp:230,atk:15,cd:9,p:{dmg:100,inc:60},why:'2026-12-09 작성자 패치: 쿨 13→9초 (-4초). 이전: 4성인데 팀 승률 41%. 체력 130→230, 일격필살 60→100, 쿨 16→13초. 2026-11-30 처음부터 관통으로 바뀌며 4대4가 71%로 뛰어서 일격필살 120→100'},
 apple:{hp:135,p:{heal:34},why:'Ⅰ 최하위. 체력 100→135, 사과 회복 20→34 (2026-11-30 실전형 측정 38%로 재상향)'},
 viola:{hp:195,atk:11,why:'2026-12-01 추가 패치(작성자): Ⅳ→Ⅲ, 체력 240→195·공격력 14→11. 이전: 2026-12-01 대개편(작성자): Ⅲ→Ⅳ, 체력 193→240·공격력 10→14, 용기 = 아군 뮤지션 하나당 +3/6/9, 쿨 6→9'},
 killer:{why:'2026-12-01 대개편(작성자): Ⅱ→Ⅲ, 체력 120→170·공격력 14→20·꿰뚫기 45→70 (이전: 킬러볼 Ⅴ에서 Ⅱ로)'},
 time:{hp:215,atk:35,why:'2026-12-02 작성자: 공격방식 방사→저격, 체력 195→215. 이전 2026-12-01 추가 패치: 체력 -25% (260→195). 이전: 작성자 요청 강화 (2026-11-30): 38~43%로 약해서 체력 200→260, 공격력 20→35'},
 napalm:{hp:180,atk:30,cd:12,p:{dmg:55,dps:48,dur:5},why:'2026-12-09 작성자 패치: 범위 -10% (NAPALM_R 140→126), 스킬 피해 -15% (즉시 65→55·초당 56→48). 이전: 2026-12-02 작성자: 체력 -10% (200→180). 이전: 2026-12-01 대개편(작성자): 범위 120→140, 즉시 55→65·초당 48→56, 쿨 13→12'},
 soccer:{hp:160,atk:20,cd:8,why:'2026-12-02 작성자: 불꽃킥 밀쳐내기 훨씬 강하게(760→1100, 0.45→0.6초), 쿨 10→8. 이전: 작성자안(체력 260·공격력 40)은 4대4 86%/8대8 67%로 Ⅴ보다 셈. 불꽃킥을 빼도 78%라 원인은 원거리인데 탱커급 능력치 → 체력 160·공격력 20 (4대4 59% / 8대8 56%)'},
 paladin:{hp:170,why:'2026-12-09 작성자 패치: 검기 크기 1.6배 (그림·맞는 폭, PALADIN_WAVE_SIZE). 이전: 2026-11-30 신성의 힘 리뉴얼 후 4대4 74%(Ⅲ 평균 47)로 너무 셈 → 검기 공격력 140→100%·사거리 약 500→300, 체력 200→170'},
 baseball:{atk:16,cd:6,why:'2026-12-02 작성자: 쿨 7→6. 이전 2026-11-30: 공격력 20% 하향 20→16'},
 scarecrow:{hp:220,atk:28,why:'2026-12-01 대개편(작성자): 체력 175→220, 풍요기원 = 50 + 아군 최대 체력 15%. 이전: 작성자안 250/40 → 175/28'},
 judge:{atk:22.5,cd:17,p:{pct:8,add:20,dmg:80},why:'2026-12-02 작성자 2차 하향(수치는 Claude): 은탄 9%+25 → 8%+20, 흑탄 90→80. 1차: 스킬 쿨 12→17, 공격력 25→22.5 (-10%), 1차 뒤 65%(106). 측정: 시너지 발동 67%·단독 70%로 Ⅴ 최강'},
 contrabass:{hp:462,atk:28,cd:15,why:'2026-12-02 작성자 상향: 쿨 18→15 (고정), 체력 420→462 (+10%). 이전: 2026-12-02 작성자: 피날레 = 모든 뮤지션 볼 스킬 발동, ★1/2/3 = 1/2/3번, 쿨 18 고정(쿨 감소 안 받음), 체력 380→420·공격력 25→28. 이전: 2026-12-01 대개편(작성자): 피날레 = 모든 아군 스킬 발동(뮤지션 2번), 체력 450→380·공격력 30→25, 쿨 18→22'},
 mine:{hp:120,p:{dmg:65},why:'2026-12-01 대개편(작성자): 지뢰 피해 55→65. 이전: 35→55, 체력 100→120'},
 basketball:{hp:220,why:'2026-12-02 작성자: 체력 +15% (190→220), 덩크 횟수 ★1/2/3 = 1/2/3번, 밀쳐내는 범위 90→120. 이전: Ⅲ레벨로 내려가면서(작성자 결정) 체력 240→190 (170·공격력 25로는 Ⅲ 최하위 43%라 되돌림). 대신 덩크 밀쳐내기 거리 증가'},
 // 뮤지션 (기본 공격이 피해 + 아군 회복을 같이 해서 같은 공격력이라도 더 강함)
 cello:{hp:180,atk:26,cd:8,why:'2026-12-01 추가 패치(작성자): 갈래 7·9·15 → 6·8·14. 이전: 2026-12-01 대개편(작성자): 체력 160→180, 갈래 5·6·7→7·9·15, 쿨 6→8. (이전: 공격력 35→26)'},
 horn:{atk:16,cd:10,p:{dmg:55,heal:55},why:'2026-12-01 대개편(작성자): 쿨 7→10, 오버 블로잉 25→55 (피해·회복). 이전: 공격력 20→16'},
 violin:{atk:11,why:'Ⅰ 중 1위(47~49%). 공격력 13→11'},
};
// 원안 보관 후 조정안 적용/해제
const ORIG={}; for(const d of BALLS) ORIG[d.id]={grade:d.grade,hp:d.hp,atk:d.atk,cd:d.cd,spd:d.spd,aspd:d.aspd,range:d.range,p:{...d.p}};
function applyTune(on){ for(const d of BALLS){ const o=ORIG[d.id]; Object.assign(d,{grade:o.grade,hp:o.hp,atk:o.atk,cd:o.cd,spd:o.spd,aspd:o.aspd,range:o.range,p:{...o.p}});
  if(on&&TUNE[d.id]){ const tu=TUNE[d.id]; for(const k in tu){ if(k==='p') Object.assign(d.p,tu.p); else if(k!=='why') d[k]=tu[k]; } } } }

const BY={}; for(const b of BALLS) BY[b.id]=b;
const TEAM_COL=['#4ea1ff','#ff5470','#ffd23f','#c77dff','#51cf66','#ff922b','#22b8cf','#f06595'];
const TEAM_NAME=['파랑','빨강','노랑','보라','초록','주황','청록','분홍'];
const stars=n=>'★'.repeat(n);

// ---------- 사운드 (코드 합성, 임시) ----------
let actx=null, soundOn=true, batching=false; const lastPlay={};
function sfx(kind){
  if(!soundOn||!actx||batching) return;
  const now=actx.currentTime; if(lastPlay[kind]&&now-lastPlay[kind]<0.04) return; lastPlay[kind]=now;
  if(typeof SFX_PLAY==='function') return SFX_PLAY(kind,now);   // 게임 화면은 ui/audio.js 소리 세트 사용
  const g=actx.createGain(); g.gain.value=0.8; g.connect(actx.destination);
  const osc=(type,f1,f2,dur,vol)=>{const o=actx.createOscillator(); o.type=type; o.frequency.setValueAtTime(f1,now); o.frequency.exponentialRampToValueAtTime(f2,now+dur);
    const gg=actx.createGain(); gg.gain.setValueAtTime(vol,now); gg.gain.exponentialRampToValueAtTime(0.0001,now+dur); o.connect(gg); gg.connect(g); o.start(now); o.stop(now+dur);};
  const noise=(dur,vol,freq,type)=>{const n=actx.createBufferSource(); const buf=actx.createBuffer(1,actx.sampleRate*dur,actx.sampleRate); const d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length); n.buffer=buf; const f=actx.createBiquadFilter(); f.type=type||'lowpass'; f.frequency.value=freq;
    const gg=actx.createGain(); gg.gain.value=vol; n.connect(f); f.connect(gg); gg.connect(g); n.start(now);};
  const S={hit:()=>{noise(0.12,0.5,1400); osc('sine',180,60,0.12,0.4);}, bighit:()=>{noise(0.25,0.7,900); osc('sine',120,40,0.3,0.6);},
    parry:()=>{osc('square',1800,1500,0.18,0.08); osc('triangle',2600,2300,0.25,0.1);}, shoot:()=>osc('triangle',900,300,0.08,0.12),
    snipe:()=>{noise(0.18,0.6,2500,'highpass'); osc('square',700,80,0.2,0.15);}, block:()=>osc('square',1400,900,0.08,0.07),
    skill:()=>osc('sawtooth',200,900,0.3,0.08), dash:()=>noise(0.3,0.35,3000), fire:()=>noise(0.25,0.35,1800,'bandpass'),
    place:()=>{osc('square',500,500,0.05,0.08); osc('square',800,800,0.05,0.06);}, boom:()=>{noise(0.6,0.9,500); osc('sine',90,30,0.6,0.7);},
    tick:()=>osc('sine',220,180,0.06,0.06), heal:()=>{osc('sine',660,990,0.25,0.12); osc('sine',990,1320,0.3,0.08);},
    zap:()=>osc('sawtooth',1200,300,0.25,0.07), warp:()=>{osc('sine',300,1600,0.2,0.12); osc('sine',1600,300,0.25,0.08);},
    charm:()=>{osc('triangle',500,700,0.4,0.1); osc('triangle',750,1050,0.4,0.06);}, void:()=>{osc('sine',160,40,0.8,0.4); noise(0.6,0.25,300);},
    splat:()=>{noise(0.2,0.5,700); osc('sine',300,120,0.15,0.2);}, bat:()=>{osc('square',300,900,0.06,0.2); noise(0.15,0.6,2500,'highpass');},
    wall:()=>{noise(0.15,0.6,400); osc('sine',100,40,0.2,0.4);}, shield:()=>osc('triangle',1500,2200,0.2,0.1),
    kill:()=>{osc('sine',300,50,0.5,0.6); noise(0.4,0.5,600);},
    win:()=>[523,659,784,1046].forEach((f,i)=>{const o=actx.createOscillator(); o.type='triangle'; o.frequency.value=f; const gg=actx.createGain();
      gg.gain.setValueAtTime(0.0001,now+i*0.1); gg.gain.linearRampToValueAtTime(0.15,now+i*0.1+0.02); gg.gain.exponentialRampToValueAtTime(0.0001,now+i*0.1+0.4); o.connect(gg); gg.connect(g); o.start(now+i*0.1); o.stop(now+i*0.1+0.45);})};
  (S[kind]||S.hit)();
}

// ---------- 기하 ----------
const W=600,H=600;
function segPointDist(ax,ay,bx,by,px,py){const dx=bx-ax,dy=by-ay; const l=dx*dx+dy*dy; let t=l?((px-ax)*dx+(py-ay)*dy)/l:0; t=Math.max(0,Math.min(1,t));
  const cx=ax+dx*t, cy=ay+dy*t; return {d:Math.hypot(px-cx,py-cy),x:cx,y:cy};}
function segSegDist(s,t){
  const cross=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
  const d1=cross(t.x1,t.y1,t.x2,t.y2,s.x1,s.y1), d2=cross(t.x1,t.y1,t.x2,t.y2,s.x2,s.y2),
        d3=cross(s.x1,s.y1,s.x2,s.y2,t.x1,t.y1), d4=cross(s.x1,s.y1,s.x2,s.y2,t.x2,t.y2);
  if(((d1>0)!==(d2>0))&&((d3>0)!==(d4>0))){const k=d1/(d1-d2); return {d:0,x:s.x1+(s.x2-s.x1)*k,y:s.y1+(s.y2-s.y1)*k};}
  let best={d:1e9}; for(const r of [segPointDist(t.x1,t.y1,t.x2,t.y2,s.x1,s.y1),segPointDist(t.x1,t.y1,t.x2,t.y2,s.x2,s.y2),
    segPointDist(s.x1,s.y1,s.x2,s.y2,t.x1,t.y1),segPointDist(s.x1,s.y1,s.x2,s.y2,t.x2,t.y2)]) if(r.d<best.d) best=r; return best;
}
function toWall(x,y,dx,dy){let m=1e9; if(dx>0) m=Math.min(m,(W-x)/dx); if(dx<0) m=Math.min(m,-x/dx); if(dy>0) m=Math.min(m,(H-y)/dy); if(dy<0) m=Math.min(m,-y/dy); return Math.max(0,m);}
const pick=a=>a[Math.floor(Math.random()*a.length)];

// ---------- 전투 상태 ----------
let balls=[], shots=[], parts=[], texts=[], rings=[], mines=[], fires=[], delayed=[], bigStars=[], homers=[], holes=[], pools=[], cones=[], kicks=[], timeFx=0, slashes=[], masterFx=0, ufx=[], ices=[];
let over=false, winnerText='', winKey='', t=0, uidN=0, teamNames=[], teamSyn=[], teamGold=[], teamHeal=[], teamAssKill=[];
let hitstop=0, slowT=0, slowF=1, slowReady=0, shake=0, cam={x:W/2,y:H/2,z:1,fx:W/2,fy:H/2,fz:1}, speedMul=1;
const pairCd=new Map();

function baseState(){ return {spin:1,cast:0,dash:0,dashSpeed:0,dashKind:'',dashHit:new Set(),dashTarget:null,
  rapid:0,boost:0,reload:0,fireFx:0,spinBoost:0,spinDash:0,uses:0,flash:0,dead:false,trail:[],
  stun:0,root:0,kimchi:0,charm:0,juicy:0,laserUp:0,holeSlow:false,slowUntil:0,launch:0,launchSpd:0,launchHR:null,
  bleed:null,burn:null,dotT:0.5,regenT:1,shield:false,shieldT:0,wallStacks:[],wallMark:null,wallCdT:0,homer:false,breakUntil:0,air:0,harshN:0,inv:0,invNext:0,poisonSlow:false,down:0,rebooted:false,frozen:0,kickBurn:null,
  m:{hpMul:1,atkAdd:0,atkPct:0,cdMul:1,spdMul:1,aspdMul:1,needle:0,brave:0,bleed:false,burn:0,burnAnti:false,knock:0,regen:0,startSkill:false,immune:false,double:false,shield:false,sports:0,harsh:0,invDur:0,steel:false,reboot:false,rush:0}}; }
function makeBall(def,team,x,y,lv){
  const a=Math.random()*Math.PI*2; lv=lv||1;
  return Object.assign(baseState(),{uid:uidN++,def,team,lv,x,y,vx:Math.cos(a),vy:Math.sin(a),r:Math.round(def.r*LV.r[lv-1]),hp:def.hp,maxhp:def.hp,atk:def.atk,
    spd:SPEED[def.spd],range:RANGE[def.range],aspd:ASPD[def.aspd],cdFull:def.cd,wa:a,atkCd:0.5,skillCd:def.cd*(0.4+Math.random()*0.3),
    st:{dmg:0,ff:0,heal:0,hits:0,parry:0,block:0,kills:0}});
}
function makeTurret(owner){
  const p=owner.skillP||scaleP(owner.def.p,owner.lv), d=Object.assign({},TURRET,{hp:p.thp,atk:p.tatk});
  return Object.assign(baseState(),{uid:uidN++,def:d,team:owner.team,owner,x:owner.x,y:owner.y,vx:0,vy:0,r:d.r,hp:d.hp,maxhp:d.hp,atk:d.atk,
    spd:0,range:9999,aspd:1.0,cdFull:1e9,wa:owner.wa,atkCd:0.6,skillCd:1e9,summon:true,static:true,st:owner.st});
}
function makeClone(src){
  const a=Math.random()*Math.PI*2, c=makeBall(src.def,src.team,src.x+Math.cos(a)*src.r*2,src.y+Math.sin(a)*src.r*2);
  Object.assign(c,{hp:src.hp,maxhp:src.hp,atk:src.atk,spd:src.spd,aspd:src.aspd,summon:true,clone:true,owner:src,skillCd:1e9,cdFull:1e9,st:src.st,
    m:Object.assign({},src.m,{shield:false,double:false,startSkill:false})});
  c.x=Math.max(c.r,Math.min(W-c.r,c.x)); c.y=Math.max(c.r,Math.min(H-c.r,c.y)); return c;
}
const jobDefs=j=>BALLS.filter(d=>d.job===j);
// 팀 구성 → 활성 시너지 (같은 공은 한 번만 셈)
function calcSyn(g){
  const ids=[...new Set(g.map(d=>d.id))], defs=ids.map(id=>BY[id]), res={traits:{},jobs:{},count:{}};
  for(const tr in TRAITS){ const n=defs.filter(d=>d.traits.includes(tr)).length; res.count[tr]=n; let k=-1; TRAITS[tr].t.forEach((x,i)=>{ if(n>=x) k=i; }); if(k>=0) res.traits[tr]=k; }
  for(const j in JOBSYN){ const n=defs.filter(d=>d.job===j).length; res.count[j]=n; let k=-1; JOBSYN[j].t.forEach((x,i)=>{ if(n>=x) k=i; });
    if(k>=0) res.jobs[j]=k; }
  return res;
}
function applyMods(b,S){
  const m=b.m, d=b.def, T=S.traits, J=S.jobs, has=tr=>d.traits.includes(tr)&&T[tr]!==undefined;
  if(has('노력')) m.hpMul*=[1.2,1.4,1.6,2.5][T['노력']];
  if(has('용맹')) m.braveProj=[0.2,0.5][T['용맹']];   // 용맹: 받는 투사체 피해 감소 (2026-12-01)
  if(has('바늘')) m.needle=[2,2.5,3][T['바늘']];
  if(has('흡수')) m.drain=0.4;   // 흡수: 준 피해의 40% 회복
  if(T['인내']!==undefined) m.cdMul*=0.6;   // 인내 4: 모든 아군 볼 쿨타임 -40% (2026-12-01 추가 패치)
  if(has('풀')) m.regen=[0.01,0.03,0.05][T['풀']];   // 초당 최대 체력 비율
  if(has('저격')){ m.aspdMul*=[1.35,1.5,1.7,3.0][T['저격']]; m.knock=[8,14,22,32][T['저격']]; }   // 2026-11-30 실전 약함(45/37%) → 공속 +20/30/45 → +35/50/70% (8은 그대로)
  if(has('즉발')) m.startSkill=true;
  if(has('가혹')) m.harsh=HARSH_LIMIT[T['가혹']];   // 가혹: 이 횟수만큼 스킬을 쓰면 즉사
  if(has('돌진')){ m.spdMul*=[1.3,2.0][T['돌진']]; m.rushGuard=[0.3,0.9][T['돌진']]; }   // 돌진: 이동속도 + 스킬 뒤 5초 피해 감소 (2026-12-01)
  if(has('화염')){ m.burn=[0.01,0.02,0.05][T['화염']]; m.burnAnti=false; }   // 초당 대상 최대 체력 비율 (회복 감소는 무자비로 옮김)
  if(has('무자비')) m.grim=[0.5,0.9][T['무자비']];
  if(has('기계')) m.reboot=[0.3,0.7][T['기계']];   // 재부팅 체력 비율
  if(has('강철')){ m.steel=true; if(T['강철']===1) m.immune=true; }
  if(J.farmer!==undefined&&d.job==='farmer') m.hpMul*=[1.3,1.9][J.farmer];   // 농부: 농부 볼 체력
  if(J.knight!==undefined&&d.job==='knight'){ m.atkPct+=[0.3,0.5,0.7][J.knight]; m.hpMul*=[1.3,1.5,1.7][J.knight]; }
  if(J.engineer!==undefined&&d.job==='engineer') m.double=J.engineer+1;   // 추가로 쓰는 횟수 (3: 1번 더, 5: 2번 더)
  if(J.sports!==undefined&&d.job==='sports') m.sports=J.sports+1;
  for(const a of (d.aug||[])){ if(a==='atk') m.atkPct+=0.4; else if(a==='hp') m.hpMul*=1.5; else if(a==='cd') m.cdMul*=0.7; else if(a==='aspd') m.aspdMul*=1.4; else if(a==='guard') m.augGuard=(m.augGuard||0)+0.2; else if(a==='skill') m.skillAmp=(m.skillAmp||1)*1.4; else if(a==='spd'){ m.spdMul*=1.3; m.hpMul*=1.2; } }   // 증강 (게임에서 볼마다 붙임, 2026-12-01)
  const L=(b.lv||1)-1; b.maxhp=b.hp=Math.round((d.hpLv?d.hpLv[L]:d.hp*LV.hp[L])*m.hpMul); b.atk=Math.round(d.atk*LV.atk[L]*(1+m.atkPct))+m.atkAdd; b.cdFull=d.id==='contrabass'?d.cd:(d.cdLv?d.cdLv[L]:d.cd)*m.cdMul;   /* 콘트라베이스: 쿨 18 고정 (2026-12-02) */ b.spd*=m.spdMul; b.aspd*=m.aspdMul;
  b.skillCd=m.startSkill?0:b.cdFull*(0.4+Math.random()*0.3); if(m.shield) b.shield=true;
}
// lvs: 팀별 레벨 (숫자, 또는 팀 안의 공마다 배열). 없으면 화면의 레벨 선택 사용
function teamLv(lvs,ti,k){ const v=lvs?lvs[ti]:HOOK.lv(ti); return Array.isArray(v)?(v[k]||1):(v||1); }
function setup(groups,lvs,pos){   // pos: 팀별·공별 시작 위치 [{x,y}] (없으면 원형 배치)
  balls=[]; shots=[]; parts=[]; texts=[]; rings=[]; mines=[]; fires=[]; delayed=[]; bigStars=[]; homers=[]; holes=[]; pools=[]; cones=[]; kicks=[]; timeFx=0; slashes=[]; masterFx=0; ufx=[]; ices=[]; arenaEv=null;
  over=false; winnerText=''; winKey=''; t=0; pairCd.clear(); if(MAP){ MAP.zapK=0; MAP.rT=0; MAP.zapFx=0; }
  hitstop=0; slowT=0; slowF=1; slowReady=0; shake=0; cam={x:W/2,y:H/2,z:1,fx:W/2,fy:H/2,fz:1};
  groups=groups||HOOK.lineup(); const flat=[];
  groups.forEach((g,ti)=>g.forEach((d,k)=>flat.push([d,ti,teamLv(lvs,ti,k),k])));
  const N=flat.length, R=N>14?245:215;
  flat.forEach(([d,ti,lv,k],i)=>{const pp=pos&&pos[ti]&&pos[ti][k]; const ang=Math.PI/2+(i+0.5)*2*Math.PI/N;
    balls.push(makeBall(d,ti,pp?pp.x:W/2+Math.cos(ang)*R,pp?pp.y:H/2+Math.sin(ang)*R,lv));});
  const synOn=HOOK.synOn();
  teamSyn=groups.map((g,i)=>{ let S=synOn?calcSyn(g):{traits:{},jobs:{},count:{}}; if(HOOK.synMod) S=HOOK.synMod(i,S)||S; return S; }); teamGold=groups.map(()=>0); teamHeal=groups.map(()=>0); teamAssKill=groups.map(()=>false);
  for(const b of balls) applyMods(b,teamSyn[b.team]);
  // 큰 팀: Ⅳ·Ⅴ 능력치 보너스
  groups.forEach((g,ti)=>{ if(g.length<BIGTEAM_N) return; for(const b of balls) if(b.team===ti&&b.def.grade>=4){ b.maxhp=b.hp=Math.round(b.maxhp*(1+BIGTEAM_BONUS)); b.atk=Math.round(b.atk*(1+BIGTEAM_BONUS)); } });
  // 요리사 4: 요리의 대가 소환
  groups.forEach((g,ti)=>{ if(teamSyn[ti].jobs.chef===undefined) return; const mates=balls.filter(b=>b.team===ti);
    const cx=mates.reduce((s,b)=>s+b.x,0)/mates.length, cy=mates.reduce((s,b)=>s+b.y,0)/mates.length;
    const mlv=Math.max(...mates.filter(b=>b.def.job==='chef').map(b=>b.lv));   // 요리의 대가 레벨 = 팀의 가장 높은 요리사 레벨
    const mb=makeBall(MASTER,ti,cx+(W/2-cx)*0.25,cy+(H/2-cy)*0.25,mlv); mb.isMaster=true; mb.cdFull=MASTER.cd; mb.skillCd=MASTER.cd*(0.4+Math.random()*0.3);
    mb.maxhp=mb.hp=Math.round(MASTER.hp*LV.hp[mlv-1]); mb.atk=Math.round(MASTER.atk*LV.atk[mlv-1]); balls.push(mb); });
  // 초능력자 1: 무작위 초능력자 1개가 2초 무적 (10초마다)
  teamSyn.forEach((S,ti)=>{ if(S.jobs.psychic===undefined) return; const k=[1.4,2.0][S.jobs.psychic];   // 5단계 +60→+120% (작성자 2026-11-30)   // 초능력자 3/5: 적 스킬 쿨타임 +30/60%   // 초능력자 3단계 +50→+35% (2026-11-30 실전 75%), 5단계 +120%
    for(const b of balls) if(b.team!==ti&&b.cdFull<1e8){ b.cdFull*=k; if(b.skillCd>0) b.skillCd*=k; } });
  const names=groups.map(g=>g.length===1?g[0].name:(new Set(g.map(d=>d.job)).size===1?JOBS[g[0].job]:'팀'));
  teamNames=names.map((n,i)=>names.indexOf(n)!==names.lastIndexOf(n)?n+' ('+TEAM_NAME[i%8]+')':n);
  if(!batching&&HOOK.onSetup) HOOK.onSetup();
}
const isFfa=()=>HOOK.ffa();
const hostile=(a,b)=>a!==b&&(a.team!==b.team||a.charm>0);
const alive=()=>balls.filter(b=>!b.dead);
const targetable=o=>!o.dead&&!(o.air>0)&&!(o.down>0);
const enemies=b=>balls.filter(o=>targetable(o)&&hostile(b,o));
const realEnemies=b=>balls.filter(o=>targetable(o)&&!o.summon&&hostile(b,o));
const realTeams=()=>new Set(balls.filter(b=>!b.dead&&!b.summon).map(b=>b.team));
function nearest(b,realOnly){let best=null,bd=1e9,tb=null,td=TAUNT_R; for(const o of (realOnly?realEnemies(b):enemies(b))){const d=Math.hypot(o.x-b.x,o.y-b.y); if(d<bd){bd=d;best=o;} if(o.def.id==='scarecrow'&&d<td){td=d;tb=o;}} return tb||best;}
const TAUNT_R=200;   // 허수아비: 이 거리 안의 적은 허수아비를 먼저 노림
function teamColor(b){return isFfa()?(b.owner||b).def.color:TEAM_COL[b.team%8];}
const lowHp=b=>b.hp<=b.maxhp*0.5;
const braveOn=b=>b.m.brave&&b.hp<=b.maxhp*0.75;   // 용맹 발동: 체력 75% 이하 (2026-11-30 60→75)
function atkOf(b){ let a=b.atk+(b.laserUp>0?(b.skillP||b.def.p).add||10:0);
  if(braveOn(b)) a*=b.m.brave===1?1.6:2.1;
  return a; }
const canCC=b=>!b.m.immune&&!(b.holyT>t);

function weaponSeg(b){
  const ty=b.def.type;
  if(ty==='저격'||ty==='방사'||b.dead||b.static||b.air>0||b.neutral||b.down>0||b.axeOut) return null;   // 도끼를 던진 동안은 근접 공격 없음
  const c=Math.cos(b.wa), s=Math.sin(b.wa);
  if(b.def.id==='laser'){ const L=toWall(b.x,b.y,c,s); return {x1:b.x+c*b.r,y1:b.y+s*b.r,x2:b.x+c*L,y2:b.y+s*L,th:b.laserUp>0?16:5,laser:true}; }
  const len = b.def.id==='lancer' ? b.range+18 : b.range;
  return {x1:b.x+c*b.r*0.5,y1:b.y+s*b.r*0.5,x2:b.x+c*(b.r+len),y2:b.y+s*(b.r+len),th:(ty==='회전'||b.spinDash>0)?7:5};
}

function text(x,y,s,col,size){ if(batching) return; texts.push({x,y,s,col,size:size||14,life:0.8});}
function sparks(x,y,col,n){ if(batching) return; for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2, v=120+Math.random()*260; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:0.25+Math.random()*0.25,col});}}

// o: {big, origin, noKnock, small, dot, basic}
function deal(tgt,amt,src,o){
  o=o||{}; if(tgt.dead||tgt.air>0||tgt.down>0) return;
  const ally=tgt.team===src.team;
  if(tgt.inv>0){ if(!o.dot&&!batching&&Math.random()<0.5) text(tgt.x,tgt.y-tgt.r-8,'무적','#ffe066',12); return; }   // 초능력자 무적
  if(tgt.shield&&!o.dot){ tgt.shield=false; tgt.shieldT=10; text(tgt.x,tgt.y-tgt.r-8,'보호막!','#74c0fc',14); sparks(tgt.x,tgt.y,'#74c0fc',10); sfx('shield'); return; }
  if(!ally&&!o.dot&&src.m.needle&&tgt.hp<=tgt.maxhp*0.6) amt*=src.m.needle;   // 바늘: 60% 이하
  if(arenaEv&&arenaEv.kind==='frenzy'&&src.team>=0) amt*=1.3;   // 광란
  if(braveOn(tgt)) amt*=tgt.m.brave===1?0.85:0.7;   // 용맹: 받는 피해 감소
  if(src.ampT>t&&!o.basic&&!o.dot) amt*=src.ampMul||1;   // 암살자 7: 처치 뒤 다음 스킬 피해 ×2.5
  if(src.fuseAmpT>t&&!o.dot) amt*=1.5;   // 퓨전 와사비스텝
  if(src.m&&src.m.skillAmp&&!o.basic&&!o.dot) amt*=src.m.skillAmp;   // 증강: 스킬 피해
  if(tgt.m&&tgt.m.augGuard) amt*=1-Math.min(0.6,tgt.m.augGuard);   // 증강: 받는 피해 감소
  if(o.proj&&tgt.m.braveProj) amt*=1-tgt.m.braveProj;   // 용맹
  if(tgt.guardT>t&&tgt.m.rushGuard) amt*=1-tgt.m.rushGuard;   // 돌진: 스킬 뒤 5초 피해 감소
  if(o.proj&&tgt.m.steel) amt*=0.7;   // 강철: 투사체 피해 -30% (2026-11-30 15→30)
  if(tgt.frozen>0&&tgt.frozenBy!==tgt.team&&src.team===tgt.frozenBy) amt*=TIME_AMP;   // 타임볼: 멈춘 적은 받는 피해 +40%
  if(!ally&&src.def&&src.def.job==='musician'&&teamSyn[src.team]&&teamSyn[src.team].jobs.musician!==undefined) amt*=MUSIC_DMG[teamSyn[src.team].jobs.musician];   // 뮤지션 3·5: 적 피해 1.5·2배
  if(ally&&src.charm>0&&src.charmAmp>1) amt*=src.charmAmp;   // 최면 Lv.3: 홀린 공이 아군에게 1.5배
  tgt.hp-=amt; tgt.flash=0.1;
  if(!batching&&!o.dot&&!ally) hitFx(tgt,src,amt);   // 피격 충격 연출 (흔들림·찌그러짐·충격파)
  const fs=teamSyn[src.team]&&teamSyn[src.team].traits['공포'], fear=!ally&&!o.dot&&fs!==undefined&&(fs===1||(src.def&&src.def.traits&&src.def.traits.includes('공포')));   // 공포 2: 공포 볼만 / 4: 모든 아군
  if(fear&&src.uid!==undefined&&!src.fearUsed&&!tgt.neutral&&!tgt.static&&tgt.hp>0){ src.fearUsed=true; if(canCC(tgt)){ stunBall(tgt,1.5); text(tgt.x,tgt.y-tgt.r-40,'😱 공포!','#b197fc',15); } }   // 공포: 아군 볼마다 첫 공격이 1.5초 기절
  if(ally) src.st.ff+=amt; else { src.st.dmg+=amt; if(!o.dot) src.st.hits++; }
  text(tgt.x+(Math.random()-0.5)*16,tgt.y-tgt.r-6,Math.round(amt),ally?'#ff9f43':o.dot?(o.dot==='burn'?'#ff922b':'#e03131'):(o.big?'#ffd23f':'#fff'),o.big?22:(o.small||o.dot?12:15));
  if(!o.dot){ shake=Math.max(shake,Math.min(10,amt*0.25)); if(amt>=20) hitstop=Math.max(hitstop,0.06); sparks(tgt.x,tgt.y,'#ffffff',o.big?14:(o.small?2:6)); sfx(o.big?'bighit':'hit'); }
  if(!o.noKnock&&!o.dot&&!tgt.static&&!tgt.stun&&!(tgt.launch>0)&&!tgt.m.steel){ const ox=o.origin?o.origin.x:src.x, oy=o.origin?o.origin.y:src.y;   // 강철: 넉백 면역
    const dx=tgt.x-ox, dy=tgt.y-oy, d=Math.hypot(dx,dy); if(d>0.5){
      if(!(o.proj&&(tgt.def.type==='근접'||tgt.def.type==='회전'))){ tgt.vx=dx/d; tgt.vy=dy/d; }   // 근접·회전 볼은 투사체에 맞아도 가던 방향 유지 (밀리기만)
      if(o.basic&&src.m.knock&&!ally){ tgt.x+=dx/d*src.m.knock; tgt.y+=dy/d*src.m.knock; } } }
  if(!ally&&!o.dot){
    if(src.m.drain&&!src.dead&&!tgt.neutral) heal(src,amt*src.m.drain,src,true);   // 흡수
    if(src.m.burn){ tgt.burn={dps:tgt.maxhp*src.m.burn,until:t+5,src,anti:src.m.burnAnti}; }
    if(src.m.grim&&!(tgt.healCut&&tgt.healCut.until>t&&tgt.healCut.pct>src.m.grim)) tgt.healCut={pct:src.m.grim,until:t+4};   // 무자비: 치유 감소
    if(src.m.sports) tgt.wallMark={src,until:t+1.2,pct:SPORTS_PCT[src.m.sports-1]};   // 스포츠단: 친 적이 벽에 부딪히면 % 피해
  }
  if(!tgt.summon&&amt>=tgt.maxhp*0.3&&t>=slowReady){ triggerSlow(tgt,0.5,0.3); slowReady=t+2; }
  if(tgt.hp<=0) kill(tgt,ally?null:src);
}
function heal(tgt,amt,src,quiet,grow){
  if(tgt.dead) return; if(tgt.juicy>0) amt*=tgt.juicyMul||1.5; if(tgt.burn&&tgt.burn.anti&&tgt.burn.until>t) amt*=0.5; if(tgt.healCut&&tgt.healCut.until>t) amt*=1-tgt.healCut.pct;
  const mu=teamSyn[src.team]&&teamSyn[src.team].jobs.musician;   // 뮤지션 3: 40% 미만 2배 / 5: 99% 미만 2.5배
  if(src.def.job==='musician'&&tgt.team===src.team&&mu!==undefined) amt*=mu===1?2.5:2;   // 뮤지션 3·5: 회복 2·2.5배 (2026-12-01 조건 삭제)
  let real;
  if(grow&&!tgt.summon){ tgt.maxhp+=amt; tgt.hp+=amt; real=amt; }   // 허수아비 Lv.3 대풍년
  else { real=Math.min(amt,tgt.maxhp-tgt.hp); if(real<=0) return; tgt.hp+=real; }
  if(tgt.team===src.team){ src.st.heal+=real; if(teamHeal[src.team]!==undefined) teamHeal[src.team]+=real; }
  if(quiet===true) return;
  if(quiet==='soft'){ if(real>=1) text(tgt.x+tgt.r*0.6,tgt.y-tgt.r,'+'+Math.round(real),'#8ce99a',11); return; }
  text(tgt.x+(Math.random()-0.5)*16,tgt.y-tgt.r-6,'+'+Math.round(real),tgt.team===src.team?'#69db7c':'#b2f2bb',tgt.team===src.team?16:12);
  if(!batching) for(let i=0;i<5;i++) parts.push({x:tgt.x+(Math.random()-0.5)*tgt.r*1.5,y:tgt.y+tgt.r*0.5,vx:0,vy:-60-Math.random()*60,life:0.5,col:'#69db7c'});
  sfx('heal');
}
function kill(tgt,src,label){
  if(tgt.m&&tgt.m.reboot&&!tgt.rebooted&&!tgt.summon&&!tgt.neutral){ tgt.rebooted=true; tgt.hp=1; tgt.down=1.5; tgt.stun=0; tgt.cast=0; tgt.dash=0; tgt.burn=null; tgt.bleed=null;   // 기계: 재부팅
    text(tgt.x,tgt.y-tgt.r-20,'재부팅 중…','#adb5bd',15); sfx('warp'); return; }
  tgt.hp=0; tgt.dead=true; sfx('kill');
  if(tgt.neutral&&arenaEv){ arenaEv.goldBy=src&&src.team>=0?src.team:null; text(tgt.x,tgt.y-30,src&&src.team>=0?'황금볼! +3골드':'황금볼 소멸','#ffd43b',20); }
  if(src){ src.st.kills++; const S=teamSyn[src.team]; const kb=src.owner||src; if(S&&S.jobs.assassin!==undefined&&!tgt.summon&&!tgt.neutral&&kb.def&&kb.def.job==='assassin'&&!kb.dead){ const tr=S.jobs.assassin; kb.skillCd*=tr===1?0.1:0.3; if(tr===1) kb.nextAmp=2.5; text(kb.x,kb.y-kb.r-44,tr===1?'처치! 쿨 -90% · 다음 스킬 ×2.5':'처치! 쿨 -70%','#b197fc',13); }
    if(src.def.id==='reaper'&&src.lv===3&&!src.clone&&!src.dead){ src.hp=src.maxhp; src.atkCd=0; text(src.x,src.y-src.r-40,'영혼 수확!','#c9c9d9',18); if(!batching) rings.push({x:src.x,y:src.y,r:src.r,max:src.r*2.4,life:0.4,col:'#c9c9d9'}); } }   // 사신 Lv.3
  sparks(tgt.x,tgt.y,tgt.def.color,tgt.summon?16:40); if(!batching) rings.push({x:tgt.x,y:tgt.y,r:tgt.r,max:tgt.r*4,life:0.5,col:tgt.def.color});
  text(tgt.x,tgt.y,label||(tgt.summon?'파괴!':'처치!'),'#ff5470',tgt.summon?16:22);
  if(!tgt.summon&&realTeams().size<=1) triggerSlow(tgt,1.2,0.25);
}
function selfHurt(b,amt){
  b.hp-=amt; text(b.x+12,b.y-b.r-4,'-'+amt,'#a78bfa',12); sfx('tick');
  if(!batching) for(let i=0;i<3;i++) parts.push({x:b.x,y:b.y,vx:(Math.random()-0.5)*60,vy:-40-Math.random()*60,life:0.5,col:'#6d5a8a'});
  if(b.hp<=0) kill(b,null,'소멸…');
}
function stunBall(b,dur){ if(!canCC(b)){ text(b.x,b.y-b.r-24,'면역','#adb5bd',12); return; } b.stun=Math.max(b.stun,dur); b.cast=0; b.dash=0; text(b.x,b.y-b.r-24,'기절','#ffd23f',14); }
function launchBall(b,dx,dy,spd,dur,hr){ if(b.static||b.dead) return; if(b.m.steel){ text(b.x,b.y-b.r-24,'강철','#adb5bd',12); return; } const d=Math.hypot(dx,dy)||1; b.vx=dx/d; b.vy=dy/d; b.launch=dur; b.launchSpd=spd; b.launchHR=hr||null; b.dash=0; b.cast=0; }
function triggerSlow(focus,dur,f){ if(batching) return; slowT=Math.max(slowT,dur); slowF=Math.min(slowF,f); cam.fx=focus.x; cam.fy=focus.y; cam.fz=1.3;}

function parry(a,b,pt){
  sparks(pt.x,pt.y,'#ffd23f',12); sfx('parry'); text(pt.x,pt.y-10,'챙!','#ffd23f',13);
  a.st.parry++; b.st.parry++;
  if(a.def.type==='회전') a.spin*=-1; if(b.def.type==='회전') b.spin*=-1;
  const dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy)||1;
  if(!(a.dash>0)&&!a.static){a.vx=-dx/d; a.vy=-dy/d;} if(!(b.dash>0)&&!b.static){b.vx=dx/d; b.vy=dy/d;}
}

// ---------- 스킬 ----------
const CAST={bigsword:0.3,archer:0.15,spear:0.45,flame:0.5,shuriken:0.3,lancer:0.6,dagger:0.25,japanese:0.15,turretball:0.3,mine:0.2,cyber:0.2,
  watermelon:0.2,durian:0.2,apple:0.2,mango:0.35,chinese:0.4,laser:0.2,korean:0.3,thunder:0.3,copy:0.25,doom:0.5,bowling:0.4,baseball:0.15,golf:0.2,axe:0.25,pumpkin:0.3,billiards:0.35,basketball:0.25,
  poison:0.3,killer:0.25,judge:0.3,scarecrow:0.4,violin:0.1,horn:0.35,viola:0.2,cello:0.3,contrabass:0.6,time:0.4,soccer:0.25,napalm:0.45,master:0.3,paladin:0.2,titan:0.7,dragon:0.5,ice:0.3};
// 대상 고르기 (false = 쓸 대상 없음)
function pickTargets(b,d){
  switch(d.id){
    case 'spear': case 'flame': case 'shuriken': case 'bowling': { const e=nearest(b,true); if(!e) return false; b.castDir=Math.atan2(e.y-b.y,e.x-b.x); if(d.id==='flame') b.flameTgt=e; return true; }
    case 'lancer': { const es=realEnemies(b); if(!es.length) return false; b.dashTarget=es.sort((x,y)=>x.hp-y.hp)[0]; return true; }
    case 'dagger': case 'japanese': { const e=nearest(b,true); if(!e) return false; b.dashTarget=e; return true; }
    case 'korean': { const es=realEnemies(b).filter(o=>o.team!==b.team); if(!es.length) return false; b.dashTarget=pick(es); return true; }
    case 'thunder': { const es=realEnemies(b).filter(o=>o.team!==b.team); if(!es.length) return false; b.dashTarget=es.sort((x,y)=>((y.def.grade||1)-(x.def.grade||1))||((y.lv||1)-(x.lv||1))||(y.maxhp-x.maxhp))[0]; return true; }   // 천벌: 등급 → 성급 → 최대 체력 순으로 가장 높은 적
    case 'basketball': { const es=realEnemies(b); if(!es.length) return false; b.dashTarget=es.sort((x,y)=>y.hp-x.hp)[0]; return true; }
    case 'napalm': { const es=realEnemies(b); if(!es.length) return false; const near=o=>es.filter(x=>Math.hypot(x.x-o.x,x.y-o.y)<110).length; b.dashTarget=es.sort((x,y)=>near(y)-near(x))[0]; return true; }   // 적이 가장 몰린 곳
    case 'ice': { const es=realEnemies(b).filter(o=>o.team!==b.team); if(!es.length) return false; const cc=es.filter(o=>canCC(o)); b.dashTarget=pick(cc.length?cc:es); return true; }
    case 'dragon': { const e=nearest(b,true); if(!e) return false; b.castDir=Math.atan2(e.y-b.y,e.x-b.x); return true; }
    case 'killer': { const es=realEnemies(b); if(!es.length) return false; b.dashTarget=es.sort((x,y)=>x.hp-y.hp)[0]; return true; }
    case 'poison': { const es=realEnemies(b); if(!es.length) return false; b.dashTarget=pick(es); return true; }
    case 'horn': case 'cello': case 'violin': case 'soccer': case 'golf': case 'axe': { const e=nearest(b,true); if(!e) return false; b.castDir=Math.atan2(e.y-b.y,e.x-b.x); return true; }
  }
  return true;
}
function startSkill(b){
  const d=b.def;
  if(d.id==='reaper'){ selfHurt(b,2); b.skillCd=b.cdFull; return; }   // 2026-11-30 작성자: 1→2, Ⅱ→Ⅲ (로우 리스크 하이 리턴)
  if(d.id==='sniper'){ b.reload=2; b.skillCd=b.cdFull; text(b.x,b.y-b.r-26,'장전…',d.color,15); sfx('place'); return; }
  if(!pickTargets(b,d)) return;
  b.cast=CAST[d.id]||0.2; b.skillDef=d;
  text(b.x,b.y-b.r-26,d.skill+'!',d.color,16); sfx('skill');
}
// ---------- Ⅴ레벨 연출 (작성자 요청: 잠깐 주목 후 전황을 바꾸는 화려한 이펙트) ----------
const ULT_COL={judge:'#ffe8a3',doom:'#9775fa',killer:'#ff3b3b',scarecrow:'#ffd43b',contrabass:'#f2c14e',napalm:'#ff6b1a',master:'#fff5e6'};
function ultFx(b,d){ const col=ULT_COL[d.id]||'#ff4d8d';
  triggerSlow(b,0.55,0.3); shake=Math.max(shake,8);
  ufx.push({kind:'spot',x:b.x,y:b.y,b,life:0.9,max:0.9,col,name:d.skill,team:b.team});
  ufx.push({kind:'flash',life:0.3,max:0.3,col});
  if(d.id==='doom'){ for(let k=0;k<3;k++) rings.push({x:b.x,y:b.y,r:b.r,max:260+k*90,life:0.6+k*0.15,col:'#9775fa'}); ufx.push({kind:'vortex',x:b.x,y:b.y,life:1.2,max:1.2,col}); }
  if(d.id==='scarecrow'){ ufx.push({kind:'rain',life:1.0,max:1.0,col:'#ffe066'}); rings.push({x:b.x,y:b.y,r:b.r,max:320,life:0.7,col:'#ffd43b',fill:true}); }
  if(d.id==='contrabass'){ for(let k=0;k<5;k++) rings.push({x:b.x,y:b.y,r:b.r+k*30,max:260+k*60,life:0.5+k*0.12,col:k%2?'#f2c14e':'#ffa94d'});
    for(let k=0;k<14;k++){ const a=Math.random()*Math.PI*2; texts.push({x:b.x+Math.cos(a)*30,y:b.y+Math.sin(a)*30,s:k%2?'♪':'♫',col:'#f2c14e',size:18+Math.random()*10,life:1.1}); } }
  if(d.id==='killer'){ ufx.push({kind:'redline',x:b.x,y:b.y,b,life:0.8,max:0.8}); }
  if(d.id==='napalm'){ ufx.push({kind:'bombs',life:0.5,max:0.5,b}); }
}
// d = 사용할 스킬 정의 (요리의 대가는 다른 요리사 스킬을 따라 씀), echo = 엔지니어 두 번째 / 대가 따라하기
function execSkill(b,d,echo){
  d=d||b.def; const p=scaleP(d.p,b.lv), wild=b.charm>0, lv3=b.lv===3&&!b.isMaster&&d===b.def; b.skillP=p; b.skillDef=d;
  // 가혹: 직접 쓴 스킬만 셈 (엔지니어 두 번째·피날레·따라 하기는 안 셈). 스킬이 끝난 뒤 즉사
  if(!echo&&b.m.rushGuard&&d===b.def){ b.guardT=t+5; if(!batching) text(b.x,b.y-b.r-34,'돌진 방어','#fd7e14',12); }
  if(!echo&&b.nextAmp&&d===b.def){ b.ampT=t+3; b.ampMul=b.nextAmp; b.nextAmp=0; }
  if(!echo&&b.m.harsh&&d===b.def){ b.harshN++; if(b.harshN>=b.m.harsh) delayed.push({kind:'harsh',t:0.45,b}); }
  if(!echo&&!batching&&(d.grade===5||b.isMaster)&&(d===b.def)) ultFx(b,d);   // Ⅴ·요리의 대가: 주목 + 화려한 연출
  switch(d.id){
    case 'bigsword': { const R=b.r+RANGE[d.range]+10; if(!batching) rings.push({x:b.x,y:b.y,r:R*0.4,max:R,life:0.35,col:'#cfe3ff',fill:true}); b.spinBoost=0.5;
      for(const e of enemies(b)) if(Math.hypot(e.x-b.x,e.y-b.y)<R+e.r) deal(e,p.dmg,b,{big:true}); break; }
    case 'spear': b.vx=Math.cos(b.castDir); b.vy=Math.sin(b.castDir); b.dash=0.45; b.dashSpeed=700; b.dashKind='spear'; b.dashHit=new Set(); sfx('dash'); break;
    case 'bowling': b.vx=Math.cos(b.castDir); b.vy=Math.sin(b.castDir); b.dash=0.65; b.dashSpeed=620; b.dashKind='bowl'; b.dashHit=new Set(); sfx('dash'); break;
    case 'archer': b.rapid=p.dur; b.rapidMul=p.mul; if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:b.r*2.2,life:0.3,col:'#6cc76a'}); break;
    case 'lancer': case 'dagger': case 'japanese': { const tg=b.dashTarget; if(!tg||tg.dead) return; const dx=tg.x-b.x, dy=tg.y-b.y, dd=Math.hypot(dx,dy)||1;
      b.vx=dx/dd; b.vy=dy/dd; b.dashHit=new Set(); b.dashKind=d.id; sfx('dash');
      if(d.id==='lancer'){b.dash=0.9; b.dashSpeed=1500;} else if(d.id==='dagger'){b.dash=0.6; b.dashSpeed=900;}
      else { b.dash=0.25; b.dashSpeed=650; b.spinDash=0.45; if(b.def.id==='fusion') b.fuseAmpT=t+0.8; } break; }   // 퓨전이 따라 쓴 와사비스텝: 피해 1.5배
    case 'shuriken': for(const off of (lv3?[-0.45,0,0.45]:[0])){ const a=b.castDir+off;   // Lv.3 표창 폭풍: 3개
        bigStars.push({x:b.x,y:b.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:44,life:p.dur,rot:0,owner:b,team:b.team,wild,hitT:new Map(),dps:p.dps}); }
      if(lv3) text(b.x,b.y-b.r-40,'표창 폭풍!','#ff7ad9',18); sfx('dash'); break;
    case 'turretball': balls.push(makeTurret(b)); sfx('place'); break;
    case 'mine': mines.push({x:b.x,y:b.y,arm:0.6,owner:b,team:b.team,dmg:p.dmg}); sfx('place'); break;
    case 'cyber': b.boost=echo&&b.boost>0?b.boost+p.dur:p.dur; b.boostMul=p.mul; sfx('dash'); if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:b.r*2.4,life:0.3,col:'#4fd1e8'}); break;
    case 'flame': { if(!echo) b.flameFirst=b.flameTgt;
      if(echo){ // 엔지니어 3: 두 번째 불길은 첫 불길과 다른 적에게
        const es=realEnemies(b).filter(o=>o!==b.flameFirst).sort((x,y)=>Math.hypot(x.x-b.x,x.y-b.y)-Math.hypot(y.x-b.x,y.y-b.y)); const e=es[0]||nearest(b,true); if(e) b.castDir=Math.atan2(e.y-b.y,e.x-b.x); }
      // 화염 시너지 단계에 따라 불길 강화 (1개=기본, 3개=+40%·1.5초, 5개=+80%·3초·두껍게)
      const ft=(teamSyn[b.team]&&teamSyn[b.team].traits['화염'])||0, fm=1+0.6*ft, fdur=p.dur+[0,2,4][ft], fw=ft>=2?42:30;   // 2026-11-30: 1줄로 되돌리고 폭 22→30
      if(ft>0&&!echo) text(b.x,b.y-b.r-54,ft>=2?'연료 폭발!':'연료 공급!','#ff922b',15);
      const dirs=[b.castDir]; if(lv3) for(let k=1;k<4;k++) dirs.push(b.castDir+k*Math.PI/2);   // 작성자: 2줄→1줄, Lv.3 지옥불은 십자   // 부채꼴 2줄 (2026-11-30), Lv.3 지옥불: + 나머지 3방향
      for(const a of dirs){ const dx=Math.cos(a), dy=Math.sin(a), L=Math.min(FLAME_LEN,toWall(b.x,b.y,dx,dy));
        fires.push({x1:b.x,y1:b.y,x2:b.x+dx*L,y2:b.y+dy*L,w:fw,life:fdur,tick:0,owner:b,team:b.team,wild,dps:p.dps*fm}); }
      if(lv3) text(b.x,b.y-b.r-40,'지옥불!','#ff6a2a',18); sfx('fire'); break; }
    case 'apple': { const hurt=balls.filter(o=>!o.dead&&!o.summon&&o!==b&&o.team===b.team&&o.hp<o.maxhp);
      if(!hurt.length){ heal(b,p.heal,b); break; }
      for(const o of hurt) homers.push({kind:'apple',x:b.x,y:b.y,tgt:o,spd:650,src:b,amt:p.heal}); sfx('shoot'); break; }
    case 'mango': { const R=170; if(!batching){ rings.push({x:b.x,y:b.y,r:b.r,max:R,life:0.5,col:'#ffd43b',fill:true}); rings.push({x:b.x,y:b.y,r:b.r,max:R,life:0.5,col:'#ffb627'}); }
      for(const o of alive()) if(!o.summon&&Math.hypot(o.x-b.x,o.y-b.y)<R+o.r) { const amt=o.team===b.team?p.ally:p.enemy; if(amt>0) heal(o,amt,b); } break; }
    case 'watermelon': b.juicy=p.dur; b.juicyMul=p.mul; if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:b.r*2.2,life:0.3,col:'#ff6b81'}); break;
    case 'durian': { const amt=Math.floor(b.hp*p.pct); if(amt<=0) break; b.hp-=amt; b.atk+=amt; text(b.x,b.y-b.r-40,'공격력 +'+amt+' → '+b.atk,'#e9d66b',15);
      if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:b.r*1.8,life:0.3,col:'#e9d66b'}); break; }
    case 'chinese': { const R=(b.r+RANGE[d.range]+25)*(b.def.id==='fusion'?1.5:1); sfx('boom'); shake=Math.max(shake,8);   // 퓨전이 따라 쓰면 범위·지속 1.5배 (2026-12-01)
      if(!batching){ rings.push({x:b.x,y:b.y,r:b.r,max:R,life:0.4,col:'#ffd8a8',fill:true}); rings.push({x:b.x,y:b.y,r:b.r,max:R,life:0.45,col:'#c92a2a'}); }
      for(const e of enemies(b)) if(Math.hypot(e.x-b.x,e.y-b.y)<R+e.r){ deal(e,p.dmg,b,{big:true}); if(!e.dead) stunBall(e,p.stun); } break; }
    case 'korean': { const tg=b.dashTarget; if(!tg||tg.dead) return; homers.push({kind:'kimchi',x:b.x,y:b.y,tgt:tg,spd:600,src:b,dur:p.dur*(b.def.id==='fusion'?1.5:1)}); sfx('shoot'); break; }   // 퓨전이 따라 쓰면 범위·지속 1.5배 (2026-12-01)
    case 'laser': b.laserUp=p.dur; sfx('zap'); break;
    case 'thunder': { const tg=b.dashTarget; if(!tg||tg.dead) return; const tgs=[tg];   // 2026-12-02 작성자: 천벌 = 등급 × 30 피해 + 1초 기절
      if(lv3){ const nx=realEnemies(b).filter(o=>o.team!==b.team&&o!==tg).sort((x,y)=>((y.def.grade||1)-(x.def.grade||1))||((y.lv||1)-(x.lv||1))||(y.maxhp-x.maxhp))[0]; if(nx) tgs.push(nx); text(b.x,b.y-b.r-40,'심판의 번개!','#ffe066',18); }   // Lv.3: 2명
      sfx('zap'); shake=Math.max(shake,7);
      for(const x of tgs){ const g=Math.min(5,x.def.grade||1); if(!batching){ ufx.push({kind:'bolt',x:x.x,y:x.y,life:0.35,max:0.35,seed:Math.random()*1000}); rings.push({x:x.x,y:x.y,r:x.r,max:x.r*2.6,life:0.35,col:'#ffe066',fill:true}); sparks(x.x,x.y,'#ffe066',16); }
        text(x.x,x.y-x.r-34,'천벌! '+'Ⅰ Ⅱ Ⅲ Ⅳ Ⅴ'.split(' ')[g-1],'#ffe066',18); deal(x,p.per*g,b,{big:true,noKnock:true}); if(!x.dead) stunBall(x,p.stun); }
      break; }
    case 'copy': { const c=makeClone(b); balls.push(c); sfx('warp'); text(c.x,c.y-c.r-20,'Ctrl+V','#74c0fc',15); if(!batching) rings.push({x:c.x,y:c.y,r:4,max:c.r*2.2,life:0.35,col:'#74c0fc'}); break; }
    case 'doom': { sfx('void'); const st=b.doomStacks||0, cdr=Math.round((1-(b.m.cdMul||1))*6), n=Math.min(10,p.n+cdr+st),   // 쿨 -40%(인내 4)면 +2개, 증강까지면 +3개
         hr=Math.round(p.r*(1+0.2*st)), hd=p.dps*(1+0.15*st);   // 쓸 때마다 +1개·크기 +20%·피해 +15%
      for(let i=0;i<n;i++) holes.push({x:hr+Math.random()*(W-2*hr),y:hr+Math.random()*(H-2*hr),r:hr,life:p.dur,max:p.dur,owner:b,team:b.team,wild,hitT:new Map(),dps:hd,pull:lv3});
      b.doomStacks=st+1; text(b.x,b.y-b.r-54,'파멸 ×'+b.doomStacks+' (블랙홀 '+n+'개)','#b197fc',15);
      if(lv3) text(b.x,b.y-b.r-40,'사건의 지평선!','#b197fc',18);
      shake=Math.max(shake,6); break; }
    case 'baseball': b.homer=true; b.homerP=p; text(b.x,b.y-b.r-40,'예고 홈런!','#f8f9fa',14); break;
    case 'golf': { const c=Math.cos(b.castDir), s2=Math.sin(b.castDir); shots.push({kind:'golf',x:b.x+c*(b.r+8),y:b.y+s2*(b.r+8),vx:c*820,vy:s2*820,dmg:p.dmg,src:b,team:b.team,wild,life:2.2,bounceN:3,launch:true,big:true,skill:true}); sfx('bat'); text(b.x,b.y-b.r-30,'아이언샷!','#f8f9fa',15); break; }
    case 'axe': { const c=Math.cos(b.castDir), s2=Math.sin(b.castDir); shots.push({kind:'axe',x:b.x+c*(b.r+8),y:b.y+s2*(b.r+8),vx:c*720,vy:s2*720,dmg:p.dmg,src:b,team:b.team,wild,life:3,pierce:true,hit:new Set(),boomer:true,tt:0,out:0.5,rot:0,skill:true}); b.axeOut=true; sfx('dash'); break; }
    case 'pumpkin': { pools.push({x:b.x,y:b.y,r:120,life:p.dur,max:p.dur,heal:true,hps:p.heal,pct:p.pct/100,owner:b,team:b.team,wild,hitT:new Map()}); sfx('heal'); text(b.x,b.y-b.r-30,'호박죽!','#ff922b',15); if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:120,life:0.4,col:'#ffa94d'}); break; }
    case 'billiards': { const R=150; b.breakUntil=t+p.dur; b.breakDmg=p.dmg; sfx('bat'); if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:R,life:0.4,col:'#1c7ed6'});
      for(const o of alive()) if(o!==b&&!o.static&&Math.hypot(o.x-b.x,o.y-b.y)<R+o.r){ if(o.team!==b.team&&!canCC(o)) continue; launchBall(o,o.x-b.x,o.y-b.y,520,0.35); if(b.m.sports&&hostile(b,o)) o.wallMark={src:b,until:t+1.2,pct:SPORTS_PCT[b.m.sports-1]}; } break; }
    case 'killer': { const tg=b.dashTarget; if(!tg||tg.dead) return; const dx=tg.x-b.x, dy=tg.y-b.y, dd=Math.hypot(dx,dy)||1;
      b.vx=dx/dd; b.vy=dy/dd; b.dashHit=new Set(); b.dashKind='killer'; b.dash=0.7; b.dashSpeed=1300; b.spinDash=0.7; sfx('dash'); break; }
    case 'poison': { const tg=b.dashTarget; if(!tg||tg.dead) return; const a=Math.random()*Math.PI*2, rr=Math.random()*55;   // 무작위 적 근처
      const pt={x:Math.max(40,Math.min(W-40,tg.x+Math.cos(a)*rr)),y:Math.max(40,Math.min(H-40,tg.y+Math.sin(a)*rr)),r:4,dead:false};
      homers.push({kind:'bottle',x:b.x,y:b.y,tgt:pt,spd:520,src:b,p,wild}); sfx('shoot'); break; }
    case 'scarecrow': { if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:b.r*3,life:0.5,col:'#ffd43b',fill:true}); text(b.x,b.y-b.r-40,'풍요기원!','#ffd43b',16);
      for(const o of balls) if(!o.dead&&!o.summon&&o.team===b.team&&!o.neutral) heal(o,p.heal+o.maxhp*(p.pct||0)/100,b,o===b?undefined:'soft',lv3); break; }   // 2026-12-01: 50 + 최대 체력 15%
    case 'violin': for(const dl of [0,0.14]) delayed.push({kind:'dbl',t:dl,b}); break;
    case 'horn': { const R=175, A=0.6; cones.push({x:b.x,y:b.y,a:b.castDir,A,R,life:0.4,col:'#f2c14e'}); sfx('heal');
      for(const o of balls){ if(o.dead||o===b||o.air>0||o.neutral) continue; const dx=o.x-b.x, dy=o.y-b.y, dd=Math.hypot(dx,dy); if(dd>R+o.r) continue;
        let da=Math.atan2(dy,dx)-b.castDir; while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI; if(Math.abs(da)>A+o.r/Math.max(dd,1)) continue;
        if(hostile(b,o)) deal(o,p.dmg,b,{big:true}); else if(!o.summon&&!wild) heal(o,p.heal,b,'soft'); } break; }
    case 'viola': { const n=balls.filter(o=>!o.dead&&!o.summon&&o!==b&&o.team===b.team&&o.def.job==='musician').length, per=d.perLv[(b.lv||1)-1], add=n*per;
      b.atk+=add; text(b.x,b.y-b.r-40,'용기! 공격력 +'+add+' → '+Math.round(b.atk),'#ffa94d',15); if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:b.r*2,life:0.3,col:'#ffa94d'}); break; }
    case 'cello': { const n=d.nLv[(b.lv||1)-1], spread=0.9; sfx('shoot');
      for(const base of (lv3?[b.castDir,b.castDir+Math.PI]:[b.castDir])) for(let i=0;i<n;i++){ const a=base-spread/2+spread*(n===1?0.5:i/(n-1));   // Lv.3 현의 폭풍: 앞뒤
        shots.push({kind:'note',x:b.x+Math.cos(a)*(b.r+6),y:b.y+Math.sin(a)*(b.r+6),vx:Math.cos(a)*430,vy:Math.sin(a)*430,dmg:Math.round(atkOf(b)*0.6),src:b,team:b.team,wild,life:3,bounce:true,rot:0,music:true,healed:new Set(),big:true}); }
      if(lv3) text(b.x,b.y-b.r-40,'현의 폭풍!','#c2703d',18); break; }
    case 'contrabass': { sfx('boom'); shake=Math.max(shake,6);   // 2026-12-02 작성자: 모든 뮤지션 볼 스킬 발동, ★1/2/3 = 1/2/3번
      if(!batching){ rings.push({x:b.x,y:b.y,r:b.r,max:220,life:0.5,col:'#c08552',fill:true}); rings.push({x:b.x,y:b.y,r:b.r,max:230,life:0.55,col:'#f2c14e'}); }
      text(b.x,b.y-b.r-40,'피날레!','#f2c14e',19); const reps=Math.min(3,b.lv||1);
      for(const o of balls) if(!o.dead&&!o.summon&&!o.neutral&&o!==b&&o.team===b.team&&o.def.job==='musician'&&o.def.id!=='contrabass'&&o.def.cd<1e8&&pickTargets(o,o.def)){ text(o.x,o.y-o.r-26,'♪ '+o.def.skill,'#f2c14e',13); execSkill(o,o.def,true); for(let k=1;k<reps;k++) delayed.push({kind:'encoreOne',t:0.4*k,b:o}); }   // 피날레로 쓴 스킬은 가혹 횟수에 안 셈
      break; }
    case 'napalm': { const es=realEnemies(b); const tgs=[b.dashTarget]; if(echo||lv3){ const rest=es.filter(o=>o!==b.dashTarget); for(let k=0;k<(lv3&&!echo?2:echo?1:0)&&rest.length;k++) tgs.push(rest.splice(Math.floor(Math.random()*rest.length),1)[0]); if(echo) tgs.shift(); }   // 엔지니어 반복·Lv.3: 다른 적에게
      for(const tg of tgs){ if(!tg) continue; const R=NAPALM_R; sfx('boom'); shake=Math.max(shake,10); if(!batching){ ufx.push({kind:'blast',x:tg.x,y:tg.y,r:R,life:0.5,max:0.5}); }
        if(!batching){ rings.push({x:tg.x,y:tg.y,r:10,max:R,life:0.5,col:'#ff6b1a',fill:true}); rings.push({x:tg.x,y:tg.y,r:12,max:R+10,life:0.55,col:'#ffd43b'}); sparks(tg.x,tg.y,'#ff922b',30); }
        for(const e of enemies(b)) if(Math.hypot(e.x-tg.x,e.y-tg.y)<R+e.r) deal(e,p.dmg,b,{big:true,origin:{x:tg.x,y:tg.y}});
        pools.push({x:tg.x,y:tg.y,r:R,life:p.dur,max:p.dur,dps:p.dps,slow:0,owner:b,team:b.team,wild,hitT:new Map(),fire:true}); }
      text(b.x,b.y-b.r-40,lv3&&!echo?'융단폭격!':'지옥폭탄!','#ff6b1a',18); break; }
    case 'judge': { const N=Math.round(p.base+Math.max(0,Math.min(1,(b.m.aspdMul-1)/2))*(p.max-p.base)), gap=JUDGE_GAP; b.sprayT=t+0.1+N*gap+0.3; const a0=Math.random()*6.28;
      for(let i=0;i<N;i++) delayed.push({kind:'judge',t:0.1+i*gap,b,i,a0,first:i===0,last:i===N-1});   // 2026-11-30 작성자: 끊김 없이 연속 발사 (멈춰 있는 시간 = 다 쏠 때까지)
      text(b.x,b.y-b.r-46,'심판의 시간! ('+N+'발)','#ffe8a3',20); sfx('void'); break; }
    case 'master': { const es=realEnemies(b); if(!es.length) break; text(b.x,b.y-b.r-46,'절대미각!','#fff5e6',24); sfx('void'); triggerSlow(b,0.9,0.35);
      for(const e of es){ if(canCC(e)){ e.frozen=Math.max(e.frozen,p.freeze); e.frozenBy=-9; e.cast=0; e.dash=0; } }   // frozenBy=-9: 타임볼 피해 증가는 적용 안 함
      es.slice(0,8).forEach((e,i)=>delayed.push({kind:'slash',t:0.25+i*0.11,b,e})); masterFx=1.2; break; }
    case 'titan': { const R=140; sfx('boom'); shake=Math.max(shake,14); text(b.x,b.y-b.r-30,'지면 강타!','#ced4da',20);   // 보스
      if(!batching){ rings.push({x:b.x,y:b.y,r:b.r,max:R,life:0.5,col:'#868e96',fill:true}); rings.push({x:b.x,y:b.y,r:b.r,max:R+12,life:0.55,col:'#dee2e6'}); sparks(b.x,b.y,'#adb5bd',30); }
      for(const e of enemies(b)) if(Math.hypot(e.x-b.x,e.y-b.y)<R+e.r){ deal(e,p.dmg,b,{big:true,noKnock:true}); if(!e.dead&&!e.static) launchBall(e,e.x-b.x,e.y-b.y,520,0.3); } break; }
    case 'dragon': { const dx=Math.cos(b.castDir), dy=Math.sin(b.castDir), L=Math.min(420,toWall(b.x,b.y,dx,dy)); sfx('fire'); text(b.x,b.y-b.r-30,'화염 숨결!','#ff6b6b',20);
      fires.push({x1:b.x,y1:b.y,x2:b.x+dx*L,y2:b.y+dy*L,w:44,life:p.dur,tick:0,owner:b,team:b.team,wild,dps:p.dps}); break; }
    case 'ice': { const tg=b.dashTarget; if(!tg||tg.dead) break; sfx('warp');   // 2026-12-01 작성자: 빙결 (무작위 적 1초 기절)
      if(!batching){ rings.push({x:tg.x,y:tg.y,r:tg.r,max:tg.r*2.4,life:0.4,col:'#a5d8ff',fill:true}); sparks(tg.x,tg.y,'#d0ebff',14); }
      if(canCC(tg)){ stunBall(tg,p.stun); tg.iceT=t+p.stun; text(tg.x,tg.y-tg.r-30,'❄ 빙결!','#a5d8ff',16); } else text(tg.x,tg.y-tg.r-26,'면역','#adb5bd',13); break; }
    case 'paladin': { b.bladeT=t+p.dur; sfx('shield'); text(b.x,b.y-b.r-40,'신성의 힘!','#ffe066',17); if(!batching){ rings.push({x:b.x,y:b.y,r:b.r,max:b.r*2.6,life:0.45,col:'#ffe066',fill:true}); sparks(b.x,b.y,'#fff3bf',18); } break; }
    case 'time': { const dur=lv3?5:p.dur; sfx('warp'); timeFx=Math.max(timeFx,dur); text(b.x,b.y-b.r-40,lv3?'영원의 순간!':'시간 정지!','#9ec5fe',20);   // 초능력자 빼고 전부 정지 (아군 포함)
      for(const o of balls) if(!o.dead&&o.def.job!=='psychic'&&!o.neutral&&!(o.owner&&o.owner.def.job==='psychic')){ o.frozen=Math.max(o.frozen,dur); o.frozenBy=b.team; o.cast=0; o.dash=0; } break; }
    case 'soccer': { sfx('bat'); for(const off of (lv3?[-0.3,0,0.3]:[0])){ const a=b.castDir+off;
        kicks.push({x:b.x,y:b.y,vx:Math.cos(a)*600,vy:Math.sin(a)*600,r:KICK_R,owner:b,team:b.team,wild,hit:new Set(),p,rot:0}); }
      if(lv3) text(b.x,b.y-b.r-40,'해트트릭!','#f1f3f5',18); break; }
    case 'basketball': { const tg=b.dashTarget; if(!tg||tg.dead) return; b.air=0.7; b.airMax=0.7; b.airFrom={x:b.x,y:b.y}; b.airTo={x:tg.x,y:tg.y}; b.airTgt=tg; b.airP=p; b.alley=(b.lv||1)-1; sfx('dash'); break; }   // 2026-12-02: 등급마다 덩크 1/2/3번
  }
  if(echo) return;
  // 엔지니어 3: 0.35초 뒤 한 번 더
  if(b.m.double) for(let k=1;k<=b.m.double;k++) delayed.push({kind:'echo',t:0.35*k,b,d,n:k+1});
  if(d.job==='chef'&&!b.isMaster&&b.def.id!=='fusion'){ for(const fu of balls.filter(o=>o.def.id==='fusion'&&!o.dead&&o.team===b.team&&o.stun<=0&&!(o.frozen>0))) if(pickTargets(fu,d)){ text(fu.x,fu.y-fu.r-26,'퓨전: '+d.skill,'#ffa8a8',13); execSkill(fu,d,true); if(fu.lv===3) delayed.push({kind:'fusion2',t:0.4,b:fu,d}); } }   // 퓨전볼: 다른 요리사 스킬을 똑같이 (Lv.3 풀코스: 한 번 더)
}

function judgeFx(b,ang,h){   // 심판의 시간 연출: 총구 섬광·불꽃·탄피, 시작·마지막 충격파
  const c=Math.cos(ang), s2=Math.sin(ang), mx=b.x+c*(b.r+16), my=b.y+s2*(b.r+16), col=h.i%2===0?'#fff3bf':'#b197fc';
  ufx.push({kind:'muzzle',x:mx,y:my,a:ang,col,life:0.12,max:0.12}); sparks(mx,my,col,7); sparks(b.x,b.y,'#d4b46a',2);
  shake=Math.max(shake,3);
  if(h.first){ rings.push({x:b.x,y:b.y,r:b.r,max:b.r*4,life:0.4,col:'#ffe8a3'}); ufx.push({kind:'judgeWave',x:b.x,y:b.y,life:0.5,max:0.5}); }
  if(h.last){ shake=Math.max(shake,12); hitstop=Math.max(hitstop,0.06); ufx.push({kind:'judgeWave',x:b.x,y:b.y,life:0.7,max:0.7,big:true}); ufx.push({kind:'flash',col:'#ffe8a3',life:0.25,max:0.25}); rings.push({x:b.x,y:b.y,r:b.r,max:b.r*7,life:0.6,col:'#ffd43b',fill:true}); text(b.x,b.y-b.r-60,'심판!','#ffe8a3',26); sfx('boom'); }
}
const JUDGE_GAP=0.07;   // 심판의 시간 연속 발사 간격 (10발 0.7초, 30발 2.1초)
const JUDGE_SPRAY=0.35;   // 심판의 시간 난사 탄 피해 배율 (2026-11-30 실전 75% → 0.5, 작성자 요청으로 최소 10발 + 약간 하향 → 0.4, 연속 발사로 73% → 0.35)
function judgeShot(b,ang,mul){   // 심판볼: 은탄·흑탄 번갈아 (관통, 크고 매우 빠름)
  const p=scaleP(b.def.p,b.lv), c=Math.cos(ang), s=Math.sin(ang), silver=((b.judgeN=(b.judgeN||0)+1)%2)===1;
  const o={kind:silver?'silver':'black',x:b.x+c*(b.r+12),y:b.y+s*(b.r+12),vx:c*1300,vy:s*1300,src:b,team:b.team,wild:b.charm>0,life:0.9,pierce:true,hit:new Set(),big:true};
  const k=mul||1; if(silver){ o.dmg=Math.round(p.add*k); o.pct=(b.lv===3&&!b.isMaster?14:p.pct)/100*k; } else { o.dmg=Math.round(p.dmg*k); o.slow=0.5; }
  shots.push(o); sfx('snipe');
}
function fire(b){
  const c=Math.cos(b.wa), s=Math.sin(b.wa), id=b.def.id, wild=b.charm>0;
  const push=(kind,spd,off,life,extra)=>shots.push(Object.assign({kind,x:b.x+c*(b.r+off),y:b.y+s*(b.r+off),vx:c*spd,vy:s*spd,dmg:atkOf(b),src:b,team:b.team,wild,life},extra||{}));
  if(b.def.job==='musician'){ b.atkCd=1/b.aspd; push('note',520,6,2,{music:true,healed:new Set()}); sfx('shoot'); }   // 뮤지션: 적은 피해, 길에 있는 아군은 통과하며 회복
  else if(id==='judge'){ b.atkCd=1/b.aspd; judgeShot(b,b.wa); b.vx-=c*0.4; b.vy-=s*0.4; }
  else if(id==='sniper'){ b.atkCd=1/b.aspd; push('bullet',1100,30,1.5); sfx('snipe'); b.vx-=c*0.6; b.vy-=s*0.6; }
  else if(id==='shuriken'){ b.atkCd=1/b.aspd; push('star',450,8,3,{bounce:true,rot:0}); sfx('shoot'); }
  else if(id==='napalm'){ b.atkCd=1/b.aspd; push('shell',380,10,1.2,{big:true}); sfx('boom'); }
  else if(id==='soccer'){ b.atkCd=1/b.aspd; push('ball',480,8,2); sfx('bat'); }
  else if(id==='golf'){ b.atkCd=1/b.aspd; push('golf',560,8,2); sfx('bat'); }
  else if(id==='apple'||id==='mango'||id==='korean'){ b.atkCd=1/b.aspd; push(id+'Shot',480,8,2); sfx('shoot'); }
  else { b.atkCd=1/(b.aspd*(b.rapid>0?(b.rapidMul||1.5):1)); push('arrow',520,6,2); sfx('shoot'); }
}
function onWall(b){
  if(arenaEv&&arenaEv.kind==='lava'&&!b.static&&!b.neutral&&!(b.lavaT>t)){ b.lavaT=t+0.5; deal(b,Math.round(b.maxhp*0.04),NEUTRAL,{noKnock:true,small:true}); if(!batching) sparks(b.x,b.y,'#ff6b1a',6); }
  if(b.launch>0&&b.launchHR){ const hr=b.launchHR; b.launchHR=null; b.launch=0; sfx('wall'); shake=Math.max(shake,10); text(b.x,b.y-b.r-30,'벽꽝! 홈런','#ffd43b',18);
    deal(b,hr.p.dmg,hr.src,{big:true,noKnock:true}); if(!b.dead) stunBall(b,hr.p.stun); }
  if(b.wallMark&&b.wallMark.until>t&&!b.dead&&t>=b.wallCdT){ const s=b.wallMark.src, pc=b.wallMark.pct; b.wallMark=null; b.wallCdT=t+1;   // 같은 적은 1초에 1번
    const mul=b.hp>=500?2:1; text(b.x,b.y-b.r-20,'벽꽝! '+Math.round(pc*mul*100)+'%','#ffa94d',mul>1?18:15); deal(b,Math.round(b.maxhp*pc*mul),s,{noKnock:true}); }   // 스포츠단: 적 체력 500 이상이면 2배 (2026-12-02)
}

// ---------- 갱신 ----------
function update(dt){
  t+=dt;
  if(arenaEv) updateArenaEvent(dt);
  mapTick(dt);
  for(const b of balls){ b.holeSlow=false; b.poisonSlow=false; }
  for(const h of holes){ h.life-=dt; for(const e of balls){ if(e.dead||(!h.wild&&e.team===h.team)||e===h.owner||e.air>0) continue;
    const hd=Math.hypot(e.x-h.x,e.y-h.y);
    if(h.pull&&!e.static&&canCC(e)&&hd<h.r*2.6&&hd>4){ e.x+=(h.x-e.x)/hd*110*dt; e.y+=(h.y-e.y)/hd*110*dt; }   // Lv.3: 끌어당김
    if(hd>=h.r+e.r*0.5) continue; if(canCC(e)) e.holeSlow=true;
    if((h.hitT.get(e)||0)>t) continue; h.hitT.set(e,t+0.25); deal(e,h.dps*0.25,h.owner,{noKnock:true,small:true}); } }
  holes=holes.filter(h=>h.life>0);
  // 독 지형 (독약볼)
  for(const q of pools){ q.life-=dt; if(q.heal){ for(const e of balls){ if(e.dead||e.summon||e.neutral||e.team!==q.team||e.air>0||Math.hypot(e.x-q.x,e.y-q.y)>=q.r+e.r*0.5) continue; if((q.hitT.get(e)||0)>t) continue; q.hitT.set(e,t+0.5); heal(e,(q.hps+e.maxhp*q.pct)*0.5,q.owner,'soft'); } continue; }   // 호박죽: 아군 회복 지대
    for(const e of balls){ if(e.dead||(!q.wild&&e.team===q.team)||e===q.owner||e.air>0||e.static) continue;
    if(Math.hypot(e.x-q.x,e.y-q.y)>=q.r+e.r*0.5) continue; if(canCC(e)) e.poisonSlow=q.slow;
    if((q.hitT.get(e)||0)>t) continue; q.hitT.set(e,t+0.5); deal(e,q.dps*0.5,q.owner,{noKnock:true,small:true}); } }
  pools=pools.filter(q=>q.life>0);
  for(const c of cones) c.life-=dt; cones=cones.filter(c=>c.life>0);
  for(const z of ices){ z.life-=dt; for(const b of balls){ if(b.dead||b.static||b.neutral||b.air>0) continue; if(segPointDist(z.x1,z.y1,z.x2,z.y2,b.x,b.y).d>=z.w/2+b.r*0.5) continue;
    if(b.team===z.team&&!z.wild) b.iceFast=t+3; else if(canCC(b)) b.iceSlow=t+3; } }   // 아이스볼 빙판
  ices=ices.filter(z=>z.life>0);
  if(timeFx>0) timeFx=Math.max(0,timeFx-dt);
  for(const f of ufx){ f.life-=dt; if(f.kind==='rain'&&!batching&&Math.random()<0.8) parts.push({x:Math.random()*W,y:-5,vx:(Math.random()-0.5)*30,vy:260+Math.random()*120,life:1.2,col:f.col}); } ufx=ufx.filter(f=>f.life>0);
  if(masterFx>0) masterFx=Math.max(0,masterFx-dt); for(const sl of slashes) sl.life-=dt; slashes=slashes.filter(sl=>sl.life>0);
  // 불꽃킥 (축구볼): 적을 꿰뚫고 날아가며 강하게 밀쳐내고 불꽃 피해
  for(const k of kicks){ k.x+=k.vx*dt; k.y+=k.vy*dt; k.rot+=dt*15; if(k.x<-30||k.x>W+30||k.y<-30||k.y>H+30) k.done=true;
    if(!batching&&Math.random()<0.6) parts.push({x:k.x,y:k.y,vx:-k.vx*0.1+(Math.random()-0.5)*60,vy:-k.vy*0.1+(Math.random()-0.5)*60,life:0.35,col:Math.random()<0.5?'#ff922b':'#ffd43b'});
    for(const e of balls){ if(e.dead||e.air>0||e===k.owner||k.hit.has(e)||(!k.wild&&e.team===k.team)) continue; if(Math.hypot(e.x-k.x,e.y-k.y)>=e.r+k.r) continue;
      k.hit.add(e); deal(e,Math.round(k.p.dps*0.25),k.owner,{noKnock:true,big:true}); if(e.dead) continue;
      e.kickBurn={dps:k.p.dps,until:t+k.p.dur,src:k.owner}; text(e.x,e.y-e.r-26,'불꽃킥!','#ff922b',15);
      if(!e.static&&canCC(e)){ const side=(k.vx*(e.y-k.y)-k.vy*(e.x-k.x))>0?1:-1; launchBall(e,-k.vy*side+k.vx*0.35,k.vx*side+k.vy*0.35,1100,0.6); if(k.owner.m.sports) e.wallMark={src:k.owner,until:t+1.2,pct:SPORTS_PCT[k.owner.m.sports-1]}; } } }   // 옆으로 튕겨내서 공이 뚫고 지나감 (작성자 요청: 관통)
  kicks=kicks.filter(k=>!k.done);

  for(const b of balls){
    if(b.dead) continue;
    b.atkCd-=dt; b.flash=Math.max(0,b.flash-dt); if(b.hitT>0) b.hitT=Math.max(0,b.hitT-dt);
    for(const k of ['rapid','spinBoost','spinDash','boost','reload','fireFx','stun','root','kimchi','charm','juicy','laserUp','inv']) if(b[k]>0) b[k]=Math.max(0,b[k]-dt);
    // 지속 피해 / 회복 / 보호막
    b.dotT-=dt; if(b.dotT<=0){ b.dotT=0.5;
      if(b.bleed&&b.bleed.until>t) deal(b,b.bleed.dps*0.5,b.bleed.src,{dot:'bleed',noKnock:true});
      if(!b.dead&&b.burn&&b.burn.until>t) deal(b,b.burn.dps*0.5,b.burn.src,{dot:'burn',noKnock:true});
      if(!b.dead&&b.kickBurn&&b.kickBurn.until>t) deal(b,b.kickBurn.dps*0.5,b.kickBurn.src,{dot:'burn',noKnock:true}); }
    if(b.dead) continue;
    if(b.frozen>0){ b.frozen=Math.max(0,b.frozen-dt); continue; }   // 시간정지
    if(b.down>0){ b.down-=dt; if(b.down<=0){ b.down=0; b.hp=Math.round(b.maxhp*(b.m.reboot||0.3)); text(b.x,b.y-b.r-24,'재부팅!','#4fd1e8',17); if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:b.r*2.4,life:0.4,col:'#4fd1e8'}); } continue; }
    if(b.m.regen){ b.regenT-=dt; if(b.regenT<=0){ b.regenT=1; heal(b,b.maxhp*b.m.regen,b,'soft'); } }
    if(b.m.shield&&!b.shield){ b.shieldT-=dt; if(b.shieldT<=0) b.shield=true; }
    if(b.m.invDur){ b.invNext-=dt; if(b.invNext<=0){ b.inv=b.m.invDur; b.invNext=10; text(b.x,b.y-b.r-30,'무적!','#ffe066',15); } }   // 초능력자
    // 농구 점프 중 (무적)
    if(b.air>0){ b.air-=dt; const k=1-b.air/b.airMax; const tg=b.airTgt; if(tg&&!tg.dead){ b.airTo.x=tg.x; b.airTo.y=tg.y; }
      b.x=b.airFrom.x+(b.airTo.x-b.airFrom.x)*k; b.y=b.airFrom.y+(b.airTo.y-b.airFrom.y)*k;
      if(b.air<=0){ b.air=0; const R=120, p=b.airP; sfx('boom'); shake=Math.max(shake,12); text(b.x,b.y-b.r-30,'덩크!','#ff922b',20);
        if(!batching){ rings.push({x:b.x,y:b.y,r:b.r,max:R,life:0.45,col:'#ff922b',fill:true}); rings.push({x:b.x,y:b.y,r:b.r,max:R+10,life:0.5,col:'#ffd8a8'}); sparks(b.x,b.y,'#ff922b',24); }
        for(const e of enemies(b)) if(Math.hypot(e.x-b.x,e.y-b.y)<R+e.r){ deal(e,p.dmg,b,{big:true,noKnock:true}); if(!e.dead&&!e.static) launchBall(e,e.x-b.x,e.y-b.y,650,0.42); }   // 밀쳐내기 거리 증가 (작성자 결정)
        // 앨리웁: 등급마다 다음으로 체력 많은 적에게 한 번 더 (★2 1번, ★3 2번)
        if(b.alley>0){ b.alley--; const nx=realEnemies(b).filter(o=>o!==b.airTgt).sort((x,y)=>y.hp-x.hp)[0];
          if(nx){ b.air=0.55; b.airMax=0.55; b.airFrom={x:b.x,y:b.y}; b.airTo={x:nx.x,y:nx.y}; b.airTgt=nx; text(b.x,b.y-b.r-50,'앨리웁!','#ffd43b',18); } } }
      continue; }
    if(b.summon&&b.static){ if(b.stun>0) continue; const e=nearest(b); if(e){ b.wa=Math.atan2(e.y-b.y,e.x-b.x);
        if(b.atkCd<=0){ b.atkCd=1/b.aspd; const c=Math.cos(b.wa), s=Math.sin(b.wa);
          shots.push({kind:'tur',x:b.x+c*(b.r+8),y:b.y+s*(b.r+8),vx:c*450,vy:s*450,dmg:b.atk,src:b,team:b.team,life:2,basic:true}); sfx('shoot'); } }
      continue; }
    if(b.stun>0) continue;
    // 스킬
    if(!b.clone&&!(b.def.cd>=1e8)){
      if(b.cast>0){ b.cast-=dt; if(b.cast<=0){ b.cast=0; execSkill(b); b.skillCd=b.cdFull; } }
      else if(!(b.dash>0)&&!(b.launch>0)){ b.skillCd-=dt; if(b.skillCd<=0&&b.kimchi<=0) startSkill(b); }
    }
    if(b.dead||b.air>0) continue;
    // 이동
    let sp=b.spd*(b.boost>0?(b.boostMul||3):1)*(arenaEv&&arenaEv.kind==='haste'?1.35:1); if(b.cast>0) sp*=0.25;
    if(braveOn(b)) sp*=b.m.brave===1?1.3:1.4;
    if(b.iceFast>t) sp*=1.4; if(b.iceSlow>t) sp*=0.6;   // 빙판
    if(b.m.rush) b.spdRatio=sp/(SPEED[b.def.spd]||170);   // 돌진: 지금 속도 ÷ 기본 속도 (돌격·날아감 제외)
    if(b.dash>0){ sp=b.dashSpeed; b.dash=Math.max(0,b.dash-dt); const tg=b.dashTarget;
      if((b.dashKind==='lancer'||b.dashKind==='dagger'||b.dashKind==='killer')&&tg&&!tg.dead){ const dx=tg.x-b.x, dy=tg.y-b.y, dd=Math.hypot(dx,dy)||1; b.vx=dx/dd; b.vy=dy/dd; } }
    if(b.launch>0){ sp=b.launchSpd; b.launch=Math.max(0,b.launch-dt); if(b.launch===0) b.launchHR=null; }
    else { if(b.kimchi>0) sp*=0.34; if(b.holeSlow) sp*=0.5; if(b.poisonSlow) sp*=1-b.poisonSlow/100; if(b.slowUntil>t) sp*=0.75; if(b.blackSlow>t) sp*=0.5; if(b.sprayT>t) sp=0; if(b.root>0) sp=0; }
    const m=Math.hypot(b.vx,b.vy)||1; b.vx/=m; b.vy/=m;
    b.x+=b.vx*sp*dt; b.y+=b.vy*sp*dt;
    let wall=false;
    if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx);wall=true;} if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx);wall=true;}
    if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy);wall=true;} if(b.y>H-b.r){b.y=H-b.r;b.vy=-Math.abs(b.vy);wall=true;}
    if(mapCollide(b)) wall=true;
    if(wall) onWall(b);
    if(!batching&&(b.dash>0||b.cast>0||b.boost>0||b.launch>0)) b.trail.push({x:b.x,y:b.y,life:0.25});
    // 무기
    const ty=b.def.type;
    if(ty==='회전'||b.spinDash>0){ b.wa+=b.spin*(b.spinDash>0?Math.max(16,b.aspd*4*(b.def.spinMul||1)):b.aspd*4*(b.def.spinMul||1)*(b.spinBoost>0?4:1))*dt; }   // 킬러: 회전 2.6배 (작성자 요청)
    else if(ty==='근접'&&b.bladeT>t){ const e=nearest(b,true); if(e){ b.wa=Math.atan2(e.y-b.y,e.x-b.x);   // 성기사: 검기
        if(b.atkCd<=0&&b.cast<=0){ b.atkCd=1/b.aspd; const c=Math.cos(b.wa), s2=Math.sin(b.wa); shots.push({kind:'wave',x:b.x+c*(b.r+10),y:b.y+s2*(b.r+10),vx:c*560,vy:s2*560,dmg:Math.round(atkOf(b)*PALADIN_WAVE),src:b,team:b.team,wild:b.charm>0,life:0.55,pierce:true,hit:new Set(),big:true,hw:12*PALADIN_WAVE_SIZE}); sfx('zap'); } } }
    else if(ty==='근접'){
      const ta = b.cast>0&&(b.def.id==='spear'||b.def.id==='bowling') ? b.castDir : (b.cast>0&&b.dashTarget ? Math.atan2(b.dashTarget.y-b.y,b.dashTarget.x-b.x) : Math.atan2(b.vy,b.vx));
      let da=ta-b.wa; while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI; b.wa+=da*Math.min(1,dt*10);
    } else if(ty==='저격'){ const e=nearest(b); if(e) b.wa=Math.atan2(e.y-b.y,e.x-b.x);
      if(e&&b.atkCd<=0&&b.cast<=0&&b.reload<=0&&!(b.sprayT>t)&&!(b.def.fireR&&Math.hypot(e.x-b.x,e.y-b.y)>b.def.fireR+e.r)) fire(b); }
    else if(ty==='방사'){ const e=nearest(b);
      const ta = b.cast>0&&b.def.id==='flame'&&b.castDir!==undefined ? b.castDir : (e?Math.atan2(e.y-b.y,e.x-b.x):b.wa);
      let da=ta-b.wa; while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI; b.wa+=da*Math.min(1,dt*8);
      if(b.atkCd<=0&&b.cast<=0){ const R=b.r+b.range; const hit=enemies(b).filter(o=>Math.hypot(o.x-b.x,o.y-b.y)<R+o.r);
        if(hit.length){ b.atkCd=1/b.aspd; b.fireFx=0.25; sfx(b.def.id==='doom'?'void':'fire');
          if(!batching) rings.push({x:b.x,y:b.y,r:b.r,max:R,life:0.3,col:b.def.id==='doom'?'#7950f2':b.def.id==='durian'?'#c0b85a':'#ff8a3d',fill:true});
          for(const o of hit) deal(o,atkOf(b),b,{basic:true});
          if(b.def.job==='musician'&&!b.charm) for(const o of balls) if(!o.dead&&o!==b&&!o.summon&&!o.neutral&&o.team===b.team&&Math.hypot(o.x-b.x,o.y-b.y)<R+o.r) heal(o,atkOf(b),b,'soft'); } } }
  }
  if(MAP) for(const b of balls) if(!b.dead&&!b.static&&!(b.air>0)) mapCollide(b);   // 기절·정지 중인 볼도 맵 벽에 밀림
  for(const tr of balls) if(tr.trail.length) tr.trail=tr.trail.filter(p=>(p.life-=dt)>0);
  // 예약된 일 (대거 2타, 엔지니어 두 번째 스킬)
  for(const h of delayed){ h.t-=dt; if(h.t>0) continue; h.done=true;
    if(h.kind==='harsh'){ const b=h.b; if(b.dead||b.harshN<b.m.harsh) continue; if(b.dash>0||b.air>0||b.cast>0){ h.done=false; h.t=0.1; continue; }   // 스킬이 끝난 뒤
      if(!batching){ rings.push({x:b.x,y:b.y,r:b.r,max:b.r*3,life:0.5,col:'#c92a2a'}); } kill(b,null,'가혹한 대가…'); continue; }
    if(h.kind==='judge'){ const b=h.b; if(b.dead||b.stun>0||b.frozen>0) continue; const es=realEnemies(b).filter(o=>o.team!==b.team); let ang=h.i*2.39996+h.a0; if(h.i%2===0&&es.length){ const e=pick(es); ang=Math.atan2(e.y-b.y,e.x-b.x); } b.wa=ang; judgeShot(b,ang,JUDGE_SPRAY); if(!batching) judgeFx(b,ang,h); continue; }   // 심판의 시간: 절반은 무작위 적 조준, 절반은 나선
    if(h.kind==='encoreOne'){ const o=h.b; if(!o.dead&&o.stun<=0&&!(o.frozen>0)&&pickTargets(o,o.def)){ text(o.x,o.y-o.r-26,'♪♪ '+o.def.skill,'#f2c14e',13); execSkill(o,o.def,true); } continue; }   // 콘트라베이스: 뮤지션 두 번째
    if(h.kind==='dbl'){ const b=h.b; if(!b.dead&&b.stun<=0){ const keep=b.atkCd; fire(b); b.atkCd=keep; } continue; }
    if(h.kind==='fusion2'){ const b=h.b; if(!b.dead&&b.stun<=0&&pickTargets(b,h.d)){ text(b.x,b.y-b.r-26,'풀코스!','#ffa8a8',14); execSkill(b,h.d,true); } continue; }
    if(h.kind==='slash'){ const b=h.b, e=h.e; if(b.dead||e.dead) continue; const a=Math.random()*Math.PI*2; const ox=b.x, oy=b.y; b.x=Math.max(b.r,Math.min(W-b.r,e.x+Math.cos(a)*(e.r+b.r+4))); b.y=Math.max(b.r,Math.min(H-b.r,e.y+Math.sin(a)*(e.r+b.r+4)));
      deal(e,atkOf(b),b,{big:true,noKnock:true}); if(!batching){ for(let k=1;k<=5;k++) ufx.push({kind:'ghost',x:ox+(b.x-ox)*k/6,y:oy+(b.y-oy)*k/6,r:b.r,col:b.def.color,life:0.25+k*0.06,max:0.55});   // 잔상
        slashes.push({x:e.x,y:e.y,a:a+Math.PI/2,life:0.55,r:e.r*3.4}); slashes.push({x:e.x,y:e.y,a:a+Math.PI/2+1.4,life:0.55,r:e.r*3}); sparks(e.x,e.y,'#fff5e6',30); sparks(e.x,e.y,'#ffd8a8',14); ufx.push({kind:'flash',life:0.12,max:0.12,col:'#ffffff'}); shake=Math.max(shake,9); } hitstop=Math.max(hitstop,0.07); sfx('parry'); continue; }
    if(h.kind==='encore'){ const b=h.b; if(!b.dead&&b.stun<=0) execSkill(b,b.def,true); continue; }
    if(h.kind==='echo'){ if(!h.b.dead&&h.b.stun<=0&&pickTargets(h.b,h.d)){ text(h.b.x,h.b.y-h.b.r-26,'×'+(h.n||2),'#ffd43b',15); execSkill(h.b,h.d,true); } }
    else if(!h.tgt.dead&&!h.src.dead) deal(h.tgt,h.amt,h.src,{big:true}); }
  delayed=delayed.filter(h=>!h.done);
  const al=alive().filter(b=>!(b.air>0)&&!(b.down>0));
  const actv=b=>!(b.frozen>0);
  // 무기 ↔ 무기 (패링). 레이저는 통과
  const parried=new Set();
  for(let i=0;i<al.length;i++) for(let j=i+1;j<al.length;j++){
    const a=al[i], b=al[j]; if(!hostile(a,b)&&!hostile(b,a)) continue;
    const sa=weaponSeg(a), sb=weaponSeg(b); if(!sa||!sb||sa.laser||sb.laser) continue;
    const r=segSegDist(sa,sb); if(r.d>(sa.th+sb.th)/2) continue;
    parried.add(a.uid+':'+b.uid); parried.add(b.uid+':'+a.uid);
    const key='p'+a.uid+':'+b.uid; if((pairCd.get(key)||0)>t) continue; pairCd.set(key,t+0.25); parry(a,b,r);
  }
  // 무기 ↔ 몸통
  for(const a of al){ const s=weaponSeg(a); if(!s||a.dead||a.stun>0||a.frozen>0||a.bladeT>t) continue;
    for(const e of al){ if(!hostile(a,e)||e.dead||parried.has(a.uid+':'+e.uid)) continue;
      const r=segPointDist(s.x1,s.y1,s.x2,s.y2,e.x,e.y); if(r.d>e.r+s.th/2) continue;
      if(a.def.type==='회전'||a.spinDash>0){ const key='w'+a.uid+':'+e.uid; if((pairCd.get(key)||0)>t) continue; pairCd.set(key,t+(a.spinDash>0?0.2:0.3)); weaponHit(a,e,s); }
      else if(a.atkCd<=0&&!(a.dash>0)){ a.atkCd=1/a.aspd; weaponHit(a,e,s); }
    }
  }
  // 몸통 ↔ 몸통
  for(let i=0;i<al.length;i++) for(let j=i+1;j<al.length;j++){
    const a=al[i], b=al[j]; if(a.dead||b.dead||(a.static&&b.static)) continue;
    const dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy), rr=a.r+b.r; if(d>=rr||d===0) continue;
    for(const [x,y] of [[a,b],[b,a]]){
      if(x.dash>0&&hostile(x,y)&&!x.dashHit.has(y)){
        const p=x.skillP||scaleP(x.def.p,x.lv);
        if(x.dashKind==='spear'){ x.dashHit.add(y); deal(y,p.dmg,x,{big:true}); }
        else if(x.dashKind==='lancer'&&x.lv===3){ x.dashHit.add(y); const isT=y===x.dashTarget;   // Lv.3 관통 일격: 멈추지 않고 지나가는 모든 적에게
          deal(y,p.dmg+p.inc*x.uses,x,{big:true}); if(isT){ x.uses++; x.dashTarget=null; x.dash=Math.max(x.dash,0.35); text(x.x,x.y-x.r-40,'관통 일격 x'+x.uses,'#e0605a',18); } }
        else if(x.dashKind==='bowl'){ x.dashHit.add(y); deal(y,p.dmg,x,{big:true,noKnock:true}); text(y.x,y.y-y.r-26,'스트라이크!','#e9ecef',15);
          if(!y.dead&&!y.static&&canCC(y)){ const side=(x.vx*(y.y-x.y)-x.vy*(y.x-x.x))>0?1:-1; launchBall(y,-x.vy*side+x.vx*0.6,x.vx*side+x.vy*0.6,560,0.4); } }
        else if(x.dashKind==='lancer'){ x.dashHit.add(y); const isT=y===x.dashTarget, base=p.dmg+p.inc*x.uses;   // 처음부터 관통: 목표는 전부, 길 위의 적은 절반 (2026-11-30)
          deal(y,isT?base:Math.round(base*0.5),x,{big:isT}); if(isT){ x.uses++; x.dashTarget=null; x.dash=Math.max(x.dash,0.25); text(x.x,x.y-x.r-40,'일격필살 x'+x.uses,'#e0605a',18); } }
        else if(y===x.dashTarget&&x.dashKind==='killer'){ x.dashHit.add(y); deal(y,p.dmg,x,{big:true}); x.dash=0;
        }   // 송곳볼: 처치 시 재발동 없음 (2026-11-30)
        else if(y===x.dashTarget&&x.dashKind==='dagger'){ x.dashHit.add(y); deal(y,p.dmg,x,{big:true}); delayed.push({t:0.15,tgt:y,amt:p.dmg,src:x}); x.dash=0; }
      }
    }
    const pierce=x=>x.dash>0&&(x.dashKind==='spear'||x.dashKind==='bowl'||x.dashKind==='lancer');
    if(pierce(a)&&hostile(a,b)) continue;   // 관통 / 안 밀림
    if(pierce(b)&&hostile(b,a)) continue;
    if(a.static||b.static){
      const s=a.static?a:b, mv=a.static?b:a, nx=(mv.x-s.x)/d, ny=(mv.y-s.y)/d;
      mv.x=s.x+nx*rr; mv.y=s.y+ny*rr; const vn=mv.vx*nx+mv.vy*ny; if(vn<0){mv.vx-=2*vn*nx; mv.vy-=2*vn*ny;}
    } else {
      const nx=dx/d, ny=dy/d, ov=(rr-d)/2; a.x-=nx*ov; a.y-=ny*ov; b.x+=nx*ov; b.y+=ny*ov;
      const va=a.vx*nx+a.vy*ny, vb=b.vx*nx+b.vy*ny; if(va-vb>0){a.vx+=(vb-va)*nx; a.vy+=(vb-va)*ny; b.vx+=(va-vb)*nx; b.vy+=(va-vb)*ny;}
    }
    // 당구 브레이크샷: 볼끼리 부딪히면 당구볼의 적이 피해
    for(const o of balls) if(!o.dead&&o.breakUntil>t) for(const y of [a,b]) if(hostile(o,y)){ const key='bk'+o.uid+':'+y.uid; if((pairCd.get(key)||0)>t) continue; pairCd.set(key,t+0.3); deal(y,o.breakDmg,o,{small:true,noKnock:true}); }
    for(const [x,y] of [[a,b],[b,a]]) if(hostile(x,y)&&x.def.type==='근접'&&!(x.bladeT>t)&&!x.static&&!x.neutral&&x.stun<=0&&!(x.frozen>0)&&x.atkCd<=0&&!x.dead&&!y.dead){ x.atkCd=1/x.aspd; weaponHit(x,y,null); }
  }
  // 평타 투사체
  for(const sh of shots){
    sh.x+=sh.vx*dt; sh.y+=sh.vy*dt; sh.life-=dt;
    if(sh.boomer){ sh.tt+=dt; sh.rot+=dt*22; const out=sh.x<0||sh.x>W||sh.y<0||sh.y>H||mapBlocks(sh.x,sh.y); if(!sh.back&&(sh.tt>=sh.out||out)){ sh.back=true; sh.hit=new Set(); sh.x=Math.max(1,Math.min(W-1,sh.x)); sh.y=Math.max(1,Math.min(H-1,sh.y)); }   // 도끼: 돌아옴
      if(sh.back){ const o=sh.src; if(o.dead){ sh.life=0; continue; } const dx=o.x-sh.x, dy=o.y-sh.y, dd=Math.hypot(dx,dy)||1; sh.vx=dx/dd*760; sh.vy=dy/dd*760; if(dd<o.r+10){ sh.life=0; o.axeOut=false; continue; } sh.life=Math.max(sh.life,0.5); } }
    if(sh.bounceN>0&&(sh.x<0||sh.x>W||sh.y<0||sh.y>H)){ sh.bounceN--; if(sh.x<0||sh.x>W) sh.vx=-sh.vx; else sh.vy=-sh.vy; sh.x=Math.max(1,Math.min(W-1,sh.x)); sh.y=Math.max(1,Math.min(H-1,sh.y)); sfx('wall'); }   // 골프: 벽에 튕김
    if(sh.bounce){ sh.rot+=dt*18;
      if(sh.x<0){sh.x=0; sh.vx=Math.abs(sh.vx);} if(sh.x>W){sh.x=W; sh.vx=-Math.abs(sh.vx);}
      if(sh.y<0){sh.y=0; sh.vy=Math.abs(sh.vy);} if(sh.y>H){sh.y=H; sh.vy=-Math.abs(sh.vy);} }
    else if(arenaEv&&arenaEv.kind==='mirror'&&!sh.mirrored&&(sh.x<0||sh.x>W||sh.y<0||sh.y>H)){ sh.mirrored=true; if(sh.x<0||sh.x>W) sh.vx=-sh.vx; else sh.vy=-sh.vy; sh.x=Math.max(1,Math.min(W-1,sh.x)); sh.y=Math.max(1,Math.min(H-1,sh.y)); sh.life=Math.max(sh.life,0.8); }   // 반사막
    else if(!sh.boomer&&(sh.x<0||sh.x>W||sh.y<0||sh.y>H||mapBlocks(sh.x,sh.y))){sh.life=0; continue;}
    for(const b of al){ if(sh.music&&!sh.wild&&b.team===sh.team&&b!==sh.src&&!b.dead&&!b.summon&&!b.neutral){   // 뮤지션: 아군은 통과하며 회복
        if(!sh.healed.has(b)&&Math.hypot(b.x-sh.x,b.y-sh.y)<b.r){ sh.healed.add(b); heal(b,sh.dmg,sh.src,'soft'); } continue; }
      if(b.dead||b===sh.src||(!sh.wild&&b.team===sh.team)||sh.life<=0) continue;
      if(sh.pierce){ if(!sh.hit.has(b)&&Math.hypot(b.x-sh.x,b.y-sh.y)<b.r+(sh.hw||12)){ sh.hit.add(b); deal(b,sh.dmg+(sh.pct?Math.round(b.maxhp*sh.pct):0),sh.src,{big:true,basic:!sh.skill,proj:true,noKnock:true}); if(sh.slow&&!b.dead&&canCC(b)) b.blackSlow=t+2; if(!batching){ sparks(b.x,b.y,sh.kind==='black'?'#7048e8':'#fff3bf',10); if(sh.kind==='silver'||sh.kind==='black') rings.push({x:b.x,y:b.y,r:b.r*0.6,max:b.r*1.8,life:0.22,col:sh.kind==='black'?'#9775fa':'#f8f9fa'}); } } continue; }   // 관통 검기
      const s=weaponSeg(b);
      if(s&&!s.laser&&segPointDist(s.x1,s.y1,s.x2,s.y2,sh.x,sh.y).d<s.th/2+4){ sh.life=0; b.st.block++; sparks(sh.x,sh.y,'#ffd23f',6); sfx('block'); text(sh.x,sh.y-8,'막음','#ffd23f',12); break; }
      if(Math.hypot(b.x-sh.x,b.y-sh.y)<b.r){ sh.life=0; deal(b,sh.dmg,sh.src,{big:sh.kind==='bullet'||sh.big,basic:!sh.skill,proj:true,origin:{x:sh.x-sh.vx,y:sh.y-sh.vy}});
        if(sh.launch&&!b.dead&&canCC(b)){ launchBall(b,sh.vx,sh.vy,620,0.4); if(sh.src.m.sports&&hostile(sh.src,b)) b.wallMark={src:sh.src,until:t+1.2,pct:SPORTS_PCT[sh.src.m.sports-1]}; if(!batching) sparks(b.x,b.y,'#f8f9fa',12); } break; }
    }
  }
  shots=shots.filter(a=>a.life>0);
  // 스킬 투사체 (유도, 막을 수 없음)
  for(const h of homers){ const tg=h.tgt; if(tg.dead){h.done=true; continue;}
    const dx=tg.x-h.x, dy=tg.y-h.y, d=Math.hypot(dx,dy);
    if(d<tg.r+4){ h.done=true;
      if(h.kind==='apple') heal(tg,h.amt,h.src);
      else if(h.kind==='bottle'){ pools.push({x:tg.x,y:tg.y,r:POISON_R,life:h.p.dur,max:h.p.dur,dps:h.p.dps,slow:h.p.slow,owner:h.src,team:h.src.team,wild:h.wild,hitT:new Map()}); sfx('splat'); if(!batching) sparks(tg.x,tg.y,'#7bd34a',16); }
      else if(!canCC(tg)) text(tg.x,tg.y-tg.r-26,'면역','#adb5bd',13);
      else { tg.kimchi=h.dur; tg.cast=0; text(tg.x,tg.y-tg.r-26,'김치!','#ff6b6b',17); sfx('splat'); sparks(tg.x,tg.y,'#ff6b6b',14); }
      continue; }
    h.x+=dx/d*h.spd*dt; h.y+=dy/d*h.spd*dt; }
  homers=homers.filter(h=>!h.done);
  // 지뢰
  for(const mn of mines){ mn.arm-=dt; if(mn.arm>0||mn.done) continue;
    for(const b of alive()) if(b.team!==mn.team&&!b.static&&!(b.air>0)&&Math.hypot(b.x-mn.x,b.y-mn.y)<b.r+6){   // 적만 밟음 (작성자 결정)
      mn.done=true; sfx('boom'); shake=Math.max(shake,12); hitstop=Math.max(hitstop,0.08);
      if(!batching){ rings.push({x:mn.x,y:mn.y,r:8,max:60,life:0.45,col:'#ff9f43',fill:true}); rings.push({x:mn.x,y:mn.y,r:10,max:70,life:0.5,col:'#ffd23f'}); sparks(mn.x,mn.y,'#ff9f43',30); }
      text(mn.x,mn.y-20,'쾅!','#ff9f43',20);
      for(const v of alive()) if((MINE_RULE.allyHit||v.team!==mn.team)&&Math.hypot(v.x-mn.x,v.y-mn.y)<60+v.r) deal(v,mn.dmg,mn.owner,{big:true,origin:{x:mn.x,y:mn.y}});
      break; } }
  mines=mines.filter(m=>!m.done);
  // 불길
  for(const f of fires){ f.life-=dt; f.tick-=dt;
    if(f.tick<=0&&f.life>0){ f.tick=0.5;
      for(const e of balls) if(!e.dead&&!(e.air>0)&&e!==f.owner&&(f.wild||e.team!==f.team)&&segPointDist(f.x1,f.y1,f.x2,f.y2,e.x,e.y).d<f.w/2+e.r) deal(e,f.dps*0.5,f.owner,{noKnock:true}); }
    if(!batching&&Math.random()<0.35){ const k=Math.random(); parts.push({x:f.x1+(f.x2-f.x1)*k,y:f.y1+(f.y2-f.y1)*k,vx:(Math.random()-0.5)*40,vy:-30-Math.random()*50,life:0.4,col:Math.random()<0.5?'#ffb347':'#ff5a1f'}); } }
  fires=fires.filter(f=>f.life>0);
  // 대형표창
  for(const s of bigStars){ s.life-=dt; s.rot+=dt*20; s.x+=s.vx*dt; s.y+=s.vy*dt;
    if(s.x<s.r){s.x=s.r; s.vx=Math.abs(s.vx);} if(s.x>W-s.r){s.x=W-s.r; s.vx=-Math.abs(s.vx);}
    if(s.y<s.r){s.y=s.r; s.vy=Math.abs(s.vy);} if(s.y>H-s.r){s.y=H-s.r; s.vy=-Math.abs(s.vy);}
    for(const e of balls){ if(e.dead||e.air>0||e===s.owner||(!s.wild&&e.team===s.team)||Math.hypot(e.x-s.x,e.y-s.y)>=e.r+s.r) continue;
      if((s.hitT.get(e)||0)>t) continue; s.hitT.set(e,t+0.2); deal(e,s.dps*0.2,s.owner,{noKnock:true}); } }
  bigStars=bigStars.filter(s=>s.life>0);
  for(const p of parts){p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=0.9; p.vy*=0.9; p.life-=dt;} parts=parts.filter(p=>p.life>0);
  for(const x of texts){x.y-=35*dt; x.life-=dt;} texts=texts.filter(x=>x.life>0);
  for(const r of rings) r.life-=dt; rings=rings.filter(r=>r.life>0);
  const rt=realTeams();
  for(const b of balls) if(b.summon&&!b.neutral&&!b.dead&&!rt.has(b.team)){ b.dead=true; sparks(b.x,b.y,'#888',10); }
  if(!over&&rt.size<=1){ over=true; const w=balls.find(b=>!b.dead&&!b.summon);
    winKey=w?teamNames[w.team]:'무승부'; winnerText=w?winKey+' 승리!':'무승부';
    if(!batching) setTimeout(()=>sfx('win'),400); }
}
// 무기 공격 한 번 (야구 홈런 처리 포함)
function weaponHit(a,e,s){
  deal(e,atkOf(a),a,{basic:true,noKnock:s&&s.laser});
  if(a.homer&&!e.dead&&!e.static){ a.homer=false; sfx('bat'); text(e.x,e.y-e.r-26,'홈런!','#f8f9fa',18); hitstop=Math.max(hitstop,0.08);
    if(canCC(e)) launchBall(e,e.x-a.x,e.y-a.y,680,0.9,{src:a,p:a.homerP}); }
}

// ---------- 그리기 ----------
let cv=null, ctx=null;
function attachCanvas(el){ cv=el; ctx=cv.getContext('2d'); const dpr=window.devicePixelRatio||1; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
const line=(x1,y1,x2,y2)=>{ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();};
function drawStar(R,col){ ctx.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4, rr=i%2?R*0.35:R; ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr); } ctx.closePath();
  ctx.fillStyle=col; ctx.fill(); ctx.strokeStyle='#4a4f5c'; ctx.lineWidth=1; ctx.stroke(); }
function dark(hex){ const n=parseInt(hex.slice(1),16), r=n>>16, g=n>>8&255, b=n&255; return (0.299*r+0.587*g+0.114*b)<120; }
function drawFruit(x,y,r,col,leaf){ ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=col; ctx.fill(); if(leaf){ ctx.fillStyle='#51cf66'; ctx.beginPath(); ctx.ellipse(x+r*0.3,y-r*0.9,r*0.45,r*0.22,-0.6,0,Math.PI*2); ctx.fill(); } }

function drawWeapon(b){
  const d=b.def, R=b.r;
  ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.wa); ctx.lineCap='round';
  switch(d.id){
  case 'bigsword': { const L=R+b.range;
    ctx.fillStyle='#5b4632'; ctx.fillRect(R*0.3,-3,R*0.5,6); ctx.fillStyle='#c9a227'; ctx.fillRect(R*0.8,-10,5,20);
    ctx.beginPath(); ctx.moveTo(R*0.8+5,-6); ctx.lineTo(L-12,-6); ctx.lineTo(L,0); ctx.lineTo(L-12,6); ctx.lineTo(R*0.8+5,6); ctx.closePath();
    ctx.fillStyle=b.spinBoost>0?'#ffffff':'#d7dde8'; ctx.fill(); ctx.strokeStyle='#5a6270'; ctx.lineWidth=1.5; ctx.stroke(); break; }
  case 'spear': { const L=R+b.range;
    ctx.strokeStyle='#8a6a43'; ctx.lineWidth=4; line(R*0.3,0,L-14,0);
    ctx.beginPath(); ctx.moveTo(L-16,-7); ctx.lineTo(L,0); ctx.lineTo(L-16,7); ctx.closePath(); ctx.fillStyle='#dfe6ef'; ctx.fill(); ctx.strokeStyle='#5a6270'; ctx.lineWidth=1; ctx.stroke(); break; }
  case 'lancer': { const L=R+b.range+18;
    ctx.beginPath(); ctx.moveTo(R*0.6,-11); ctx.lineTo(L,0); ctx.lineTo(R*0.6,11); ctx.closePath();
    ctx.fillStyle='#c8ced8'; ctx.fill(); ctx.strokeStyle='#e0605a'; ctx.lineWidth=2; ctx.stroke(); ctx.fillStyle='#e0605a'; ctx.fillRect(R*0.4,-13,5,26); break; }
  case 'archer':
    ctx.strokeStyle='#8a6a43'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(R-2,0,16,-1.1,1.1); ctx.stroke();
    ctx.strokeStyle='#ddd'; ctx.lineWidth=1; line(R-2+16*Math.cos(-1.1),16*Math.sin(-1.1),R-2+16*Math.cos(1.1),16*Math.sin(1.1)); break;
  case 'dagger': { const L=R+b.range;
    ctx.fillStyle='#4a3a5c'; ctx.fillRect(R*0.4,-2.5,R*0.6,5); ctx.fillStyle='#b48cff'; ctx.fillRect(R,-6,3,12);
    ctx.beginPath(); ctx.moveTo(R+3,-4); ctx.lineTo(L,0); ctx.lineTo(R+3,4); ctx.closePath(); ctx.fillStyle='#eef0f7'; ctx.fill(); ctx.strokeStyle='#5a6270'; ctx.lineWidth=1; ctx.stroke(); break; }
  case 'reaper': { const L=R+b.range;
    ctx.strokeStyle='#5a4a6a'; ctx.lineWidth=3; line(R*0.3,0,L,0);
    ctx.beginPath(); ctx.moveTo(L,0); ctx.quadraticCurveTo(L+6,-20,L-20,-26); ctx.quadraticCurveTo(L-6,-16,L-3,0); ctx.closePath();
    ctx.fillStyle='#e4e7f0'; ctx.fill(); ctx.strokeStyle='#6d5a8a'; ctx.lineWidth=1.2; ctx.stroke(); break; }
  case 'judge': { const k=b.sprayT>t?1.1:1; ctx.fillStyle='#2b2b2b'; ctx.fillRect(R*0.2,-4,(R*0.8+26)*k,8); ctx.fillStyle='#d4b46a'; ctx.fillRect(R*0.5,-5,10,10); ctx.fillStyle='#111'; ctx.fillRect(R+20*k,-3,8,6);
    if(b.sprayT>t){ ctx.save(); ctx.rotate(Math.PI); ctx.fillStyle='#2b2b2b'; ctx.fillRect(R*0.2,-4,R*0.8+22,8); ctx.fillStyle='#e9ecef'; ctx.fillRect(R*0.5,-5,10,10); ctx.restore(); } break; }
  case 'sniper':
    ctx.fillStyle='#3c4a44'; ctx.fillRect(R*0.2,-3,R*0.8+30,6); ctx.fillStyle='#222'; ctx.fillRect(R+24,-2,8,4); ctx.fillStyle='#1d2622'; ctx.fillRect(R*0.6,-8,12,5); break;
  case 'shuriken':
    if(b.atkCd<0.25){ ctx.save(); ctx.translate(R+7,0); ctx.rotate(t*6); drawStar(8,'#e4e7f0'); ctx.restore(); } break;
  case 'turretball': { const L=R+b.range;
    ctx.strokeStyle='#9aa3ad'; ctx.lineWidth=4; line(R*0.4,0,L-6,0);
    ctx.beginPath(); ctx.arc(L-3,0,6,0.7,Math.PI*2-0.7); ctx.strokeStyle='#b8c0ca'; ctx.lineWidth=4; ctx.stroke(); break; }
  case 'mine': { const L=R+b.range;
    ctx.strokeStyle='#7a5a35'; ctx.lineWidth=3; line(R*0.4,0,L-11,0);
    ctx.fillStyle='#9aa3ad'; ctx.beginPath(); ctx.moveTo(L-12,-6); ctx.lineTo(L-2,-5); ctx.quadraticCurveTo(L+3,0,L-2,5); ctx.lineTo(L-12,6); ctx.closePath(); ctx.fill(); break; }
  case 'cyber': { const L=R+b.range;
    ctx.fillStyle=b.boost>0?'#c8f7ff':'#4fd1e8'; ctx.shadowColor='#4fd1e8'; ctx.shadowBlur=b.boost>0?12:5;
    for(const o of [-6,0,6]){ ctx.beginPath(); ctx.moveTo(R-2,o-2.5); ctx.lineTo(L+(o?0:3),o*0.6); ctx.lineTo(R-2,o+2.5); ctx.closePath(); ctx.fill(); } ctx.shadowBlur=0; break; }
  case 'flame':
    ctx.fillStyle='#6b6f78'; ctx.fillRect(R*0.2,-4,R*0.8+14,8); ctx.fillStyle='#333'; ctx.fillRect(R+10,-5,6,10);
    if(b.fireFx>0){ ctx.globalAlpha=b.fireFx*3; ctx.fillStyle='#ffb347'; ctx.beginPath(); ctx.moveTo(R+16,-4); ctx.lineTo(R+34,-10); ctx.lineTo(R+30,0); ctx.lineTo(R+34,10); ctx.lineTo(R+16,4); ctx.fill(); ctx.globalAlpha=1; } break;
  case 'apple': if(b.atkCd<0.4) drawFruit(R+6,0,6,'#e03131',true); break;
  case 'mango': if(b.atkCd<0.4){ ctx.fillStyle='#ffa94d'; ctx.beginPath(); ctx.ellipse(R+7,0,8,5.5,0,0,Math.PI*2); ctx.fill(); } break;
  case 'watermelon': { const L=R+b.range;
    ctx.strokeStyle='#6b4f2a'; ctx.lineWidth=4; line(R*0.4,0,R+8,0);
    ctx.beginPath(); ctx.moveTo(R+6,-4); ctx.lineTo(L,-13); ctx.arc(L,0,13,-Math.PI/2,Math.PI/2); ctx.lineTo(R+6,4); ctx.closePath();
    ctx.fillStyle='#ff6b81'; ctx.fill(); ctx.strokeStyle='#2b8a3e'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(L,0,13,-Math.PI/2,Math.PI/2); ctx.stroke(); break; }
  case 'japanese': { const L=R+b.range;
    ctx.fillStyle='#3b2f2f'; ctx.fillRect(R*0.3,-2.5,R*0.7,5);
    ctx.beginPath(); ctx.moveTo(R,-3); ctx.lineTo(L-6,-3); ctx.lineTo(L,2); ctx.lineTo(R,3); ctx.closePath();
    ctx.fillStyle=b.spinDash>0?'#c3fae8':'#e9ecef'; ctx.fill(); ctx.strokeStyle='#868e96'; ctx.lineWidth=1; ctx.stroke(); break; }
  case 'chinese':
    ctx.strokeStyle='#495057'; ctx.lineWidth=4; line(R*0.3,0,R+6,0);
    ctx.beginPath(); ctx.arc(R+16,0,11,0,Math.PI*2); ctx.fillStyle='#343a40'; ctx.fill(); ctx.strokeStyle='#868e96'; ctx.lineWidth=2; ctx.stroke();
    if(b.fireFx>0){ ctx.globalAlpha=b.fireFx*3; ctx.fillStyle='#ffa94d'; ctx.beginPath(); ctx.arc(R+16,-6,7,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; } break;
  case 'korean': ctx.strokeStyle='#c9a227'; ctx.lineWidth=2; line(R*0.5,-3,R+22,-1); line(R*0.5,3,R+22,1); break;
  case 'laser': { const s=weaponSeg(b); if(!s) break; const L=Math.hypot(s.x2-b.x,s.y2-b.y), th=s.th;
    ctx.shadowColor='#a9e34b'; ctx.shadowBlur=th>8?18:8;
    ctx.globalAlpha=0.35; ctx.strokeStyle='#a9e34b'; ctx.lineWidth=th+6; line(R,0,L,0);
    ctx.globalAlpha=1; ctx.strokeStyle=th>8?'#f4fce3':'#d8f5a2'; ctx.lineWidth=th*0.6; line(R,0,L,0); ctx.shadowBlur=0;
    ctx.fillStyle='#5c940d'; ctx.fillRect(R-4,-5,9,10); break; }
  case 'thunder': { const L=R+b.range*0.4;   // 번개 막대
    ctx.strokeStyle='#868e96'; ctx.lineWidth=2.5; line(R*0.5,0,L,0); ctx.beginPath(); ctx.moveTo(L-2,-7); ctx.lineTo(L+5,-1); ctx.lineTo(L,0); ctx.lineTo(L+7,7); ctx.lineTo(L-1,1); ctx.lineTo(L+3,0); ctx.closePath(); ctx.fillStyle='#ffe066'; ctx.fill(); break; }
  case 'copy': { const L=R+b.range;   // 커서 모양 칼
    ctx.fillStyle='#e7f5ff'; ctx.beginPath(); ctx.moveTo(R,-4); ctx.lineTo(L-8,-4); ctx.lineTo(L,0); ctx.lineTo(L-8,4); ctx.lineTo(R,4); ctx.closePath(); ctx.fill(); ctx.strokeStyle='#1c7ed6'; ctx.lineWidth=1.5; ctx.stroke(); break; }
  case 'master': { const L=R+b.range;   // 식칼
    ctx.fillStyle='#3b2f2f'; ctx.fillRect(R*0.4,-3,R*0.6,6); ctx.fillStyle='#dee2e6'; ctx.fillRect(R,-8,L-R,12); ctx.strokeStyle='#868e96'; ctx.lineWidth=1; ctx.strokeRect(R,-8,L-R,12); break; }
  case 'bowling': { const L=R+b.range;  // 볼링 핀
    ctx.fillStyle='#f8f9fa'; ctx.beginPath(); ctx.ellipse(L-8,0,9,6,0,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.ellipse(R+8,0,7,4,0,0,Math.PI*2); ctx.fill(); ctx.fillRect(R+8,-3,L-R-16,6);
    ctx.fillStyle='#e03131'; ctx.fillRect(L-22,-4,3,8); break; }
  case 'baseball': { const L=R+b.range;  // 배트
    ctx.fillStyle='#c99a5b'; ctx.beginPath(); ctx.moveTo(R*0.4,-2.5); ctx.lineTo(L-10,-6); ctx.quadraticCurveTo(L,0,L-10,6); ctx.lineTo(R*0.4,2.5); ctx.closePath(); ctx.fill();
    if(b.homer){ ctx.strokeStyle='#ffd43b'; ctx.lineWidth=2; ctx.stroke(); } break; }
  case 'golf': { ctx.strokeStyle='#adb5bd'; ctx.lineWidth=3; line(R*0.3,0,R+22,0); ctx.fillStyle='#495057'; ctx.fillRect(R+18,-2,8,9); break; }   // 골프채
  case 'axe': { if(b.axeOut) break; const L=R+b.range; ctx.strokeStyle='#6b4423'; ctx.lineWidth=4; line(R*0.3,0,L,0); ctx.fillStyle='#ced4da'; ctx.beginPath(); ctx.moveTo(L-14,-2); ctx.quadraticCurveTo(L-6,-18,L+4,-14); ctx.lineTo(L+2,0); ctx.lineTo(L+4,14); ctx.quadraticCurveTo(L-6,18,L-14,2); ctx.closePath(); ctx.fill(); ctx.strokeStyle='#495057'; ctx.lineWidth=1.2; ctx.stroke(); break; }   // 도끼
  case 'billiards': { const L=R+b.range;  // 큐대
    ctx.strokeStyle='#8a6a43'; ctx.lineWidth=4; line(R*0.3,0,L-6,0); ctx.strokeStyle='#e7f5ff'; ctx.lineWidth=3; line(L-6,0,L,0); break; }
  case 'basketball': { // 손 대신 공 무늬만
    break; }
  case 'killer': { const L=R+b.range;   // 단검
    ctx.fillStyle='#111'; ctx.fillRect(R*0.3,-3,R*0.7,6); ctx.fillStyle='#fa5252'; ctx.fillRect(R,-7,3,14);
    ctx.beginPath(); ctx.moveTo(R+3,-5); ctx.lineTo(L,0); ctx.lineTo(R+3,5); ctx.closePath(); ctx.fillStyle=b.spinDash>0?'#ffe3e3':'#dee2e6'; ctx.fill(); ctx.strokeStyle='#495057'; ctx.lineWidth=1; ctx.stroke(); break; }
  case 'poison': // 독약병
    ctx.fillStyle='#2b8a3e'; ctx.beginPath(); ctx.arc(R+9,0,7,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#d3f9d8'; ctx.fillRect(R+14,-2.5,6,5);
    if(b.fireFx>0){ ctx.globalAlpha=b.fireFx*3; ctx.fillStyle='#a9e34b'; ctx.beginPath(); ctx.arc(R+24,0,6,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; } break;
  case 'scarecrow': { const L=R+b.range;   // 쇠스랑
    ctx.strokeStyle='#8a6a43'; ctx.lineWidth=4; line(R*0.3,0,L-10,0); ctx.strokeStyle='#adb5bd'; ctx.lineWidth=2;
    line(L-10,-7,L-10,7); for(const o of [-7,0,7]) line(L-10,o,L,o); break; }
  case 'violin': case 'viola': case 'cello': case 'contrabass': { const k=d.id==='contrabass'?1.4:d.id==='cello'?1.2:1;   // 활
    ctx.strokeStyle='#e9ecef'; ctx.lineWidth=1.5; line(R*0.2,-8*k,R+12*k,8*k); ctx.strokeStyle='#8a6a43'; ctx.lineWidth=2.5; line(R*0.2,-10*k,R+14*k,6*k);
    if(b.fireFx>0||b.atkCd<0.2){ ctx.fillStyle='#f2c14e'; ctx.font='bold 13px system-ui'; ctx.fillText('♪',R+16*k,-6); } break; }
  case 'napalm': ctx.fillStyle='#495057'; ctx.fillRect(R*0.1,-6,R*0.9+18,12); ctx.fillStyle='#212529'; ctx.fillRect(R+12,-7,8,14); if(b.fireFx>0||b.atkCd>0.9){ ctx.fillStyle='#ff922b'; ctx.beginPath(); ctx.arc(R+24,0,5,0,Math.PI*2); ctx.fill(); } break;   // 박격포
  case 'fusion': { const L=R+b.range; ctx.fillStyle='#3b2f2f'; ctx.fillRect(R*0.3,-3,R*0.7,6); ctx.fillStyle='#f783ac'; ctx.beginPath(); ctx.moveTo(R,-6); ctx.lineTo(L,0); ctx.lineTo(R,6); ctx.closePath(); ctx.fill(); ctx.strokeStyle='#ffd8a8'; ctx.lineWidth=1.5; ctx.stroke(); break; }   // 퓨전 칼
  case 'paladin': { const L=R+b.range; ctx.fillStyle='#c9a227'; ctx.fillRect(R*0.3,-3,R*0.6,6); ctx.fillRect(R*0.85,-9,4,18); ctx.beginPath(); ctx.moveTo(R*0.9+4,-5); ctx.lineTo(L-10,-5); ctx.lineTo(L,0); ctx.lineTo(L-10,5); ctx.lineTo(R*0.9+4,5); ctx.closePath(); ctx.fillStyle=b.bladeT>t?'#fff9db':'#e9ecef'; if(b.bladeT>t){ ctx.shadowColor='#ffe066'; ctx.shadowBlur=14; } ctx.fill(); ctx.shadowBlur=0; ctx.strokeStyle='#adb5bd'; ctx.lineWidth=1; ctx.stroke(); break; }   // 성검
  case 'time': { ctx.strokeStyle='#d0ebff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(R+10,0,8,0,Math.PI*2); ctx.stroke(); ctx.save(); ctx.translate(R+10,0); ctx.rotate(t*3); line(0,0,0,-6); ctx.restore(); line(R+10,0,R+15,0); break; }   // 시계
  case 'horn': // 나팔
    ctx.fillStyle='#e8b23a'; ctx.fillRect(R*0.3,-3,R*0.7+6,6); ctx.beginPath(); ctx.moveTo(R+4,-4); ctx.lineTo(R+20,-11); ctx.lineTo(R+20,11); ctx.lineTo(R+4,4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#9c6b10'; ctx.lineWidth=1; ctx.stroke(); break;
  }
  ctx.restore();
}
function drawTurret(b){
  const col=teamColor(b);
  ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.wa); ctx.fillStyle='#8f7f4f'; ctx.fillRect(0,-3,b.r+9,6); ctx.restore();
  ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fillStyle=b.flash>0?'#fff':'#5c5233'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle=col; ctx.stroke();
  ctx.fillStyle='#f2e6bf'; ctx.font='bold 11px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(Math.ceil(b.hp),b.x,b.y+1);
}
// ---------- 피격 충격 연출 ----------
// 세기 s: 최대 체력의 20%를 한 번에 맞으면 1. 맞은 방향으로 밀리며 찌그러지고, 충격파와 파편이 튐
const HIT_T=0.18;
function hitFx(tgt,src,amt){
  const s=Math.max(0.25,Math.min(1,amt/(tgt.maxhp*0.2)));
  const dx=tgt.x-(src.x===undefined?tgt.x:src.x), dy=tgt.y-(src.y===undefined?tgt.y-1:src.y), a=dx||dy?Math.atan2(dy,dx):Math.random()*Math.PI*2;
  const fresh=!(tgt.hitT>HIT_T*0.5);
  tgt.hitT=HIT_T; tgt.hitA=a; tgt.hitS=Math.max(s,fresh?0:tgt.hitS||0);
  if(!fresh) return;   // 연타 중엔 충격파를 겹쳐 그리지 않음
  ufx.push({kind:'impact',x:tgt.x+Math.cos(a+Math.PI)*tgt.r*0.7,y:tgt.y+Math.sin(a+Math.PI)*tgt.r*0.7,a,s,r:tgt.r,life:0.28,max:0.28});
  for(let i=0;i<3+Math.round(5*s);i++){ const sa=a+Math.PI+(Math.random()-0.5)*1.6, v=140+Math.random()*220*s;
    parts.push({x:tgt.x+Math.cos(a+Math.PI)*tgt.r,y:tgt.y+Math.sin(a+Math.PI)*tgt.r,vx:Math.cos(sa)*v,vy:Math.sin(sa)*v,life:0.15+Math.random()*0.15,col:i%2?'#fff':tgt.def.color}); }
}
function drawBall(b){
  if(b.hitT>0&&!b.dead){ const k=b.hitT/HIT_T, s=b.hitS||0.5, push=Math.sin(Math.PI*k)*(3+6*s), sq=0.22*s*k;
    ctx.save(); ctx.translate(b.x+Math.cos(b.hitA)*push,b.y+Math.sin(b.hitA)*push); ctx.rotate(b.hitA); ctx.scale(1-sq,1+sq*0.7); ctx.rotate(-b.hitA); ctx.translate(-b.x,-b.y);
    drawBallBody(b); ctx.restore(); return; }
  drawBallBody(b);
}
function drawBallBody(b){
  if(b.static) return drawTurret(b);
  const col=teamColor(b), d=b.def;
  for(const p of b.trail){ctx.globalAlpha=p.life*1.6; ctx.fillStyle=d.color; ctx.beginPath(); ctx.arc(p.x,p.y,b.r*0.8,0,Math.PI*2); ctx.fill();} ctx.globalAlpha=1;
  if(b.cast>0){
    ctx.save(); ctx.setLineDash([8,6]); ctx.lineWidth=3; ctx.strokeStyle=d.color==='#343a40'?'#adb5bd':d.color;
    if(['spear','shuriken','bowling'].includes(d.id)) line(b.x,b.y,b.x+Math.cos(b.castDir)*320,b.y+Math.sin(b.castDir)*320);
    else if(b.dashTarget&&['lancer','dagger','japanese','korean','thunder','basketball'].includes(d.id)){ ctx.strokeStyle=d.id==='lancer'?'#ff5470':ctx.strokeStyle; line(b.x,b.y,b.dashTarget.x,b.dashTarget.y);
      ctx.setLineDash([]); ctx.beginPath(); ctx.arc(b.dashTarget.x,b.dashTarget.y,b.dashTarget.r+8,0,Math.PI*2); ctx.stroke(); }
    else if(d.id==='bigsword'){ ctx.beginPath(); ctx.arc(b.x,b.y,b.r+b.range+10,0,Math.PI*2); ctx.stroke(); }
    else if(d.id==='chinese'){ ctx.beginPath(); ctx.arc(b.x,b.y,b.r+b.range+25,0,Math.PI*2); ctx.stroke(); }
    else if(d.id==='mango'){ ctx.beginPath(); ctx.arc(b.x,b.y,170,0,Math.PI*2); ctx.stroke(); }
    else if(d.id==='billiards'){ ctx.beginPath(); ctx.arc(b.x,b.y,150,0,Math.PI*2); ctx.stroke(); }
    else if(d.id==='flame'){ const dx=Math.cos(b.castDir), dy=Math.sin(b.castDir), L=Math.min(380,toWall(b.x,b.y,dx,dy));
      ctx.setLineDash([]); ctx.globalAlpha=0.25; ctx.lineWidth=22; ctx.strokeStyle='#ff6a2a'; line(b.x,b.y,b.x+dx*L,b.y+dy*L);
      ctx.globalAlpha=1; ctx.setLineDash([8,6]); ctx.lineWidth=2; ctx.strokeStyle='#ffb347'; line(b.x,b.y,b.x+dx*L,b.y+dy*L); }
    else { ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(b.x,b.y,b.r+12,0,Math.PI*2); ctx.stroke(); }
    ctx.restore();
  }
  if(d.id==='sniper'&&b.reload<=0&&b.stun<=0){ const e=nearest(b); if(e){ const k=Math.max(0,1-b.atkCd*b.aspd);
    ctx.globalAlpha=0.15+0.6*k*k; ctx.strokeStyle='#ff4d4d'; ctx.lineWidth=1+k; line(b.x,b.y,e.x,e.y); ctx.globalAlpha=1; } }
  let lifted=false;
  if(d.id==='chinese'&&b.cast>0){ const k=Math.sin(Math.PI*(1-b.cast/0.4)); ctx.save();
    ctx.globalAlpha=0.35; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(b.x,b.y+b.r*0.9,b.r*(1-0.3*k),b.r*0.35,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
    ctx.translate(b.x,b.y-k*14); ctx.scale(1+0.35*k,1+0.35*k); ctx.translate(-b.x,-b.y); lifted=true; }
  if(b.air>0){ const k=Math.sin(Math.PI*(1-b.air/b.airMax)); ctx.save();
    ctx.globalAlpha=0.35; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(b.x,b.y+b.r,b.r*(1-0.4*k),b.r*0.35,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
    ctx.translate(b.x,b.y-k*60); ctx.scale(1+0.5*k,1+0.5*k); ctx.translate(-b.x,-b.y); lifted=true; }
  if(b.clone) ctx.globalAlpha=0.7; if(b.down>0) ctx.globalAlpha=0.35;
  drawWeapon(b);
  if(b.rapid>0){ctx.beginPath(); ctx.arc(b.x,b.y,b.r+6,0,Math.PI*2); ctx.fillStyle='rgba(108,199,106,.3)'; ctx.fill();}
  if(b.boost>0){ctx.beginPath(); ctx.arc(b.x,b.y,b.r+6,0,Math.PI*2); ctx.fillStyle='rgba(79,209,232,.28)'; ctx.fill();}
  if(b.juicy>0){ctx.beginPath(); ctx.arc(b.x,b.y,b.r+7+Math.sin(t*8)*2,0,Math.PI*2); ctx.fillStyle='rgba(255,107,129,.28)'; ctx.fill();}
  if(b.holeSlow){ctx.beginPath(); ctx.arc(b.x,b.y,b.r+5,0,Math.PI*2); ctx.fillStyle='rgba(121,80,242,.35)'; ctx.fill();}
  if(b.m.sports&&b.wallStacks.some(x=>x>t)){ ctx.beginPath(); ctx.arc(b.x,b.y,b.r+6,0,Math.PI*2); ctx.fillStyle=`rgba(255,146,43,${0.12*b.wallStacks.filter(x=>x>t).length})`; ctx.fill(); }
  if(d.id==='durian'){ ctx.fillStyle='#8f8530'; for(let i=0;i<14;i++){ const a=i/14*Math.PI*2; ctx.beginPath(); ctx.moveTo(b.x+Math.cos(a-0.12)*b.r,b.y+Math.sin(a-0.12)*b.r); ctx.lineTo(b.x+Math.cos(a)*(b.r+7),b.y+Math.sin(a)*(b.r+7)); ctx.lineTo(b.x+Math.cos(a+0.12)*b.r,b.y+Math.sin(a+0.12)*b.r); ctx.fill(); } }
  ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fillStyle=b.flash>0?'#fff':d.color; ctx.fill();
  ctx.save(); ctx.clip();
  if(d.id==='watermelon'){ ctx.strokeStyle='#1e7b45'; ctx.lineWidth=3; for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.ellipse(b.x+i*9,b.y,3,b.r,0,0,Math.PI*2); ctx.stroke(); } }
  if(d.id==='basketball'){ ctx.strokeStyle='#5c2b06'; ctx.lineWidth=2; line(b.x-b.r,b.y,b.x+b.r,b.y); line(b.x,b.y-b.r,b.x,b.y+b.r); ctx.beginPath(); ctx.arc(b.x-b.r*1.1,b.y,b.r*0.8,-1,1); ctx.stroke(); ctx.beginPath(); ctx.arc(b.x+b.r*1.1,b.y,b.r*0.8,Math.PI-1,Math.PI+1); ctx.stroke(); }
  if(d.id==='baseball'){ ctx.strokeStyle='#e03131'; ctx.lineWidth=1.5; ctx.setLineDash([2,3]); ctx.beginPath(); ctx.arc(b.x-b.r*1.2,b.y,b.r*0.9,-0.9,0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(b.x+b.r*1.2,b.y,b.r*0.9,Math.PI-0.9,Math.PI+0.9); ctx.stroke(); ctx.setLineDash([]); }
  if(d.id==='soccer'){ ctx.fillStyle='#212529'; for(let i=0;i<5;i++){ const a=i*1.2566-1.57; ctx.beginPath(); ctx.arc(b.x+Math.cos(a)*b.r*0.55,b.y+Math.sin(a)*b.r*0.55,b.r*0.2,0,Math.PI*2); ctx.fill(); } ctx.beginPath(); ctx.arc(b.x,b.y,b.r*0.22,0,Math.PI*2); ctx.fill(); }
  if(d.id==='bowling'){ ctx.fillStyle='#868e96'; for(const [ox,oy] of [[-6,-9],[3,-11],[-1,-3]]){ ctx.beginPath(); ctx.arc(b.x+ox,b.y+oy,2.6,0,Math.PI*2); ctx.fill(); } }
  if(d.id==='golf'){ ctx.fillStyle='#dee2e6'; for(const [ox,oy] of [[-0.35,-0.3],[0.3,-0.35],[0,0.05],[-0.3,0.4],[0.35,0.35]]){ ctx.beginPath(); ctx.arc(b.x+ox*b.r,b.y+oy*b.r,b.r*0.13,0,Math.PI*2); ctx.fill(); } }   // 골프공 딤플
  if(d.id==='billiards'){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r*0.55,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
  if(d.id==='doom'&&!batching){ ctx.strokeStyle='rgba(177,151,252,.6)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(b.x,b.y,b.r*0.6,t*3,t*3+4); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.lineWidth=4; ctx.strokeStyle=col; ctx.stroke();
  if(b.iceT>t){ ctx.fillStyle='rgba(165,216,255,.45)'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+3,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#e7f5ff'; ctx.lineWidth=2; ctx.stroke(); }   // 아이스볼 빙결
  if(b.frozen>0){ ctx.fillStyle='rgba(158,197,254,.35)'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+4,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='rgba(208,235,255,.9)'; ctx.lineWidth=2; ctx.stroke(); }
  if(b.inv>0){ ctx.strokeStyle='rgba(255,224,102,.95)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+8+Math.sin(t*12)*1.5,0,Math.PI*2); ctx.stroke(); }
  if(d.id==='judge'&&b.sprayT>t){ ctx.save(); ctx.shadowColor='#ffd43b'; ctx.shadowBlur=18; ctx.globalAlpha=0.85; ctx.strokeStyle='#ffe8a3'; ctx.lineWidth=2.5;   // 심판의 문양: 발밑에서 도는 금빛 원
    for(const [R,sp] of [[b.r+30,1.6],[b.r+44,-1.1]]){ ctx.beginPath(); ctx.arc(b.x,b.y,R,0,Math.PI*2); ctx.stroke(); for(let i=0;i<12;i++){ const a=t*sp+i*Math.PI/6; ctx.beginPath(); ctx.moveTo(b.x+Math.cos(a)*(R-5),b.y+Math.sin(a)*(R-5)); ctx.lineTo(b.x+Math.cos(a)*(R+5),b.y+Math.sin(a)*(R+5)); ctx.stroke(); } }
    ctx.globalAlpha=0.35; ctx.beginPath(); for(let i=0;i<3;i++){ const a=-t*0.8+i*Math.PI*2/3; const x1=b.x+Math.cos(a)*(b.r+30), y1=b.y+Math.sin(a)*(b.r+30); if(i===0) ctx.moveTo(x1,y1); else ctx.lineTo(x1,y1); } ctx.closePath(); ctx.stroke(); ctx.restore(); }
  if(d.grade===5||b.isMaster){ const pc=b.isMaster?'#fff5e6':(ULT_COL[d.id]||'#ff4d8d');   // Ⅴ 외형: 빛나는 오라
    ctx.save(); ctx.globalAlpha=0.5+0.25*Math.sin(t*5); ctx.strokeStyle=pc; ctx.shadowColor=pc; ctx.shadowBlur=16; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+10,0,Math.PI*2); ctx.stroke();
    for(let i=0;i<6;i++){ const a=t*1.5+i*Math.PI/3; ctx.fillStyle=pc; ctx.beginPath(); ctx.arc(b.x+Math.cos(a)*(b.r+10),b.y+Math.sin(a)*(b.r+10),2.2,0,Math.PI*2); ctx.fill(); } ctx.restore(); }
  if(b.isMaster){ ctx.fillStyle='#ffffff'; ctx.strokeStyle='#ced4da'; ctx.lineWidth=1.5; ctx.fillRect(b.x-b.r*0.55,b.y-b.r*1.25,b.r*1.1,b.r*0.5); ctx.strokeRect(b.x-b.r*0.55,b.y-b.r*1.25,b.r*1.1,b.r*0.5);   // 요리사 모자
    for(const ox of [-0.45,0,0.45]){ ctx.beginPath(); ctx.arc(b.x+ox*b.r,b.y-b.r*1.35,b.r*0.36,0,Math.PI*2); ctx.fill(); ctx.stroke(); } }
  // 왕관은 작성자 요청으로 삭제 (2026-11-30)
  if(d.boss){ ctx.save(); ctx.globalAlpha=0.35+0.15*Math.sin(t*4); ctx.strokeStyle='#ff6b6b'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+9,0,Math.PI*2); ctx.stroke(); ctx.restore();   // 보스 표시
    if(d.id==='dragon'){ ctx.fillStyle='#ffd8a8'; for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(b.x+s*b.r*0.45,b.y-b.r*0.75); ctx.lineTo(b.x+s*b.r*0.75,b.y-b.r*1.45); ctx.lineTo(b.x+s*b.r*0.15,b.y-b.r*0.9); ctx.closePath(); ctx.fill(); } }
    if(d.id==='titan'){ ctx.strokeStyle='#495057'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(b.x-b.r*0.5,b.y-b.r*0.3); ctx.lineTo(b.x-b.r*0.1,b.y); ctx.lineTo(b.x-b.r*0.3,b.y+b.r*0.4); ctx.moveTo(b.x+b.r*0.2,b.y-b.r*0.6); ctx.lineTo(b.x+b.r*0.45,b.y-b.r*0.1); ctx.stroke(); } }
  if(d.id==='scarecrow'){ ctx.fillStyle='#e9c46a'; ctx.beginPath(); ctx.ellipse(b.x,b.y-b.r*0.75,b.r*1.15,b.r*0.28,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#b08968'; ctx.fillRect(b.x-b.r*0.45,b.y-b.r*1.15,b.r*0.9,b.r*0.42); }
  if(b.shield){ ctx.strokeStyle='rgba(116,192,252,.85)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+9,0,Math.PI*2); ctx.stroke(); }
  if(b.kimchi>0){ ctx.save(); ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.clip(); ctx.fillStyle='rgba(224,49,49,.45)'; ctx.fillRect(b.x-b.r,b.y-b.r*0.1,b.r*2,b.r*1.2); ctx.restore(); }
  if(!b.clone&&!b.isMaster){ const prog=b.cast>0?1:1-Math.max(0,b.skillCd)/b.cdFull;
    ctx.beginPath(); ctx.arc(b.x,b.y,b.r+5,-Math.PI/2,-Math.PI/2+prog*Math.PI*2); ctx.strokeStyle=b.kimchi>0?'#ff6b6b':prog>=1?'#ffd23f':'rgba(255,255,255,.55)'; ctx.lineWidth=2; ctx.stroke(); }
  const hpCol=d.id==='billiards'||d.id==='golf'?'#10131a':dark(d.color)?'#f1f3f5':'#10131a';
  ctx.fillStyle=hpCol; ctx.font=`bold ${Math.round(b.r*0.72)}px system-ui,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(Math.ceil(b.hp),b.x,b.y+1);
  if(lifted) ctx.restore();
  ctx.globalAlpha=1;
  ctx.fillStyle='#e8eaf0'; ctx.font='11px system-ui,sans-serif';
  ctx.fillText((b.lv>1?'★'.repeat(b.lv)+' ':'')+(b.clone?'복사본':d.name)+(d.id==='durian'&&b.atk>d.atk*LV.atk[b.lv-1]?' ⚔'+Math.round(b.atk):'')+(b.doomStacks?' ☄'+b.doomStacks:'')+(d.id==='viola'&&b.atk>d.atk*LV.atk[b.lv-1]?' ⚔'+Math.round(b.atk):'')+(b.m.harsh&&b.m.harsh<99?' ⚠'+b.harshN+'/'+b.m.harsh:''),b.x,b.y+b.r+14);
  if(b.lv===3){ ctx.strokeStyle='rgba(255,212,59,.9)'; ctx.lineWidth=1.5; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.arc(b.x,b.y,b.r+12,t,t+Math.PI*2); ctx.stroke(); ctx.setLineDash([]); }
  else if(b.lv===2){ ctx.strokeStyle='rgba(206,212,218,.6)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+11,0,Math.PI*2); ctx.stroke(); }
  let tag=''; if(b.frozen>0) tag=b.frozenBy===-9?'🔪 절대미각':'⏸ 시간 정지'; else if(b.stun>0) tag=b.iceT>t?'❄ 빙결':'💫 기절'; else if(b.charm>0) tag='💗 홀림'; else if(b.kimchi>0) tag='🌶 김치'; else if(b.root>0) tag='😱 공포'; else if(b.launch>0&&b.launchHR) tag='⚾ 날아가는 중';
  if(tag){ ctx.font='bold 11px system-ui,sans-serif'; ctx.lineWidth=3; ctx.strokeStyle='#000'; ctx.strokeText(tag,b.x,b.y-b.r-12); ctx.fillStyle=b.charm>0?'#f783ac':'#ffd23f'; ctx.fillText(tag,b.x,b.y-b.r-12); }
  if(b.burn&&b.burn.until>t&&!batching&&Math.random()<0.3) parts.push({x:b.x+(Math.random()-0.5)*b.r,y:b.y-b.r*0.5,vx:0,vy:-50,life:0.3,col:'#ff922b'});
  if(b.bleed&&b.bleed.until>t&&!batching&&Math.random()<0.2) parts.push({x:b.x+(Math.random()-0.5)*b.r,y:b.y+b.r*0.3,vx:0,vy:40,life:0.3,col:'#c92a2a'});
  if(b.charm>0){ ctx.strokeStyle='rgba(247,131,172,.8)'; ctx.lineWidth=2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(b.x,b.y,b.r+9,t*4,t*4+Math.PI*1.4); ctx.stroke(); ctx.setLineDash([]); }
  if(b.reload>0){ const w=34; ctx.fillStyle='#333'; ctx.fillRect(b.x-w/2,b.y-b.r-14,w,4); ctx.fillStyle='#7fbf9f'; ctx.fillRect(b.x-w/2,b.y-b.r-14,w*(1-b.reload/2),4); }
}
let ARENA={bg:'#0d0f14',grid:'#22262f',border:'#3a4152'};   // 경기장 바닥·격자·테두리 (게임 화면은 테마가 바꿈)
function render(){
  ctx.save(); ctx.clearRect(0,0,W,H); if(ARENA.bg){ ctx.fillStyle=ARENA.bg; ctx.fillRect(0,0,W,H); }
  ctx.translate(W/2,H/2); ctx.scale(cam.z,cam.z); ctx.translate(-cam.x,-cam.y);
  if(shake>0) ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake);
  if(ARENA.grid){ ctx.strokeStyle=ARENA.grid; ctx.lineWidth=1; for(let i=1;i<10;i++){line(i*60,0,i*60,H); line(0,i*60,W,i*60);} }
  ctx.strokeStyle=ARENA.border; ctx.lineWidth=3; ctx.strokeRect(1.5,1.5,W-3,H-3);
  drawMap();
  for(const h of holes){ const a=Math.min(1,h.life*2,(h.max-h.life)*4);
    const g=ctx.createRadialGradient(h.x,h.y,2,h.x,h.y,h.r); g.addColorStop(0,'rgba(0,0,0,'+a+')'); g.addColorStop(0.7,'rgba(40,10,80,'+(0.85*a)+')'); g.addColorStop(1,'rgba(121,80,242,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(h.x,h.y,h.r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(177,151,252,'+(0.7*a)+')'; ctx.lineWidth=2; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(h.x,h.y,h.r*(0.45+k*0.2),-t*(3+k)+k*2,-t*(3+k)+k*2+2.2); ctx.stroke(); } }
  if(arenaEv) drawArenaEvent();
  for(const z of ices){ const a=Math.min(1,z.life*2,(z.max-z.life)*5); ctx.save(); ctx.lineCap='round'; ctx.globalAlpha=0.35*a; ctx.strokeStyle='#d0ebff'; ctx.lineWidth=z.w; ctx.beginPath(); ctx.moveTo(z.x1,z.y1); ctx.lineTo(z.x2,z.y2); ctx.stroke(); ctx.globalAlpha=0.7*a; ctx.strokeStyle='#ffffff'; ctx.lineWidth=2; ctx.setLineDash([10,8]); ctx.stroke(); ctx.restore(); }
  for(const q of pools){ const a=Math.min(1,q.life*2,(q.max-q.life)*5); ctx.globalAlpha=0.32*a; ctx.fillStyle=q.heal?'#ff922b':q.fire?'#d9480f':'#5c940d'; ctx.beginPath(); ctx.arc(q.x,q.y,q.r,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.7*a; ctx.strokeStyle=q.heal?'#ffd8a8':q.fire?'#ffa94d':'#a9e34b'; ctx.lineWidth=2; ctx.setLineDash([5,5]); ctx.beginPath(); ctx.arc(q.x,q.y,q.r,t*0.8,t*0.8+Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
    if(!batching&&Math.random()<0.3) parts.push({x:q.x+(Math.random()-0.5)*q.r*1.4,y:q.y+(Math.random()-0.5)*q.r*1.4,vx:0,vy:-30,life:0.5,col:q.heal?'#ffd8a8':q.fire?'#ff922b':'#a9e34b'}); } ctx.globalAlpha=1;
  if(masterFx>0){ ctx.fillStyle=`rgba(0,0,0,${Math.min(0.45,masterFx*0.5)})`; ctx.fillRect(0,0,W,H); }
  for(const f of ufx){ const k=f.life/f.max;
    if(f.kind==='vortex'){ ctx.save(); ctx.translate(f.x,f.y); ctx.globalAlpha=k*0.7; for(let i=0;i<6;i++){ ctx.rotate(t*3+i); ctx.strokeStyle=i%2?'#5f3dc4':'#b197fc'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,0,40+i*28*(1.3-k),0,2.2); ctx.stroke(); } ctx.restore(); }
    if(f.kind==='blast'){ ctx.save(); ctx.globalAlpha=k; const g=ctx.createRadialGradient(f.x,f.y,4,f.x,f.y,f.r*1.4); g.addColorStop(0,'rgba(255,244,200,.95)'); g.addColorStop(0.4,'rgba(255,120,30,.75)'); g.addColorStop(1,'rgba(120,20,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,f.r*1.4*(1.2-k*0.4),0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='rgba(255,200,120,'+k+')'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(f.x,f.y-f.r*2.2*k-40); ctx.lineTo(f.x,f.y); ctx.stroke(); ctx.restore(); }
    if(f.kind==='impact'){ const p=1-k; ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.globalAlpha=k; ctx.strokeStyle='#fff'; ctx.shadowColor='#fff'; ctx.shadowBlur=10;
      ctx.lineWidth=2+4*f.s*k; ctx.beginPath(); ctx.ellipse(0,0,f.r*(0.35+0.5*p)*(0.8+f.s*0.6),f.r*(0.7+0.9*p)*(0.8+f.s*0.6),0,-Math.PI/2,Math.PI/2); ctx.stroke();
      ctx.lineWidth=2; for(let i=-1;i<=1;i++){ const ang=i*0.55; line(Math.cos(ang)*f.r*0.2,Math.sin(ang)*f.r*0.2,Math.cos(ang)*f.r*(0.5+1.1*p*f.s),Math.sin(ang)*f.r*(0.5+1.1*p*f.s)); } ctx.restore(); }
    if(f.kind==='bolt'){ ctx.save(); ctx.globalAlpha=k; ctx.strokeStyle='#fff9db'; ctx.shadowColor='#ffe066'; ctx.shadowBlur=22; ctx.lineWidth=4; ctx.beginPath(); let y=f.y-260, x=f.x+((f.seed%7)-3)*6; ctx.moveTo(x,y); for(let i=1;i<=8;i++){ y=f.y-260+i*260/8; x=f.x+(i<8?Math.sin(f.seed+i*2.3)*16:0); ctx.lineTo(x,y); } ctx.stroke(); ctx.lineWidth=1.5; ctx.strokeStyle='#ffe066'; ctx.stroke(); ctx.restore(); }   // 썬더볼 천벌
    if(f.kind==='ghost'){ ctx.globalAlpha=k*0.45; ctx.fillStyle=f.col; ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; }
    if(f.kind==='redline'&&f.b&&!f.b.dead){ ctx.save(); ctx.globalAlpha=k; ctx.strokeStyle='#ff3b3b'; ctx.shadowColor='#ff0000'; ctx.shadowBlur=18; ctx.lineWidth=6*k+1; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.b.x,f.b.y); ctx.stroke(); ctx.restore(); } }
  for(const sl of slashes){ const k=sl.life/0.45; ctx.save(); ctx.translate(sl.x,sl.y); ctx.rotate(sl.a); ctx.globalAlpha=k; ctx.shadowColor='#fff'; ctx.shadowBlur=20; ctx.strokeStyle='#fffaf0'; ctx.lineWidth=2+6*k; line(-sl.r,0,sl.r,0); ctx.strokeStyle='#ffd8a8'; ctx.lineWidth=1.5; line(-sl.r*1.2,-4,sl.r*1.2,-4); ctx.restore(); }
  if(timeFx>0){ ctx.fillStyle=`rgba(116,143,252,${Math.min(0.14,timeFx*0.1)})`; ctx.fillRect(0,0,W,H); }
  for(const k of kicks){ ctx.save(); ctx.translate(k.x,k.y); ctx.rotate(k.rot); ctx.globalAlpha=0.35; ctx.fillStyle='#ff6b1a'; ctx.beginPath(); ctx.arc(0,0,k.r*1.15,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; ctx.shadowColor='#ff922b'; ctx.shadowBlur=24; ctx.beginPath(); ctx.arc(0,0,k.r*0.8,0,Math.PI*2); ctx.fillStyle='#f8f9fa'; ctx.fill(); ctx.fillStyle='#212529'; for(let i=0;i<5;i++){ const a=i*1.2566; ctx.beginPath(); ctx.arc(Math.cos(a)*k.r*0.4,Math.sin(a)*k.r*0.4,k.r*0.14,0,Math.PI*2); ctx.fill(); } ctx.restore(); }
  for(const c of cones){ ctx.globalAlpha=Math.max(0,c.life*1.6)*0.45; ctx.fillStyle=c.col; ctx.beginPath(); ctx.moveTo(c.x,c.y); ctx.arc(c.x,c.y,c.R*(1.2-c.life),c.a-c.A,c.a+c.A); ctx.closePath(); ctx.fill(); } ctx.globalAlpha=1;
  for(const f of fires){ const a=Math.min(1,f.life)*(0.8+0.2*Math.sin(t*25+f.x1)); ctx.lineCap='round';
    ctx.globalAlpha=a*0.55; ctx.strokeStyle='#ff4d1a'; ctx.lineWidth=f.w+8; line(f.x1,f.y1,f.x2,f.y2);
    ctx.globalAlpha=a; ctx.strokeStyle='#ffb347'; ctx.lineWidth=f.w*0.45; line(f.x1,f.y1,f.x2,f.y2); } ctx.globalAlpha=1; ctx.lineCap='butt';
  for(const mn of mines){ const armed=mn.arm<=0;
    if(armed){ ctx.globalAlpha=0.1; ctx.beginPath(); ctx.arc(mn.x,mn.y,60,0,Math.PI*2); ctx.fillStyle='#ff9f43'; ctx.fill(); ctx.globalAlpha=1; }
    ctx.beginPath(); ctx.arc(mn.x,mn.y,7,0,Math.PI*2); ctx.fillStyle='#3b3326'; ctx.fill(); ctx.lineWidth=2; ctx.strokeStyle=teamColor(mn.owner); ctx.stroke();
    if(armed&&(t*3)%1<0.5){ ctx.beginPath(); ctx.arc(mn.x,mn.y,2.5,0,Math.PI*2); ctx.fillStyle='#ff3b3b'; ctx.fill(); } }
  for(const r of rings){ if(r.ml===undefined) r.ml=Math.max(0.5,r.life); const k=Math.max(0,1-r.life/r.ml);   // 수명이 0.5초보다 긴 원(Ⅴ 연출)도 반지름이 음수가 안 되게
    ctx.globalAlpha=Math.max(0,r.life*2.5); ctx.beginPath(); ctx.arc(r.x,r.y,r.r+(r.max-r.r)*Math.min(1,k*1.4),0,Math.PI*2);
    if(r.fill){ctx.fillStyle=r.col; ctx.globalAlpha*=0.35; ctx.fill();} else {ctx.strokeStyle=r.col; ctx.lineWidth=4; ctx.stroke();}} ctx.globalAlpha=1;
  for(const s of bigStars){ ctx.save(); ctx.globalAlpha=Math.min(1,s.life*2); ctx.translate(s.x,s.y); ctx.rotate(s.rot);
    ctx.shadowColor='#ff7ad9'; ctx.shadowBlur=22; drawStar(s.r,'#f2f4fa'); ctx.shadowBlur=0;
    ctx.beginPath(); ctx.arc(0,0,s.r*0.18,0,Math.PI*2); ctx.fillStyle='#ff7ad9'; ctx.fill(); ctx.restore(); }
  for(const b of balls) if(!b.dead&&b.static) drawBall(b);
  for(const b of balls) if(!b.dead&&!b.static&&b.def.id==='laser') drawBall(b);
  for(const b of balls) if(!b.dead&&!b.static&&b.def.id!=='laser'&&!(b.air>0)) drawBall(b);
  for(const b of balls) if(!b.dead&&b.air>0) drawBall(b);
  for(const f of ufx){ const k=f.life/f.max;
    if(f.kind==='muzzle'){ ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.globalAlpha=k; ctx.shadowColor=f.col; ctx.shadowBlur=20; ctx.fillStyle='#fffbe6'; ctx.beginPath(); ctx.moveTo(-4,-7*k-3); ctx.lineTo(30*k+8,0); ctx.lineTo(-4,7*k+3); ctx.closePath(); ctx.fill(); ctx.fillStyle=f.col; ctx.beginPath(); ctx.arc(0,0,9*k+3,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    if(f.kind==='judgeWave'){ const R=(f.big?190:110)*(1-k)+20; ctx.save(); ctx.globalAlpha=k; ctx.shadowColor='#ffd43b'; ctx.shadowBlur=18; ctx.strokeStyle='#ffe8a3'; ctx.lineWidth=f.big?6:3; ctx.beginPath(); ctx.arc(f.x,f.y,R,0,Math.PI*2); ctx.stroke(); for(let i=0;i<8;i++){ const a=i*Math.PI/4+(1-k); ctx.beginPath(); ctx.moveTo(f.x+Math.cos(a)*R*0.7,f.y+Math.sin(a)*R*0.7); ctx.lineTo(f.x+Math.cos(a)*R*1.15,f.y+Math.sin(a)*R*1.15); ctx.stroke(); } ctx.restore(); }
    if(f.kind==='flash'){ ctx.globalAlpha=k*0.35; ctx.fillStyle=f.col; ctx.fillRect(cam.x-W,cam.y-H,W*2,H*2); ctx.globalAlpha=1; }
    if(f.kind==='spot'){ const bx=f.b&&!f.b.dead?f.b.x:f.x, by=f.b&&!f.b.dead?f.b.y:f.y, a=Math.min(1,k*3,(1-k)*8);   // 주목: 주변 어둡게 + 빛 기둥
      ctx.save(); const g=ctx.createRadialGradient(bx,by,30,bx,by,260); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,`rgba(0,0,0,${0.55*a})`); ctx.fillStyle=g; ctx.fillRect(cam.x-W,cam.y-H,W*2,H*2);
      ctx.globalAlpha=0.35*a; ctx.fillStyle=f.col; ctx.fillRect(bx-26,by-400,52,400); ctx.globalAlpha=a; ctx.strokeStyle=f.col; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(bx,by,40+30*(1-k),0,Math.PI*2); ctx.stroke(); ctx.restore(); } }
  for(const a of shots){const ang=Math.atan2(a.vy,a.vx); ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(ang);
    if(a.kind==='arrow'){ ctx.strokeStyle='#e8d7b0'; ctx.lineWidth=2; line(-14,0,4,0); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(8,0); ctx.lineTo(2,-4); ctx.lineTo(2,4); ctx.fill(); }
    else if(a.kind==='silver'||a.kind==='black'){ const sv=a.kind==='silver'; ctx.shadowColor=sv?'#f8f9fa':'#7048e8'; ctx.shadowBlur=12; ctx.strokeStyle=sv?'rgba(240,240,255,.55)':'rgba(112,72,232,.6)'; ctx.lineWidth=4; line(-46,0,0,0); ctx.fillStyle=sv?'#f1f3f5':'#25262b'; ctx.beginPath(); ctx.ellipse(0,0,9,5,0,0,Math.PI*2); ctx.fill(); ctx.strokeStyle=sv?'#adb5bd':'#9775fa'; ctx.lineWidth=1.5; ctx.stroke(); ctx.shadowBlur=0; }
    else if(a.kind==='bullet'){ ctx.strokeStyle='rgba(255,240,180,.5)'; ctx.lineWidth=2; line(-40,0,0,0); ctx.fillStyle='#fff6c8'; ctx.fillRect(-4,-2,8,4); }
    else if(a.kind==='star'){ ctx.rotate(a.rot-ang); ctx.globalAlpha=Math.min(1,a.life*3); drawStar(7,'#e4e7f0'); ctx.globalAlpha=1; }
    else if(a.kind==='note'){ ctx.rotate(-ang); ctx.globalAlpha=Math.min(1,a.life*3); ctx.fillStyle=a.big?'#ffd8a8':'#f2c14e'; ctx.font=`bold ${a.big?18:14}px system-ui`; ctx.fillText('♪',0,0); ctx.globalAlpha=1; }
    else if(a.kind==='wave'){ const k=PALADIN_WAVE_SIZE; ctx.globalAlpha=Math.min(1,a.life*2); ctx.shadowColor='#ffe066'; ctx.shadowBlur=14*k; ctx.strokeStyle='#fff9db'; ctx.lineWidth=5*k; ctx.beginPath(); ctx.arc(-6*k,0,18*k,-1.1,1.1); ctx.stroke(); ctx.strokeStyle='#ffd43b'; ctx.lineWidth=2*k; ctx.beginPath(); ctx.arc(-10*k,0,18*k,-1.0,1.0); ctx.stroke(); ctx.shadowBlur=0; ctx.globalAlpha=1; }
    else if(a.kind==='shell'){ ctx.fillStyle='#495057'; ctx.beginPath(); ctx.ellipse(0,0,9,5,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#ff6b1a'; ctx.beginPath(); ctx.arc(-9,0,3,0,Math.PI*2); ctx.fill(); }
    else if(a.kind==='golf'){ ctx.beginPath(); ctx.arc(0,0,a.launch?6:4.5,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle='#adb5bd'; ctx.lineWidth=1; ctx.stroke(); if(a.launch){ ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=3; line(-26,0,-7,0); } }
    else if(a.kind==='axe'){ ctx.rotate(a.rot-ang); ctx.strokeStyle='#6b4423'; ctx.lineWidth=4; line(-12,0,12,0); ctx.fillStyle='#ced4da'; ctx.beginPath(); ctx.moveTo(6,-2); ctx.quadraticCurveTo(16,-14,20,-2); ctx.lineTo(20,2); ctx.quadraticCurveTo(16,14,6,2); ctx.closePath(); ctx.fill(); ctx.strokeStyle='#495057'; ctx.lineWidth=1.2; ctx.stroke(); }
    else if(a.kind==='ball'){ ctx.beginPath(); ctx.arc(0,0,6,0,Math.PI*2); ctx.fillStyle='#f8f9fa'; ctx.fill(); ctx.fillStyle='#212529'; ctx.beginPath(); ctx.arc(0,0,2,0,Math.PI*2); ctx.fill(); }
    else if(a.kind==='appleShot') drawFruit(0,0,5,'#e03131',true);
    else if(a.kind==='mangoShot'){ ctx.fillStyle='#ffa94d'; ctx.beginPath(); ctx.ellipse(0,0,7,5,0,0,Math.PI*2); ctx.fill(); }
    else if(a.kind==='koreanShot'){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(0,0,6,4,0,0,Math.PI*2); ctx.fill(); }
    else { ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(0,0,3,0,Math.PI*2); ctx.fill(); }
    ctx.restore();}
  for(const h of homers){ if(h.kind==='bottle'){ ctx.fillStyle='#2b8a3e'; ctx.beginPath(); ctx.arc(h.x,h.y,6,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#d3f9d8'; ctx.fillRect(h.x-2,h.y-10,4,5); continue; }
    if(h.kind==='apple'){ ctx.save(); ctx.shadowColor='#69db7c'; ctx.shadowBlur=10; drawFruit(h.x,h.y,7,'#e03131',true); ctx.restore(); }
    else { ctx.fillStyle='#e03131'; ctx.beginPath(); for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+t*8, rr=i%2?6:10; ctx.lineTo(h.x+Math.cos(a)*rr,h.y+Math.sin(a)*rr); } ctx.closePath(); ctx.fill(); } }
  for(const p of parts){ctx.globalAlpha=Math.min(1,p.life*4); ctx.strokeStyle=p.col; ctx.lineWidth=2; line(p.x,p.y,p.x-p.vx*0.03,p.y-p.vy*0.03);} ctx.globalAlpha=1;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  for(const x of texts){ctx.globalAlpha=Math.min(1,x.life*2.5); ctx.font=`bold ${x.size}px system-ui,sans-serif`; ctx.lineWidth=3; ctx.strokeStyle='#000'; ctx.strokeText(x.s,x.x,x.y); ctx.fillStyle=x.col; ctx.fillText(x.s,x.x,x.y);} ctx.globalAlpha=1;
  ctx.restore();
  for(const f of ufx) if(f.kind==='spot'){ const k=f.life/f.max, a=Math.min(1,k*3,(1-k)*8);   // 스킬 이름 배너
    ctx.save(); ctx.globalAlpha=a; ctx.fillStyle='rgba(0,0,0,.6)'; ctx.fillRect(0,H*0.3-30,W,60); ctx.fillStyle=f.col; ctx.fillRect(0,H*0.3-30,W,3); ctx.fillRect(0,H*0.3+27,W,3);
    ctx.font='900 34px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=5; ctx.strokeStyle='#000'; const x=W/2+(1-k)*-40; ctx.strokeText(f.name,x,H*0.3+1); ctx.fillStyle=f.col; ctx.fillText(f.name,x,H*0.3+1); ctx.restore(); }
  ctx.fillStyle='#8a90a0'; ctx.font='bold 13px system-ui,sans-serif'; ctx.textAlign='left'; ctx.fillText(t.toFixed(1)+'초',10,20);
  if(arenaEv){ ctx.textAlign='center'; ctx.fillStyle='#ffd43b'; ctx.fillText(EV_NAME[arenaEv.kind]||'',W/2,20); }
  if(!isFfa()&&teamNames.length){ let x=10, y=H-12; ctx.font='bold 12px system-ui,sans-serif';
    teamNames.forEach((n,i)=>{ const left=balls.filter(b=>!b.dead&&!b.summon&&b.team===i).length; const s=`${n} ${left}${teamGold[i]?' 💰'+teamGold[i]:''}`; const w=ctx.measureText(s).width;
      if(x+w>W-10){ x=10; y-=16; } ctx.fillStyle=TEAM_COL[i%8]; ctx.fillText(s,x,y); x+=w+16; }); }
  if(slowT>0){ctx.textAlign='right'; ctx.fillStyle='#ffd23f'; ctx.fillText('SLOW',W-10,20);}
  if(batching){ctx.fillStyle='rgba(0,0,0,.55)'; ctx.fillRect(0,H/2-30,W,60); ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText('자동 대전 중…',W/2,H/2);}
  else if(over&&!HOOK.noBanner){ctx.fillStyle='rgba(0,0,0,.55)'; ctx.fillRect(0,H/2-44,W,88); ctx.fillStyle='#fff'; ctx.font='bold 30px system-ui,sans-serif'; ctx.textAlign='center'; ctx.fillText(winnerText,W/2,H/2-4);
    ctx.font='13px system-ui,sans-serif'; ctx.fillStyle='#ccc'; ctx.fillText(t.toFixed(1)+'초 만에 종료 · 시작 버튼으로 다시',W/2,H/2+24);}
}


// ---------- 전투 이벤트 (라운드마다 무작위, 모든 대전에 똑같이 적용) ----------
// ---------- 맵 (작성자 요청: 도넛·별·밀어내는 벽·장애물, 2026-11-30) ----------
let MAP=null;
const MAP_NAME={square:'□ 기본',donut:'🍩 도넛',star:'⭐ 별',walls:'⇔ 밀어내는 벽',pillars:'▣ 기둥',spikes:'🌵 가시 울타리',shock:'⚡ 전기 장판',river:'🔥 용암 강'};
const MAP_DESC={square:'아무 장애물 없는 기본 경기장',donut:'둥근 경기장 가운데에 큰 구멍. 볼과 투사체가 못 지나감',star:'별 모양 경기장. 뾰족한 모서리에 몰리기 쉬움',
  walls:'양옆 벽이 주기적으로 가운데까지 밀고 들어옴',pillars:'기둥 5개가 길을 막고 투사체도 막음. 부딪히면 벽꽝도 됨',
  spikes:'가운데 줄에 가시 기둥 4개. 부딪히면 최대 체력 5% 피해',shock:'좌우 전기 장판이 5초마다 번쩍(1초 예고) → 안에 있으면 1.2초 기절',river:'가운데 용암 강을 지나면 0.5초마다 최대 체력 2% 피해'};
function setMap(kind){ const cx=W/2, cy=H/2; MAP=null; if(!kind||kind==='square') return;   // setup마다 기믹 타이머는 t 기준이라 그대로 씀
  const m={kind,circles:[],segs:[],outerR:0,poly:null};
  if(kind==='donut'){ m.outerR=292; m.circles.push({x:cx,y:cy,r:82}); }
  if(kind==='star'){ const pts=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr=i%2?175:298; pts.push({x:cx+Math.cos(a)*rr,y:cy+Math.sin(a)*rr}); }
    m.poly=pts; for(let i=0;i<10;i++){ const a=pts[i], b=pts[(i+1)%10]; m.segs.push({x1:a.x,y1:a.y,x2:b.x,y2:b.y}); } }
  if(kind==='pillars') for(const [x,y] of [[170,170],[430,170],[170,430],[430,430],[300,300]]) m.circles.push({x,y,r:x===300?34:28});
  if(kind==='spikes') for(const x of [110,230,370,490]) m.circles.push({x,y:300,r:22,spike:true});   // 피해를 주는 장애물
  if(kind==='shock') m.zones=[{x:150,y:300,r:88},{x:450,y:300,r:88}];   // 기절 장판
  if(kind==='river') m.river={y1:258,y2:342};   // 피해 지대
  MAP=m; }
const wallL=()=>MAP&&MAP.kind==='walls'?140*Math.max(0,Math.sin(t*Math.PI/4)):0;   // 밀어내는 벽: 8초 주기로 0~140까지 들어옴
function inPoly(x,y,P){ let c=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[i], b=P[j]; if(((a.y>y)!==(b.y>y))&&(x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)) c=!c; } return c; }
function mapBlocks(x,y){ if(!MAP) return false; const L=wallL(); if(L&&(x<L||x>W-L)) return true;
  if(MAP.outerR&&Math.hypot(x-W/2,y-H/2)>MAP.outerR) return true; if(MAP.poly&&!inPoly(x,y,MAP.poly)) return true;
  for(const c of MAP.circles) if(Math.hypot(x-c.x,y-c.y)<c.r) return true; return false; }
function mapCollide(b){ if(!MAP||b.static) return false; let hit=false; const cx=W/2, cy=H/2;
  const bounce=(nx,ny)=>{ const vn=b.vx*nx+b.vy*ny; if(vn<0){ b.vx-=2*vn*nx; b.vy-=2*vn*ny; } hit=true; };
  const L=wallL(); if(L){ if(b.x<L+b.r){ b.x=L+b.r; bounce(1,0); } if(b.x>W-L-b.r){ b.x=W-L-b.r; bounce(-1,0); } }
  if(MAP.outerR){ const dx=b.x-cx, dy=b.y-cy, d=Math.hypot(dx,dy)||1; if(d>MAP.outerR-b.r){ b.x=cx+dx/d*(MAP.outerR-b.r); b.y=cy+dy/d*(MAP.outerR-b.r); bounce(-dx/d,-dy/d); } }
  if(MAP.poly){ if(!inPoly(b.x,b.y,MAP.poly)){ for(let k=0;k<40&&!inPoly(b.x,b.y,MAP.poly);k++){ b.x+=(cx-b.x)*0.08; b.y+=(cy-b.y)*0.08; } hit=true; }
    for(const sg of MAP.segs){ const r=segPointDist(sg.x1,sg.y1,sg.x2,sg.y2,b.x,b.y); if(r.d<b.r&&r.d>0.01){ const nx=(b.x-r.x)/r.d, ny=(b.y-r.y)/r.d; b.x=r.x+nx*b.r; b.y=r.y+ny*b.r; bounce(nx,ny); } } }
  for(const c of MAP.circles){ const dx=b.x-c.x, dy=b.y-c.y, d=Math.hypot(dx,dy)||1; if(d<c.r+b.r){ b.x=c.x+dx/d*(c.r+b.r); b.y=c.y+dy/d*(c.r+b.r); bounce(dx/d,dy/d);
    if(c.spike&&!b.neutral&&!(b.spikeT>t)){ b.spikeT=t+0.5; deal(b,Math.round(b.maxhp*0.05),NEUTRAL,{noKnock:true,small:true}); if(!batching) sparks(b.x,b.y,'#c92a2a',6); } } }   // 가시
  return hit; }
// 맵 기믹: 전기 장판(5초마다 1초 예고 후 기절), 용암 강(지나가면 피해)
function mapTick(dt){ if(!MAP) return;
  if(MAP.zones){ const k=Math.floor(t/5); if(t%5>=4&&!MAP.warned){ MAP.warned=true; }
    if(k>(MAP.zapK||0)&&t>1){ MAP.zapK=k; MAP.warned=false; MAP.zapFx=0.35; sfx('zap');
      for(const z of MAP.zones) for(const b of alive()) if(!b.static&&!b.neutral&&!(b.air>0)&&Math.hypot(b.x-z.x,b.y-z.y)<z.r+b.r*0.5) stunBall(b,1.2); }
    if(MAP.zapFx>0) MAP.zapFx-=dt; }
  if(MAP.river){ MAP.rT=(MAP.rT||0)-dt; if(MAP.rT<=0){ MAP.rT=0.5; for(const b of alive()) if(!b.static&&!b.neutral&&!(b.air>0)&&b.y>MAP.river.y1&&b.y<MAP.river.y2) deal(b,Math.round(b.maxhp*0.02),NEUTRAL,{noKnock:true,small:true}); } } }
function drawMap(){ if(!MAP) return; const cx=W/2, cy=H/2, L=wallL();
  if(MAP.river){ const g=ctx.createLinearGradient(0,MAP.river.y1,0,MAP.river.y2); g.addColorStop(0,'rgba(255,107,26,.15)'); g.addColorStop(0.5,`rgba(255,80,20,${0.35+0.08*Math.sin(t*3)})`); g.addColorStop(1,'rgba(255,107,26,.15)'); ctx.fillStyle=g; ctx.fillRect(0,MAP.river.y1,W,MAP.river.y2-MAP.river.y1);
    ctx.strokeStyle='rgba(255,169,77,.5)'; ctx.lineWidth=2; for(let x=-40+((t*30)%60);x<W;x+=60){ ctx.beginPath(); ctx.moveTo(x,(MAP.river.y1+MAP.river.y2)/2); ctx.quadraticCurveTo(x+15,(MAP.river.y1+MAP.river.y2)/2-8,x+30,(MAP.river.y1+MAP.river.y2)/2); ctx.stroke(); } }
  if(MAP.zones){ const warn=t%5>=4, zap=MAP.zapFx>0; for(const z of MAP.zones){ ctx.save(); ctx.globalAlpha=zap?0.55:warn?(0.25+0.2*Math.sin(t*30)):0.12; ctx.fillStyle='#ffe066'; ctx.beginPath(); ctx.arc(z.x,z.y,z.r,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=0.8; ctx.strokeStyle=warn||zap?'#ffd43b':'#8f7a1f'; ctx.lineWidth=2; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.arc(z.x,z.y,z.r,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
      if(zap){ ctx.strokeStyle='#fff9db'; ctx.lineWidth=2; for(let i=0;i<5;i++){ const a=Math.random()*Math.PI*2; ctx.beginPath(); ctx.moveTo(z.x,z.y); ctx.lineTo(z.x+Math.cos(a)*z.r*0.5+Math.random()*10,z.y+Math.sin(a)*z.r*0.5); ctx.lineTo(z.x+Math.cos(a)*z.r,z.y+Math.sin(a)*z.r); ctx.stroke(); } }
      ctx.restore(); } }
  ctx.save(); ctx.fillStyle='#05060a';
  if(MAP.outerR){ ctx.beginPath(); ctx.rect(0,0,W,H); ctx.arc(cx,cy,MAP.outerR,0,Math.PI*2,true); ctx.fill('evenodd'); ctx.strokeStyle='#3a4152'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(cx,cy,MAP.outerR,0,Math.PI*2); ctx.stroke(); }
  if(MAP.poly){ ctx.beginPath(); ctx.rect(0,0,W,H); ctx.moveTo(MAP.poly[0].x,MAP.poly[0].y); for(const q of MAP.poly) ctx.lineTo(q.x,q.y); ctx.closePath(); ctx.fill('evenodd');
    ctx.strokeStyle='#ffd43b55'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(MAP.poly[0].x,MAP.poly[0].y); for(const q of MAP.poly) ctx.lineTo(q.x,q.y); ctx.closePath(); ctx.stroke(); }
  for(const c of MAP.circles){ if(c.spike){ ctx.fillStyle='#5c1f1f'; ctx.beginPath(); for(let i=0;i<16;i++){ const a=i*Math.PI/8, rr=i%2?c.r*0.7:c.r*1.25; ctx.lineTo(c.x+Math.cos(a)*rr,c.y+Math.sin(a)*rr); } ctx.closePath(); ctx.fill(); ctx.strokeStyle='#ff8787'; ctx.lineWidth=1.5; ctx.stroke(); continue; }
    const g=ctx.createRadialGradient(c.x-c.r*0.3,c.y-c.r*0.3,4,c.x,c.y,c.r); g.addColorStop(0,'#4a5160'); g.addColorStop(1,'#232733'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(c.x,c.y,c.r,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#5c6475'; ctx.lineWidth=2; ctx.stroke(); }
  if(L>0){ for(const [x0,w] of [[0,L],[W-L,L]]){ ctx.fillStyle='#2b2f3a'; ctx.fillRect(x0,0,w,H); ctx.strokeStyle='#ff922b88'; ctx.lineWidth=2; for(let y=-40;y<H;y+=28){ ctx.beginPath(); ctx.moveTo(x0,y); ctx.lineTo(x0+w,y+w*0.4); ctx.stroke(); } }
    ctx.fillStyle='#ff922b'; ctx.fillRect(L-3,0,3,H); ctx.fillRect(W-L,0,3,H); }
  ctx.restore(); }

let arenaEv=null;
const EV_NAME={meteor:'☄ 운석 낙하',spring:'💧 회복의 샘',wind:'🌪 강풍',haste:'⚡ 가속 지대',gold:'🪙 황금볼 출현',lava:'🌋 용암 벽',frenzy:'🩸 광란',vortex:'🌀 소용돌이',quake:'💥 지진',giant:'🍄 거대화',shrink:'⭕ 좁아지는 경기장',mirror:'🪞 반사막'};
const EV_DESC={meteor:'1.5초마다 운석이 떨어져 맞은 볼(아군·적 모두)에게 최대 체력 15% 피해',spring:'가운데 샘 안에 있으면 0.5초마다 최대 체력 3% 회복',
  wind:'한쪽으로 바람이 불어 모든 볼과 투사체가 밀림',haste:'모든 볼 이동속도 +35%',gold:'가운데 황금볼이 나타남. 처치한 쪽이 3골드',
  lava:'벽에 부딪힐 때마다 최대 체력 4% 피해 (0.5초에 1번)',frenzy:'모든 볼이 주는 피해 +30%',vortex:'모든 볼이 천천히 가운데로 끌려감',
  quake:'3초마다 땅이 흔들려 모든 볼이 아무 방향으로 튕겨 나감',giant:'모든 볼이 커지고 체력 +20%',shrink:'10초부터 안전 구역이 줄어듦. 밖에 있으면 초당 최대 체력 4% 피해',mirror:'기본 공격 투사체가 벽에 한 번 튕김'};
const NEUTRAL={team:-1,st:{dmg:0,ff:0,heal:0,hits:0,parry:0,block:0,kills:0},m:{},x:W/2,y:H/2,def:{id:'event'},lv:1};
const GOLD_DEF={id:'goldball',job:'event',grade:0,name:'황금볼',color:'#ffd43b',hp:160,atk:0,traits:[],spd:'빠름',type:'근접',range:'매우 짧음',aspd:'느림',skill:'',cd:1e9,r:17,p:{},desc:()=>''};
function setArenaEvent(kind){
  arenaEv=kind?{kind,t:0,meteors:[],next:1.2,tick:0,windA:Math.random()*Math.PI*2,goldBy:null}:null;
  if(kind==='giant') for(const b of balls) if(!b.static&&!b.neutral){ b.r=Math.round(b.r*1.25); b.maxhp=Math.round(b.maxhp*1.2); b.hp=Math.round(b.hp*1.2); }
  if(kind==='gold'){ const g=makeBall(GOLD_DEF,9,W/2,H/2,1); Object.assign(g,{summon:true,neutral:true,skillCd:1e9,cdFull:1e9}); balls.push(g); }
}
function updateArenaEvent(dt){ const E=arenaEv; E.t+=dt;
  if(E.kind==='meteor'){ E.next-=dt; if(E.next<=0){ E.next=1.5; E.meteors.push({x:60+Math.random()*480,y:60+Math.random()*480,t:0.9,r:55}); }
    for(const m of E.meteors){ if(m.done){ m.fx-=dt; continue; } m.t-=dt; if(m.t>0) continue; m.done=true; m.fx=0.35; sfx('boom'); shake=Math.max(shake,8);
      if(!batching){ rings.push({x:m.x,y:m.y,r:10,max:m.r,life:0.4,col:'#ff922b',fill:true}); sparks(m.x,m.y,'#ffa94d',20); }
      for(const b of alive()) if(!b.static&&!(b.air>0)&&Math.hypot(b.x-m.x,b.y-m.y)<m.r+b.r) deal(b,Math.round(b.maxhp*0.15),NEUTRAL,{big:true,origin:{x:m.x,y:m.y}}); }
    E.meteors=E.meteors.filter(m=>!m.done||m.fx>0); }
  if(E.kind==='spring'){ E.tick-=dt; if(E.tick<=0){ E.tick=0.5; for(const b of alive()) if(!b.static&&!b.neutral&&Math.hypot(b.x-W/2,b.y-H/2)<75+b.r*0.5) heal(b,b.maxhp*0.03,b,'soft'); } }
  if(E.kind==='quake'){ E.next-=dt; if(E.next<=0){ E.next=3; sfx('boom'); shake=Math.max(shake,12); for(const b of alive()) if(!b.static&&!(b.air>0)&&!b.m.steel){ const a=Math.random()*Math.PI*2; launchBall(b,Math.cos(a),Math.sin(a),380,0.25); } } }
  if(E.kind==='shrink'){ E.safeR=E.t<10?430:Math.max(150,430-(E.t-10)*14); E.tick-=dt; if(E.tick<=0){ E.tick=0.5;
      for(const b of alive()) if(!b.static&&!b.neutral&&Math.hypot(b.x-W/2,b.y-H/2)>E.safeR) deal(b,Math.round(b.maxhp*0.02),NEUTRAL,{noKnock:true,small:true}); } }
  if(E.kind==='vortex'){ for(const b of alive()) if(!b.static&&!(b.air>0)&&!b.m.steel){ const dx=W/2-b.x, dy=H/2-b.y, d=Math.hypot(dx,dy); if(d>20){ b.x+=dx/d*38*dt; b.y+=dy/d*38*dt; } } }
  if(E.kind==='wind'){ const cx=Math.cos(E.windA), cy=Math.sin(E.windA);
    for(const b of alive()) if(!b.static&&!(b.air>0)){ b.x+=cx*45*dt; b.y+=cy*45*dt; }
    for(const s of shots){ s.vx+=cx*140*dt; s.vy+=cy*140*dt; }
    if(!batching&&Math.random()<0.6) parts.push({x:Math.random()*W,y:Math.random()*H,vx:cx*260,vy:cy*260,life:0.35,col:'rgba(200,220,255,.5)'}); }
}
function drawArenaEvent(){ const E=arenaEv;
  if(E.kind==='spring'){ ctx.beginPath(); ctx.arc(W/2,H/2,75,0,Math.PI*2); ctx.fillStyle='rgba(105,219,124,.12)'; ctx.fill(); ctx.strokeStyle='rgba(105,219,124,.5)'; ctx.lineWidth=2; ctx.setLineDash([6,5]); ctx.stroke(); ctx.setLineDash([]); }
  if(E.kind==='meteor') for(const m of E.meteors){ if(m.done) continue; const k=1-m.t/0.9; ctx.beginPath(); ctx.arc(m.x,m.y,m.r,0,Math.PI*2); ctx.fillStyle=`rgba(255,120,40,${0.08+0.2*k})`; ctx.fill();
    ctx.strokeStyle='rgba(255,146,43,.8)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(m.x,m.y,m.r*k,0,Math.PI*2); ctx.stroke(); }
  if(E.kind==='shrink'&&E.safeR){ ctx.save(); ctx.fillStyle='rgba(201,42,42,.16)'; ctx.beginPath(); ctx.rect(0,0,W,H); ctx.arc(W/2,H/2,E.safeR,0,Math.PI*2,true); ctx.fill('evenodd'); ctx.strokeStyle='rgba(255,107,107,.7)'; ctx.lineWidth=3; ctx.setLineDash([10,6]); ctx.beginPath(); ctx.arc(W/2,H/2,E.safeR,0,Math.PI*2); ctx.stroke(); ctx.restore(); }
  if(E.kind==='lava'){ ctx.strokeStyle=`rgba(255,90,20,${0.45+0.2*Math.sin(t*6)})`; ctx.lineWidth=8; ctx.strokeRect(4,4,W-8,H-8); }
  if(E.kind==='frenzy'){ ctx.fillStyle='rgba(201,42,42,.06)'; ctx.fillRect(0,0,W,H); }
  if(E.kind==='vortex'){ ctx.strokeStyle='rgba(116,192,252,.25)'; ctx.lineWidth=2; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.arc(W/2,H/2,60+k*70,t*(1.5-k*0.3),t*(1.5-k*0.3)+2.5); ctx.stroke(); } }
  if(E.kind==='haste'){ ctx.strokeStyle='rgba(255,212,59,.18)'; ctx.lineWidth=3; for(let i=0;i<6;i++){ const y=((t*220+i*100)%H); line(0,y,W,y); } }
}

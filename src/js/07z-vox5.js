/* ===================== 다국적 원어 무전(07z-vox5): 나라마다 그 나라 말로 무전한다 =====================
   "영어 원어 무전하고싶은데" → "러시아어 중국어 일본어 유럽 다 필요함 해석도 밑에 작게 나오고" (2026-12-04).
   07z-vox·vox2·vox3·vox4 위에 얹는다.
   - 세력의 국적(05c3 NATION, 시작 화면에서 고름): 국군·기본 장비는 한국어(07z-vox2 문장표 그대로).
     미군 영어, 러시아군 러시아어, 중국군 중국어, 자위대 일본어, 독일군 독일어, 프랑스군 프랑스어, 스페인군 스페인어, 이탈리아군 이탈리아어.
   - 나라마다 실제 무전 절차어를 쓴다(공개 교범·교육 자료 기준):
     · 미군(ACP 125, ATP 6-02.53 전술 무전 운용(FM 6-02.53 대체)): "X, this is Y … Over / Out", Roger·Wilco·Say again·SPOTREP(SALUTE)·9-line MEDEVAC·
       사격 요청(Fire mission … Fire for effect · Danger close · Shot · Splash · End of mission)·SITREP·ACE 보고, 숫자 9는 "niner".
     · 러시아군: "X, я Y, приём" / "Понял" / "Выполняю" / "Конец связи", 부상자 "трёхсотый", 전사자 "двухсотый", 헬기 "вертушка", 드론 "птичка".
     · 중국군(인민해방군): "X，我是Y，完毕" / "收到" / "明白" / "请重复", 숫자 무전식 읽기 1=幺 2=两 7=拐 0=洞.
     · 자위대: "X、こちらY、送れ" / "了解" / "終わり" / "再送せよ", 숫자 무전식 읽기 0=マル 1=ヒト 2=フタ 7=ナナ, 포병은 特科, 공병은 施設.
     · 독일 연방군: "X von Y, kommen" / "Verstanden" / "Ende" / "Wiederholen", 숫자 2는 "zwo", 구급차 "Sanka".
     · 프랑스군: "X, ici Y, à vous" / "Reçu" / "Terminé" / "Répétez".
     · 스페인군: "X, aquí Y, cambio" / "Recibido" / "Corto" / "Repita", 대전차 "contracarro", 전차 "carro".
     · 이탈리아군: "X da Y, passo" / "Ricevuto" / "Chiudo" / "Ripetete", 대전차 "controcarro", 전차 "carro".
   - 화면 아래 무전 자막: 원어 문장, 그 밑에 작은 글씨로 한국어 해석(같은 말투·같은 숫자).
   - 목소리: 녹음 조각(vox/<언어>-h|a|b/…, 무전기 필터)이 있으면 그것, 없으면 그 언어 기기 목소리, 그것도 없으면 잡음+자막.
   - 소리 창 '무전 언어': 원어(국적 따라, 기본) / 모두 한국어.
   - 문장 고르기의 무작위는 화면 쪽 난수만 쓰고 전투 결과에는 손대지 않는다. */
const VOX5={lang:'native'};
const VOX5_K='triad-vox-lang2';
const VX_LANG={ko:{n:'한국어',tag:'KO',bcp:'ko'},en:{n:'영어',tag:'EN',bcp:'en'},ru:{n:'러시아어',tag:'RU',bcp:'ru'},zh:{n:'중국어',tag:'ZH',bcp:'zh'},ja:{n:'일본어',tag:'JA',bcp:'ja'},
  de:{n:'독일어',tag:'DE',bcp:'de'},fr:{n:'프랑스어',tag:'FR',bcp:'fr'},es:{n:'스페인어',tag:'ES',bcp:'es'},it:{n:'이탈리아어',tag:'IT',bcp:'it'}};
/* 이 세력의 무전 언어 */
function voxLang(n){if(VOX5.lang==='ko')return 'ko';const N=typeof NATION==='object'&&typeof natArmy==='function'?NATION[natArmy(n)]:null;return N&&VXL[N.lang]?N.lang:'ko';}
/* 병종 → 무전에서 부르는 갈래 */
const VX_CAT={rifle:'inf',alp:'inf',eng:'eng',mg:'mg',at:'at',atgm:'at',tb:'at',sniper:'sn',mortar:'mor',mortv:'mor',aa:'ad',zu:'ad',spaa:'ad',kmsam:'ad',ew:'ew',
  dteam:'uav',drone:'uav',fpv:'uav',ifv:'trk',bmp:'trk',tank:'tank',cev:'tank',hmv:'car',korando:'car',rexton:'car',tasman:'car',vbied:'car',sup:'log',rec:'log',amb:'med',
  spg:'art',mlrs:'art',gunship:'avn'};
const vxCat=t=>VX_CAT[t]||((UT[t]||{}).fly?'avn':(UT[t]||{}).cls==='veh'?'car':'inf');
const VX_NATO=['Alpha','Bravo','Charlie','Delta','Echo','Foxtrot','Golf','Hotel','India','Juliett','Kilo','Lima','Mike','November','Oscar','Papa'];
const vxPl=(n,a,b)=>n===1?a:b;
/* 한국어 조사 '로/으로' */
function vxRo(w){const ch=String(w).trim().slice(-1);if(/\d/.test(ch))return '036'.includes(ch)?'으로':'로';const c=ch.charCodeAt(0)-0xAC00;if(c<0||c>11171)return '로';const j=c%28;return j===0||j===8?'로':'으로';}
/* 문장 첫 글자를 대문자로(라틴·키릴 문자) */
const vxCap=s=>String(s).replace(/(^|[.!?…]\s+|[¡¿])(\p{Ll})/gu,(m,a,b)=>a+b.toUpperCase());
/* 러시아어 수 꼴: 1 / 2~4 / 5~ */
const vxRu=(n,a,b,c)=>{const m=n%100,d=n%10;return m>10&&m<20?c:d===1?a:d>=2&&d<=4?b:c;};

/* ---------- 언어마다: 호출부호, 병종 이름, 방향, 거리, 좌표 ---------- */
const VXL={
  en:{hq:['Warhorse','Saber','Viper','Reaper'],hqKo:['워호스','세이버','바이퍼','리퍼'],fdc:['Steel Rain','Thunder','Hammer','Anvil'],fdcKo:['스틸 레인','선더','해머','앤빌'],
    six:h=>`${h} 6`,sq:(h,p,s)=>`${h} ${p}-${s}`,unit:(w,n)=>`${w} ${n}`,
    cs:{eng:'Sapper',mg:'Gun',at:'Hunter',sn:'Overwatch',mor:'Mortar',ad:'Stinger',ew:'Spectrum',uav:'Raven',trk:'Track',tank:'Tank',car:'Mobile',log:'Supply',med:'Medic',art:'Redleg',avn:'Gunship',inf:'Team'},
    tn:{inf:['infantry','infantry'],eng:['engineer team','engineer teams'],mg:['machine gun','machine guns'],at:['anti-tank team','anti-tank teams'],sn:['sniper','snipers'],mor:['mortar','mortars'],
      ad:['air defense unit','air defense units'],ew:['EW team','EW teams'],uav:['drone','drones'],trk:['IFV','IFVs'],tank:['tank','tanks'],car:['vehicle','vehicles'],log:['truck','trucks'],
      med:['ambulance','ambulances'],art:['artillery piece','artillery pieces'],avn:['helicopter','helicopters']},
    dir:['east','southeast','south','southwest','west','northwest','north','northeast'],clock:h=>`${h} o'clock`,m:m=>`${m} meters`,grid:g=>`grid ${g}`,obj:i=>`Objective ${VX_NATO[i%16]}`},
  ru:{hq:['Гранит','Берёза','Утёс','Сокол'],hqKo:['그라니트','베료자','우툐스','소콜'],fdc:['Гром','Град','Молот','Буран'],fdcKo:['그롬','그라드','몰로트','부란'],
    six:h=>h,sq:(h,p,s)=>`${h}-${p}${s}`,unit:(w,n)=>`${w}-${n}`,
    cs:{eng:'Сапёр',mg:'Пулемёт',at:'Шмель',sn:'Снайпер',mor:'Самовар',ad:'Зонт',ew:'Эфир',uav:'Птичка',trk:'Коробочка',tank:'Броня',car:'Колёса',log:'Тыл',med:'Медик',art:'Арта',avn:'Вертушка',inf:'Группа'},
    tn:{inf:['пехота','пехота'],eng:['сапёры','сапёры'],mg:['пулемёт','пулемёты'],at:['гранатомётчик','гранатомётчики'],sn:['снайпер','снайперы'],mor:['миномёт','миномёты'],
      ad:['ПВО','ПВО'],ew:['РЭБ','РЭБ'],uav:['дрон','дроны'],trk:['БМП','БМП'],tank:['танк','танки'],car:['машина','машины'],log:['грузовик','грузовики'],
      med:['санитарка','санитарки'],art:['арта','арта'],avn:['вертушка','вертушки']},
    dir:['восток','юго-восток','юг','юго-запад','запад','северо-запад','север','северо-восток'],clock:h=>`на ${h} ${vxRu(h,'час','часа','часов')}`,m:m=>`${m} метров`,grid:g=>`квадрат ${g}`,obj:i=>`объект ${i+1}`},
  zh:{hq:['长江','黄河','泰山','昆仑'],hqKo:['창장','황허','타이산','쿤룬'],fdc:['雷霆','铁拳','神火','惊雷'],fdcKo:['레이팅','톄취안','선훠','징레이'],
    six:h=>h,sq:(h,p,s)=>`${h}${p}${s}`,unit:(w,n)=>`${w}${n}号`,
    cs:{eng:'工兵',mg:'机枪',at:'反坦克',sn:'狙击',mor:'迫击炮',ad:'防空',ew:'电子战',uav:'无人机',trk:'步战车',tank:'坦克',car:'突击车',log:'后勤',med:'救护',art:'炮兵',avn:'直升机',inf:'小组'},
    tn:{inf:['步兵'],eng:['工兵'],mg:['机枪'],at:['反坦克组'],sn:['狙击手'],mor:['迫击炮'],ad:['防空兵器'],ew:['电子战组'],uav:['无人机'],trk:['步战车'],tank:['坦克'],car:['车辆'],log:['卡车'],
      med:['救护车'],art:['火炮'],avn:['直升机']},
    dir:['东','东南','南','西南','西','西北','北','东北'],clock:h=>`${h}点钟方向`,m:m=>`${m}米`,grid:g=>`坐标${g}`,obj:i=>`${i+1}号目标`},
  ja:{hq:['富士','桜','雷','鷹'],hqKo:['후지','사쿠라','이카즈치','타카'],fdc:['鉄槌','稲妻','嵐','烈火'],fdcKo:['뎃쓰이','이나즈마','아라시','렛카'],
    six:h=>h,sq:(h,p,s)=>`${h}${p}${s}`,unit:(w,n)=>`${w}${n}`,
    cs:{eng:'施設',mg:'機関銃',at:'対戦車',sn:'狙撃',mor:'迫撃砲',ad:'対空',ew:'電子戦',uav:'ドローン',trk:'装甲車',tank:'戦車',car:'機動車',log:'補給',med:'救急',art:'特科',avn:'ヘリ',inf:'班'},
    tn:{inf:['歩兵'],eng:['工兵'],mg:['機関銃'],at:['対戦車班'],sn:['狙撃手'],mor:['迫撃砲'],ad:['対空火器'],ew:['電子戦班'],uav:['ドローン'],trk:['装甲車'],tank:['戦車'],car:['車両'],log:['トラック'],
      med:['救急車'],art:['火砲'],avn:['ヘリ']},
    dir:['東','南東','南','南西','西','北西','北','北東'],clock:h=>`${h}時方向`,m:m=>`${m}メートル`,grid:g=>`座標${g}`,obj:i=>`第${i+1}目標`},
  de:{hq:['Adler','Falke','Wolf','Bär'],hqKo:['아들러','팔케','볼프','베어'],fdc:['Donner','Hammer','Blitz','Amboss'],fdcKo:['도너','하머','블리츠','암보스'],
    six:h=>`${h} 6`,sq:(h,p,s)=>`${h} ${p}-${s}`,unit:(w,n)=>`${w} ${n}`,
    cs:{eng:'Pionier',mg:'MG',at:'Panzerfaust',sn:'Scharfschütze',mor:'Mörser',ad:'Flugabwehr',ew:'Horchposten',uav:'Drohne',trk:'Schützenpanzer',tank:'Panzer',car:'Fahrzeug',log:'Versorgung',med:'Sanka',art:'Artillerie',avn:'Hubschrauber',inf:'Trupp'},
    tn:{inf:['Infanterie','Infanterie'],eng:['Pioniertrupp','Pioniertrupps'],mg:['MG','MGs'],at:['Panzerabwehrtrupp','Panzerabwehrtrupps'],sn:['Scharfschütze','Scharfschützen'],mor:['Mörser','Mörser'],
      ad:['Flugabwehr','Flugabwehr'],ew:['EloKa-Trupp','EloKa-Trupps'],uav:['Drohne','Drohnen'],trk:['Schützenpanzer','Schützenpanzer'],tank:['Kampfpanzer','Kampfpanzer'],car:['Fahrzeug','Fahrzeuge'],
      log:['LKW','LKW'],med:['Sanka','Sankas'],art:['Geschütz','Geschütze'],avn:['Hubschrauber','Hubschrauber']},
    dir:['Osten','Südosten','Süden','Südwesten','Westen','Nordwesten','Norden','Nordosten'],clock:h=>`${h} Uhr`,m:m=>`${m} Meter`,grid:g=>`Planquadrat ${g}`,obj:i=>`Ziel ${VX_NATO[i%16]}`},
  fr:{hq:['Aigle','Faucon','Loup','Ours'],hqKo:['에글','포콩','루','우르스'],fdc:['Tonnerre','Marteau','Foudre','Enclume'],fdcKo:['토네르','마르토','푸드르','앙클륌'],
    six:h=>`${h} 6`,sq:(h,p,s)=>`${h} ${p}-${s}`,unit:(w,n)=>`${w} ${n}`,
    cs:{eng:'Génie',mg:'Mitrailleuse',at:'Antichar',sn:'Tireur',mor:'Mortier',ad:'Sol-air',ew:'Écoute',uav:'Drone',trk:'Blindé',tank:'Char',car:'Véhicule',log:'Logistique',med:'Sanitaire',art:'Artillerie',avn:'Hélico',inf:'Groupe'},
    tn:{inf:['infanterie ennemie','infanterie ennemie'],eng:['génie ennemi','génie ennemi'],mg:['mitrailleuse ennemie','mitrailleuses ennemies'],at:['équipe antichar ennemie','équipes antichar ennemies'],
      sn:['tireur ennemi','tireurs ennemis'],mor:['mortier ennemi','mortiers ennemis'],ad:['défense sol-air ennemie','défenses sol-air ennemies'],ew:['équipe de brouillage ennemie','équipes de brouillage ennemies'],
      uav:['drone ennemi','drones ennemis'],trk:['blindé ennemi','blindés ennemis'],tank:['char ennemi','chars ennemis'],car:['véhicule ennemi','véhicules ennemis'],log:['camion ennemi','camions ennemis'],
      med:['ambulance ennemie','ambulances ennemies'],art:['pièce ennemie','pièces ennemies'],avn:['hélicoptère ennemi','hélicoptères ennemis']},
    dir:['est','sud-est','sud','sud-ouest','ouest','nord-ouest','nord','nord-est'],clock:h=>`${h} ${vxPl(h,'heure','heures')}`,m:m=>`${m} mètres`,grid:g=>`point ${g}`,obj:i=>`objectif ${VX_NATO[i%16]}`},
  es:{hq:['Águila','Halcón','Lobo','Oso'],hqKo:['아길라','알콘','로보','오소'],fdc:['Trueno','Martillo','Rayo','Yunque'],fdcKo:['트루에노','마르티요','라요','윤케'],
    six:h=>`${h} 6`,sq:(h,p,s)=>`${h} ${p}-${s}`,unit:(w,n)=>`${w} ${n}`,
    cs:{eng:'Zapador',mg:'Ametralladora',at:'Contracarro',sn:'Tirador',mor:'Mortero',ad:'Antiaéreo',ew:'Escucha',uav:'Dron',trk:'Blindado',tank:'Carro',car:'Vehículo',log:'Logística',med:'Sanitario',art:'Artillería',avn:'Helicóptero',inf:'Pelotón'},
    tn:{inf:['infantería enemiga','infantería enemiga'],eng:['zapadores enemigos','zapadores enemigos'],mg:['ametralladora enemiga','ametralladoras enemigas'],at:['equipo contracarro enemigo','equipos contracarro enemigos'],
      sn:['tirador enemigo','tiradores enemigos'],mor:['mortero enemigo','morteros enemigos'],ad:['antiaéreo enemigo','antiaéreos enemigos'],ew:['equipo de guerra electrónica enemigo','equipos de guerra electrónica enemigos'],
      uav:['dron enemigo','drones enemigos'],trk:['blindado enemigo','blindados enemigos'],tank:['carro enemigo','carros enemigos'],car:['vehículo enemigo','vehículos enemigos'],log:['camión enemigo','camiones enemigos'],
      med:['ambulancia enemiga','ambulancias enemigas'],art:['pieza enemiga','piezas enemigas'],avn:['helicóptero enemigo','helicópteros enemigos']},
    dir:['este','sureste','sur','suroeste','oeste','noroeste','norte','noreste'],clock:h=>`a ${vxPl(h,'la',`las`)} ${h}`,m:m=>`${m} metros`,grid:g=>`cuadrícula ${g}`,obj:i=>`objetivo ${VX_NATO[i%16]}`},
  it:{hq:['Aquila','Falco','Lupo','Orso'],hqKo:['아퀼라','팔코','루포','오르소'],fdc:['Tuono','Martello','Fulmine','Incudine'],fdcKo:['투오노','마르텔로','풀미네','인쿠디네'],
    six:h=>`${h} 6`,sq:(h,p,s)=>`${h} ${p}-${s}`,unit:(w,n)=>`${w} ${n}`,
    cs:{eng:'Genio',mg:'Mitragliatrice',at:'Controcarro',sn:'Tiratore',mor:'Mortaio',ad:'Contraerei',ew:'Ascolto',uav:'Drone',trk:'Blindato',tank:'Carro',car:'Veicolo',log:'Logistica',med:'Sanità',art:'Artiglieria',avn:'Elicottero',inf:'Squadra'},
    tn:{inf:['fanteria nemica','fanteria nemica'],eng:['genieri nemici','genieri nemici'],mg:['mitragliatrice nemica','mitragliatrici nemiche'],at:['squadra controcarro nemica','squadre controcarro nemiche'],
      sn:['tiratore nemico','tiratori nemici'],mor:['mortaio nemico','mortai nemici'],ad:['contraerea nemica','contraeree nemiche'],ew:['squadra di guerra elettronica nemica','squadre di guerra elettronica nemiche'],
      uav:['drone nemico','droni nemici'],trk:['blindato nemico','blindati nemici'],tank:['carro nemico','carri nemici'],car:['veicolo nemico','veicoli nemici'],log:['camion nemico','camion nemici'],
      med:['ambulanza nemica','ambulanze nemiche'],art:['pezzo nemico','pezzi nemici'],avn:['elicottero nemico','elicotteri nemici']},
    dir:['est','sud-est','sud','sud-ovest','ovest','nord-ovest','nord','nord-est'],clock:h=>`ore ${h}`,m:m=>`${m} metri`,grid:g=>`coordinate ${g}`,obj:i=>`obiettivo ${VX_NATO[i%16]}`}};
/* 한국어 해석에 쓰는 말 */
const VXK={dir:['동','남동','남','남서','서','북서','북','북동'],clock:h=>`${h}시 방향`,m:m=>`${m}미터`,grid:g=>`좌표 ${g}`,
  tn:{inf:'보병',eng:'공병',mg:'기관총',at:'대전차조',sn:'저격수',mor:'박격포',ad:'대공 화기',ew:'전자전팀',uav:'드론',trk:'장갑차',tank:'전차',car:'차량',log:'트럭',med:'구급차',art:'포',avn:'헬기'}};

/* ---------- 호출부호 ---------- */
function vx5Cs(L,u){if(!u)return '';const D=VXL[L];voxCsKo(u);const n=u.nat,i=((n%4)+4)%4;const cat=vxCat(u.type);
  if(VOX_CS[u.type]&&VOX_CS[u.type][0]==='sq'||cat==='inf'&&!VOX_CS[u.type]){const [p,s]=voxPS(u._cs);return D.sq(D.hq[i],p,s);}
  return D.unit(D.cs[cat]||D.cs.inf,u._cs);}
function vx5CsKo(L,u){if(!u)return '';const D=VXL[L];const ko=voxCsKo(u);const i=((u.nat%4)+4)%4;const h=VOX_HQ[u.nat];
  if(h&&ko.startsWith(h+' ')){const [p,s]=voxPS(u._cs);return `${D.hqKo[i]} ${p}-${s}`;}return ko;}
const vx5Hq=(L,n)=>{const D=VXL[L];return D.six(D.hq[((n%4)+4)%4]);};
const vx5HqKo=(L,n)=>{const D=VXL[L];const h=D.hqKo[((n%4)+4)%4];return L==='en'||L==='de'||L==='fr'||L==='es'||L==='it'?`${h} 6`:h;};
const vx5Fdc=(L,n)=>VXL[L].fdc[((n%4)+4)%4],vx5FdcKo=(L,n)=>VXL[L].fdcKo[((n%4)+4)%4];

/* ---------- 사건의 사실(모든 언어가 같은 값을 쓴다) ---------- */
function vx5Place(x,z){let best=-1,bd=1e9;(G.objs||[]).forEach((o,i)=>{const d=Math.hypot(o.c+.5-x,o.r+.5-z);if(d<bd){bd=d;best=i;}});
  return {obj:best>=0&&bd<4?best:null,grid:voxGrid(x,z)};}
const vx5D8=(dx,dz)=>((Math.round(Math.atan2(dz,dx)/(Math.PI/4))%8)+8)%8;
function vx5Clock(f,dx,dz){if(f==null||!isFinite(f))return null;const b=Math.atan2(dz,dx)*180/Math.PI;const r=((b-f)%360+360)%360;return Math.round(r/30)%12||12;}
function vx5Act(e){const t=G.time||0;if(e.path&&e.path.length){const p=e.path[e.path.length-1];const px=Array.isArray(p)?p[0]:p.x,pz=Array.isArray(p)?p[1]:p.z;
    if(px!=null&&Math.hypot(px-e.x,pz-e.z)>.8)return {k:'mv',d:vx5D8(px-e.x,pz-e.z)};}
  return t-(e.firedT??-99)<4?{k:'fire'}:{k:'stop'};}
function vx5TgtK(n,x,z){let veh=0,inf=0,own=0;for(const u of G.units){const d=Math.hypot(u.x-x,u.z-z);if(UT[u.type].fly)continue;
    if(u.nat===n){if(d<2.2)own++;continue;}if(d>2.5||!seen(u,n))continue;if(UT[u.type].cls==='veh')veh++;else inf++;}
  const c=G.map&&G.map[Math.floor(z)]&&G.map[Math.floor(z)][Math.floor(x)];return {t:veh?'veh':c&&c.t==='bldg'?'bldg':inf?'inf':'none',dc:own>0};}
function vx5Facts(k,o){const u=o.u,n=o.nat??(u?u.nat:0);const X={n};
  if(o.x!=null)X.pl=vx5Place(o.x,o.z);else if(u)X.pl=vx5Place(u.x,u.z);
  if(o.e&&u){const dx=o.e.x-u.x,dz=o.e.z-u.z;X.m=voxM(Math.hypot(dx,dz));X.d=vx5D8(dx,dz);X.h=vx5Clock(o.f0,dx,dz);X.cat=vxCat(o.e.type);X.fly=!!UT[o.e.type].fly;X.veh=UT[o.e.type].cls==='veh';}
  switch(k){
    case 'order':X.kind=o.kind==='stop'?'hold':o.kind;X.more=o.more||0;if(o.tgt)X.cat=vxCat(o.tgt.type);break;
    case 'ack':X.kind=o.kind==='atk'?'atk':o.kind==='move'?'move':'hold';break;
    case 'pin':X.has=!!o.e;break;
    case 'cas':X.hw=o.hw||0;X.kia=o.kia||0;break;
    case 'medevac':X.hw=o.hw||1;X.g=voxGrid(u.x,u.z);X.foe=!!voxFoe(u);break;
    case 'medack':X.amb=voxAmb(o.nat??o.u.nat)||null;break;
    case 'spot':{const e=o.e;let cnt=0;for(const x of G.units)if(x.nat===e.nat&&x.type===e.type&&Math.hypot(x.x-e.x,x.z-e.z)<4&&seen(x,u.nat))cnt++;X.cnt=Math.max(1,cnt);
      X.act=vx5Act(e);X.g=voxGrid(e.x,e.z);break;}
    case 'air':X.kind=o.kind;break;
    case 'sup':case 'fdc':{const T=vx5TgtK(n,o.x,o.z);X.kind=o.kind||'arty';X.t=T.t;X.dc=T.dc;X.g=voxGrid(o.x,o.z);break;}
    case 'cap':case 'lost':{const i=(G.objs||[]).findIndex(q=>q.name===o.obj);X.obj=i>=0?i:0;X.objKo=o.objKo??o.obj;break;}
    case 'sitrep':{const M=UT[u.type].hpMax||10;X.pc=Math.max(10,Math.round(u.hp/M*10)*10);const am=typeof amOf==='function'&&typeof amMax==='function'&&amMax(u)?amOf(u)/amMax(u):null;
      X.col=voxColor(am);X.ct=(G.time||0)-(u.firedT??-99)<10;break;}
    case 'ace':{const r=o.rep||{};X.col=r.ammo||'amber';X.cas=r.cas||0;X.eq=r.eq==='green'?'green':'amber';break;}
    case 'amb':X.near=!!o.near;break;}
  return X;}

/* ---------- 문장표: 언어마다 같은 수·같은 순서(한국어 해석이 짝이 맞게) ---------- */
// c = {cs, hq, fdc, who, pl(자리 말), amb(구급차 호출부호), D(언어 표)}
const VX5T={
  ko(k,c,X){const T=cat=>VXK.tn[cat]||'부대',side=X.h?VXK.clock(X.h):`${VXK.dir[X.d]}쪽`,m=X.m!=null?VXK.m(X.m):'';
    const A={atk:`적 ${T(X.cat)} 제압하라`,bldg:`${c.pl} 건물에 사격하라`,hold:'현 위치 고수하라',floor:'층 이동하라',move:`${c.pl}${vxRo(c.pl)} 이동하라`};
    const act=X.act?X.act.k==='mv'?`${VXK.dir[X.act.d]}쪽으로 이동 중`:X.act.k==='fire'?'사격 중':'정지 상태':'';
    const col={green:'양호',amber:'보통',red:'부족'};
    switch(k){
      case 'order':return [`${c.who}, 여기는 ${c.hq}. ${A[X.kind]||A.move}. 이상.`,`${c.who}, ${c.hq}. ${A[X.kind]||A.move}. 감도 어떤가, 이상.`];
      case 'ack':return X.kind==='atk'?[`${c.hq}, 여기는 ${c.cs}. 실시하겠음, 교전 개시. 끝.`,`${c.cs}, 알았음, 지금 사격한다.`]
        :X.kind==='move'?[`${c.hq}, 여기는 ${c.cs}. 실시하겠음, 이동 개시. 끝.`,`${c.cs}, 알았음, 이동 중.`]:[`${c.hq}, 여기는 ${c.cs}. 알았음, 현 위치 고수. 끝.`,`${c.cs}, 알았음. 끝.`];
      case 'jam':return [`${c.cs}, ${c.cs}, 여기는 ${c.hq}. 감도 불량, 다시 보내라. 이상.`,`${c.cs}, ${c.hq}. "이동" 이후 전부 다시 보내라. 이상.`];
      case 'run':return [`${c.cs} 무전망 이탈. 전령 보낸다.`];
      case 'contact':return [`적 출현! ${c.hq}, 여기는 ${c.cs}. 적 ${T(X.cat)}, ${side}, ${m}. 교전 중. 이상.`,`접적, ${side}, ${m}, 적 ${T(X.cat)}!`,`${c.hq}, ${c.cs}. 교전 발생, 적 ${T(X.cat)} ${VXK.dir[X.d]}쪽 ${m}. 이상.`];
      case 'cas':return X.kia?[`${c.hq}, ${c.cs}. 부상 ${X.hw}명, 전사 ${X.kia}명. 계속 싸운다.`,`${c.hq}, 여기는 ${c.cs}. 사상자 보고, 부상 ${X.hw}명, 전사 ${X.kia}명. 임무 계속. 이상.`]
        :[`위생병! 위생병! ${c.cs}, 부상 ${X.hw}명! 위생병 올라와라!`,`${c.hq}, 여기는 ${c.cs}. 부상자 ${X.hw}명, 현 위치에서 응급 처치 중. 이상.`];
      case 'medevac':return [`${c.hq}, 여기는 ${c.cs}. 의무후송 요청. 1번, 좌표 ${X.g}. 3번, 긴급 ${X.hw}명. 6번, ${X.foe?'적 활동 중':'적 없음'}. 7번, 연막 표시. 이상.`];
      case 'medack':return c.amb?[`${c.cs}, 여기는 ${c.hq}. 의무후송 요청 알았음. ${c.amb} 출동. 도착하면 연막 터뜨려라. 끝.`]:[`${c.cs}, ${c.hq}. 가용 후송 수단 없음. 환자는 환자 집결점으로 옮겨라. 끝.`];
      case 'pin':return [`${c.hq}, ${c.cs}. 적 사격에 묶였다${X.has?`, ${VXK.dir[X.d]}쪽 사격`:''}! 움직일 수 없다!`,`${c.hq}, ${c.cs}. 제압됨! 우리 위치에 연막 요청! 이상!`];
      case 'fall':return [`${c.cs} 철수한다! 여기선 못 버틴다!`,`${c.hq}, ${c.cs}. 접촉 이탈, 후방으로 철수한다!`];
      case 'rally':return [`${c.hq}, ${c.cs}. 재편성 완료, 다시 전진한다.`];
      case 'spot':return X.fly?[`대공 경계! ${c.hq}, ${c.cs}. 적 ${T(X.cat)}, ${VXK.dir[X.d]}쪽, ${m}!`]
        :[`${c.hq}, 여기는 ${c.cs}. 적 상황 보고. 규모, 적 ${T(X.cat)} ${X.cnt}. 활동, ${act}. 위치, 좌표 ${X.g}. 시간, 현재. 이상.`,`${c.hq}, ${c.cs}. 적 ${T(X.cat)} ${X.cnt}, ${VXK.dir[X.d]}쪽 ${m}, ${act}.`];
      case 'air':{const a={air:'전투기',gunship:'공격헬기',heli:'헬기',cruise:'순항 미사일',tbm:'탄도 미사일'}[X.kind]||'항공 지원';return [`전 부대, 여기는 ${c.hq}. ${a} 진입, 목표 ${c.pl}. 몸 낮춰라.`];}
      case 'sup':{if(X.kind==='smoke')return [`${c.fdc}, 여기는 ${c.hq}. 사격 요청, 연막, ${c.pl}. 이상.`];const t={veh:'개활지 적 기갑',bldg:'건물 안의 적',inf:'개활지 적 보병',none:'적 추정 진지'}[X.t];
        return [`${c.fdc}, 여기는 ${c.hq}. 사격 요청. 좌표 ${X.g}. ${t}. 효력사.${X.dc?' 근접 사격.':''} 이상.`];}
      case 'fdc':return [`${c.hq}, 여기는 ${c.fdc}. 효력사, 좌표 ${X.g}${X.dc?', 근접 사격':''}. 끝.`];
      case 'shot':return ['발사, 이상.'];case 'splash':return ['탄착, 이상.'];
      case 'eom':return [`${c.fdc}, 여기는 ${c.hq}. 사격 종료, 표적 제압. 끝.`];
      case 'rounds':return [`${c.cs}, 사격 완료.`];
      case 'breach':return [`${c.cs}, 진입! 수류탄 투척!`];
      case 'clear':return [`${c.hq}, ${c.cs}. 건물 소탕 완료.`,`${c.hq}, 여기는 ${c.cs}. 건물 확보, 잔적 없음. 이상.`];
      case 'ammo':return [`${c.hq}, 여기는 ${c.cs}. 탄약 부족, 보급 요청. 이상.`,`${c.cs}, 탄약 바닥났다! 보급차 보내라!`];
      case 'inpos':return [`${c.hq}, ${c.cs}. 위치 도착.`,`${c.hq}, 여기는 ${c.cs}. 통제점 도착, 대기 중. 이상.`];
      case 'kill':return X.fly?[`격추! 적 ${T(X.cat)} 떨어진다!`]:X.veh?[`${c.hq}, ${c.cs}. 적 ${T(X.cat)} 격파!`,`명중! 적 ${T(X.cat)} 불탄다!`]:[`${c.hq}, ${c.cs}. 적 ${T(X.cat)} 무력화.`];
      case 'gone':return [`${c.cs}, 여기는 ${c.hq}. 감도 어떤가, 이상. … ${c.cs}, 응답하라.`];
      case 'cap':return [`${c.hq}, ${c.cs}. ${X.objKo} 확보!`,`${c.hq}, 여기는 ${c.cs}. ${X.objKo} 점령, 진지 강화 중. 이상.`];
      case 'lost':return [`전 부대, 여기는 ${c.hq}. ${X.objKo} 상실. 역습 준비하라.`];
      case 'arr':return [`${c.hq}, 여기는 ${c.cs}. 집결지 도착, 명령 대기 중.`];
      case 'sitq':return [`전 부대, 여기는 ${c.hq}. 상황 보고하라. 이상.`];
      case 'sitrep':return [`${c.hq}, 여기는 ${c.cs}. 상황 보고. 위치 ${c.pl}. ${X.pc>=90?'인원 이상 무':`전투력 ${X.pc}%`}. 탄약 ${col[X.col]}. ${X.ct?'교전 중':'적 접촉 없음'}. 이상.`];
      case 'test':return ['무전 점검, 감도 어떤가, 이상. … 감도 양호. 끝.'];
      case 'succ':return [`${c.hq}, ${c.cs}. 분대장 쓰러졌다. 부분대장이 지휘한다.`];
      case 'ace':return [`${c.hq}, 여기는 ${c.cs}. 목표 확보. 인원·탄약·장비 보고. 탄약 ${col[X.col]}, 사상자 ${X.cas?X.cas+'명':'없음'}, 장비 ${X.eq==='green'?'이상 없음':'일부 손상'}. 이상.`];
      case 'barrel':return [`${c.cs}, 총열 교체! 잠깐 사격 중지!`];
      case 'amb':return X.near?[`근접 매복! ${c.cs}, 수류탄 투척, 돌파한다!`]:[`매복이다! ${c.cs}, 엄폐하고 응사!`];
      case 'sayagain':return [`${c.cs}, 여기는 ${c.hq}. 다시 보내라, 이상.`,`${c.cs}, 여기는 ${c.hq}. 침착하라. 마지막 교신 다시 보내라, 이상.`];}
    return null;},

  en(k,c,X){const D=c.D,T=cat=>D.tn[cat][0],TP=(cat,n)=>`${n} enemy ${D.tn[cat][n===1?0:1]}`,side=X.h?D.clock(X.h):`to the ${D.dir[X.d]}`,m=X.m!=null?D.m(X.m):'';
    const A={atk:`Engage enemy ${T(X.cat||'inf')}`,bldg:`Engage the building at ${c.pl}`,hold:'Hold current position',floor:'Change floors',move:`Move to ${c.pl}`};
    const act=X.act?X.act.k==='mv'?`moving ${D.dir[X.act.d]}`:X.act.k==='fire'?'firing':'stationary':'';
    switch(k){
      case 'order':return [`${c.who}, this is ${c.hq}. ${A[X.kind]||A.move}. Over.`,`${c.who}, ${c.hq}. ${A[X.kind]||A.move}. How copy, over.`];
      case 'ack':return X.kind==='atk'?[`${c.hq}, this is ${c.cs}. Wilco, engaging. Out.`,`${c.cs}, roger, engaging now.`]
        :X.kind==='move'?[`${c.hq}, this is ${c.cs}. Wilco, moving. Out.`,`${c.cs}, roger, Oscar Mike.`]:[`${c.hq}, this is ${c.cs}. Roger, holding. Out.`,`${c.cs}, roger. Out.`];
      case 'jam':return [`${c.cs}, ${c.cs}, this is ${c.hq}. Unreadable, say again. Over.`,`${c.cs}, ${c.hq}. Say again all after "move". Over.`];
      case 'run':return [`${c.cs} is off the net. Sending a runner.`];
      case 'contact':return [`Contact! ${c.hq}, this is ${c.cs}. Enemy ${T(X.cat)}, ${side}, ${m}. Engaging. Over.`,`Contact, ${side}, ${m}, enemy ${T(X.cat)}!`,`${c.hq}, ${c.cs}. Troops in contact, enemy ${T(X.cat)} to the ${D.dir[X.d]}, ${m}. Over.`];
      case 'cas':return X.kia?[`${c.hq}, ${c.cs}. ${X.hw} wounded, ${X.kia} KIA. Still in the fight.`,`${c.hq}, this is ${c.cs}. Casualty report, ${X.hw} wounded, ${X.kia} KIA. Continuing mission. Over.`]
        :[`Medic! Medic! ${c.cs}, ${X.hw} wounded! Get the medic up here!`,`${c.hq}, this is ${c.cs}. ${X.hw} wounded, treating in place. Over.`];
      case 'medevac':return [`${c.hq}, this is ${c.cs}. Request nine-line medevac. Line 1, ${D.grid(X.g)}. Line 3, ${X.hw} urgent. Line 6, ${X.foe?'enemy troops in area':'no enemy troops'}. Line 7, smoke. Over.`];
      case 'medack':return c.amb?[`${c.cs}, this is ${c.hq}. Roger nine-line. ${c.amb} is en route. Pop smoke on arrival. Out.`]:[`${c.cs}, ${c.hq}. No evac assets available. Move casualties to the CCP. Out.`];
      case 'pin':return [`${c.hq}, ${c.cs}. We are pinned down${X.has?`, fire from the ${D.dir[X.d]}`:''}! Can't move!`,`${c.hq}, ${c.cs}. Suppressed! Request smoke on our position! Over!`];
      case 'fall':return [`${c.cs} falling back! We can't hold here!`,`${c.hq}, ${c.cs}. Breaking contact, moving to the rear!`];
      case 'rally':return [`${c.hq}, ${c.cs}. Reorganized, pushing forward again.`];
      case 'spot':return X.fly?[`Air guard! ${c.hq}, ${c.cs}. Enemy ${T(X.cat)}, ${D.dir[X.d]}, ${m}!`]
        :[`${c.hq}, this is ${c.cs}. SPOTREP. Size, ${TP(X.cat,X.cnt)}. Activity, ${act}. Location, ${D.grid(X.g)}. Time, now. Over.`,`${c.hq}, ${c.cs}. ${TP(X.cat,X.cnt)}, ${D.dir[X.d]}, ${m}, ${act}.`];
      case 'air':{const a={air:'Fast movers',gunship:'Attack helicopters',heli:'Helicopters',cruise:'Cruise missile',tbm:'Ballistic missile'}[X.kind]||'Air support';return [`All stations, this is ${c.hq}. ${a} inbound, target ${c.pl}. Get down.`];}
      case 'sup':{if(X.kind==='smoke')return [`${c.fdc}, this is ${c.hq}. Fire mission, smoke, ${c.pl}. Over.`];const t={veh:'Armor in the open',bldg:'Enemy in building',inf:'Infantry in the open',none:'Suspected enemy position'}[X.t];
        return [`${c.fdc}, this is ${c.hq}. Fire mission. ${D.grid(X.g)}. ${t}. Fire for effect.${X.dc?' Danger close.':''} Over.`];}
      case 'fdc':return [`${c.hq}, this is ${c.fdc}. Fire for effect, ${D.grid(X.g)}${X.dc?', danger close':''}. Out.`];
      case 'shot':return ['Shot, over.'];case 'splash':return ['Splash, over.'];
      case 'eom':return [`${c.fdc}, this is ${c.hq}. End of mission, target suppressed. Out.`];
      case 'rounds':return [`${c.cs}, rounds complete.`];
      case 'breach':return [`${c.cs}, breaching! Frag out!`];
      case 'clear':return [`${c.hq}, ${c.cs}. Building clear.`,`${c.hq}, this is ${c.cs}. Building secure, no enemy. Over.`];
      case 'ammo':return [`${c.hq}, this is ${c.cs}. Ammo red, request resupply. Over.`,`${c.cs}, we're Winchester! Send the supply truck!`];
      case 'inpos':return [`${c.hq}, ${c.cs}. Set in position.`,`${c.hq}, this is ${c.cs}. At checkpoint, standing by. Over.`];
      case 'kill':return X.fly?[`Splash one! Enemy ${T(X.cat)} down!`]:X.veh?[`${c.hq}, ${c.cs}. Enemy ${T(X.cat)} destroyed!`,`Target! Enemy ${T(X.cat)} burning!`]:[`${c.hq}, ${c.cs}. Enemy ${T(X.cat)} neutralized.`];
      case 'gone':return [`${c.cs}, this is ${c.hq}. Radio check, over. … ${c.cs}, respond.`];
      case 'cap':return [`${c.hq}, ${c.cs}. ${D.obj(X.obj)} secured!`,`${c.hq}, this is ${c.cs}. ${D.obj(X.obj)} is ours, consolidating. Over.`];
      case 'lost':return [`All stations, this is ${c.hq}. We lost ${D.obj(X.obj)}. Prepare to counterattack.`];
      case 'arr':return [`${c.hq}, this is ${c.cs}. At the assembly area, awaiting orders.`];
      case 'sitq':return [`All stations, this is ${c.hq}. Send SITREP. Over.`];
      case 'sitrep':return [`${c.hq}, this is ${c.cs}. SITREP. Location, ${c.pl}. ${X.pc>=90?'Full strength':`Combat power ${X.pc}%`}. Ammo ${X.col}. ${X.ct?'In contact':'No contact'}. Over.`];
      case 'test':return ['Radio check, over. … Lima Charlie. Out.'];
      case 'succ':return [`${c.hq}, ${c.cs}. Squad leader is down. Team leader taking command.`];
      case 'ace':return [`${c.hq}, this is ${c.cs}. Objective secure. ACE report. Ammo ${X.col}, casualties ${X.cas||'none'}, equipment ${X.eq}. Over.`];
      case 'barrel':return [`${c.cs}, barrel change! Cease fire!`];
      case 'amb':return X.near?[`Close ambush! ${c.cs}, frag out, push through!`]:[`Ambush! ${c.cs}, take cover, return fire!`];
      case 'sayagain':return [`${c.cs}, this is ${c.hq}. Say again, over.`,`${c.cs}, this is ${c.hq}. Calm down. Say again your last, over.`];}
    return null;},

  ru(k,c,X){const D=c.D,T=cat=>D.tn[cat][0],side=X.h?D.clock(X.h):`${D.dir[X.d]}`,m=X.m!=null?D.m(X.m):'';
    const A={atk:`Цель, ${T(X.cat||'inf')} противника. Подавить`,bldg:`Огонь по зданию, ${c.pl}`,hold:'Удерживать позицию',floor:'Сменить этаж',move:`Выдвигаться в ${c.pl}`};
    const act=X.act?X.act.k==='mv'?`движется на ${D.dir[X.act.d]}`:X.act.k==='fire'?'ведёт огонь':'стоит':'';const col={green:'норма',amber:'половина',red:'на исходе'};
    switch(k){
      case 'order':return [`${c.who}, я ${c.hq}. ${A[X.kind]||A.move}. Приём.`,`${c.who}, ${c.hq}. ${A[X.kind]||A.move}. Как понял? Приём.`];
      case 'ack':return X.kind==='atk'?[`${c.hq}, я ${c.cs}. Понял, выполняю, веду бой. Конец связи.`,`${c.cs}, понял, открываю огонь.`]
        :X.kind==='move'?[`${c.hq}, я ${c.cs}. Понял, выполняю, выдвигаюсь. Конец связи.`,`${c.cs}, понял, двигаюсь.`]:[`${c.hq}, я ${c.cs}. Понял, держу позицию. Конец связи.`,`${c.cs}, понял. Конец связи.`];
      case 'jam':return [`${c.cs}, ${c.cs}, я ${c.hq}. Не слышу, повторите. Приём.`,`${c.cs}, ${c.hq}. Повторите всё после «выдвигаться». Приём.`];
      case 'run':return [`${c.cs} пропал со связи. Посылаю посыльного.`];
      case 'contact':return [`Контакт! ${c.hq}, я ${c.cs}. Противник, ${T(X.cat)}, ${side}, ${m}. Веду бой. Приём.`,`Контакт, ${side}, ${m}, ${T(X.cat)}!`,`${c.hq}, ${c.cs}. Бой, ${T(X.cat)} противника, ${D.dir[X.d]}, ${m}. Приём.`];
      case 'cas':return X.kia?[`${c.hq}, ${c.cs}. Трёхсотых ${X.hw}, двухсотых ${X.kia}. Продолжаем бой.`,`${c.hq}, я ${c.cs}. Потери, трёхсотых ${X.hw}, двухсотых ${X.kia}. Задачу выполняем. Приём.`]
        :[`Медик! Медик! ${c.cs}, трёхсотых ${X.hw}! Медика сюда!`,`${c.hq}, я ${c.cs}. Трёхсотых ${X.hw}, оказываем помощь на месте. Приём.`];
      case 'medevac':return [`${c.hq}, я ${c.cs}. Нужна эвакуация. ${D.grid(X.g)}. Тяжёлых ${X.hw}. ${X.foe?'Противник рядом':'Противника нет'}. Обозначу дымом. Приём.`];
      case 'medack':return c.amb?[`${c.cs}, я ${c.hq}. Эвакуацию понял. ${c.amb} выходит к вам. По прибытии дай дым. Конец связи.`]:[`${c.cs}, ${c.hq}. Транспорта нет. Раненых на пункт сбора. Конец связи.`];
      case 'pin':return [`${c.hq}, ${c.cs}. Прижали огнём${X.has?`, огонь, направление ${D.dir[X.d]}`:''}! Не можем двигаться!`,`${c.hq}, ${c.cs}. Подавлены! Дайте дым на нашу позицию! Приём!`];
      case 'fall':return [`${c.cs} отходит! Здесь не удержимся!`,`${c.hq}, ${c.cs}. Выходим из боя, отходим в тыл!`];
      case 'rally':return [`${c.hq}, ${c.cs}. Перегруппировались, снова вперёд.`];
      case 'spot':return X.fly?[`Воздух! ${c.hq}, ${c.cs}. ${T(X.cat)} противника, ${D.dir[X.d]}, ${m}!`]
        :[`${c.hq}, я ${c.cs}. Докладываю. ${D.tn[X.cat][X.cnt===1?0:1]} противника, количество ${X.cnt}. ${act}. ${D.grid(X.g)}. Время текущее. Приём.`,`${c.hq}, ${c.cs}. ${D.tn[X.cat][X.cnt===1?0:1]} противника, ${X.cnt}, ${D.dir[X.d]}, ${m}, ${act}.`];
      case 'air':{const a={air:'Авиация',gunship:'Вертушки',heli:'Вертушки',cruise:'Крылатая ракета',tbm:'Баллистическая ракета'}[X.kind]||'Авиация';return [`Всем, я ${c.hq}. ${a} заходит, цель ${c.pl}. Всем укрыться.`];}
      case 'sup':{if(X.kind==='smoke')return [`${c.fdc}, я ${c.hq}. Огневая задача, дым, ${c.pl}. Приём.`];const t={veh:'бронетехника на открытой местности',bldg:'противник в здании',inf:'пехота на открытой местности',none:'предполагаемая позиция противника'}[X.t];
        return [`${c.fdc}, я ${c.hq}. Огневая задача. ${D.grid(X.g)}. Цель, ${t}. Огонь на поражение.${X.dc?' Свои рядом!':''} Приём.`];}
      case 'fdc':return [`${c.hq}, я ${c.fdc}. Понял, огонь на поражение, ${D.grid(X.g)}${X.dc?', свои рядом':''}. Конец связи.`];
      case 'shot':return ['Выстрел, приём.'];case 'splash':return ['Разрыв, приём.'];
      case 'eom':return [`${c.fdc}, я ${c.hq}. Стой, цель подавлена. Конец связи.`];
      case 'rounds':return [`${c.cs}, стрельбу закончил.`];
      case 'breach':return [`${c.cs}, захожу! Граната!`];
      case 'clear':return [`${c.hq}, ${c.cs}. Здание зачищено.`,`${c.hq}, я ${c.cs}. Здание наше, противника нет. Приём.`];
      case 'ammo':return [`${c.hq}, я ${c.cs}. Боеприпасы на исходе, нужен подвоз. Приём.`,`${c.cs}, патроны кончаются! Давайте подвоз!`];
      case 'inpos':return [`${c.hq}, ${c.cs}. На месте.`,`${c.hq}, я ${c.cs}. Вышел на рубеж, жду. Приём.`];
      case 'kill':return X.fly?[`Есть! Цель сбита, ${T(X.cat)} противника!`]:X.veh?[`${c.hq}, ${c.cs}. Цель уничтожена, ${T(X.cat)} противника!`,`Попадание! ${T(X.cat)} горит!`]:[`${c.hq}, ${c.cs}. Цель поражена, ${T(X.cat)} противника.`];
      case 'gone':return [`${c.cs}, я ${c.hq}. Как слышишь? Приём. … ${c.cs}, ответь.`];
      case 'cap':return [`${c.hq}, ${c.cs}. ${D.obj(X.obj)} взят!`,`${c.hq}, я ${c.cs}. ${D.obj(X.obj)} наш, закрепляемся. Приём.`];
      case 'lost':return [`Всем, я ${c.hq}. ${D.obj(X.obj)} потерян. Готовиться к контратаке.`];
      case 'arr':return [`${c.hq}, я ${c.cs}. Прибыл в район сосредоточения, жду приказа.`];
      case 'sitq':return [`Всем, я ${c.hq}. Доложить обстановку. Приём.`];
      case 'sitrep':return [`${c.hq}, я ${c.cs}. Обстановка. Место, ${c.pl}. ${X.pc>=90?'Личный состав в строю':`Боеспособность ${X.pc} процентов`}. Боеприпасы, ${col[X.col]}. ${X.ct?'Веду бой':'Контакта нет'}. Приём.`];
      case 'test':return ['Проверка связи, как слышишь? Приём. … Слышу отлично. Конец связи.'];
      case 'succ':return [`${c.hq}, ${c.cs}. Командир отделения трёхсотый. Командование принял заместитель.`];
      case 'ace':return [`${c.hq}, я ${c.cs}. Объект взят. Доклад. Боеприпасы, ${col[X.col]}. Потери, ${X.cas||'нет'}. Техника, ${X.eq==='green'?'исправна':'частично повреждена'}. Приём.`];
      case 'barrel':return [`${c.cs}, меняю ствол! Огонь прекратить!`];
      case 'amb':return X.near?[`Засада вплотную! ${c.cs}, гранаты, прорываемся!`]:[`Засада! ${c.cs}, в укрытие, огонь!`];
      case 'sayagain':return [`${c.cs}, я ${c.hq}. Повторите, приём.`,`${c.cs}, я ${c.hq}. Спокойно. Повторите последнее, приём.`];}
    return null;},

  zh(k,c,X){const D=c.D,T=cat=>D.tn[cat][0],side=X.h?D.clock(X.h):`${D.dir[X.d]}方向`,m=X.m!=null?D.m(X.m):'';
    const A={atk:`压制敌${T(X.cat||'inf')}`,bldg:`向${c.pl}建筑射击`,hold:'原地坚守',floor:'转移楼层',move:`向${c.pl}前进`};
    const meas=cat=>['trk','tank','car','log','med'].includes(cat)?'辆':cat==='avn'?'架':'个';
    const act=X.act?X.act.k==='mv'?`向${D.dir[X.act.d]}移动`:X.act.k==='fire'?'正在射击':'停止不动':'';const col={green:'充足',amber:'一半',red:'不足'};
    switch(k){
      case 'order':return [`${c.who}，我是${c.hq}。${A[X.kind]||A.move}。完毕。`,`${c.who}，${c.hq}。${A[X.kind]||A.move}。听到请回答，完毕。`];
      case 'ack':return X.kind==='atk'?[`${c.hq}，我是${c.cs}。明白，开始交战。完毕。`,`${c.cs}，收到，马上开火。`]
        :X.kind==='move'?[`${c.hq}，我是${c.cs}。明白，开始机动。完毕。`,`${c.cs}，收到，正在机动。`]:[`${c.hq}，我是${c.cs}。收到，原地坚守。完毕。`,`${c.cs}，收到。完毕。`];
      case 'jam':return [`${c.cs}，${c.cs}，我是${c.hq}。信号不清，请重复。完毕。`,`${c.cs}，${c.hq}。“前进”以后的内容请全部重复。完毕。`];
      case 'run':return [`${c.cs}联络中断。派传令兵。`];
      case 'contact':return [`发现敌人！${c.hq}，我是${c.cs}。敌${T(X.cat)}，${side}，${m}。正在交战。完毕。`,`接敌，${side}，${m}，敌${T(X.cat)}！`,`${c.hq}，${c.cs}。发生交战，敌${T(X.cat)}，${D.dir[X.d]}方向${m}。完毕。`];
      case 'cas':return X.kia?[`${c.hq}，${c.cs}。负伤${X.hw}人，阵亡${X.kia}人。继续战斗。`,`${c.hq}，我是${c.cs}。伤亡报告，负伤${X.hw}人，阵亡${X.kia}人。继续执行任务。完毕。`]
        :[`卫生员！卫生员！${c.cs}，${X.hw}人负伤！卫生员快上来！`,`${c.hq}，我是${c.cs}。${X.hw}人负伤，正在就地急救。完毕。`];
      case 'medevac':return [`${c.hq}，我是${c.cs}。请求医疗后送。一，${D.grid(X.g)}。三，紧急伤员${X.hw}人。六，${X.foe?'敌人在附近活动':'附近无敌情'}。七，烟幕标示。完毕。`];
      case 'medack':return c.amb?[`${c.cs}，我是${c.hq}。后送请求收到。${c.amb}已出发。到达后放烟幕。完毕。`]:[`${c.cs}，${c.hq}。没有后送车辆。把伤员送到伤员集合点。完毕。`];
      case 'pin':return [`${c.hq}，${c.cs}。被敌火力压制${X.has?`，火力来自${D.dir[X.d]}方向`:''}！无法移动！`,`${c.hq}，${c.cs}。被压制！请求向我位置施放烟幕！完毕！`];
      case 'fall':return [`${c.cs}撤退！这里守不住了！`,`${c.hq}，${c.cs}。脱离接触，向后撤！`];
      case 'rally':return [`${c.hq}，${c.cs}。整顿完毕，继续前进。`];
      case 'spot':return X.fly?[`防空警报！${c.hq}，${c.cs}。敌${T(X.cat)}，${D.dir[X.d]}方向，${m}！`]
        :[`${c.hq}，我是${c.cs}。敌情报告。规模，敌${T(X.cat)}${X.cnt}${meas(X.cat)}。活动，${act}。位置，${D.grid(X.g)}。时间，现在。完毕。`,`${c.hq}，${c.cs}。敌${T(X.cat)}${X.cnt}${meas(X.cat)}，${D.dir[X.d]}方向${m}，${act}。`];
      case 'air':{const a={air:'战斗机',gunship:'武装直升机',heli:'直升机',cruise:'巡航导弹',tbm:'弹道导弹'}[X.kind]||'空中支援';return [`各单位，我是${c.hq}。${a}进入，目标${c.pl}。全体隐蔽。`];}
      case 'sup':{if(X.kind==='smoke')return [`${c.fdc}，我是${c.hq}。请求射击，烟幕弹，${c.pl}。完毕。`];const t={veh:'开阔地敌装甲',bldg:'建筑内敌人',inf:'开阔地敌步兵',none:'疑似敌阵地'}[X.t];
        return [`${c.fdc}，我是${c.hq}。请求火力。${D.grid(X.g)}。${t}。效力射。${X.dc?'危险近距离！':''}完毕。`];}
      case 'fdc':return [`${c.hq}，我是${c.fdc}。收到，效力射，${D.grid(X.g)}${X.dc?'，危险近距离':''}。完毕。`];
      case 'shot':return ['已发射，完毕。'];case 'splash':return ['弹着，完毕。'];
      case 'eom':return [`${c.fdc}，我是${c.hq}。停止射击，目标已压制。完毕。`];
      case 'rounds':return [`${c.cs}，射击完毕。`];
      case 'breach':return [`${c.cs}，突入！投弹！`];
      case 'clear':return [`${c.hq}，${c.cs}。建筑清剿完毕。`,`${c.hq}，我是${c.cs}。建筑已控制，无残敌。完毕。`];
      case 'ammo':return [`${c.hq}，我是${c.cs}。弹药不足，请求补给。完毕。`,`${c.cs}，弹药快打光了！快派补给车！`];
      case 'inpos':return [`${c.hq}，${c.cs}。已到达位置。`,`${c.hq}，我是${c.cs}。到达控制点，待命。完毕。`];
      case 'kill':return X.fly?[`击落！敌${T(X.cat)}掉下去了！`]:X.veh?[`${c.hq}，${c.cs}。击毁敌${T(X.cat)}！`,`命中！敌${T(X.cat)}起火了！`]:[`${c.hq}，${c.cs}。敌${T(X.cat)}已消灭。`];
      case 'gone':return [`${c.cs}，我是${c.hq}。听到请回答，完毕。……${c.cs}，请回答。`];
      case 'cap':return [`${c.hq}，${c.cs}。${D.obj(X.obj)}已占领！`,`${c.hq}，我是${c.cs}。${D.obj(X.obj)}已夺取，正在巩固阵地。完毕。`];
      case 'lost':return [`各单位，我是${c.hq}。${D.obj(X.obj)}失守。准备反击。`];
      case 'arr':return [`${c.hq}，我是${c.cs}。已到达集结地域，等待命令。`];
      case 'sitq':return [`各单位，我是${c.hq}。报告情况。完毕。`];
      case 'sitrep':return [`${c.hq}，我是${c.cs}。情况报告。位置，${c.pl}。${X.pc>=90?'人员齐全':`战斗力百分之${X.pc}`}。弹药${col[X.col]}。${X.ct?'正在交战':'未接敌'}。完毕。`];
      case 'test':return ['试机，听到请回答，完毕。……信号良好。完毕。'];
      case 'succ':return [`${c.hq}，${c.cs}。班长负伤。副班长接替指挥。`];
      case 'ace':return [`${c.hq}，我是${c.cs}。目标已夺取。人员弹药装备报告。弹药${col[X.col]}，伤亡${X.cas?X.cas+'人':'无'}，装备${X.eq==='green'?'完好':'部分损坏'}。完毕。`];
      case 'barrel':return [`${c.cs}，换枪管！暂停射击！`];
      case 'amb':return X.near?[`近距离伏击！${c.cs}，投弹，冲出去！`]:[`有埋伏！${c.cs}，隐蔽还击！`];
      case 'sayagain':return [`${c.cs}，我是${c.hq}。请重复，完毕。`,`${c.cs}，我是${c.hq}。冷静。请重复上一次通话，完毕。`];}
    return null;},

  ja(k,c,X){const D=c.D,T=cat=>D.tn[cat][0],side=X.h?D.clock(X.h):`${D.dir[X.d]}方向`,m=X.m!=null?D.m(X.m):'';
    const A={atk:`敵${T(X.cat||'inf')}を制圧せよ`,bldg:`${c.pl}の建物を射撃せよ`,hold:'現在地を確保せよ',floor:'階を移動せよ',move:`${c.pl}へ前進せよ`};
    const ctr=cat=>['trk','tank','car','log','med'].includes(cat)?'両':cat==='avn'||cat==='uav'?'機':'個';
    const act=X.act?X.act.k==='mv'?`${D.dir[X.act.d]}へ移動中`:X.act.k==='fire'?'射撃中':'停止中':'';const col={green:'充分',amber:'半分',red:'不足'};
    switch(k){
      case 'order':return [`${c.who}、こちら${c.hq}。${A[X.kind]||A.move}。送れ。`,`${c.who}、${c.hq}。${A[X.kind]||A.move}。感明送れ。`];
      case 'ack':return X.kind==='atk'?[`${c.hq}、こちら${c.cs}。了解、交戦開始。終わり。`,`${c.cs}、了解、射撃開始。`]
        :X.kind==='move'?[`${c.hq}、こちら${c.cs}。了解、前進開始。終わり。`,`${c.cs}、了解、移動中。`]:[`${c.hq}、こちら${c.cs}。了解、現在地確保。終わり。`,`${c.cs}、了解。終わり。`];
      case 'jam':return [`${c.cs}、${c.cs}、こちら${c.hq}。感度不良、再送せよ。送れ。`,`${c.cs}、${c.hq}。「前進」以降を再送せよ。送れ。`];
      case 'run':return [`${c.cs}、通信途絶。伝令を出す。`];
      case 'contact':return [`敵発見！${c.hq}、こちら${c.cs}。敵${T(X.cat)}、${side}、${m}。交戦中。送れ。`,`接敵、${side}、${m}、敵${T(X.cat)}！`,`${c.hq}、${c.cs}。交戦、敵${T(X.cat)}、${D.dir[X.d]}方向${m}。送れ。`];
      case 'cas':return X.kia?[`${c.hq}、${c.cs}。負傷${X.hw}名、戦死${X.kia}名。戦闘を継続する。`,`${c.hq}、こちら${c.cs}。損害報告、負傷${X.hw}名、戦死${X.kia}名。任務継続。送れ。`]
        :[`衛生！衛生！${c.cs}、負傷者${X.hw}名！衛生員前へ！`,`${c.hq}、こちら${c.cs}。負傷者${X.hw}名、現在地で応急処置中。送れ。`];
      case 'medevac':return [`${c.hq}、こちら${c.cs}。患者後送を要請。1、${D.grid(X.g)}。3、緊急患者${X.hw}名。6、${X.foe?'敵が活動中':'敵なし'}。7、発煙で標示。送れ。`];
      case 'medack':return c.amb?[`${c.cs}、こちら${c.hq}。後送要請了解。${c.amb}が向かう。到着したら発煙せよ。終わり。`]:[`${c.cs}、${c.hq}。後送手段なし。患者は患者集合点へ運べ。終わり。`];
      case 'pin':return [`${c.hq}、${c.cs}。敵の射撃で釘付け${X.has?`、${D.dir[X.d]}方向から射撃`:''}！動けない！`,`${c.hq}、${c.cs}。制圧された！我の位置に煙幕を要請！送れ！`];
      case 'fall':return [`${c.cs}、後退する！ここは持たない！`,`${c.hq}、${c.cs}。離脱、後方へ後退する！`];
      case 'rally':return [`${c.hq}、${c.cs}。再編成完了、再び前進する。`];
      case 'spot':return X.fly?[`対空警戒！${c.hq}、${c.cs}。敵${T(X.cat)}、${D.dir[X.d]}方向、${m}！`]
        :[`${c.hq}、こちら${c.cs}。敵情報告。規模、敵${T(X.cat)}${X.cnt}${ctr(X.cat)}。行動、${act}。位置、${D.grid(X.g)}。時刻、現在。送れ。`,`${c.hq}、${c.cs}。敵${T(X.cat)}${X.cnt}${ctr(X.cat)}、${D.dir[X.d]}方向${m}、${act}。`];
      case 'air':{const a={air:'戦闘機',gunship:'攻撃ヘリ',heli:'ヘリ',cruise:'巡航ミサイル',tbm:'弾道ミサイル'}[X.kind]||'航空支援';return [`全局、こちら${c.hq}。${a}進入、目標${c.pl}。伏せろ。`];}
      case 'sup':{if(X.kind==='smoke')return [`${c.fdc}、こちら${c.hq}。射撃要求、発煙弾、${c.pl}。送れ。`];const t={veh:'開豁地の敵機甲',bldg:'建物内の敵',inf:'開豁地の敵歩兵',none:'敵の推定陣地'}[X.t];
        return [`${c.fdc}、こちら${c.hq}。射撃要求。${D.grid(X.g)}。${t}。効力射。${X.dc?'近接射撃！':''}送れ。`];}
      case 'fdc':return [`${c.hq}、こちら${c.fdc}。了解、効力射、${D.grid(X.g)}${X.dc?'、近接射撃':''}。終わり。`];
      case 'shot':return ['発射、送れ。'];case 'splash':return ['弾着、送れ。'];
      case 'eom':return [`${c.fdc}、こちら${c.hq}。射撃終わり、目標制圧。終わり。`];
      case 'rounds':return [`${c.cs}、射撃完了。`];
      case 'breach':return [`${c.cs}、突入！手榴弾！`];
      case 'clear':return [`${c.hq}、${c.cs}。建物の掃討完了。`,`${c.hq}、こちら${c.cs}。建物確保、残敵なし。送れ。`];
      case 'ammo':return [`${c.hq}、こちら${c.cs}。弾薬不足、補給を要請。送れ。`,`${c.cs}、弾が尽きる！補給車を回せ！`];
      case 'inpos':return [`${c.hq}、${c.cs}。位置到着。`,`${c.hq}、こちら${c.cs}。統制点到着、待機中。送れ。`];
      case 'kill':return X.fly?[`撃墜！敵${T(X.cat)}落ちる！`]:X.veh?[`${c.hq}、${c.cs}。敵${T(X.cat)}撃破！`,`命中！敵${T(X.cat)}炎上！`]:[`${c.hq}、${c.cs}。敵${T(X.cat)}無力化。`];
      case 'gone':return [`${c.cs}、こちら${c.hq}。感明送れ。……${c.cs}、応答せよ。`];
      case 'cap':return [`${c.hq}、${c.cs}。${D.obj(X.obj)}確保！`,`${c.hq}、こちら${c.cs}。${D.obj(X.obj)}奪取、陣地強化中。送れ。`];
      case 'lost':return [`全局、こちら${c.hq}。${D.obj(X.obj)}を失った。逆襲を準備せよ。`];
      case 'arr':return [`${c.hq}、こちら${c.cs}。集結地到着、命令待ち。`];
      case 'sitq':return [`全局、こちら${c.hq}。状況を報告せよ。送れ。`];
      case 'sitrep':return [`${c.hq}、こちら${c.cs}。状況報告。位置、${c.pl}。${X.pc>=90?'人員異常なし':`戦闘力${X.pc}パーセント`}。弾薬${col[X.col]}。${X.ct?'交戦中':'接敵なし'}。送れ。`];
      case 'test':return ['通信確認、感明送れ。……感明良好。終わり。'];
      case 'succ':return [`${c.hq}、${c.cs}。分隊長負傷。副分隊長が指揮を執る。`];
      case 'ace':return [`${c.hq}、こちら${c.cs}。目標確保。人員・弾薬・装備報告。弾薬${col[X.col]}、損害${X.cas?X.cas+'名':'なし'}、装備${X.eq==='green'?'異常なし':'一部損傷'}。送れ。`];
      case 'barrel':return [`${c.cs}、銃身交換！射撃中止！`];
      case 'amb':return X.near?[`近接待ち伏せ！${c.cs}、手榴弾、突破する！`]:[`待ち伏せだ！${c.cs}、遮蔽して応射！`];
      case 'sayagain':return [`${c.cs}、こちら${c.hq}。再送せよ、送れ。`,`${c.cs}、こちら${c.hq}。落ち着け。最後の通信を再送せよ、送れ。`];}
    return null;},

  de(k,c,X){const D=c.D,T=cat=>D.tn[cat][0],TP=(cat,n)=>`${n} ${D.tn[cat][n===1?0:1]}`,side=X.h?D.clock(X.h):`Richtung ${D.dir[X.d]}`,m=X.m!=null?D.m(X.m):'';
    const A={atk:`Feind bekämpfen, ${T(X.cat||'inf')}`,bldg:`Feuer auf Gebäude bei ${c.pl}`,hold:'Stellung halten',floor:'Stockwerk wechseln',move:`Vorgehen nach ${c.pl}`};
    const act=X.act?X.act.k==='mv'?`Bewegung Richtung ${D.dir[X.act.d]}`:X.act.k==='fire'?'schießt':'steht':'';const col={green:'grün',amber:'gelb',red:'rot'};
    switch(k){
      case 'order':return [`${c.who} von ${c.hq}. ${A[X.kind]||A.move}. Kommen.`,`${c.who} von ${c.hq}. ${A[X.kind]||A.move}. Wie verstanden? Kommen.`];
      case 'ack':return X.kind==='atk'?[`${c.hq} von ${c.cs}. Verstanden, bekämpfe. Ende.`,`${c.cs}, verstanden, eröffne Feuer.`]
        :X.kind==='move'?[`${c.hq} von ${c.cs}. Verstanden, gehe vor. Ende.`,`${c.cs}, verstanden, in Bewegung.`]:[`${c.hq} von ${c.cs}. Verstanden, halte Stellung. Ende.`,`${c.cs}, verstanden. Ende.`];
      case 'jam':return [`${c.cs}, ${c.cs} von ${c.hq}. Nicht verständlich, wiederholen. Kommen.`,`${c.cs} von ${c.hq}. Wiederholen Sie alles nach "vorgehen". Kommen.`];
      case 'run':return [`${c.cs} nicht mehr im Netz. Schicke Melder.`];
      case 'contact':return [`Feindkontakt! ${c.hq} von ${c.cs}. Feind, ${T(X.cat)}, ${side}, ${m}. Bekämpfe. Kommen.`,`Feind, ${side}, ${m}, ${T(X.cat)}!`,`${c.hq} von ${c.cs}. Gefecht, Feind ${T(X.cat)}, Richtung ${D.dir[X.d]}, ${m}. Kommen.`];
      case 'cas':return X.kia?[`${c.hq} von ${c.cs}. ${X.hw} verwundet, ${X.kia} gefallen. Kämpfen weiter.`,`${c.hq} von ${c.cs}. Verlustmeldung, ${X.hw} verwundet, ${X.kia} gefallen. Auftrag läuft weiter. Kommen.`]
        :[`Sani! Sani! ${c.cs}, ${X.hw} verwundet! Sanitäter nach vorne!`,`${c.hq} von ${c.cs}. ${X.hw} verwundet, Erstversorgung vor Ort. Kommen.`];
      case 'medevac':return [`${c.hq} von ${c.cs}. Anforderung MedEvac. Zeile 1, ${D.grid(X.g)}. Zeile 3, ${X.hw} dringend. Zeile 6, ${X.foe?'Feind im Raum':'kein Feind'}. Zeile 7, Rauch. Kommen.`];
      case 'medack':return c.amb?[`${c.cs} von ${c.hq}. MedEvac verstanden. ${c.amb} ist unterwegs. Bei Ankunft Rauch werfen. Ende.`]:[`${c.cs} von ${c.hq}. Kein Transportmittel verfügbar. Verwundete zum Verwundetennest. Ende.`];
      case 'pin':return [`${c.hq} von ${c.cs}. Wir sind festgenagelt${X.has?`, Feuer aus Richtung ${D.dir[X.d]}`:''}! Keine Bewegung möglich!`,`${c.hq} von ${c.cs}. Niedergehalten! Rauch auf unsere Stellung! Kommen!`];
      case 'fall':return [`${c.cs} setzt sich ab! Wir können nicht halten!`,`${c.hq} von ${c.cs}. Lösen uns vom Feind, gehen nach hinten!`];
      case 'rally':return [`${c.hq} von ${c.cs}. Neu geordnet, gehen wieder vor.`];
      case 'spot':return X.fly?[`Luftwarnung! ${c.hq} von ${c.cs}. Feind, ${T(X.cat)}, Richtung ${D.dir[X.d]}, ${m}!`]
        :[`${c.hq} von ${c.cs}. Feindmeldung. Stärke, ${TP(X.cat,X.cnt)}. Tätigkeit, ${act}. Ort, ${D.grid(X.g)}. Zeit, jetzt. Kommen.`,`${c.hq} von ${c.cs}. Feind, ${TP(X.cat,X.cnt)}, Richtung ${D.dir[X.d]}, ${m}, ${act}.`];
      case 'air':{const a={air:'Kampfflugzeuge',gunship:'Kampfhubschrauber',heli:'Hubschrauber',cruise:'Marschflugkörper',tbm:'Ballistische Rakete'}[X.kind]||'Luftunterstützung';return [`An alle von ${c.hq}. ${a} im Anflug auf ${c.pl}. Deckung!`];}
      case 'sup':{if(X.kind==='smoke')return [`${c.fdc} von ${c.hq}. Feuerauftrag, Nebel, ${c.pl}. Kommen.`];const t={veh:'Panzer im offenen Gelände',bldg:'Feind im Gebäude',inf:'Infanterie im offenen Gelände',none:'vermutete Feindstellung'}[X.t];
        return [`${c.fdc} von ${c.hq}. Feuerauftrag. ${D.grid(X.g)}. ${t}. Wirkungsfeuer.${X.dc?' Gefahr, eigene Truppe nah!':''} Kommen.`];}
      case 'fdc':return [`${c.hq} von ${c.fdc}. Verstanden, Wirkungsfeuer, ${D.grid(X.g)}${X.dc?', eigene Truppe nah':''}. Ende.`];
      case 'shot':return ['Schuss, kommen.'];case 'splash':return ['Aufschlag, kommen.'];
      case 'eom':return [`${c.fdc} von ${c.hq}. Feuer einstellen, Ziel niedergehalten. Ende.`];
      case 'rounds':return [`${c.cs}, Feuer beendet.`];
      case 'breach':return [`${c.cs}, gehe rein! Handgranate!`];
      case 'clear':return [`${c.hq} von ${c.cs}. Gebäude gesäubert.`,`${c.hq} von ${c.cs}. Gebäude gesichert, kein Feind. Kommen.`];
      case 'ammo':return [`${c.hq} von ${c.cs}. Munition knapp, fordere Nachschub an. Kommen.`,`${c.cs}, Munition alle! Schickt den Versorgungs-LKW!`];
      case 'inpos':return [`${c.hq} von ${c.cs}. In Stellung.`,`${c.hq} von ${c.cs}. Am Kontrollpunkt, warte. Kommen.`];
      case 'kill':return X.fly?[`Abschuss! ${T(X.cat)} stürzt ab!`]:X.veh?[`${c.hq} von ${c.cs}. Ziel vernichtet, ${T(X.cat)}!`,`Treffer! ${T(X.cat)} brennt!`]:[`${c.hq} von ${c.cs}. Ziel ausgeschaltet, ${T(X.cat)}.`];
      case 'gone':return [`${c.cs} von ${c.hq}. Wie hören Sie mich? Kommen. … ${c.cs}, melden!`];
      case 'cap':return [`${c.hq} von ${c.cs}. ${D.obj(X.obj)} genommen!`,`${c.hq} von ${c.cs}. ${D.obj(X.obj)} in unserer Hand, richten uns zur Verteidigung ein. Kommen.`];
      case 'lost':return [`An alle von ${c.hq}. ${D.obj(X.obj)} verloren. Gegenangriff vorbereiten.`];
      case 'arr':return [`${c.hq} von ${c.cs}. Im Bereitstellungsraum, warte auf Befehl.`];
      case 'sitq':return [`An alle von ${c.hq}. Lagemeldung. Kommen.`];
      case 'sitrep':return [`${c.hq} von ${c.cs}. Lagemeldung. Standort, ${c.pl}. ${X.pc>=90?'Volle Stärke':`Kampfkraft ${X.pc} Prozent`}. Munition ${col[X.col]}. ${X.ct?'Im Gefecht':'Kein Feindkontakt'}. Kommen.`];
      case 'test':return ['Sprechprobe, wie hören Sie mich? Kommen. … Laut und klar. Ende.'];
      case 'succ':return [`${c.hq} von ${c.cs}. Gruppenführer ausgefallen. Stellvertreter übernimmt.`];
      case 'ace':return [`${c.hq} von ${c.cs}. Ziel genommen. Meldung. Munition ${col[X.col]}, Verluste ${X.cas||'keine'}, Material ${X.eq==='green'?'einsatzbereit':'teilweise beschädigt'}. Kommen.`];
      case 'barrel':return [`${c.cs}, Rohrwechsel! Feuerpause!`];
      case 'amb':return X.near?[`Hinterhalt, nah! ${c.cs}, Handgranaten, durchbrechen!`]:[`Hinterhalt! ${c.cs}, Deckung, Feuer erwidern!`];
      case 'sayagain':return [`${c.cs} von ${c.hq}. Wiederholen, kommen.`,`${c.cs} von ${c.hq}. Ruhig bleiben. Letzten Spruch wiederholen, kommen.`];}
    return null;},

  fr(k,c,X){const D=c.D,T=cat=>D.tn[cat][0],TP=(cat,n)=>`${n} ${D.tn[cat][n===1?0:1]}`,side=X.h?D.clock(X.h):`direction ${D.dir[X.d]}`,m=X.m!=null?D.m(X.m):'';
    const A={atk:`Cible, ${T(X.cat||'inf')}. Neutralisez`,bldg:`Feu sur le bâtiment, ${c.pl}`,hold:'Tenez la position',floor:'Changez de niveau',move:`Progressez vers ${c.pl}`};
    const act=X.act?X.act.k==='mv'?`en mouvement vers le ${D.dir[X.act.d]}`:X.act.k==='fire'?'en train de tirer':'à l\'arrêt':'';
    const col={green:'vert',amber:'orange',red:'rouge'};
    switch(k){
      case 'order':return [`${c.who}, ici ${c.hq}. ${A[X.kind]||A.move}. À vous.`,`${c.who}, ${c.hq}. ${A[X.kind]||A.move}. Comment recevez-vous? À vous.`];
      case 'ack':return X.kind==='atk'?[`${c.hq}, ici ${c.cs}. Reçu, j'engage. Terminé.`,`${c.cs}, reçu, ouverture du feu.`]
        :X.kind==='move'?[`${c.hq}, ici ${c.cs}. Reçu, en mouvement. Terminé.`,`${c.cs}, reçu, on bouge.`]:[`${c.hq}, ici ${c.cs}. Reçu, on tient. Terminé.`,`${c.cs}, reçu. Terminé.`];
      case 'jam':return [`${c.cs}, ${c.cs}, ici ${c.hq}. Illisible, répétez. À vous.`,`${c.cs}, ${c.hq}. Répétez tout après "progressez". À vous.`];
      case 'run':return [`${c.cs} hors réseau. J'envoie une estafette.`];
      case 'contact':return [`Contact! ${c.hq}, ici ${c.cs}. ${T(X.cat)}, ${side}, ${m}. On riposte. À vous.`,`Contact, ${side}, ${m}, ${T(X.cat)}!`,`${c.hq}, ${c.cs}. Accrochage, ${T(X.cat)}, direction ${D.dir[X.d]}, ${m}. À vous.`];
      case 'cas':return X.kia?[`${c.hq}, ${c.cs}. ${X.hw} ${vxPl(X.hw,'blessé','blessés')}, ${X.kia} ${vxPl(X.kia,'tué','tués')}. On continue le combat.`,`${c.hq}, ici ${c.cs}. Pertes, ${X.hw} ${vxPl(X.hw,'blessé','blessés')}, ${X.kia} ${vxPl(X.kia,'tué','tués')}. Mission en cours. À vous.`]
        :[`Infirmier! Infirmier! ${c.cs}, ${X.hw} ${vxPl(X.hw,'blessé','blessés')}! Infirmier en avant!`,`${c.hq}, ici ${c.cs}. ${X.hw} ${vxPl(X.hw,'blessé','blessés')}, premiers soins sur place. À vous.`];
      case 'medevac':return [`${c.hq}, ici ${c.cs}. Demande évacuation sanitaire. Ligne 1, ${D.grid(X.g)}. Ligne 3, ${X.hw} ${vxPl(X.hw,'urgence absolue','urgences absolues')}. Ligne 6, ${X.foe?'ennemi dans la zone':'pas d\'ennemi'}. Ligne 7, fumigène. À vous.`];
      case 'medack':return c.amb?[`${c.cs}, ici ${c.hq}. Évacuation reçue. ${c.amb} en route. Fumigène à son arrivée. Terminé.`]:[`${c.cs}, ${c.hq}. Aucun moyen d'évacuation. Blessés au point de regroupement. Terminé.`];
      case 'pin':return [`${c.hq}, ${c.cs}. On est cloués au sol${X.has?`, tirs venant du ${D.dir[X.d]}`:''}! Impossible de bouger!`,`${c.hq}, ${c.cs}. Fixés! Fumigène sur notre position! À vous!`];
      case 'fall':return [`${c.cs} décroche! On ne tient plus!`,`${c.hq}, ${c.cs}. On rompt le contact, repli vers l'arrière!`];
      case 'rally':return [`${c.hq}, ${c.cs}. Réarticulés, on repart en avant.`];
      case 'spot':return X.fly?[`Alerte aérienne! ${c.hq}, ${c.cs}. ${T(X.cat)}, direction ${D.dir[X.d]}, ${m}!`]
        :[`${c.hq}, ici ${c.cs}. Compte rendu de situation ennemie. Volume, ${TP(X.cat,X.cnt)}. Attitude, ${act}. Lieu, ${D.grid(X.g)}. Heure, maintenant. À vous.`,`${c.hq}, ${c.cs}. ${TP(X.cat,X.cnt)}, direction ${D.dir[X.d]}, ${m}, ${act}.`];
      case 'air':{const a={air:'Chasseurs',gunship:'Hélicoptères de combat',heli:'Hélicoptères',cruise:'Missile de croisière',tbm:'Missile balistique'}[X.kind]||'Appui aérien';return [`À tous, ici ${c.hq}. ${a} en approche sur ${c.pl}. À couvert!`];}
      case 'sup':{if(X.kind==='smoke')return [`${c.fdc}, ici ${c.hq}. Demande de tir, fumigène, ${c.pl}. À vous.`];const t={veh:'blindés à découvert',bldg:'ennemi dans un bâtiment',inf:'infanterie à découvert',none:'position ennemie supposée'}[X.t];
        return [`${c.fdc}, ici ${c.hq}. Demande de tir. ${D.grid(X.g)}. ${t}. Tir efficace.${X.dc?' Danger, amis proches!':''} À vous.`];}
      case 'fdc':return [`${c.hq}, ici ${c.fdc}. Reçu, tir efficace, ${D.grid(X.g)}${X.dc?', amis proches':''}. Terminé.`];
      case 'shot':return ['Coup parti, à vous.'];case 'splash':return ['Impact, à vous.'];
      case 'eom':return [`${c.fdc}, ici ${c.hq}. Fin de mission, objectif neutralisé. Terminé.`];
      case 'rounds':return [`${c.cs}, tir terminé.`];
      case 'breach':return [`${c.cs}, on entre! Grenade!`];
      case 'clear':return [`${c.hq}, ${c.cs}. Bâtiment nettoyé.`,`${c.hq}, ici ${c.cs}. Bâtiment sécurisé, pas d'ennemi. À vous.`];
      case 'ammo':return [`${c.hq}, ici ${c.cs}. Munitions basses, demande ravitaillement. À vous.`,`${c.cs}, plus de munitions! Envoyez le camion!`];
      case 'inpos':return [`${c.hq}, ${c.cs}. En position.`,`${c.hq}, ici ${c.cs}. Au point de contrôle, en attente. À vous.`];
      case 'kill':return X.fly?[`Cible abattue, ${T(X.cat)}!`]:X.veh?[`${c.hq}, ${c.cs}. Cible détruite, ${T(X.cat)}!`,`Touché! ${T(X.cat)}, en feu!`]:[`${c.hq}, ${c.cs}. Cible neutralisée, ${T(X.cat)}.`];
      case 'gone':return [`${c.cs}, ici ${c.hq}. Comment recevez-vous? À vous. … ${c.cs}, répondez.`];
      case 'cap':return [`${c.hq}, ${c.cs}. ${D.obj(X.obj)} pris!`,`${c.hq}, ici ${c.cs}. ${D.obj(X.obj)} tenu, on organise le terrain. À vous.`];
      case 'lost':return [`À tous, ici ${c.hq}. ${D.obj(X.obj)} perdu. Préparez la contre-attaque.`];
      case 'arr':return [`${c.hq}, ici ${c.cs}. En zone de regroupement, attends les ordres.`];
      case 'sitq':return [`À tous, ici ${c.hq}. Compte rendu de situation. À vous.`];
      case 'sitrep':return [`${c.hq}, ici ${c.cs}. Situation. Position, ${c.pl}. ${X.pc>=90?'Effectif complet':`Potentiel ${X.pc} pour cent`}. Munitions ${col[X.col]}. ${X.ct?'Au contact':'Pas de contact'}. À vous.`];
      case 'test':return ['Essai radio, comment recevez-vous? À vous. … Cinq sur cinq. Terminé.'];
      case 'succ':return [`${c.hq}, ${c.cs}. Chef de groupe touché. Adjoint prend le commandement.`];
      case 'ace':return [`${c.hq}, ici ${c.cs}. Objectif tenu. Compte rendu. Munitions ${col[X.col]}, pertes ${X.cas||'aucune'}, matériel ${X.eq==='green'?'en état':'partiellement endommagé'}. À vous.`];
      case 'barrel':return [`${c.cs}, changement de canon! Cessez le feu!`];
      case 'amb':return X.near?[`Embuscade rapprochée! ${c.cs}, grenades, on passe!`]:[`Embuscade! ${c.cs}, à couvert, ripostez!`];
      case 'sayagain':return [`${c.cs}, ici ${c.hq}. Répétez, à vous.`,`${c.cs}, ici ${c.hq}. Du calme. Répétez votre dernier message, à vous.`];}
    return null;},

  es(k,c,X){const D=c.D,T=cat=>D.tn[cat][0],TP=(cat,n)=>`${n} ${D.tn[cat][n===1?0:1]}`,side=X.h?D.clock(X.h):`dirección ${D.dir[X.d]}`,m=X.m!=null?D.m(X.m):'';
    const A={atk:`Blanco, ${T(X.cat||'inf')}. Neutralícelo`,bldg:`Fuego sobre el edificio, ${c.pl}`,hold:'Mantenga la posición',floor:'Cambie de planta',move:`Avance hacia ${c.pl}`};
    const act=X.act?X.act.k==='mv'?`moviéndose hacia el ${D.dir[X.act.d]}`:X.act.k==='fire'?'haciendo fuego':'detenido':'';const col={green:'verde',amber:'ámbar',red:'rojo'};
    switch(k){
      case 'order':return [`${c.who}, aquí ${c.hq}. ${A[X.kind]||A.move}. Cambio.`,`${c.who}, ${c.hq}. ${A[X.kind]||A.move}. ¿Cómo me recibe? Cambio.`];
      case 'ack':return X.kind==='atk'?[`${c.hq}, aquí ${c.cs}. Recibido, enfrentando. Corto.`,`${c.cs}, recibido, abriendo fuego.`]
        :X.kind==='move'?[`${c.hq}, aquí ${c.cs}. Recibido, en movimiento. Corto.`,`${c.cs}, recibido, nos movemos.`]:[`${c.hq}, aquí ${c.cs}. Recibido, mantenemos posición. Corto.`,`${c.cs}, recibido. Corto.`];
      case 'jam':return [`${c.cs}, ${c.cs}, aquí ${c.hq}. Ilegible, repita. Cambio.`,`${c.cs}, ${c.hq}. Repita todo después de "avance". Cambio.`];
      case 'run':return [`${c.cs} fuera de la red. Envío un enlace.`];
      case 'contact':return [`¡Contacto! ${c.hq}, aquí ${c.cs}. ${T(X.cat)}, ${side}, ${m}. Enfrentando. Cambio.`,`¡Contacto, ${side}, ${m}, ${T(X.cat)}!`,`${c.hq}, ${c.cs}. Tropas en contacto, ${T(X.cat)}, dirección ${D.dir[X.d]}, ${m}. Cambio.`];
      case 'cas':return X.kia?[`${c.hq}, ${c.cs}. ${X.hw} ${vxPl(X.hw,'herido','heridos')}, ${X.kia} ${vxPl(X.kia,'muerto','muertos')}. Seguimos combatiendo.`,`${c.hq}, aquí ${c.cs}. Bajas, ${X.hw} ${vxPl(X.hw,'herido','heridos')}, ${X.kia} ${vxPl(X.kia,'muerto','muertos')}. Continuamos la misión. Cambio.`]
        :[`¡Sanitario! ¡Sanitario! ${c.cs}, ¡${X.hw} ${vxPl(X.hw,'herido','heridos')}! ¡Que suba el sanitario!`,`${c.hq}, aquí ${c.cs}. ${X.hw} ${vxPl(X.hw,'herido','heridos')}, primeros auxilios en el sitio. Cambio.`];
      case 'medevac':return [`${c.hq}, aquí ${c.cs}. Solicito evacuación médica. Línea 1, ${D.grid(X.g)}. Línea 3, ${X.hw} ${vxPl(X.hw,'urgente','urgentes')}. Línea 6, ${X.foe?'enemigo en la zona':'sin enemigo'}. Línea 7, humo. Cambio.`];
      case 'medack':return c.amb?[`${c.cs}, aquí ${c.hq}. Evacuación recibida. ${c.amb} en camino. Humo a su llegada. Corto.`]:[`${c.cs}, ${c.hq}. Sin medios de evacuación. Heridos al punto de reunión. Corto.`];
      case 'pin':return [`${c.hq}, ${c.cs}. ¡Estamos clavados${X.has?`, fuego desde el ${D.dir[X.d]}`:''}! ¡No podemos movernos!`,`${c.hq}, ${c.cs}. ¡Fijados! ¡Humo sobre nuestra posición! ¡Cambio!`];
      case 'fall':return [`¡${c.cs} se repliega! ¡No aguantamos aquí!`,`${c.hq}, ${c.cs}. ¡Rompemos contacto, replegando a retaguardia!`];
      case 'rally':return [`${c.hq}, ${c.cs}. Reorganizados, avanzamos de nuevo.`];
      case 'spot':return X.fly?[`¡Alerta aérea! ${c.hq}, ${c.cs}. ${T(X.cat)}, dirección ${D.dir[X.d]}, ${m}!`]
        :[`${c.hq}, aquí ${c.cs}. Informe de situación enemiga. Entidad, ${TP(X.cat,X.cnt)}. Actividad, ${act}. Localización, ${D.grid(X.g)}. Hora, ahora. Cambio.`,`${c.hq}, ${c.cs}. ${TP(X.cat,X.cnt)}, dirección ${D.dir[X.d]}, ${m}, ${act}.`];
      case 'air':{const a={air:'Cazas',gunship:'Helicópteros de ataque',heli:'Helicópteros',cruise:'Misil de crucero',tbm:'Misil balístico'}[X.kind]||'Apoyo aéreo';return [`A todas las estaciones, aquí ${c.hq}. ${a} entrando sobre ${c.pl}. ¡Cuerpo a tierra!`];}
      case 'sup':{if(X.kind==='smoke')return [`${c.fdc}, aquí ${c.hq}. Petición de fuego, humo, ${c.pl}. Cambio.`];const t={veh:'blindados al descubierto',bldg:'enemigo en edificio',inf:'infantería al descubierto',none:'posición enemiga probable'}[X.t];
        return [`${c.fdc}, aquí ${c.hq}. Petición de fuego. ${D.grid(X.g)}. ${t}. Fuego de eficacia.${X.dc?' ¡Peligro, tropas propias cerca!':''} Cambio.`];}
      case 'fdc':return [`${c.hq}, aquí ${c.fdc}. Recibido, fuego de eficacia, ${D.grid(X.g)}${X.dc?', tropas propias cerca':''}. Corto.`];
      case 'shot':return ['Disparo, cambio.'];case 'splash':return ['Impacto, cambio.'];
      case 'eom':return [`${c.fdc}, aquí ${c.hq}. Fin de misión, objetivo neutralizado. Corto.`];
      case 'rounds':return [`${c.cs}, fuego terminado.`];
      case 'breach':return [`${c.cs}, ¡entramos! ¡Granada!`];
      case 'clear':return [`${c.hq}, ${c.cs}. Edificio limpio.`,`${c.hq}, aquí ${c.cs}. Edificio asegurado, sin enemigo. Cambio.`];
      case 'ammo':return [`${c.hq}, aquí ${c.cs}. Munición escasa, solicito reabastecimiento. Cambio.`,`${c.cs}, ¡sin munición! ¡Manden el camión!`];
      case 'inpos':return [`${c.hq}, ${c.cs}. En posición.`,`${c.hq}, aquí ${c.cs}. En el punto de control, a la espera. Cambio.`];
      case 'kill':return X.fly?[`¡Derribado! ¡${T(X.cat)} abajo!`]:X.veh?[`${c.hq}, ${c.cs}. ¡Blanco destruido, ${T(X.cat)}!`,`¡Impacto! ¡${T(X.cat)} ardiendo!`]:[`${c.hq}, ${c.cs}. Blanco neutralizado, ${T(X.cat)}.`];
      case 'gone':return [`${c.cs}, aquí ${c.hq}. ¿Cómo me recibe? Cambio. … ${c.cs}, responda.`];
      case 'cap':return [`${c.hq}, ${c.cs}. ¡${D.obj(X.obj)} tomado!`,`${c.hq}, aquí ${c.cs}. ${D.obj(X.obj)} en nuestro poder, consolidando. Cambio.`];
      case 'lost':return [`A todas las estaciones, aquí ${c.hq}. Perdido ${D.obj(X.obj)}. Preparen el contraataque.`];
      case 'arr':return [`${c.hq}, aquí ${c.cs}. En la zona de reunión, a la espera de órdenes.`];
      case 'sitq':return [`A todas las estaciones, aquí ${c.hq}. Informen situación. Cambio.`];
      case 'sitrep':return [`${c.hq}, aquí ${c.cs}. Situación. Posición, ${c.pl}. ${X.pc>=90?'Al completo':`Capacidad de combate ${X.pc} por ciento`}. Munición ${col[X.col]}. ${X.ct?'En contacto':'Sin contacto'}. Cambio.`];
      case 'test':return ['Prueba de radio, ¿cómo me recibe? Cambio. … Alto y claro. Corto.'];
      case 'succ':return [`${c.hq}, ${c.cs}. Jefe de pelotón herido. El segundo toma el mando.`];
      case 'ace':return [`${c.hq}, aquí ${c.cs}. Objetivo asegurado. Informe. Munición ${col[X.col]}, bajas ${X.cas||'ninguna'}, material ${X.eq==='green'?'operativo':'parcialmente dañado'}. Cambio.`];
      case 'barrel':return [`${c.cs}, ¡cambio de cañón! ¡Alto el fuego!`];
      case 'amb':return X.near?[`¡Emboscada cercana! ${c.cs}, ¡granadas, rompemos!`]:[`¡Emboscada! ${c.cs}, ¡a cubierto, respondan al fuego!`];
      case 'sayagain':return [`${c.cs}, aquí ${c.hq}. Repita, cambio.`,`${c.cs}, aquí ${c.hq}. Calma. Repita su último mensaje, cambio.`];}
    return null;},

  it(k,c,X){const D=c.D,T=cat=>D.tn[cat][0],TP=(cat,n)=>`${n} ${D.tn[cat][n===1?0:1]}`,side=X.h?D.clock(X.h):`direzione ${D.dir[X.d]}`,m=X.m!=null?D.m(X.m):'';
    const A={atk:`Bersaglio, ${T(X.cat||'inf')}. Neutralizzate`,bldg:`Fuoco sull'edificio, ${c.pl}`,hold:'Mantenete la posizione',floor:'Cambiate piano',move:`Muovete verso ${c.pl}`};
    const act=X.act?X.act.k==='mv'?`in movimento verso ${D.dir[X.act.d]}`:X.act.k==='fire'?'sta sparando':'fermo':'';const col={green:'verde',amber:'giallo',red:'rosso'};
    switch(k){
      case 'order':return [`${c.who} da ${c.hq}. ${A[X.kind]||A.move}. Passo.`,`${c.who} da ${c.hq}. ${A[X.kind]||A.move}. Come mi ricevete? Passo.`];
      case 'ack':return X.kind==='atk'?[`${c.hq} da ${c.cs}. Ricevuto, ingaggio. Chiudo.`,`${c.cs}, ricevuto, apriamo il fuoco.`]
        :X.kind==='move'?[`${c.hq} da ${c.cs}. Ricevuto, in movimento. Chiudo.`,`${c.cs}, ricevuto, ci muoviamo.`]:[`${c.hq} da ${c.cs}. Ricevuto, manteniamo la posizione. Chiudo.`,`${c.cs}, ricevuto. Chiudo.`];
      case 'jam':return [`${c.cs}, ${c.cs} da ${c.hq}. Illeggibile, ripetete. Passo.`,`${c.cs} da ${c.hq}. Ripetete tutto dopo "muovete". Passo.`];
      case 'run':return [`${c.cs} fuori rete. Mando una staffetta.`];
      case 'contact':return [`Contatto! ${c.hq} da ${c.cs}. ${T(X.cat)}, ${side}, ${m}. Ingaggiamo. Passo.`,`Contatto, ${side}, ${m}, ${T(X.cat)}!`,`${c.hq} da ${c.cs}. Truppe a contatto, ${T(X.cat)}, direzione ${D.dir[X.d]}, ${m}. Passo.`];
      case 'cas':return X.kia?[`${c.hq} da ${c.cs}. ${X.hw} ${vxPl(X.hw,'ferito','feriti')}, ${X.kia} ${vxPl(X.kia,'caduto','caduti')}. Continuiamo a combattere.`,`${c.hq} da ${c.cs}. Perdite, ${X.hw} ${vxPl(X.hw,'ferito','feriti')}, ${X.kia} ${vxPl(X.kia,'caduto','caduti')}. Missione in corso. Passo.`]
        :[`Infermiere! Infermiere! ${c.cs}, ${X.hw} ${vxPl(X.hw,'ferito','feriti')}! Infermiere avanti!`,`${c.hq} da ${c.cs}. ${X.hw} ${vxPl(X.hw,'ferito','feriti')}, primo soccorso sul posto. Passo.`];
      case 'medevac':return [`${c.hq} da ${c.cs}. Richiedo evacuazione medica. Linea 1, ${D.grid(X.g)}. Linea 3, ${X.hw} ${vxPl(X.hw,'urgente','urgenti')}. Linea 6, ${X.foe?'nemico in zona':'nessun nemico'}. Linea 7, fumogeno. Passo.`];
      case 'medack':return c.amb?[`${c.cs} da ${c.hq}. Evacuazione ricevuta. ${c.amb} in arrivo. Fumogeno al suo arrivo. Chiudo.`]:[`${c.cs} da ${c.hq}. Nessun mezzo di evacuazione. Feriti al punto di raccolta. Chiudo.`];
      case 'pin':return [`${c.hq} da ${c.cs}. Siamo inchiodati${X.has?`, fuoco da ${D.dir[X.d]}`:''}! Non possiamo muoverci!`,`${c.hq} da ${c.cs}. Siamo sotto fuoco! Fumogeni sulla nostra posizione! Passo!`];
      case 'fall':return [`${c.cs} ripiega! Qui non teniamo!`,`${c.hq} da ${c.cs}. Rompiamo il contatto, ripieghiamo!`];
      case 'rally':return [`${c.hq} da ${c.cs}. Riorganizzati, avanziamo di nuovo.`];
      case 'spot':return X.fly?[`Allarme aereo! ${c.hq} da ${c.cs}. ${T(X.cat)}, direzione ${D.dir[X.d]}, ${m}!`]
        :[`${c.hq} da ${c.cs}. Rapporto sul nemico. Entità, ${TP(X.cat,X.cnt)}. Attività, ${act}. Posizione, ${D.grid(X.g)}. Ora, adesso. Passo.`,`${c.hq} da ${c.cs}. ${TP(X.cat,X.cnt)}, direzione ${D.dir[X.d]}, ${m}, ${act}.`];
      case 'air':{const a={air:'Caccia',gunship:'Elicotteri da attacco',heli:'Elicotteri',cruise:'Missile da crociera',tbm:'Missile balistico'}[X.kind]||'Supporto aereo';return [`A tutte le stazioni da ${c.hq}. ${a} in arrivo su ${c.pl}. A terra!`];}
      case 'sup':{if(X.kind==='smoke')return [`${c.fdc} da ${c.hq}. Richiesta di fuoco, fumogeni, ${c.pl}. Passo.`];const t={veh:'corazzati allo scoperto',bldg:'nemico in edificio',inf:'fanteria allo scoperto',none:'probabile posizione nemica'}[X.t];
        return [`${c.fdc} da ${c.hq}. Richiesta di fuoco. ${D.grid(X.g)}. ${t}. Fuoco di efficacia.${X.dc?' Pericolo, truppe amiche vicine!':''} Passo.`];}
      case 'fdc':return [`${c.hq} da ${c.fdc}. Ricevuto, fuoco di efficacia, ${D.grid(X.g)}${X.dc?', truppe amiche vicine':''}. Chiudo.`];
      case 'shot':return ['Partito, passo.'];case 'splash':return ['Impatto, passo.'];
      case 'eom':return [`${c.fdc} da ${c.hq}. Fine missione, obiettivo neutralizzato. Chiudo.`];
      case 'rounds':return [`${c.cs}, tiro completato.`];
      case 'breach':return [`${c.cs}, entriamo! Bomba a mano!`];
      case 'clear':return [`${c.hq} da ${c.cs}. Edificio bonificato.`,`${c.hq} da ${c.cs}. Edificio in sicurezza, nessun nemico. Passo.`];
      case 'ammo':return [`${c.hq} da ${c.cs}. Munizioni scarse, richiedo rifornimento. Passo.`,`${c.cs}, munizioni finite! Mandate il camion!`];
      case 'inpos':return [`${c.hq} da ${c.cs}. In posizione.`,`${c.hq} da ${c.cs}. Al punto di controllo, in attesa. Passo.`];
      case 'kill':return X.fly?[`Abbattuto! ${T(X.cat)} giù!`]:X.veh?[`${c.hq} da ${c.cs}. Bersaglio distrutto, ${T(X.cat)}!`,`Colpito! ${T(X.cat)} in fiamme!`]:[`${c.hq} da ${c.cs}. Bersaglio neutralizzato, ${T(X.cat)}.`];
      case 'gone':return [`${c.cs} da ${c.hq}. Come mi ricevete? Passo. … ${c.cs}, rispondete.`];
      case 'cap':return [`${c.hq} da ${c.cs}. ${D.obj(X.obj)} preso!`,`${c.hq} da ${c.cs}. ${D.obj(X.obj)} in mano nostra, consolidiamo. Passo.`];
      case 'lost':return [`A tutte le stazioni da ${c.hq}. Perso ${D.obj(X.obj)}. Preparate il contrattacco.`];
      case 'arr':return [`${c.hq} da ${c.cs}. In zona di raccolta, attendo ordini.`];
      case 'sitq':return [`A tutte le stazioni da ${c.hq}. Rapporto della situazione. Passo.`];
      case 'sitrep':return [`${c.hq} da ${c.cs}. Situazione. Posizione, ${c.pl}. ${X.pc>=90?'Organico completo':`Efficienza ${X.pc} per cento`}. Munizioni ${col[X.col]}. ${X.ct?'A contatto':'Nessun contatto'}. Passo.`];
      case 'test':return ['Prova radio, come mi ricevete? Passo. … Forte e chiaro. Chiudo.'];
      case 'succ':return [`${c.hq} da ${c.cs}. Comandante di squadra ferito. Il vice prende il comando.`];
      case 'ace':return [`${c.hq} da ${c.cs}. Obiettivo preso. Rapporto. Munizioni ${col[X.col]}, perdite ${X.cas||'nessuna'}, materiali ${X.eq==='green'?'efficienti':'parzialmente danneggiati'}. Passo.`];
      case 'barrel':return [`${c.cs}, cambio canna! Cessate il fuoco!`];
      case 'amb':return X.near?[`Imboscata ravvicinata! ${c.cs}, bombe a mano, sfondiamo!`]:[`Imboscata! ${c.cs}, al riparo, rispondete al fuoco!`];
      case 'sayagain':return [`${c.cs} da ${c.hq}. Ripetete, passo.`,`${c.cs} da ${c.hq}. Calma. Ripetete ultimo messaggio, passo.`];}
    return null;}};
const VX5_HQ_SAYS=new Set(['order','jam','run','gone','lost','sup','air','sitq','medack','eom','test','sayagain']);
const VX5_FDC_SAYS=new Set(['fdc','shot','splash']);
/* 한 교신: 원어(txt)와 한국어 해석(ko) */
function vx5Line(L,k,o){try{const D=VXL[L];if(!D)return null;const u=o.u,n=o.nat??(u?u.nat:0);if(!u&&!VX5_HQ_SAYS.has(k)&&!VX5_FDC_SAYS.has(k)&&k!=='sitq')return null;
    const X=vx5Facts(k,o);
    const pl=X.pl?X.pl.obj!=null?D.obj(X.pl.obj):D.grid(X.pl.grid):'';
    const plKo=X.pl?X.pl.obj!=null?G.objs[X.pl.obj].name:VXK.grid(X.pl.grid):'';
    const cs=vx5Cs(L,u),csK=vx5CsKo(L,u);
    const moreN={en:m=>`${cs} plus ${m}`,ru:m=>`${cs} и ещё ${m}`,zh:m=>`${cs}等${m+1}个单位`,ja:m=>`${cs}ほか${m}個部隊`,de:m=>`${cs} und ${m} weitere`,fr:m=>`${cs} et ${m} autres`,es:m=>`${cs} y ${m} más`,it:m=>`${cs} e altri ${m}`}[L];
    const amb=X.amb?vx5Cs(L,X.amb):null,ambK=X.amb?vx5CsKo(L,X.amb):null;
    const c={D,cs,hq:vx5Hq(L,n),fdc:vx5Fdc(L,n),who:X.more?moreN(X.more):cs,pl,amb};
    const cK={cs:csK,hq:vx5HqKo(L,n),fdc:vx5FdcKo(L,n),who:X.more?`${csK} 외 ${X.more}개 부대`:csK,pl:plKo,amb:ambK};
    const V=VX5T[L](k,c,X),K=VX5T.ko(k,cK,X);if(!V||!V.length||!K||K.length!==V.length)return null;
    const key='5'+L+k+(X.kind||'');let i=Math.floor(Math.random()*V.length);if(V.length>1&&i===VOX_LAST[key])i=(i+1)%V.length;VOX_LAST[key]=i;
    let who=VX5_HQ_SAYS.has(k)||!u?c.hq:cs,whoKo=VX5_HQ_SAYS.has(k)||!u?cK.hq:csK;if(VX5_FDC_SAYS.has(k)){who=c.fdc;whoKo=cK.fdc;}
    return {nat:n,lang:L,who,whoKo,txt:L==='zh'||L==='ja'?V[i]:vxCap(V[i]),ko:K[i],jam:k==='jam'||k==='run'?1:undefined};}catch(e){return null;}}
{const _vl=voxLine;voxLine=function(k,o){try{const n=o.nat??(o.u?o.u.nat:0);const L=voxLang(n);if(L!=='ko'){const r=vx5Line(L,k,o);if(r)return r;}}catch(e){}return _vl(k,o);};}

/* ---------- 목소리로 읽을 때: 숫자를 그 나라 무전식으로 ---------- */
const VX_EN1=['zero','one','two','three','four','five','six','seven','eight','niner'];
const VX_ENC=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const VX_EN10=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function vxEnN(n){if(n<20)return VX_ENC[n];if(n<100)return VX_EN10[Math.floor(n/10)]+(n%10?' '+VX_ENC[n%10]:'');if(n<1000)return VX_ENC[Math.floor(n/100)]+' hundred'+(n%100?' '+vxEnN(n%100):'');
  return vxEnN(Math.floor(n/1000))+' thousand'+(n%1000?' '+vxEnN(n%1000):'');}
const VX_RU1=['ноль','один','два','три','четыре','пять','шесть','семь','восемь','девять','десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать','шестнадцать','семнадцать','восемнадцать','девятнадцать'];
const VX_RU10=['','','двадцать','тридцать','сорок','пятьдесят','шестьдесят','семьдесят','восемьдесят','девяносто'];
const VX_RU100=['','сто','двести','триста','четыреста','пятьсот','шестьсот','семьсот','восемьсот','девятьсот'];
function vxRuN(n){if(n<20)return VX_RU1[n];if(n<100)return VX_RU10[Math.floor(n/10)]+(n%10?' '+VX_RU1[n%10]:'');if(n<1000)return VX_RU100[Math.floor(n/100)]+(n%100?' '+vxRuN(n%100):'');
  const t=Math.floor(n/1000);return (t===1?'тысяча':t===2?'две тысячи':vxRuN(t)+' '+vxRu(t,'тысяча','тысячи','тысяч'))+(n%1000?' '+vxRuN(n%1000):'');}
const VX_DE1=['null','eins','zwo','drei','vier','fünf','sechs','sieben','acht','neun'];
const VX_DEC=['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'];
const VX_DE10=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig'];
function vxDeN(n){if(n<20)return VX_DEC[n];if(n<100)return (n%10?(n%10===1?'ein':VX_DEC[n%10])+'und':'')+VX_DE10[Math.floor(n/10)];
  if(n<1000)return (Math.floor(n/100)===1?'ein':VX_DEC[Math.floor(n/100)])+'hundert'+(n%100?vxDeN(n%100):'');return (Math.floor(n/1000)===1?'ein':vxDeN(Math.floor(n/1000)))+'tausend'+(n%1000?vxDeN(n%1000):'');}
const VX_FRC=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
const VX_FR10=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
function vxFrN(n){if(n<20)return VX_FRC[n];if(n<100){const t=Math.floor(n/10),u=n%10;if(t===7||t===9)return VX_FR10[t]+(t===7&&u===1?' et ':'-')+VX_FRC[10+u];
    if(t===8)return u?'quatre-vingt-'+VX_FRC[u]:'quatre-vingts';return VX_FR10[t]+(u===1?' et un':u?'-'+VX_FRC[u]:'');}
  if(n<1000){const h=Math.floor(n/100),r=n%100;return (h===1?'cent':VX_FRC[h]+' cent'+(r?'':'s'))+(r?' '+vxFrN(r):'');}return (Math.floor(n/1000)===1?'mille':vxFrN(Math.floor(n/1000))+' mille')+(n%1000?' '+vxFrN(n%1000):'');}
const VX_ESC=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve',
  'veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
const VX_ES10=['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'];
const VX_ES100=['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];
function vxEsN(n){if(n<30)return VX_ESC[n];if(n<100)return VX_ES10[Math.floor(n/10)]+(n%10?' y '+VX_ESC[n%10]:'');if(n<1000)return n===100?'cien':VX_ES100[Math.floor(n/100)]+(n%100?' '+vxEsN(n%100):'');
  return (Math.floor(n/1000)===1?'mil':vxEsN(Math.floor(n/1000))+' mil')+(n%1000?' '+vxEsN(n%1000):'');}
const VX_ITC=['zero','uno','due','tre','quattro','cinque','sei','sette','otto','nove','dieci','undici','dodici','tredici','quattordici','quindici','sedici','diciassette','diciotto','diciannove'];
const VX_IT10=['','','venti','trenta','quaranta','cinquanta','sessanta','settanta','ottanta','novanta'];
function vxItN(n){if(n<20)return VX_ITC[n];if(n<100){const t=VX_IT10[Math.floor(n/10)],u=n%10;return u?(u===1||u===8?t.slice(0,-1):t)+VX_ITC[u]:t;}
  if(n<1000){const r=n%100,h=(Math.floor(n/100)===1?'cento':VX_ITC[Math.floor(n/100)]+'cento');return (r===8||r>=80&&r<90?h.slice(0,-1):h)+(r?vxItN(r):'');}return (Math.floor(n/1000)===1?'mille':vxItN(Math.floor(n/1000))+'mila')+(n%1000?vxItN(n%1000):'');}
const VX_ZH1=['洞','幺','两','三','四','五','六','拐','八','九'];
const VX_JA1=['マル','ヒト','フタ','サン','ヨン','ゴ','ロク','ナナ','ハチ','キュウ'];
/* 언어마다: 1자리 무전 숫자(호출부호·좌표), 수 읽기 */
const VX_SAY={en:{d:VX_EN1,n:vxEnN,pc:'percent'},ru:{d:VX_RU1,n:vxRuN,pc:'процентов'},de:{d:VX_DE1,n:vxDeN,pc:'Prozent'},fr:{d:VX_FRC,n:vxFrN,pc:'pour cent'},
  es:{d:VX_ESC,n:vxEsN,pc:'por ciento'},it:{d:VX_ITC,n:vxItN,pc:'per cento'},zh:{d:VX_ZH1,n:null},ja:{d:VX_JA1,n:null}};
function vx5Say(L,s){const S=VX_SAY[L];if(!S)return s;const D=VXL[L];let t=String(s);const dd=x=>x.split('').map(q=>S.d[+q]).join(L==='zh'||L==='ja'?'':' ');
  // 좌표 네 자리는 한 자리씩
  const gw=D.grid('§').split('§')[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&');t=t.replace(new RegExp(`(${gw})(\\d{4})`,'giu'),(m,w,g)=>w+dd(g));
  // 호출부호 1-1, 러시아 -11, 중국·일본 이름 뒤 두 자리는 한 자리씩
  t=t.replace(/(\d)-(\d)/g,(m,a,b)=>`${S.d[+a]} ${S.d[+b]}`);
  if(L==='ru')t=t.replace(new RegExp(`(${D.hq.join('|')})-(\\d)(\\d)`,'g'),(m,h,a,b)=>`${h} ${S.d[+a]} ${S.d[+b]}`);
  if(L==='zh'||L==='ja')t=t.replace(new RegExp(`(${D.hq.join('|')})(\\d)(\\d)`,'g'),(m,h,a,b)=>`${h}${S.d[+a]}${S.d[+b]}`);
  if(!S.n)return t;
  t=t.replace(/(\d+)\s*%/g,(m,a)=>`${S.n(+a)} ${S.pc}`).replace(/\d+/g,m=>S.n(+m));
  if(L==='en')t=t.replace(/\bnine-line\b/gi,'niner line');
  return t.replace(/[ \t]+/g,' ').trim();}

/* ---------- 겁먹은 무전: 언어마다 외침·더듬기 ---------- */
const VX5_PAN={
  en:{yell:['Taking fire!','Heavy contact!','Rounds coming in!'],plea:['Need support, now!','Request fire support, now!','Help us out here! Over!'],fire:/taking fire|heavy contact|rounds coming/i,skip:/^(contact|medic|close ambush|ambush)/i,over:/^over/i,dbl:/(Contact|Medic|Troops in contact)/,has:/support|help/i},
  ru:{yell:['Под огнём!','Плотный огонь!','Бьют по нам!'],plea:['Нужна поддержка, срочно!','Дайте огонь, срочно!','Помогите! Приём!'],fire:/под огнём|плотный огонь|бьют по нам/i,skip:/^(контакт|медик|засада)/i,over:/^приём/i,dbl:/(Контакт|Медик|Бой)/,has:/поддержк|огонь,|помог/i},
  de:{yell:['Wir werden beschossen!','Schweres Feuer!','Feuer liegt auf uns!'],plea:['Brauchen Unterstützung, sofort!','Feuerunterstützung, sofort!','Helft uns! Kommen!'],fire:/beschossen|schweres feuer|feuer liegt/i,skip:/^(feindkontakt|feind|sani|hinterhalt)/i,over:/^kommen/i,dbl:/(Feindkontakt|Sani|Gefecht)/,has:/unterstützung|helft/i},
  fr:{yell:['On est pris à partie!','Tirs nourris!','On se fait allumer!'],plea:['Besoin d\'appui, immédiatement!','Appui feu, immédiatement!','Aidez-nous! À vous!'],fire:/pris à partie|tirs nourris|allumer/i,skip:/^(contact|infirmier|embuscade)/i,over:/^à vous/i,dbl:/(Contact|Infirmier|Accrochage)/,has:/appui|aidez/i},
  es:{yell:['¡Nos disparan!','¡Fuego intenso!','¡Nos están batiendo!'],plea:['¡Necesitamos apoyo, ya!','¡Apoyo de fuego, ya!','¡Ayúdennos! ¡Cambio!'],fire:/nos disparan|fuego intenso|batiendo/i,skip:/^¡?(contacto|sanitario|emboscada)/i,over:/^¡?cambio/i,dbl:/(Contacto|Sanitario)/,has:/apoyo|ayúd/i},
  it:{yell:['Siamo sotto fuoco!','Fuoco intenso!','Ci stanno sparando!'],plea:['Serve supporto, subito!','Fuoco di supporto, subito!','Aiutateci! Passo!'],fire:/sotto fuoco|fuoco intenso|stanno sparando/i,skip:/^(contatto|infermiere|imboscata)/i,over:/^passo/i,dbl:/(Contatto|Infermiere)/,has:/supporto|aiutat/i},
  zh:{yell:['遭到射击！','火力很猛！','子弹打过来了！'],plea:['请求支援，马上！','请求火力支援，快！','快来帮我们！完毕！']},
  ja:{yell:['撃たれている！','激しい射撃！','弾が飛んでくる！'],plea:['支援を要請、至急！','火力支援、至急！','助けてくれ！送れ！']}};
function vx5Pan(L,s,pan,k){const P=VX5_PAN[L];if(!P)return s;const R=a=>a[Math.floor(Math.random()*a.length)];
  if(L==='zh'||L==='ja'){const sep=L==='zh'?'，':'、';let t=s.replace(/。/g,'！');const parts=t.split('！').filter(Boolean);
    // 호출부호 두 번
    const m=parts[0]&&parts[0].split(sep);if(m&&m.length>=2&&!/^(发现|接敌|卫生|敌発見|接敵|衛生|近|有|待ち)/.test(m[0]))parts[0]=`${m[0]}${sep}${m[0]}${sep}${m.slice(1).join(sep)}`;
    parts.splice(1,0,R(P.yell).replace('！',''));if(pan>=VOX3.hi&&VOX3_PLEA.has(k))parts.push(R(P.plea).replace(/！$/,''));
    if(pan>=VOX3.hi&&parts[2])parts[2]=parts[2].slice(0,1)+'……'+parts[2];return parts.join('！')+'！';}
  const L3={cs:/,/,fire:P.fire,skip:P.skip,head:(a,b)=>`${a}, ${a}! ${b}!`,yell:P.yell,over:P.over,stut:x=>{const w=x.replace(/^[¡¿]/,'');return w.length>3?w.slice(0,2)+'… '+x:x;},dbl:P.dbl,has:P.has,plea:P.plea};
  return vox3Tx(s,pan,k,L3);}
/* 끊긴 무전: 앞부분만(frac 비율) */
function vx5Cut(L,s,f){if(L==='zh'||L==='ja'){const n=Math.max(4,Math.round(s.length*f));return s.slice(0,n).replace(/[，、。！？]$/,'')+'——';}
  const w=s.split(' ');const n=Math.max(3,Math.round(w.length*f));return w.slice(0,n).join(' ').replace(/[,.!?]$/,'')+'— ';}

/* ---------- 기기 목소리: 그 언어 목소리 고르기 ---------- */
const VX5V={};
const VX5_MALE=/male|man|david|mark|guy|daniel|alex|fred|thomas|yuri|maxim|dmitri|pavel|kangkang|yunxi|yunyang|ichiro|keita|takumi|stefan|conrad|klaus|henri|paul|claude|jorge|diego|pablo|alvaro|cosimo|diego|luca|giorgio|남|男/i,
  VX5_FEMALE=/female|woman|zira|susan|samantha|karen|irina|milena|huihui|xiaoxiao|yaoyao|haruka|ayumi|nanami|kyoko|hedda|katja|anna|julie|hortense|denise|helena|laura|elsa|isabella|alice|paulina|monica|여|女/i;
function vx5Voices(L){if(typeof speechSynthesis==='undefined')return [];if(VX5V[L])return VX5V[L];const re=new RegExp('^'+VX_LANG[L].bcp,'i');const all=speechSynthesis.getVoices().filter(v=>re.test(v.lang));
  const pref=v=>v.localService?0:1;const male=all.filter(v=>VX5_MALE.test(v.name)&&!VX5_FEMALE.test(v.name)).sort((a,b)=>pref(a)-pref(b));
  const rest=all.filter(v=>!male.includes(v)&&!VX5_FEMALE.test(v.name)).sort((a,b)=>pref(a)-pref(b)).concat(all.filter(v=>VX5_FEMALE.test(v.name)));
  return VX5V[L]=male.concat(rest);}
{const _vv=voxVoice;voxVoice=function(n){const it=VOX.cur;if(it&&it.lang&&it.lang!=='ko'&&VOX.busy){const vs=vx5Voices(it.lang);return vs.length?vs[((n||0)%vs.length+vs.length)%vs.length]:null;}return _vv(n);};}
{const _say=voxSayKo;voxSayKo=function(s){const it=VOX.cur;if(it&&it.lang&&it.lang!=='ko'&&VOX.busy&&s===it.txt)return vx5Say(it.lang,s);return _say(s);};}

/* ---------- 녹음 조각(vox/<언어>-h·a·b): 있으면 무전기 필터로 튼다 ---------- */
function vx5Who(it){const hq=VX5_HQ_SAYS.has(it.k)||VX5_FDC_SAYS.has(it.k);if(hq)return it.lang+'-h';let h=0;for(const ch of String(it.who||''))h=(h*31+ch.charCodeAt(0))%9973;return it.lang+'-'+'ab'[h%2];}
function vx5Phr(s){const out=[];const t=String(s).replace(/[«»"“”()¡¿]/g,' ').replace(/\s+/g,' ');const re=/([^,.!?…—]+)([,.!?…—]*)/g;let m;
  while((m=re.exec(t))){const k=m[1].trim().toLowerCase();const p=(m[2]||'').trim();if(!k){if(p&&out.length)out[out.length-1].p+=p;continue;}
    out.push({k,p:p.includes('—')?'—':p.includes('…')?'…':p.includes('?')?'?':p.includes('!')?'!':p.includes('.')?'.':p.includes(',')?',':''});}return out;}
function vx5Plan(s,has){const seq=[];for(const ph of vx5Phr(s)){if(has(ph.k)){seq.push({k:ph.k,g:ph.p});continue;}
    const w=ph.k.split(' ');let i=0;while(i<w.length){let j=Math.min(w.length,i+6),hit=null;for(;j>i;j--){const k=w.slice(i,j).join(' ');if(has(k)){hit=k;break;}}
      if(!hit)return null;i=j;seq.push({k:hit,g:i<w.length?'w':ph.p});}}return seq.length?seq:null;}
{const _seq=vox4Seq;vox4Seq=function(it){if(!it||!it.lang||it.lang==='ko')return _seq(it);const I=VOX4.idx;if(!I)return null;const v=vx5Who(it);const S=I.S[v];if(!S)return null;
  const s=(it.pan||0)>=VOX4.on&&S.x?'x':'c';const A=S[s]||S.c,B=S.c;if(!A||!B)return null;const P=vx5Plan(vx5Say(it.lang,it.txt||''),k=>A.has(k)||B.has(k));if(!P)return null;
  return P.map(p=>A.has(p.k)?{v,s,id:A.get(p.k),g:p.g}:{v,s:'c',id:B.get(p.k),g:p.g});};}

/* ---------- 자막: 원어 밑에 작은 한국어 해석 ---------- */
{const _sd=voxSubDraw;voxSubDraw=function(){_sd();try{const el=document.getElementById('rvox');if(!el||el.hidden)return;const P=el.querySelectorAll('p');const off=VOX.lines.length-P.length;
    P.forEach((p,i)=>{const l=VOX.lines[i+off];if(!l||!l.it.lang||l.it.lang==='ko'||p.querySelector('.tr'))return;const tg=document.createElement('i');tg.className='lg';tg.textContent=VX_LANG[l.it.lang].tag;p.prepend(tg);
      const t=document.createElement('small');t.className='tr';t.textContent=l.it.ko;p.appendChild(t);});
    if(!document.getElementById('vox5-css')){const st=document.createElement('style');st.id='vox5-css';
      st.textContent='.rvox p .lg{font-style:normal;font-size:9.5px;letter-spacing:.04em;color:#0b0f14;background:rgba(240,196,90,.85);border-radius:2px;padding:0 3px;margin-right:5px;vertical-align:1px}.rvox p small.tr{display:block;font-size:11px;line-height:1.35;color:#aab4bd;margin-top:1px}';
      document.head.appendChild(st);}}catch(e){}};}

/* ---------- 설정: 소리 창 '무전 언어' ---------- */
function vx5Load(){try{const v=localStorage.getItem(VOX5_K);if(v==='ko'||v==='native')VOX5.lang=v;}catch(e){}}
function vx5Set(v){VOX5.lang=v==='ko'?'ko':'native';try{localStorage.setItem(VOX5_K,VOX5.lang);}catch(e){}VOX.q=[];}
if(typeof document!=='undefined'){vx5Load();
  const add=()=>{const s=document.getElementById('snd-vox');if(!s||document.getElementById('snd-lang5'))return;const lb=document.createElement('label');lb.className='sp-v';
    lb.innerHTML='<span>무전 언어</span><select id="snd-lang5"><option value="native">나라 말(원어)</option><option value="ko">모두 한국어</option></select>';
    const row=s.closest('label');(row&&row.parentNode?row.parentNode:s.parentNode).insertBefore(lb,row?row.nextSibling:null);const q=lb.querySelector('select');q.value=VOX5.lang;
    q.addEventListener('change',e=>{vx5Set(e.target.value);if(VOX.mode!=='off'&&typeof sndRadio==='function')sndRadio('ack');});};
  add();setTimeout(add,0);
  if(typeof speechSynthesis!=='undefined')speechSynthesis.addEventListener?.('voiceschanged',()=>{for(const k in VX5V)delete VX5V[k];});}

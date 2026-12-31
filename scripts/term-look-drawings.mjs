// 사진으로 보여 주기 어려운 화면 용어의 ‘OO는 이렇게 생겼어요’ 그림을 만든다.
// 실행: node scripts/term-look-drawings.mjs  →  public/images/terms/rNNN-look.svg
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

// src/style.css의 색 값
const WHITE='#ffffff',BG='#f6f6f7',SOFT='#ebebed',LINE='#d1d1d6',MUTED='#666775',INK='#1b1a28';
const BRAND='#714dff',TINT='#dfdfff';

const box=(x,y,w,h,fill=WHITE,stroke='none',r=8,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${extra}/>`;
const text=(x,y,value,{size=18,fill=INK,weight=400,anchor='start'}={})=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${value}</text>`;
const bar=(x,y,w,fill=LINE,h=10)=>box(x,y,w,h,fill,'none',h/2);
const circle=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const line=(x1,y1,x2,y2,stroke=LINE,width=2,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
const path=(d,stroke=BRAND,width=5,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
// 그림에서 그 말이 가리키는 곳의 이름표
const tag=(x,y,value)=>{const w=value.length*17+24;return box(x-w/2,y-18,w,30,BRAND,'none',15)+text(x,y+3,value,{size:16,fill:WHITE,weight:700,anchor:'middle'});};
const screen=(x=40,y=30,w=420,h=240)=>box(x,y,w,h,WHITE,LINE,12);
// 왼쪽에서 오른쪽으로 읽는 흐름 그림. 칸 안의 줄바꿈은 |, 마지막 칸이 결과다.
const flow=(title,steps,caption)=>text(250,55,title,{size:20,weight:700,anchor:'middle'})+steps.map((step,i)=>{const x=20+i*168,done=i===steps.length-1,rows=step.split('|');return box(x,100,124,100,done?BRAND:WHITE,done?BRAND:LINE,12)+rows.map((row,j)=>text(x+62,156-(rows.length-1)*13+j*26,row,{size:17,weight:700,fill:done?WHITE:INK,anchor:'middle'})).join('')+(done?'':path(`M${x+134} 150 L${x+158} 150 M${x+148} 140 L${x+158} 150 L${x+148} 160`,MUTED,4));}).join('')+text(250,252,caption,{size:16,fill:MUTED,anchor:'middle'});

// 둘을 나란히 비교하는 그림. 각 쪽의 첫 줄은 이름, 나머지는 설명이고 강조한 쪽(pick)이 그 단어다.
const compare=(title,sides,caption,pick=1)=>text(250,45,title,{size:20,weight:700,anchor:'middle'})+sides.map(([head,...rows],i)=>{const x=25+i*240,on=i===pick;return box(x,70,210,160,on?TINT:WHITE,on?BRAND:LINE,12)+text(x+105,108,head,{size:19,weight:700,fill:on?BRAND:INK,anchor:'middle'})+line(x+24,124,x+186,124,on?BRAND:LINE)+rows.map((row,j)=>text(x+105,156+j*27,row,{size:16,anchor:'middle'})).join('');}).join('')+text(250,265,caption,{size:16,fill:MUTED,anchor:'middle'});
// ‘사람’ 단어의 하는 일 그림. 일은 [이름, 설명]이고 번호 순서대로 읽는다.
const duties=(title,items)=>text(250,38,title,{size:20,weight:700,anchor:'middle'})+items.map(([head,note],i)=>{const x=20+(i%2)*235,y=60+Math.floor(i/2)*112;return box(x,y,225,102,WHITE,LINE,12)+circle(x+28,y+30,14,BRAND)+text(x+28,y+35,String(i+1),{size:15,weight:700,fill:WHITE,anchor:'middle'})+text(x+52,y+36,head,{size:17,weight:700})+text(x+112,y+76,note,{size:15,fill:MUTED,anchor:'middle'});}).join('');

export const DRAWINGS={
 r056:duties('리드 디자이너가 하는 일',[['방향 정하기','어떤 모습으로 만들지'],['작업 살펴보기','팀원 화면에 의견 주기'],['일 나누기','누가 언제까지 할지'],['다른 팀과 맞추기','기획자·개발자와 상의']]),
 r069:screen()+box(52,42,396,54,TINT,BRAND)+text(72,76,'로고',{weight:700})+['상품','이벤트','고객센터'].map((v,i)=>text(180+i*80,76,v,{size:17})).join('')+bar(70,130,240)+bar(70,160,330,SOFT)+bar(70,185,300,SOFT)+tag(250,235,'GNB')+line(250,215,250,102,BRAND,3,'6 6'),
 r073:screen(90,40,320,220)+text(120,85,'받는 방법 (하나만 선택)',{size:17,weight:700})+['택배','직접 방문','문 앞 배송'].map((v,i)=>{const y=128+i*46;return circle(134,y,12,WHITE,i===0?BRAND:MUTED)+(i===0?circle(134,y,6,BRAND):'')+text(160,y+6,v);}).join(''),
 r080:screen(90,30,320,240)+circle(140,80,28,SOFT)+bar(185,65,180,SOFT,12)+bar(185,88,120,SOFT,12)+box(112,125,276,85,SOFT)+bar(112,228,276,SOFT,12)+bar(112,248,190,SOFT,8),
 r086:box(160,15,180,270,WHITE,INK,28)+box(185,110,130,46,BRAND,'none',10)+text(250,140,'구매하기',{fill:WHITE,weight:700,anchor:'middle'})+circle(285,155,22,'none',BRAND)+circle(285,155,34,'none',TINT)+circle(285,155,9,INK)+path('M285 164 L305 215',INK,16)+text(250,250,'손가락으로 톡 누르기',{size:15,fill:MUTED,anchor:'middle'}),
 r093:text(130,70,'평소',{fill:MUTED,anchor:'middle'})+text(370,70,'마우스를 올렸을 때',{fill:MUTED,anchor:'middle'})+box(60,110,140,54,SOFT)+text(130,144,'버튼',{anchor:'middle'})+box(300,110,140,54,BRAND)+text(370,144,'버튼',{fill:WHITE,weight:700,anchor:'middle'})+path('M390 150 L390 200 L403 188 L413 210 L424 205 L414 184 L431 182 Z',INK,3,WHITE)+path('M225 137 L275 137 M262 125 L275 137 L262 149',MUTED,4),
 r094:screen(80,35,340,230)+text(110,80,'이메일',{size:17,weight:700})+box(110,95,280,48,WHITE,BRAND,6)+text(126,126,'name@example.com|',{fill:MUTED,size:17})+text(110,180,'비밀번호',{size:17,weight:700})+box(110,195,280,48,WHITE,LINE,6)+text(126,226,'••••••••',{fill:MUTED}),
 r095:screen(90,30,320,240)+text(115,75,'내 정보',{weight:700})+bar(115,95,200,SOFT)+line(115,130,385,130,BRAND,4)+text(115,170,'알림 설정',{weight:700})+bar(115,190,240,SOFT)+line(115,225,385,225,BRAND,4)+tag(350,104,'디바이더'),
 r107:screen(90,30,320,240)+box(115,55,270,150,SOFT)+path('M145 185 L210 120 L250 160 L290 110 L355 185 Z',LINE,2,LINE)+circle(330,95,16,LINE)+path('M140 120 L130 130 L140 140',MUTED,4)+path('M360 120 L370 130 L360 140',MUTED,4)+box(208,229,28,12,BRAND,'none',6)+[252,276,300].map(x=>circle(x,235,6,LINE)).join(''),
 r114:screen()+box(40,30,420,240,INK,'none',12,'opacity="0.35"')+box(40,30,190,240,WHITE,BRAND,12)+['내 정보','주문 내역','설정','로그아웃'].map((v,i)=>text(64,82+i*48,v)).join('')+tag(330,150,'드로워')+path('M300 190 L360 190 M346 178 L360 190 L346 202',WHITE,4),
 r119:screen()+box(52,42,396,44,SOFT)+text(70,70,'로고   상품   이벤트',{size:16,fill:MUTED})+box(52,94,130,164,TINT,BRAND)+['상의','하의','신발','가방'].map((v,i)=>text(72,126+i*36,v,{weight:i===0?700:400})).join('')+[0,1].map(i=>box(200+i*124,110,108,100,SOFT)+bar(200+i*124,222,90)).join('')+tag(250,252,'LNB'),
 r124:screen(80,25,340,250)+[['배송은 얼마나 걸려요?',45],['환불할 수 있나요?',165],['영수증이 필요해요',217]].map(([v,y],i)=>box(100,y,300,42,i===0?TINT:SOFT)+text(116,y+27,v,{size:17,weight:i===0?700:400})+path(i===0?`M366 ${y+25} L374 ${y+17} L382 ${y+25}`:`M366 ${y+17} L374 ${y+25} L382 ${y+17}`,MUTED,3)).join('')+text(116,122,'보통 2~3일 걸려요.',{size:16,fill:MUTED})+text(116,146,'누르면 펼쳐지고 접혀요.',{size:16,fill:MUTED}),
 r126:screen(50,40,400,220)+line(130,90,370,90,LINE,4)+line(130,90,250,90,BRAND,4)+[130,250,370].map((x,i)=>circle(x,90,18,i<2?BRAND:WHITE,i<2?BRAND:LINE)+text(x,96,String(i+1),{fill:i<2?WHITE:MUTED,weight:700,anchor:'middle'})+text(x,134,['약관','정보 입력','완료'][i],{size:16,anchor:'middle'})).join('')+box(90,155,320,36,SOFT)+box(90,208,100,36,WHITE,LINE)+text(140,232,'이전',{size:16,anchor:'middle'})+box(310,208,100,36,BRAND)+text(360,232,'다음',{size:16,fill:WHITE,weight:700,anchor:'middle'}),
 r137:box(160,15,180,270,BRAND,INK,28)+circle(250,120,38,WHITE)+text(250,134,'J',{size:40,weight:700,fill:BRAND,anchor:'middle'})+text(250,195,'앱 이름',{fill:WHITE,weight:700,anchor:'middle'})+text(250,252,'앱을 켜면 잠깐 보여요',{size:14,fill:WHITE,anchor:'middle'}),
 r149:box(40,120,180,100,WHITE,LINE,12)+text(130,176,'평평한 카드',{size:17,anchor:'middle'})+box(292,132,180,100,INK,'none',12,'opacity="0.08"')+box(286,122,180,100,INK,'none',12,'opacity="0.12"')+box(276,100,180,100,WHITE,LINE,12)+text(366,156,'떠 있는 카드',{size:17,weight:700,anchor:'middle'})+tag(366,62,'그림자로 높이'),
 r150:screen(90,40,320,220)+[0,1,2].map(i=>{const y=90+i*62;return circle(140,y,24,[BRAND,TINT,SOFT][i])+circle(140,y-7,8,i===0?WHITE:MUTED)+path(`M126 ${y+14} Q140 ${y-4} 154 ${y+14}`,i===0?WHITE:MUTED,5)+text(180,y-2,['김하나','이두리','박세나'][i],{size:17,weight:700})+bar(180,y+10,170,SOFT);}).join(''),
 r135:screen()+bar(70,60,100)+bar(330,60,100)+[0,1,2].map(i=>bar(70,110+i*34,360,SOFT)).join('')+bar(70,228,100)+bar(330,228,100)+path('M80 65 L420 65 L80 232 L420 232')+circle(80,65,9,BRAND)+path('M405 220 L420 232 L405 244'),
 r136:screen()+[[60,360],[92,240],[124,330],[156,190],[188,120],[220,150]].map(([y,w],i)=>bar(75,y,w,i<2?LINE:SOFT)).join('')+path('M75 65 L420 65')+path('M75 129 L330 129')+path('M75 65 L75 240'),
 r044:screen()+box(52,42,396,150,BRAND)+text(250,100,'가장 먼저 보이는 큰 문구',{size:22,weight:700,fill:WHITE,anchor:'middle'})+box(195,125,110,36,WHITE,'none',8)+text(250,149,'시작하기',{size:16,weight:700,fill:BRAND,anchor:'middle'})+[0,1,2].map(i=>box(52+i*136,204,124,54,SOFT)).join('')+tag(400,52,'히어로'),
 r054:box(180,35,140,44,BRAND)+text(250,63,'홈페이지',{fill:WHITE,weight:700,anchor:'middle'})+path('M250 79 V105 M90 130 V105 H410 V130 M250 105 V130',MUTED,3)+['기획','디자인','개발'].map((v,i)=>{const x=90+i*160;return box(x-65,130,130,40,TINT,BRAND)+text(x,156,v,{weight:700,anchor:'middle'})+[['조사','일정'],['화면','색'],['코딩','시험']][i].map((w,j)=>box(x-50,188+j*44,100,34,WHITE,LINE,6)+text(x,211+j*44,w,{size:16,anchor:'middle'})).join('');}).join(''),
 r065:text(130,50,'사진 파일 확대',{fill:MUTED,anchor:'middle'})+text(370,50,'SVG 확대',{fill:MUTED,anchor:'middle'})+[[2,0],[3,0],[1,1],[4,1],[0,2],[5,2],[0,3],[5,3],[1,4],[4,4],[2,5],[3,5]].map(([c,r])=>box(58+c*24,78+r*24,24,24,BRAND,'none',0)).join('')+circle(370,150,72,'none',BRAND).replace('stroke-width="2"','stroke-width="20"')+text(130,260,'계단처럼 깨짐',{size:16,anchor:'middle'})+text(370,260,'매끈함',{size:16,anchor:'middle'}),
 r070:box(160,15,180,270,WHITE,INK,28)+bar(185,55,130)+box(185,80,130,110,SOFT)+line(160,220,340,220,LINE)+['홈','검색','내 정보'].map((v,i)=>{const x=196+i*54;return circle(x,240,9,i===0?BRAND:LINE)+text(x,268,v,{size:13,fill:i===0?BRAND:MUTED,weight:i===0?700:400,anchor:'middle'});}).join(''),
 r091:[[30,70,'휴대폰',1],[140,120,'태블릿',2],[280,190,'컴퓨터',3]].map(([x,w,v,n])=>screen(x,80,w,150)+Array.from({length:n},(_,i)=>box(x+10+i*((w-20)/n),95,(w-20)/n-8,110,TINT,BRAND,6)).join('')+text(x+w/2,260,v,{size:16,anchor:'middle'})).join('')+line(120,55,120,245,BRAND,2,'6 6')+line(270,55,270,245,BRAND,2,'6 6')+text(250,35,'화면 너비가 바뀌는 지점에서 배치가 달라져요',{size:17,weight:700,anchor:'middle'}),
 r203:screen()+['소개','가격','문의'].map((v,i)=>text(70+i*70,65,v,{fill:i===1?BRAND:INK,weight:i===1?700:400})).join('')+line(52,80,448,80)+bar(70,105,200,SOFT)+bar(70,130,260,SOFT)+box(70,165,360,80,TINT,BRAND)+text(250,212,'가격 부분',{weight:700,anchor:'middle'})+path('M160 72 C240 90 330 110 300 158 M286 148 L300 160 L310 143',BRAND,4),
 r209:box(40,100,140,100,BRAND)+text(110,145,'한 번',{fill:WHITE,weight:700,anchor:'middle'})+text(110,172,'로그인',{fill:WHITE,weight:700,anchor:'middle'})+['메일','일정표','문서함'].map((v,i)=>{const y=45+i*80;return line(182,150,318,y+25,BRAND,3)+box(320,y,140,50,TINT,BRAND)+text(390,y+32,v,{weight:700,anchor:'middle'});}).join(''),
 r062:flow('퍼블리싱',['디자인|그림','코드로|옮기기','눌러 보는|화면'],'그림이 실제로 움직이는 화면이 돼요'),
 r172:flow('빌드',['사람이 쓴|코드','빌드','내놓을|파일'],'서비스에 올릴 수 있게 묶어요'),
 r173:flow('커밋',['파일|고치기','고친 것|고르기','기록된|묶음'],'무엇을 고쳤는지 메모와 함께 남겨요'),
 r174:flow('디버깅',['잘못|발견','원인|찾기','고치고|확인'],'버그(벌레)를 잡는 순서예요'),
 r176:flow('VPN',['내 컴퓨터','잠긴|통로','회사|컴퓨터'],'남이 엿보기 어려운 길로 다녀요'),
 r186:flow('Git',['첫 번째|저장','두 번째|저장','지금|상태'],'저장 지점이 남아 예전으로 돌아갈 수 있어요'),
 r187:flow('HTTP',['인터넷 창|“주세요”','서버','인터넷 창|“받았어요”'],'묻고 답하는 약속이에요'),
 r191:flow('파싱',['긴 글자|덩어리','규칙대로|쪼개기','이름·값|목록'],'영수증에서 품목과 값을 가려 적듯이'),
 r197:flow('캐싱',['처음|불러오기','가까이|저장','다음엔|바로 꺼냄'],'자주 쓰는 자료를 가까이 둬요'),
 r199:flow('컴파일러',['사람이 쓴|명령','컴파일러|(통역)','컴퓨터용|명령'],'사람의 말을 컴퓨터의 말로 바꾸는 도구예요'),
 r206:flow('렌더링',['코드와|자료','그려 내기','눈에 보이는|화면'],'글자로 된 코드가 화면이 돼요'),
 r208:flow('SQL',['“서울 손님만|보여 줘”','데이터|베이스','찾은|목록'],'데이터베이스에 시키는 언어예요'),
 r210:flow('TDD',['검사|먼저 쓰기','기능|만들기','검사|통과'],'통과 기준을 먼저 정하고 만들어요'),
 r215:flow('웹 크롤링',['첫|화면','링크|따라가기','여러 화면|수집'],'거미가 거미줄을 다니듯 돌아다녀요'),
 r218:flow('로컬',['내 컴퓨터|(로컬)','확인|끝나면','서버에|올리기'],'내놓기 전에는 내 컴퓨터 안에서만 보여요'),
 r226:flow('PR',['내가 고친|코드','동료의|검토','원본에|합치기'],'합쳐 달라고 요청하는 기능이에요'),
 r229:flow('SSOT',['원본|하나','여기서만|고치기','모두 같은|정보'],'기준이 하나라서 헷갈리지 않아요'),
 r230:flow('의존성',['도구|(라이브러리)','기대어|쓰기','내 앱이|움직임'],'손전등이 건전지에 기대는 것과 비슷해요'),
 r232:flow('프론트엔드',['디자인','화면|만들기','사람이|보고 누름'],'식당으로 치면 손님이 앉는 식탁이에요'),
 r233:flow('라우트',['주소|입력','길 찾기','맞는|화면'],'주소마다 보여 줄 화면을 이어 둬요'),
 r165:compare('라이브러리와 프레임워크',[['라이브러리','필요한 기능만','꺼내 써요','(반찬 사 오기)'],['프레임워크','정해진 뼈대 위에','내용을 채워요','(기둥 세운 집)']],'라이브러리는 내가 골라서 불러 써요',0),
 r185:compare('라이브러리와 프레임워크',[['라이브러리','필요한 기능만','꺼내 써요','(반찬 사 오기)'],['프레임워크','정해진 뼈대 위에','내용을 채워요','(기둥 세운 집)']],'프레임워크는 뼈대와 규칙이 먼저 있어요'),
 'r115-part-2':compare('변수와 상수',[['변수','값을 바꿔','넣을 수 있어요','점수: 10 → 20'],['상수','한 번 정하면','그대로예요','하루 = 24시간']],'상수는 돌에 새긴 문패 같아요'),
 r231:compare('프론트엔드와 백엔드',[['프론트엔드','눈에 보이는 화면','버튼, 글, 사진','(식당의 식탁)'],['백엔드','눈에 안 보이는 일','회원 확인, 저장','(식당의 주방)']],'백엔드는 화면 뒤에서 일해요'),
 r211:flow('컴파일',['사람이 쓴|명령 글','컴파일|(바꾸기)','컴퓨터가|실행'],'외국어 책을 우리말로 옮기는 것과 비슷해요'),
 r170:text(250,45,'웹 호환성',{size:20,weight:700,anchor:'middle'})+[['크롬',30],['사파리',185],['휴대폰',340]].map(([v,x])=>screen(x,70,130,150)+box(x+12,84,106,48,TINT,BRAND,6)+bar(x+12,148,106)+bar(x+12,170,70,SOFT)+text(x+65,206,'✓ 정상',{size:15,weight:700,fill:BRAND,anchor:'middle'})+text(x+65,245,v,{size:16,anchor:'middle'})).join('')+text(250,278,'어디서 열어도 똑같이 잘 움직여요',{size:15,fill:MUTED,anchor:'middle'}),
 r216:flow('웹 스크래핑',['웹 화면','필요한 것만|뽑기','값 목록|정리'],'전단지에서 값만 오려 내는 것과 비슷해요'),
 r157:text(250,40,'CSS',{size:20,weight:700,anchor:'middle'})+text(125,80,'CSS 없음',{size:16,fill:MUTED,anchor:'middle'})+text(375,80,'CSS 적용',{size:16,fill:MUTED,anchor:'middle'})+screen(30,95,190,155)+text(46,126,'오늘의 빵',{size:16})+text(46,154,'단팥빵 2,000원',{size:16})+text(46,182,'주문하기',{size:16})+screen(280,95,190,155)+box(282,97,186,40,BRAND,'none',10)+text(375,123,'오늘의 빵',{size:17,weight:700,fill:WHITE,anchor:'middle'})+text(375,172,'단팥빵 2,000원',{size:16,anchor:'middle'})+box(320,195,110,36,BRAND)+text(375,219,'주문하기',{size:15,weight:700,fill:WHITE,anchor:'middle'})+path('M232 172 L268 172 M255 159 L268 172 L255 185',MUTED,4)+text(250,278,'글자 크기, 색, 간격, 자리를 정해요',{size:15,fill:MUTED,anchor:'middle'}),
 r163:flow('JavaScript',['버튼|누름','코드가|실행','화면이|바뀜'],'홈페이지를 움직이게 하는 말이에요'),
 r189:screen()+text(60,62,'IDE',{size:18,weight:700,fill:BRAND})+line(40,78,460,78)+text(70,112,'① 글 쓰기',{size:17,weight:700})+bar(70,128,250)+bar(90,148,200,SOFT)+bar(90,168,230,SOFT)+line(40,188,460,188)+text(70,220,'② 돌려 보기 ▶',{size:17,weight:700})+text(270,220,'③ 틀린 곳 알림',{size:17,weight:700,fill:BRAND})+text(250,254,'한곳에서 다 하는 작업대예요',{size:15,fill:MUTED,anchor:'middle'}),
 r190:flow('SDK',['도구와|설명서','내 앱에|붙이기','결제 기능|사용'],'서비스 회사가 주는 만들기 도구 세트예요'),
 r159:compare('도메인의 두 가지 뜻',[['일의 분야','금융, 의료, 교육','“금융 도메인','경험이 있어요”'],['인터넷 주소','example.com','“도메인을','샀어요”']],'함께 쓰인 말로 구별해요',-1),
 r177:text(250,55,'DevOps',{size:20,weight:700,anchor:'middle'})+box(40,100,180,100,TINT,BRAND,50)+box(280,100,180,100,TINT,BRAND,50)+text(130,146,'만들기',{weight:700,anchor:'middle'})+text(130,172,'(Development)',{size:15,anchor:'middle'})+text(370,146,'돌보기',{weight:700,anchor:'middle'})+text(370,172,'(Operations)',{size:15,anchor:'middle'})+path('M205 100 Q250 70 295 100 M283 84 L295 100 L275 101')+path('M295 200 Q250 230 205 200 M217 216 L205 200 L225 199')+text(250,265,'만드는 일과 돌보는 일을 이어서 함께해요',{size:16,fill:MUTED,anchor:'middle'}),
 r207:compare('런타임의 두 가지 뜻',[['실행하는 동안','앱을 켜서','끌 때까지의','시간'],['바탕 도구','앱을 실행할 때','필요한 것','(음악 재생기)']],'“설치”와 함께 나오면 도구예요',-1),
 r214:compare('JavaScript가 실행되는 곳',[['인터넷 창 안','크롬, 사파리','화면을','움직여요'],['Node.js','인터넷 창 밖','내 컴퓨터, 서버','에서 실행해요']],'창 밖에서도 실행하게 해 줘요'),
 r179:text(250,45,'리액트',{size:20,weight:700,anchor:'middle'})+['로고','메뉴','상품 카드'].map((v,i)=>box(30,80+i*52,120,40,TINT,BRAND)+text(90,106+i*52,v,{size:16,anchor:'middle'})).join('')+path('M175 152 L225 152 M212 139 L225 152 L212 165',MUTED,4)+screen(250,70,220,165)+box(262,82,196,30,TINT,BRAND,6)+box(262,120,196,26,TINT,BRAND,6)+box(262,154,94,68,TINT,BRAND,6)+box(364,154,94,68,TINT,BRAND,6)+text(250,268,'작은 조각을 조립해 화면을 만들어요',{size:16,fill:MUTED,anchor:'middle'}),
 r183:screen()+text(250,70,'미리 만들어 둔 화면 부품',{size:18,weight:700,anchor:'middle'})+box(70,90,110,40,BRAND)+text(125,116,'버튼',{size:16,weight:700,fill:WHITE,anchor:'middle'})+box(205,90,225,40,WHITE,LINE,6)+text(219,116,'입력칸',{size:16,fill:MUTED})+[['이름','점수'],['김하나','90'],['이두리','85']].map(([a,b],i)=>box(70,150+i*32,360,32,i===0?SOFT:WHITE,LINE,0)+text(84,172+i*32,a,{size:15,weight:i===0?700:400})+text(300,172+i*32,b,{size:15,weight:i===0?700:400})).join(''),
 r220:screen()+text(70,70,'코드 검사 결과',{size:18,weight:700})+[['✓ 1줄  문제없음',0],['! 2줄  안 쓰는 이름이 있어요',1],['✓ 3줄  문제없음',0],['! 4줄  약속과 다른 띄어쓰기',1]].map(([v,bad],i)=>box(70,90+i*40,360,34,bad?TINT:SOFT,bad?BRAND:'none',6)+text(86,113+i*40,v,{size:16,weight:bad?700:400})).join(''),
 r238:box(30,60,200,180,WHITE,BRAND,12,'stroke-dasharray="8 6"')+text(130,95,'샌드박스',{size:19,weight:700,fill:BRAND,anchor:'middle'})+text(130,150,'마음껏 시험',{anchor:'middle'})+text(130,180,'실패해도 괜찮음',{size:16,anchor:'middle'})+box(270,60,200,180,WHITE,INK,12)+text(370,95,'실제 서비스',{size:19,weight:700,anchor:'middle'})+text(370,150,'손님과 자료',{anchor:'middle'})+text(370,180,'영향 없음',{size:16,anchor:'middle'})+line(250,75,250,225,INK,6)+text(250,272,'벽을 쳐서 바깥에 번지지 않게 해요',{size:16,fill:MUTED,anchor:'middle'}),
};

const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600" viewBox="0 0 500 300" font-family="Pretendard, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif">${box(0,0,500,300,BG,'none',0)}${body}</svg>\n`;
const out=fileURLToPath(new URL('../public/images/terms/',import.meta.url));
for(const [id,body] of Object.entries(DRAWINGS))writeFileSync(`${out}${id}-look.svg`,svg(body));
console.log(`${Object.keys(DRAWINGS).length} drawings`);

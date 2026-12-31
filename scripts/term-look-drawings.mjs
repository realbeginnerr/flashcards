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

export const DRAWINGS={
 r057:box(80,30,340,240,TINT,BRAND,8,'stroke-dasharray="8 6"')+box(140,90,220,120,WHITE,LINE)+text(250,157,'요소',{anchor:'middle'})+tag(250,62,'마진')+line(84,150,136,150,BRAND,3)+line(364,150,416,150,BRAND,3)+text(250,250,'요소 바깥의 빈 곳',{size:16,fill:MUTED,anchor:'middle'}),
 r061:box(80,30,340,240,WHITE,INK)+box(140,90,220,120,SOFT,BRAND,4,'stroke-dasharray="8 6"')+text(250,157,'내용',{anchor:'middle'})+tag(250,62,'패딩')+line(84,150,136,150,BRAND,3)+line(364,150,416,150,BRAND,3)+text(250,250,'테두리 안쪽의 빈 곳',{size:16,fill:MUTED,anchor:'middle'}),
 r069:screen()+box(52,42,396,54,TINT,BRAND)+text(72,76,'로고',{weight:700})+['상품','이벤트','고객센터'].map((v,i)=>text(180+i*80,76,v,{size:17})).join('')+bar(70,130,240)+bar(70,160,330,SOFT)+bar(70,185,300,SOFT)+tag(250,235,'GNB')+line(250,215,250,102,BRAND,3,'6 6'),
 r073:screen(90,40,320,220)+text(120,85,'받는 방법 (하나만 선택)',{size:17,weight:700})+['택배','직접 방문','문 앞 배송'].map((v,i)=>{const y=128+i*46;return circle(134,y,12,WHITE,i===0?BRAND:MUTED)+(i===0?circle(134,y,6,BRAND):'')+text(160,y+6,v);}).join(''),
 r080:screen(90,30,320,240)+circle(140,80,28,SOFT)+bar(185,65,180,SOFT,12)+bar(185,88,120,SOFT,12)+box(112,125,276,85,SOFT)+bar(112,228,276,SOFT,12)+bar(112,248,190,SOFT,8),
 r086:box(160,15,180,270,WHITE,INK,28)+box(185,110,130,46,BRAND,'none',10)+text(250,140,'구매하기',{fill:WHITE,weight:700,anchor:'middle'})+circle(285,155,22,'none',BRAND)+circle(285,155,34,'none',TINT)+circle(285,155,9,INK)+path('M285 164 L305 215',INK,16)+text(250,250,'손가락으로 톡 누르기',{size:15,fill:MUTED,anchor:'middle'}),
 r093:text(130,70,'평소',{fill:MUTED,anchor:'middle'})+text(370,70,'마우스를 올렸을 때',{fill:MUTED,anchor:'middle'})+box(60,110,140,54,SOFT)+text(130,144,'버튼',{anchor:'middle'})+box(300,110,140,54,BRAND)+text(370,144,'버튼',{fill:WHITE,weight:700,anchor:'middle'})+path('M390 150 L390 200 L403 188 L413 210 L424 205 L414 184 L431 182 Z',INK,3,WHITE)+path('M225 137 L275 137 M262 125 L275 137 L262 149',MUTED,4),
 r094:screen(80,35,340,230)+text(110,80,'이메일',{size:17,weight:700})+box(110,95,280,48,WHITE,BRAND,6)+text(126,126,'name@example.com|',{fill:MUTED,size:17})+text(110,180,'비밀번호',{size:17,weight:700})+box(110,195,280,48,WHITE,LINE,6)+text(126,226,'••••••••',{fill:MUTED}),
 r095:screen(90,30,320,240)+text(115,75,'내 정보',{weight:700})+bar(115,95,200,SOFT)+line(115,130,385,130,BRAND,4)+text(115,170,'알림 설정',{weight:700})+bar(115,190,240,SOFT)+line(115,225,385,225,BRAND,4)+tag(350,104,'디바이더'),
 r097:screen()+box(52,42,120,216,TINT,BRAND)+box(328,42,120,216,TINT,BRAND)+box(190,80,120,130,SOFT)+[0,1,2,3].map(i=>bar(68,100+i*34,86,MUTED,8)+bar(344,100+i*34,86,MUTED,8)).join('')+text(112,76,'패널',{weight:700,anchor:'middle'})+text(388,76,'패널',{weight:700,anchor:'middle'})+text(250,150,'작업 화면',{size:16,fill:MUTED,anchor:'middle'}),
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
 r028:screen()+box(52,42,396,40,TINT,BRAND)+text(250,68,'머리글',{size:16,anchor:'middle'})+box(52,94,110,128,TINT,BRAND)+text(107,164,'메뉴',{size:16,anchor:'middle'})+box(174,94,274,128,SOFT)+text(311,164,'본문',{size:16,anchor:'middle'})+box(52,232,396,28,TINT,BRAND)+text(250,252,'바닥글',{size:14,anchor:'middle'}),
 r037:text(125,50,'바꾸기 전',{fill:MUTED,anchor:'middle'})+text(375,50,'맨 앞으로 보낸 후',{fill:MUTED,anchor:'middle'})+box(50,90,110,110,BRAND)+box(95,135,110,110,SOFT,MUTED)+box(345,135,110,110,SOFT,MUTED)+box(300,90,110,110,BRAND)+path('M225 165 L275 165 M262 153 L275 165 L262 177',MUTED,4),
 r043:screen(60,40,380,220)+text(90,100,'첫 번째 줄의 글자',{size:24})+text(90,180,'두 번째 줄의 글자',{size:24})+line(90,108,410,108,BRAND,2,'6 6')+line(90,188,410,188,BRAND,2,'6 6')+line(360,108,360,188,BRAND,3)+tag(360,148,'행간'),
 r044:screen()+box(52,42,396,150,BRAND)+text(250,100,'가장 먼저 보이는 큰 문구',{size:22,weight:700,fill:WHITE,anchor:'middle'})+box(195,125,110,36,WHITE,'none',8)+text(250,149,'시작하기',{size:16,weight:700,fill:BRAND,anchor:'middle'})+[0,1,2].map(i=>box(52+i*136,204,124,54,SOFT)).join('')+tag(400,52,'히어로'),
 r054:box(180,35,140,44,BRAND)+text(250,63,'홈페이지',{fill:WHITE,weight:700,anchor:'middle'})+path('M250 79 V105 M90 130 V105 H410 V130 M250 105 V130',MUTED,3)+['기획','디자인','개발'].map((v,i)=>{const x=90+i*160;return box(x-65,130,130,40,TINT,BRAND)+text(x,156,v,{weight:700,anchor:'middle'})+[['조사','일정'],['화면','색'],['코딩','시험']][i].map((w,j)=>box(x-50,188+j*44,100,34,WHITE,LINE,6)+text(x,211+j*44,w,{size:16,anchor:'middle'})).join('');}).join(''),
 r065:text(130,50,'사진 파일 확대',{fill:MUTED,anchor:'middle'})+text(370,50,'SVG 확대',{fill:MUTED,anchor:'middle'})+[[2,0],[3,0],[1,1],[4,1],[0,2],[5,2],[0,3],[5,3],[1,4],[4,4],[2,5],[3,5]].map(([c,r])=>box(58+c*24,78+r*24,24,24,BRAND,'none',0)).join('')+circle(370,150,72,'none',BRAND).replace('stroke-width="2"','stroke-width="20"')+text(130,260,'계단처럼 깨짐',{size:16,anchor:'middle'})+text(370,260,'매끈함',{size:16,anchor:'middle'}),
 r066:screen(50,30,400,240)+text(250,66,'버튼 하나의 여러 모양',{weight:700,anchor:'middle'})+[['기본',BRAND,WHITE],['누름','#4b00c4',WHITE],['꺼짐',SOFT,MUTED],['선만',WHITE,BRAND]].map(([v,f,c],i)=>{const x=90+(i%2)*180,y=100+Math.floor(i/2)*76;return box(x,y,140,48,f,i===3?BRAND:'none')+text(x+70,y+31,v,{fill:c,weight:700,anchor:'middle'});}).join(''),
 r070:box(160,15,180,270,WHITE,INK,28)+bar(185,55,130)+box(185,80,130,110,SOFT)+line(160,220,340,220,LINE)+['홈','검색','내 정보'].map((v,i)=>{const x=196+i*54;return circle(x,240,9,i===0?BRAND:LINE)+text(x,268,v,{size:13,fill:i===0?BRAND:MUTED,weight:i===0?700:400,anchor:'middle'});}).join(''),
 r071:screen(40,50,180,200)+box(62,75,136,90,TINT,BRAND)+bar(62,185,136)+bar(62,210,90,SOFT)+path('M235 150 L285 150 M270 135 L285 150 L270 165')+path('M310 75 H400 L440 115 V235 H310 Z',MUTED,3,WHITE)+path('M400 75 V115 H440',MUTED,3)+text(375,185,'PNG',{size:26,weight:700,fill:BRAND,anchor:'middle'}),
 r077:'<defs><filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs>'+text(130,55,'원래',{fill:MUTED,anchor:'middle'})+text(370,55,'블러',{fill:MUTED,anchor:'middle'})+['',' filter="url(#b)"'].map((f,i)=>`<g${f} transform="translate(${i*240},0)">${box(50,80,160,170,WHITE,LINE)}${circle(130,135,36,BRAND)}${bar(75,195,110,INK)}${bar(75,220,80,MUTED)}</g>`).join(''),
 r079:text(250,48,'글이 길어지면 상자도 함께 늘어나요',{weight:700,anchor:'middle'})+box(150,80,200,56,BRAND)+text(250,115,'확인',{fill:WHITE,weight:700,anchor:'middle'})+path('M250 148 L250 184 M238 172 L250 184 L262 172',MUTED,4)+box(90,200,320,56,BRAND)+text(250,235,'확인하고 다음으로 가기',{fill:WHITE,weight:700,anchor:'middle'}),
 r087:screen(30,50,140,200)+box(46,66,108,56,TINT,BRAND)+bar(46,140,108)+bar(46,166,80,SOFT)+path('M188 150 L228 150 M215 137 L228 150 L215 163')+[0,1].map(i=>{const x=250+i*120;return screen(x,50,105,200)+box(x+12,66,81,56,[SOFT,LINE][i])+bar(x+12,140,81)+bar(x+12,166,55,SOFT);}).join('')+text(100,280,'틀 하나',{size:16,anchor:'middle'})+text(362,280,'내용만 바꿔 여러 장',{size:16,anchor:'middle'}),
 r088:screen()+box(65,60,200,130,SOFT)+bar(65,215,260,SOFT)+circle(250,90,16,BRAND)+text(250,96,'1',{size:16,weight:700,fill:WHITE,anchor:'middle'})+box(280,70,150,100,WHITE,BRAND,12)+text(296,100,'김하나',{size:16,weight:700})+text(296,128,'이 색을 조금',{size:16})+text(296,150,'밝게 해 주세요',{size:16}),
 r089:[1,0.6,0.3,0.1].map((o,i)=>{const x=40+i*112;return box(x,80,96,120,WHITE,LINE)+line(x+10,190,x+86,90,MUTED,8)+box(x+12,100,72,80,BRAND,'none',8,`opacity="${o}"`)+text(x+48,235,`${o*100}%`,{weight:700,anchor:'middle'});}).join('')+text(250,50,'숫자가 작을수록 뒤가 비쳐요',{weight:700,anchor:'middle'}),
 r091:[[30,70,'휴대폰',1],[140,120,'태블릿',2],[280,190,'컴퓨터',3]].map(([x,w,v,n])=>screen(x,80,w,150)+Array.from({length:n},(_,i)=>box(x+10+i*((w-20)/n),95,(w-20)/n-8,110,TINT,BRAND,6)).join('')+text(x+w/2,260,v,{size:16,anchor:'middle'})).join('')+line(120,55,120,245,BRAND,2,'6 6')+line(270,55,270,245,BRAND,2,'6 6')+text(250,35,'화면 너비가 바뀌는 지점에서 배치가 달라져요',{size:17,weight:700,anchor:'middle'}),
 r122:'<defs><clipPath id="c"><circle cx="380" cy="150" r="70"/></clipPath></defs>'+[0,240].map((dx,i)=>`<g${i?' clip-path="url(#c)"':''}>${box(60+dx,70,160,160,TINT,'none',0)}${circle(175+dx,105,22,WHITE)}${path(`M${60+dx} 230 L${120+dx} 130 L${160+dx} 185 L${185+dx} 155 L${220+dx} 230 Z`,BRAND,2,BRAND)}</g>`).join('')+path('M232 150 L282 150 M269 137 L282 150 L269 163',MUTED,4)+text(140,265,'원래 그림',{size:16,anchor:'middle'})+text(380,265,'동그라미로 가림',{size:16,anchor:'middle'}),
 r125:box(150,90,150,110,WHITE,BRAND,8,'stroke-dasharray="8 6"')+box(200,130,150,110,BRAND)+line(150,70,200,70,INK,3)+text(175,58,'X 20',{size:16,weight:700,anchor:'middle'})+line(375,90,375,130,INK,3)+text(388,115,'Y 16',{size:16,weight:700})+text(150,270,'원래 자리에서 옆과 아래로 떨어진 거리',{size:16,fill:MUTED}),
 r146:screen(60,30,380,240)+box(85,55,330,80,SOFT)+box(85,150,150,90,TINT)+box(250,150,165,90,SOFT)+box(75,142,170,108,'none',BRAND,0,'stroke-dasharray="8 6"')+tag(160,196,'잘라낼 영역'),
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
};

const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600" viewBox="0 0 500 300" font-family="Pretendard, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif">${box(0,0,500,300,BG,'none',0)}${body}</svg>\n`;
const out=fileURLToPath(new URL('../public/images/terms/',import.meta.url));
for(const [id,body] of Object.entries(DRAWINGS))writeFileSync(`${out}${id}-look.svg`,svg(body));
console.log(`${Object.keys(DRAWINGS).length} drawings`);

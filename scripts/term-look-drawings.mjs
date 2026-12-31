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
};

const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600" viewBox="0 0 500 300" font-family="Pretendard, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif">${box(0,0,500,300,BG,'none',0)}${body}</svg>\n`;
const out=fileURLToPath(new URL('../public/images/terms/',import.meta.url));
for(const [id,body] of Object.entries(DRAWINGS))writeFileSync(`${out}${id}-look.svg`,svg(body));
console.log(`${Object.keys(DRAWINGS).length} drawings`);

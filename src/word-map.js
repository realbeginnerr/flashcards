// 단어장의 '단어 지도': 개발 단어를 쓰임새별로 묶어 보여 주고, 누른 단어와 이어진 단어를 선으로 잇는다.
import {linkTerms} from './term-links.js';

export const MAP_CATEGORY='개발';
const ids=text=>text.split(' ').map(id=>/^\d/.test(id)?`glossary-r${id}`:`added-${id}`);
// 윗줄은 누른 것이 전해지는 순서(화면 → 연결 → 서버 → 데이터), 아랫줄은 만드는 일이다.
const FLOW=[
 ['내가 보는 화면',[
  ['화면 만들기','232 162 157 163 171 183 179 062 014 206 034 170'],
  ['화면 부품','016 022 060 073 083 086-part-2 094 095 097 098 109 114 124 126 090 069 070 096 119 203 044 080 081 082 137'],
  ['배치와 모양','026 027 028 047 057 061 049 065 072 075 091 092 093 035 078 087 147'],
 ]],
 ['서로 주고받기',[['연결과 로그인','178 187 188 192 169 159 233 190 mcp 128-part-3 209 176 ssh router']]],
 ['뒤에서 일하는 곳',[['서버와 호스팅','231 167 161 156 212 213 205 cloudflare 197 214']]],
 ['쌓아 두는 곳',[['데이터','158 warehouse schema query 208 191 215 216']]],
];
const WORK=[
 ['무엇을 만들지 정하기','052 053 054 055 063 130 160'],
 ['코드 쓰기','219 115 115-part-2 165 185 230 184 193 199 211 207 172 234 153 152 240'],
 ['작업 도구','236 189 237 239 218 145 039 042 003 045'],
 ['함께 일하고 기록하기','186 004 195 173 196 226 067 229 088 084 200 177 204 198'],
 ['틀린 곳 찾기','210 e2e 174 220 221 222 223 224 225 010 155'],
 ['AI에게 맡기기','006 loop-engineering orchestration hook artifact 238'],
];

const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// 묶음에 적지 않은 새 단어는 '그 밖의 단어'에 저절로 들어간다.
export function mapGroups(terms){
 const left=new Map(terms.filter(term=>term.categories.includes(MAP_CATEGORY)).map(term=>[term.id,term]));
 const take=([title,list])=>({title,words:ids(list).flatMap(id=>{const word=left.get(id);if(!word)return [];left.delete(id);return [word];})});
 const flow=FLOW.map(([title,groups])=>({title,groups:groups.map(take)}));
 const work=WORK.map(take);
 if(left.size)work.push({title:'그 밖의 단어',words:[...left.values()]});
 return {flow,work,count:[...flow.flatMap(column=>column.groups),...work].reduce((sum,group)=>sum+group.words.length,0)};
}

const groupMarkup=group=>group.words.length?`<section class="map-group"><h4>${escape(group.title)}</h4><ul>${group.words.map(word=>`<li><button type="button" class="map-word" aria-pressed="false" data-map-word="${escape(word.id)}">${escape(word.term)}</button></li>`).join('')}</ul></section>`:'';

export function wordMapMarkup(terms){
 const {flow,work,count}=mapGroups(terms);
 if(!count)return '';
 return `<aside class="word-map-side"><button type="button" class="word-map-preview" data-map-open aria-haspopup="dialog"><strong>개발 단어 지도</strong><span class="word-map-mini" aria-hidden="true">${flow.map(column=>`<span>${escape(column.title)}</span>`).join('<i>↓</i>')}</span><span class="word-map-more">단어 ${count}개 · 크게 보기</span></button></aside>
 <dialog class="word-map-dialog" aria-labelledby="word-map-title"><div class="word-map-head"><h2 id="word-map-title">개발 단어 지도</h2><button type="button" class="word-map-close" data-map-close aria-label="닫기">×</button></div>
 <div class="word-map-note" role="status"><p>단어를 누르면 이어진 단어를 선으로 보여 줘요.</p></div>
 <div class="word-map-body"><div class="word-map-canvas"><svg class="word-map-lines" aria-hidden="true"></svg>
 <h3>누른 것이 전해지는 길</h3><div class="map-flow">${flow.map(column=>`<div class="map-column"><h3>${escape(column.title)}</h3>${column.groups.map(groupMarkup).join('')}</div>`).join('<span class="map-arrow" aria-hidden="true">→</span>')}</div>
 <h3>만들 때 하는 일</h3><div class="map-work">${work.map(groupMarkup).join('')}</div></div></div></dialog>`;
}

// 이어진 단어: 서로를 '관련 단어'로 둔 것과, 그 단어의 뜻 설명에 나오는 것.
export function connected(doc,terms,related,id){
 const inMap=new Set(terms.filter(term=>term.categories.includes(MAP_CATEGORY)).map(term=>term.id));
 const found=new Set(related[id]??[]);
 for(const [other,list] of Object.entries(related))if(list.includes(id))found.add(other);
 const text=doc.createElement('div');
 text.textContent=terms.find(term=>term.id===id)?.definition??'';
 linkTerms(text,terms,id);
 for(const link of text.querySelectorAll('a.term-link'))found.add(decodeURIComponent(link.getAttribute('href').split('/').pop()));
 found.delete(id);
 return [...found].filter(other=>inMap.has(other));
}

const drawLines=(canvas,from,targets)=>{
 const svg=canvas.querySelector('.word-map-lines'),base=canvas.getBoundingClientRect();
 const centre=element=>{const box=element.getBoundingClientRect();return [box.left-base.left+box.width/2,box.top-base.top+box.height/2];};
 const [x,y]=centre(from);
 svg.innerHTML=targets.map(target=>{const [tx,ty]=centre(target);return `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}"/>`;}).join('');
};

// getData는 지금 화면의 단어 목록과 관련 단어를 돌려준다.
export function watchWordMap(doc,getData){
 doc.addEventListener('click',event=>{
  const target=event.target;
  if(target.closest?.('[data-map-open]')){doc.querySelector('.word-map-dialog')?.showModal?.();return;}
  if(target.closest?.('[data-map-close]')){target.closest('dialog').close?.();return;}
  const word=target.closest?.('[data-map-word]');
  if(!word)return;
  const dialog=word.closest('dialog'),{terms,related}=getData(),id=word.dataset.mapWord;
  const others=new Set(connected(doc,terms,related,id)),targets=[];
  for(const button of dialog.querySelectorAll('[data-map-word]')){
   const linked=others.has(button.dataset.mapWord);
   button.setAttribute('aria-pressed',String(button===word));
   button.classList.toggle('is-linked',linked);
   if(linked)targets.push(button);
  }
  dialog.classList.add('has-choice');
  dialog.querySelector('.word-map-note').innerHTML=`<p><strong>${escape(word.textContent)}</strong> · 이어진 단어 ${targets.length}개</p><a class="word-map-open" href="#/term/${encodeURIComponent(id)}" target="_blank" rel="noopener">단어 카드 열기</a>`;
  drawLines(dialog.querySelector('.word-map-canvas'),word,targets);
 });
}

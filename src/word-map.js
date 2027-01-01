// 단어장의 '단어 지도': 개발 단어를 쓰임새별로 묶어 보여 주고, 누른 단어와 이어진 단어를 선으로 잇는다.
import {linkTerms} from './term-links.js';
import {createGraph,runGraph} from './word-graph.js';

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

// 색은 6갈래: 화면, 주고받기, 서버, 데이터, 만들 때 하는 일, AI.
export function graphGroups(terms){
 const {flow,work}=mapGroups(terms);
 const family=['screen','link','server','data'];
 return [...flow.flatMap((column,index)=>column.groups.map(group=>({...group,family:family[index]}))),...work.map(group=>({...group,family:group.title==='AI에게 맡기기'?'ai':'work'}))].filter(group=>group.words.length);
}

// 미리보기는 실제 묶음 수와 크기를 따른 작은 별자리 그림이다.
const miniature=groups=>{
 const parts=groups.map((group,index)=>{
  const angle=index/groups.length*Math.PI*2,x=100+Math.cos(angle)*56,y=80+Math.sin(angle)*46;
  const dots=group.words.slice(0,9).map((word,at)=>{const turn=at*2.4+index,far=9+at*1.6;const dx=(x+Math.cos(turn)*far).toFixed(1),dy=(y+Math.sin(turn)*far).toFixed(1);return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${dx}" y2="${dy}"/><circle cx="${dx}" cy="${dy}" r="2" class="map-${group.family}"/>`;}).join('');
  return `<line x1="100" y1="80" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>${dots}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="map-${group.family}"/>`;
 }).join('');
 return `<svg class="word-map-mini" viewBox="0 0 200 160" aria-hidden="true">${parts}<circle cx="100" cy="80" r="6" class="map-root"/></svg>`;
};

export function wordMapMarkup(terms,filters=''){
 const groups=graphGroups(terms),words=groups.flatMap(group=>group.words);
 if(!words.length)return '';
 return `<aside class="word-map-side"><button type="button" class="word-map-preview" data-map-open aria-haspopup="dialog" aria-label="개발 단어 지도 크게 보기">${miniature(groups)}</button></aside>
 <dialog class="word-map-dialog" aria-labelledby="word-map-title"><div class="word-map-head"><h2 id="word-map-title">개발 단어 지도</h2><button type="button" class="word-map-close" data-map-close aria-label="닫기">×</button></div>
 <div class="word-map-bar">${filters}<input type="search" class="word-map-search" list="word-map-list" placeholder="단어 찾기" aria-label="단어 찾기"><datalist id="word-map-list">${words.map(word=>`<option value="${escape(word.term)}"></option>`).join('')}</datalist><button type="button" class="word-map-tool" data-map-zoom="1.3" aria-label="확대">+</button><button type="button" class="word-map-tool" data-map-zoom="0.77" aria-label="축소">−</button><button type="button" class="word-map-tool" data-map-reset>전체 보기</button><div class="word-map-note" role="status"></div></div>
 <canvas class="word-map-canvas" role="img" aria-label="개발 단어가 이어진 그림. 단어 찾기 칸에서 단어를 고를 수 있어요."></canvas></dialog>`;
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

const HINT='<p>점을 끌어 보세요. 마우스 휠로 확대하고, 점을 누르면 이어진 단어만 밝아져요.</p>';

// getData는 지금 화면의 단어 목록과 관련 단어를 돌려준다.
export function watchWordMap(doc,getData){
 let graph=null,pairs=[];
 // 위쪽에서 고른 묶음·레벨·미암기 조건에 맞는 단어만 남겨 다시 그린다.
 const draw=dialog=>{
  const {terms,levels={},ratings={}}=getData();
  const chosen=key=>dialog.querySelector(`[data-filter="${key}"] [aria-selected="true"]`)?.dataset.value??'전체';
  const title=chosen('map-group'),level=chosen('map-level'),unknownOnly=dialog.querySelector('#map-unknown')?.checked;
  const groups=graphGroups(terms).filter(group=>title==='전체'||group.title===title).map(group=>({...group,words:group.words.filter(word=>(level==='전체'||`Lv${levels[word.id]}`===level)&&(!unknownOnly||ratings[word.id]!=='known'))})).filter(group=>group.words.length);
  const note=dialog.querySelector('.word-map-note');
  note.innerHTML=groups.length?HINT:'<p>조건에 맞는 단어가 없어요.</p>';
  graph?.stop();
  graph=runGraph(dialog.querySelector('canvas'),createGraph(groups,pairs),{onPick:node=>{
   if(!node){note.innerHTML=HINT;return;}
   const count=[...node.near].filter(other=>other.kind==='word').length;
   note.innerHTML=`<p><strong>${escape(node.label)}</strong> · 이어진 단어 ${count}개</p>${node.kind==='word'?`<a class="word-map-open" href="#/term/${encodeURIComponent(node.id)}" target="_blank" rel="noopener">단어 카드 열기</a>`:''}`;
  }});
 };
 const open=dialog=>{
  const {terms,related}=getData();
  pairs=graphGroups(terms).flatMap(group=>group.words).flatMap(word=>connected(doc,terms,related,word.id).map(other=>[word.id,other]));
  dialog.showModal?.();
  draw(dialog);
  dialog.addEventListener('close',()=>{graph?.stop();graph=null;},{once:true});
 };
 doc.addEventListener('mapfilter',event=>{const dialog=event.target.closest('.word-map-dialog');if(dialog&&graph)draw(dialog);});
 doc.addEventListener('change',event=>{if(event.target.id==='map-unknown'&&graph)draw(event.target.closest('.word-map-dialog'));});
 doc.addEventListener('click',event=>{
  const target=event.target;
  if(target.closest?.('[data-map-open]')){const dialog=doc.querySelector('.word-map-dialog');if(dialog&&!graph)open(dialog);return;}
  if(target.closest?.('[data-map-close]')){const dialog=target.closest('dialog');graph?.stop();graph=null;dialog.close?.();return;}
  const zoom=target.closest?.('[data-map-zoom]');
  if(zoom){graph?.zoom(Number(zoom.dataset.mapZoom));return;}
  if(target.closest?.('[data-map-reset]'))graph?.reset();
 });
 doc.addEventListener('change',event=>{
  if(!event.target.matches?.('.word-map-search'))return;
  const name=event.target.value.trim().toLowerCase();
  const found=name&&getData().terms.find(term=>term.term.toLowerCase()===name);
  if(found)graph?.focus(found.id);
 });
}

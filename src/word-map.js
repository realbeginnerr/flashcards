// 단어장의 '단어 지도': 모든 단어를 쓰임새별로 묶어 보여 주고, 누른 단어와 이어진 단어를 선으로 잇는다.
import {linkTerms} from './term-links.js';
import {createGraph,runGraph} from './word-graph.js';

export const MAP_CATEGORY='개발';
// 카테고리 중심점의 색
const CATEGORY_COLOUR={'개발':'screen','UX/UI 디자인':'design','피그마':'design','AI 툴':'ai','마케팅':'market'};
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

// 개발이 아닌 단어의 묶음. [색 갈래, 제목, 단어]
const MORE=[
 ['design','사용자 조사하기','009 011 011-card-sorting 015 108 110 111 112 129 132 133 134 144 144-part-2'],
 ['design','쓰기 편한지 보기','018 050 085 101 103 105 106 113'],
 ['design','눈과 손의 법칙','135 136 139 140 141 142 143'],
 ['design','화면 꾸미기','017 019 020 021 032 033 086 102 107 123 131 148 149 150'],
 ['design','색·글자·그림','023 031 046 068 120 121'],
 ['design','디자인하는 사람','013 056 059'],
 ['figma','피그마','012 025 029 030 036 037 038 040 041 043 048 058 066 071 074 077 079 089 122 125 127 146'],
 ['ai','AI 툴','051 051-part-2 154 227 228 agent harness llm llm-wiki obsidian sop token'],
 ['market','물건 팔기','007 008 024 076 099 116 117 181 182'],
 ['market','손님 찾아오게 하기','100 104 201 cohort seo geo satellite'],
 ['market','성과 재기','005 064 118 164 166 202 235'],
];

// 색 갈래: 개발은 화면·주고받기·서버·데이터·만들 때 하는 일·AI, 그 밖은 디자인·피그마·AI·마케팅.
// 묶음에 적지 않은 새 단어는 '그 밖의 단어'에 저절로 들어간다.
export function graphGroups(terms){
 const left=new Map(terms.map(term=>[term.id,term]));
 // 피그마는 지도에서 UX/UI 디자인의 한 묶음이다. 카테고리는 교육용으로 따로 두어 색 설명에는 남긴다.
 const owner={design:'UX/UI 디자인',figma:'UX/UI 디자인',ai:'AI 툴',market:'마케팅'};
 const take=(family,title,list,only)=>({family,title,category:only??owner[family],words:ids(list).flatMap(id=>{const word=left.get(id);if(!word||(only&&!word.categories.includes(only)))return [];left.delete(id);return [word];})});
 const family=['screen','link','server','data'];
 const groups=[
  ...FLOW.flatMap((column,index)=>column[1].map(([title,list])=>take(family[index],title,list,MAP_CATEGORY))),
  ...WORK.map(([title,list])=>take('work',title,list,MAP_CATEGORY)),
  ...MORE.map(([colour,title,list])=>take(colour,title,list)),
 ];
 const home=word=>word.categories[0]==='피그마'?'UX/UI 디자인':word.categories[0];
 for(const category of new Set([...left.values()].map(home)))groups.push({family:'work',title:'그 밖의 단어',category,words:[...left.values()].filter(word=>home(word)===category)});
 // 색은 카테고리마다 하나다.
 return groups.filter(group=>group.words.length).map(group=>({...group,family:CATEGORY_COLOUR[group.category]??group.family}));
}

// 미리보기는 카테고리마다 중심을 둔 작은 별자리 그림이다.
const miniature=groups=>{
 const categories=[...new Set(groups.map(group=>group.category))];
 const parts=categories.map((category,index)=>{
  const angle=index/categories.length*Math.PI*2-Math.PI/2,x=100+Math.cos(angle)*62,y=82+Math.sin(angle)*52;
  const words=groups.filter(group=>group.category===category).flatMap(group=>group.words.map(()=>group.family));
  const dots=words.slice(0,28).map((family,at)=>{const turn=at*2.4,far=6+Math.sqrt(at)*4.6;const dx=(x+Math.cos(turn)*far).toFixed(1),dy=(y+Math.sin(turn)*far).toFixed(1);return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${dx}" y2="${dy}"/><circle cx="${dx}" cy="${dy}" r="2" class="map-${family}"/>`;}).join('');
  return `${dots}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" class="map-${CATEGORY_COLOUR[category]??'work'}"/>`;
 }).join('');
 return `<svg class="word-map-mini" viewBox="0 0 200 164" aria-hidden="true">${parts}</svg>`;
};

// 색 설명: 카테고리마다 색 하나.
const LEGEND=Object.entries(CATEGORY_COLOUR);
const legendItem=([name,colour])=>`<li><button type="button" class="word-map-legend-item" data-map-category="${escape(name)}"><span class="map-dot map-${colour}" aria-hidden="true"></span>${escape(name)}</button></li>`;
const legendMarkup=()=>`<details class="word-map-legend" open><summary>색이 뜻하는 것</summary><ul>${LEGEND.map(legendItem).join('')}</ul></details>`;

// 단어장에는 새 창 링크(그림)를 함께 두고, 지도 전용 화면(#/map)에는 지도만 둔다.
export function wordMapMarkup(terms,filters='',{preview=true}={}){
 const groups=graphGroups(terms),words=groups.flatMap(group=>group.words);
 if(!words.length)return '';
 return `${preview?`<aside class="word-map-side"><a class="word-map-preview" href="#/map" target="_blank" rel="noopener" aria-label="단어 지도 새 창으로 보기">${miniature(groups)}</a></aside>`:''}
 <dialog class="word-map-dialog" aria-labelledby="word-map-title"><button type="button" class="word-map-close" data-map-close aria-label="닫기">×</button>
 <div class="word-map-panel"><h2 id="word-map-title">단어 지도</h2><input type="search" class="word-map-search" list="word-map-list" placeholder="단어 찾기" aria-label="단어 찾기">
 <div class="word-map-bar">${filters}<datalist id="word-map-list">${words.map(word=>`<option value="${escape(word.term)}"></option>`).join('')}</datalist><div class="word-map-note" role="status"></div></div>${legendMarkup()}</div>
 <canvas class="word-map-canvas" role="img" aria-label="단어가 이어진 그림. 단어 찾기 칸에서 단어를 고를 수 있어요."></canvas><div class="word-map-tools"><button type="button" class="word-map-tool" data-map-zoom="1.3" aria-label="확대">+</button><button type="button" class="word-map-tool" data-map-zoom="0.77" aria-label="축소">−</button><button type="button" class="word-map-tool" data-map-reset>전체 보기</button></div></dialog>`;
}

// 이어진 단어: 서로를 '관련 단어'로 둔 것과, 그 단어의 뜻 설명에 나오는 것.
export function connected(doc,terms,related,id){
 const inMap=new Set(terms.map(term=>term.id));
 const found=new Set(related[id]??[]);
 for(const [other,list] of Object.entries(related))if(list.includes(id))found.add(other);
 const text=doc.createElement('div');
 text.textContent=terms.find(term=>term.id===id)?.definition??'';
 linkTerms(text,terms,id);
 for(const link of text.querySelectorAll('a.term-link'))found.add(decodeURIComponent(link.getAttribute('href').split('/').pop()));
 found.delete(id);
 return [...found].filter(other=>inMap.has(other));
}

const HINT='';

// getData는 지금 화면의 단어 목록과 관련 단어를 돌려준다.
export function watchWordMap(doc,getData){
 let graph=null,pairs=[],cache=null;
 // 위쪽에서 고른 묶음·레벨·미암기 조건에 맞는 단어만 남겨 다시 그린다.
 const draw=dialog=>{
  const {terms,levels={},ratings={}}=getData();
  const chosen=key=>dialog.querySelector(`[data-filter="${key}"] [aria-selected="true"]`)?.dataset.value??'전체';
  const category=chosen('map-category'),title=chosen('map-group'),level=chosen('map-level'),unknownOnly=dialog.querySelector('#map-unknown')?.checked;
  const groups=graphGroups(terms).filter(group=>title==='전체'||group.title===title).map(group=>({...group,words:group.words.filter(word=>(category==='전체'||word.categories.includes(category))&&(level==='전체'||`Lv${levels[word.id]}`===level)&&(!unknownOnly||ratings[word.id]!=='known'))})).filter(group=>group.words.length);
  const note=dialog.querySelector('.word-map-note');
  note.innerHTML=groups.length?HINT:'<p>조건에 맞는 단어가 없어요.</p>';
  graph?.stop();
  // 지금 지도에 없는 카테고리는 색 설명에서 누를 수 없다.
  for(const item of dialog.querySelectorAll('[data-map-category]'))item.disabled=!groups.some(group=>group.category===item.dataset.mapCategory||group.title===item.dataset.mapCategory);
  graph=runGraph(dialog.querySelector('canvas'),createGraph(groups,pairs,CATEGORY_COLOUR),{onPick:node=>{
   if(!node){note.innerHTML=HINT;return;}
   const count=[...node.near].filter(other=>other.kind==='word').length;
   note.innerHTML=`<p><strong>${escape(node.label)}</strong> ${count?` · 이어진 단어 ${count}개`:''}</p>${node.kind==='word'?`<a class="word-map-open" href="#/term/${encodeURIComponent(node.id)}" target="_blank" rel="noopener">단어 카드 열기</a>`:''}`;
  }});
 };
 // 색 설명: 좁은 화면에서는 접어 두고 누르면 펼친다. 넓은 화면에서는 늘 펼쳐 둔다.
 const foldLegend=dialog=>{
  const narrow=doc.defaultView.matchMedia?.('(max-width:760px)'),legend=dialog.querySelector('.word-map-legend');
  if(!narrow||!legend)return;
  const apply=()=>{legend.open=!narrow.matches;legend.querySelector('summary').tabIndex=narrow.matches?0:-1;};
  apply();narrow.addEventListener?.('change',apply);
 };
 // 이어진 단어 찾기는 시간이 걸린다. 조금씩 나눠 계산해 그동안 로딩 모양이 멈추지 않게 한다.
 const open=async dialog=>{
  const {terms,related}=getData();
  if(cache!==terms){
   const found=[];
   for(let index=0;index<terms.length;index++){
    if(index%10===0)await new Promise(resolve=>doc.defaultView.setTimeout(resolve));
    for(const other of connected(doc,terms,related,terms[index].id))found.push([terms[index].id,other]);
   }
   cache=terms;pairs=found;
  }
  if(!dialog.isConnected)return;
  dialog.showModal?.();foldLegend(dialog);
  draw(dialog);
  dialog.addEventListener('close',()=>{graph?.stop();graph=null;},{once:true});
 };
 doc.addEventListener('mapfilter',event=>{const dialog=event.target.closest('.word-map-dialog');if(dialog&&graph)draw(dialog);});
 doc.addEventListener('change',event=>{if(event.target.id==='map-unknown'&&graph)draw(event.target.closest('.word-map-dialog'));});
 doc.addEventListener('click',event=>{
  const target=event.target;
  if(target.closest?.('[data-map-close]')){const dialog=target.closest('dialog');graph?.stop();graph=null;dialog.close?.();return;}
  const zoom=target.closest?.('[data-map-zoom]');
  if(zoom){graph?.zoom(Number(zoom.dataset.mapZoom));return;}
  const legend=target.closest?.('[data-map-category]');
  if(legend){graph?.focusCategory(legend.dataset.mapCategory);return;}
  if(target.closest?.('[data-map-reset]'))graph?.reset();
 });
 doc.addEventListener('change',event=>{
  if(!event.target.matches?.('.word-map-search'))return;
  const name=event.target.value.trim().toLowerCase();
  const found=name&&getData().terms.find(term=>term.term.toLowerCase()===name);
  if(found)graph?.focus(found.id);
 });
 return {open:()=>{const dialog=doc.querySelector('.word-map-dialog');if(!dialog)return null;graph?.stop();graph=null;return {dialog,ready:open(dialog)};}};
}

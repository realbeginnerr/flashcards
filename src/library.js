// 자료실 (#/library): a board as an accordion, so a short post opens in place.
// The posts are kept in this file, newest first. There is no writing screen.
export const LIBRARY_POSTS=[
 {id:2,title:'스킬 모음',date:'2026-12-30',body:'어려운 설명을 쉽게 해주는 스킬',
  table:{head:['목적','추천'],rows:[
   ['어려운 개념을 아주 쉽게 설명','ELI5'],
   ['원리와 작동 방식을 이해','AI Tutor'],
   ['상대방의 이해도를 고려한 교육','Teaching Skill'],
   ['전문 용어를 쉬운 말로 바꾸기','Clear Explain'],
   ['복잡한 내용을 순서대로 이해','Explain Step by Step'],
  ]},
  after:{label:'스킬 모아둔 웹사이트',href:'https://claudeatlas.com/'}},
 {id:1,title:'AI 소식 브리핑 스킬',date:'2026-12-28',link:'https://github.com/realbeginnerr/ai-news-setup',body:[
  '스킬이란? Claude에게 어떤 일을 하는 순서를 적어 준 설명서 묶음이에요.',
  '',
  '이 스킬은 내 일과 목표를 묻고, 필요한 AI 새 소식만 골라 쉬운 말로 알려 주는 브리핑을 내 PC에 설치해요.',
  '',
  '[준비물]',
  'Claude 데스크톱 앱과 유료 구독(구독료는 따로 들어요)',
  '',
  '[설치하기]',
  '1. 위 GitHub 주소를 열고 초록색 Code 버튼 → Download ZIP을 눌러요.',
  '2. 압축을 풀고 폴더 이름을 ai-news-setup으로 바꿔요.',
  '3. 그 폴더를 내 PC의 .claude\\skills 폴더 안에 넣어요. (Windows: C:\\Users\\내이름\\.claude\\skills, 폴더가 없으면 새로 만들어요)',
  '',
  '[사용하기]',
  '1. Claude 데스크톱 앱의 Code 탭에서 “AI 뉴스 초기 세팅 해줘”라고 말해요.',
  '2. 한 번에 오는 질문 8개에 답해요.',
  '3. 안내에 따라 설치를 마치면 첫 브리핑을 함께 읽어요.',
  '4. “이런 적 있으세요?” 질문에 답하면 내게 맞는 소식만 더 자세히 알려 줘요.',
  '',
  '[알아 두기]',
  '· 예약 브리핑은 PC가 켜져 있고 Claude 앱이 열려 있어야 돌아요.',
  '· AI 요약은 틀릴 수 있어요. 중요한 결정 전에는 원문을 확인해요.',
  '· 아직 다른 사람의 PC에 새로 설치해 본 결과는 없어요.',
 ].join('\n')},
];

const external=(e,label,href)=>`<p class="board-link">${label}: <a href="${e(href)}" target="_blank" rel="noopener noreferrer">${e(href)}<span class="sr-only">(새 창에서 열기)</span></a></p>`;
const table=(e,{head,rows})=>`<table class="board-table"><thead><tr>${head.map(cell=>`<th scope="col">${e(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${e(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const chevron='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg>';

export function libraryMarkup(e,posts=LIBRARY_POSTS){
 const items=posts.map((post,i)=>`<li><details class="board-item"${i?'':' open'}><summary><span class="board-title">${e(post.title)}</span><span class="board-date">${e(post.date)}</span>${chevron}</summary><div class="board-body">${post.link?external(e,'GitHub',post.link):''}<p class="preserve">${e(post.body)}</p>${post.table?table(e,post.table):''}${post.after?external(e,post.after.label,post.after.href):''}</div></details></li>`).join('');
 const content=posts.length?`<ul class="board">${items}</ul>`:'<p class="board-empty">등록된 자료가 아직 없어요.</p>';
 return `<div class="home-sections library"><h1 class="sr-only" tabindex="-1">자료실</h1><section class="study-field-section" aria-labelledby="menu-page-title"><div class="start-panel"><div class="panel-heading"><h2 id="menu-page-title"><span aria-hidden="true">📂 </span><strong>자료실</strong></h2><p class="muted">내 AI를 잘 쓰는 데 도움이 되는 자료를 모아 두었어요</p></div>${content}</div></section></div>`;
}

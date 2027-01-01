import {initHeader,setHeaderAccount} from './header.js';
import {libraryMarkup} from './library.js';
import {linkTerms} from './term-links.js';
import {TERM_LOOKS} from './term-looks.js';
import {mountGoalBoard} from './grapes.js';
import {mountSearch,parseSearch} from './search.js';
import {loadingMarkup,skeletonWordsMarkup,skeletonTermMarkup,watchSlowLoad} from './loading.js';
import {initAnalytics,updateReplayForRoute,track} from './analytics.js';
import {CATEGORIES,QA_TABLES,emptyState,eligible,unknownCards,nextBatch,rate,completeBatch,resetScope,bilingual,escapeHtml as e,TERM_LEVELS,TERM_STORIES,MEMORY_TITLE,MEMORY_AIDS,PRACTICE_TITLE,practiceText,practiceIntro,PRACTICE_QUESTIONS,PRACTICE_ANSWERS,VIBE_TITLE,VIBE_USES,COMPARISON_TITLE,COMPARISONS} from './core.js';
import {loadCatalog,configured,currentAdmin,login,logout,currentUser,userLogin,requestPasswordSetup,userLogout,loadStudyState,saveStudyState,requestAccountDeletion,writeTerm,deleteTerm,seedCatalog} from './cloud.js';
const main=document.querySelector('#main'),notice=document.querySelector('#notice');
initAnalytics();
let state=emptyState(),terms=[],scope='전체',session=null,busy=false,editing=null,dirty=false,search='',activeUser=null,cloudSaveQueue=Promise.resolve(),recallInterval=null;
let catalogReady=false,studyReady=false,catalogPromise=null,studyPromise=null;
function ensureCatalog(){
 if(catalogReady)return Promise.resolve();
 return catalogPromise??=(async()=>{terms=await loadCatalog();catalogReady=true;})().finally(()=>{catalogPromise=null;});
}
function ensureStudyData(){
 if(studyReady)return Promise.resolve();
 return studyPromise??=(async()=>{
  await ensureCatalog();
  const user=configured?await currentUser():null;activeUser=user;setHeaderUser(user,Boolean(user&&await currentAdmin()));
  if(user){const saved=await loadStudyState();if(saved)state=saved;else await saveStudyState(state);}else state=emptyState();
  studyReady=true;
 })().finally(()=>{studyPromise=null;});
}
const HOME_CATEGORY_LABELS={'AI 툴':'AI','개발':'개발','UX/UI 디자인':'UXUI 디자인','피그마':'피그마','마케팅':'마케팅, 브랜딩'};
const button=(text,action,style='primary',extra='')=>`<button class="btn ${style}" type="button" data-action="${action}" ${extra}>${text}</button>`;
// One mp3 per word, named after the word's id, in public/audio. A word without a file shows no player.
const audioBlock=term=>`<audio class="term-audio" controls preload="metadata" src="./audio/${encodeURIComponent(term.id)}.mp3" aria-label="${e(term.term)} 듣기"></audio>`;
const RECALL_LIMIT_MS=Number(window.__RECALL_LIMIT_MS__)||10000;
// The level of a word: Lv1 is very easy, a higher number is harder.
const levelBadge=id=>TERM_LEVELS[id]?`<span class="term-level" aria-label="난이도 레벨 ${TERM_LEVELS[id]} (5단계 중)">Lv${TERM_LEVELS[id]}</span>`:'';
const tags=t=>`<div class="term-meta"><div class="tags">${levelBadge(t.id)}${t.categories.map(c=>`<span>${e(c)}</span>`).join('')}</div></div>`;
// Pictures right under a section title: one shared by every word, and ones made for a single word.
const sectionImage=(file,alt)=>file?`<img class="section-image" src="./images/terms/${e(file)}" alt="${e(alt)}" loading="lazy">`:'';
const EXAMPLE_IMAGE='meeting.jpg';
const STORY_IMAGES={'glossary-r144-part-2':{file:'r144-part-2-story.jpg',alt:'오래된 책'},'glossary-r210':{file:'r210-story.jpg',alt:'노트북 옆의 책'},'glossary-r234':{file:'r234-story.jpg',alt:'옛 타자기의 글자판'},'glossary-r220':{file:'r220-story.jpg',alt:'줄지어 선 빨래 기계'},'glossary-r221':{file:'r221-story.jpg',alt:'붉은 막 앞 배우들의 그림자'},'glossary-r224':{file:'r224-story.jpg',alt:'점자가 적힌 승강기 단추'},'added-harness':{file:'radded-harness-story.jpg',alt:'마구를 찬 말'},'added-orchestration':{file:'radded-orchestration-story.jpg',alt:'무대의 관현악단'},'added-ssh':{file:'radded-ssh-story.jpg',alt:'서버가 늘어선 방'},'glossary-r091':{file:'r091-story.jpg',alt:'길이를 재는 줄자'},'glossary-r106':{file:'r106-story.jpg',alt:'손잡이가 있는 주전자'},'glossary-r140':{file:'r140-story.jpg',alt:'벽의 숫자 7'},'glossary-r152':{file:'r152-story.jpg',alt:'바위 위의 인어상'},'glossary-r201':{file:'r201-story.jpg',alt:'돛을 단 옛 배'},'glossary-r208':{file:'r208-story.jpg',alt:'옛날 컴퓨터'},'glossary-r202':{file:'r202-story.jpg',alt:'보라색 성게'},'glossary-r227':{file:'r227-story.jpg',alt:'숫자 8 표지'},'glossary-r228':{file:'r228-story.jpg',alt:'줄에 달린 빈 이름표'},'glossary-r239':{file:'r239-story.jpg',alt:'조개껍데기'},'added-cohort':{file:'radded-cohort-story.jpg',alt:'로마 병사 차림의 사람들'},'added-llm-wiki':{file:'radded-llm-wiki-story.jpg',alt:'작은 서랍이 많은 목록함'},'glossary-r154':{file:'r154-story.jpg',alt:'책상에 놓인 서류 묶음'},'glossary-r139':{file:'r139-story.jpg',alt:'북 위에 놓인 두 막대'},'glossary-r141':{file:'r141-story.jpg',alt:'오래된 가죽 책'},'glossary-r163':{file:'r163-story.jpg',alt:'달력의 날짜'},'glossary-r166':{file:'r166-story.jpg',alt:'벽에 붙인 메모지'},'glossary-r182':{file:'r182-story.jpg',alt:'알록달록한 초콜릿 사탕'},'glossary-r183':{file:'r183-story.jpg',alt:'버클 달린 장화'},'glossary-r050':{file:'r050-story.jpg',alt:'문제를 푸는 학생'},'glossary-r098':{file:'r098-story.jpg',alt:'썰어 놓은 빵'},'glossary-r101':{file:'r101-story.jpg',alt:'항목을 적으며 점검하는 손'},'glossary-r118':{file:'r118-story.jpg',alt:'밀크셰이크'},'glossary-r121':{file:'r121-story.jpg',alt:'금속 활자'},'glossary-r214':{file:'r214-story.jpg',alt:'노트북 컴퓨터'},'glossary-r215':{file:'r215-story.jpg',alt:'거미줄'},'glossary-r237':{file:'r237-story.jpg',alt:'글자를 치는 타자기'},'added-agent':{file:'radded-agent-story.jpg',alt:'작은 흰색 로봇'},'added-obsidian':{file:'radded-obsidian-story.jpg',alt:'작은 서랍이 많은 카드함'},'glossary-r153':{file:'r153-story.jpg',alt:'펜촉으로 쓴 손글씨'},'glossary-r156':{file:'r156-story.jpg',alt:'뭉게구름'},'glossary-r162':{file:'r162-story.jpg',alt:'쌓아 둔 문서'},'glossary-r184':{file:'r184-story.jpg',alt:'파란 하늘을 나는 새'},'glossary-r199':{file:'r199-story.jpg',alt:'단추가 많은 옛 조종 장치'},'glossary-r096':{file:'r096-story.jpg',alt:'바다 위의 돛단배'},'glossary-r100':{file:'r100-story.jpg',alt:'자리를 채운 관객'},'glossary-r108':{file:'r108-story.jpg',alt:'공장의 조립 설비'},'glossary-r124':{file:'r124-story.jpg',alt:'아코디언을 연주하는 모습'},'glossary-r126':{file:'r126-story.jpg',alt:'옛날 컴퓨터 화면'},'glossary-r043':{file:'r043-story.jpg',alt:'금속과 나무로 된 옛 활자'},'glossary-r064':{file:'r064-story.jpg',alt:'여러 파란색 조각'},'glossary-r068':{file:'r068-story.jpg',alt:'인쇄기'},'glossary-r073':{file:'r073-story.jpg',alt:'옛날 라디오'},'glossary-r082':{file:'r082-story.jpg',alt:'불러오는 중을 알리는 막대 그림'},'glossary-r004':{file:'r004-story.jpg',alt:'검은 고양이'},'glossary-r006':{file:'r006-story.jpg',alt:'컴퓨터 앞의 마이크'},'glossary-r009':{file:'r009-story.jpg',alt:'다이아몬드'},'glossary-r011':{file:'r011-story.jpg',alt:'벽에 붙인 쪽지'},'glossary-r029':{file:'r029-story.jpg',alt:'사진을 고치는 화면'},'glossary-r205':{file:'r205-story.jpg',alt:'리눅스의 상징인 펭귄'},'glossary-r225':{file:'r225-story.jpg',alt:'지구본'},'glossary-r236':{file:'r236-story.jpg',alt:'코드가 보이는 노트북'},'glossary-r136':{file:'r136-story.jpg',alt:'가까이 본 사람의 눈'},'glossary-r150':{file:'r150-story.jpg',alt:'화려한 인도 사원의 조각'},'glossary-r157':{file:'r157-story.jpg',alt:'여러 자루의 붓'},'glossary-r174':{file:'r174-story.jpg',alt:'날개를 편 나방'},'glossary-r179':{file:'r179-story.jpg',alt:'쌓여 있는 조립 블록'},'glossary-r186':{file:'r186-story.jpg',alt:'화면에 적힌 컴퓨터 글'},'glossary-r070':{file:'r070-story.jpg',alt:'노을 속의 돛단배'},'glossary-r076':{file:'r076-story.jpg',alt:'오래된 작은 컴퓨터'},'glossary-r054':{file:'r054-story.jpg',alt:'바다 위의 잠수함'},'glossary-r051-part-2':{file:'r051-part-2-story.jpg',alt:'오래된 타자기'},'glossary-r065':{file:'r065-story.jpg',alt:'선과 곡선을 그린 도면'},'glossary-r089':{file:'r089-story.jpg',alt:'색이 비치는 유리판'},'glossary-r030':{file:'r030-story.jpg',alt:'화면에 펜으로 선을 긋는 손'},'glossary-r031':{file:'r031-story.jpg',alt:'오래된 흑백 사진들'},'glossary-r040':{file:'r040-story.jpg',alt:'붓으로 글씨를 쓰는 모습'},'glossary-r045':{file:'r045-story.jpg',alt:'구긴 종이와 종이비행기'},'glossary-r047':{file:'r047-story.jpg',alt:'불 위의 석쇠'},'glossary-r048':{file:'r048-story.jpg',alt:'돋보기'},'glossary-r049':{file:'r049-story.jpg',alt:'커피 컵'},'glossary-r005':{file:'r005-story.jpg',alt:'휴대폰에 대고 말하는 사람'},'glossary-r007':{file:'r007-story.jpg',alt:'신발 상자와 구두'},'glossary-r008':{file:'r008-story.jpg',alt:'초록색 레이저 빛'},'glossary-r013':{file:'r013-story.jpg',alt:'문손잡이'},'glossary-r014':{file:'r014-story.jpg',alt:'화면에 적힌 코드'},'glossary-r017':{file:'r017-story.jpg',alt:'빨간 펜과 공책'},'glossary-r021':{file:'r021-story.jpg',alt:'빨간 옷의 산타 할아버지'},'glossary-r026':{file:'r026-story.jpg',alt:'크게 확대한 화면의 점'},'glossary-r027':{file:'r027-story.jpg',alt:'휴대폰 화면을 누르는 손가락'},'glossary-r167':{file:'postit.png',alt:'전원을 끄지 말라고 적은 노란 쪽지'}};
const MEMORY_IMAGES={'added-cloudflare':{file:'added-cloudflare-memo.jpg',alt:'건물 입구를 지키는 경비원'},'added-seo':{file:'added-seo-memo.jpg',alt:'이름표가 붙은 도서관 서랍'},'added-geo':{file:'added-geo-memo.jpg',alt:'지도를 가리키며 길을 알려 주는 사람들'},'added-satellite':{file:'added-satellite-memo.jpg',alt:'달과 그 너머의 지구'},'glossary-r144-part-2':{file:'r144-part-2-memo.jpg',alt:'빨랫줄에 걸린 옷'},'glossary-r204':{file:'r204-memo.jpg',alt:'줄을 서서 접수를 기다리는 사람들'},'glossary-r210':{file:'r210-memo.jpg',alt:'연필이 놓인 답안지'},'glossary-r222':{file:'r222-memo.jpg',alt:'나란히 놓인 비슷한 사진'},'glossary-r223':{file:'r223-memo.jpg',alt:'점검표를 적는 사람'},'glossary-r234':{file:'r234-memo.jpg',alt:'액자에 넣은 편지들'},'glossary-r220':{file:'r220-memo.jpg',alt:'파란 바탕의 돋보기'},'glossary-r221':{file:'r221-memo.jpg',alt:'펼쳐 놓은 대본'},'glossary-r224':{file:'r224-memo.jpg',alt:'비스듬히 오르는 경사로'},'glossary-r226':{file:'r226-memo.jpg',alt:'글을 고치며 숙제하는 아이'},'glossary-r229':{file:'r229-memo.jpg',alt:'벽에 건 달력'},'glossary-r233':{file:'r233-memo.jpg',alt:'번호가 적힌 문'},'glossary-r238':{file:'r238-memo.jpg',alt:'모래밭의 놀이 도구'},'added-harness':{file:'radded-harness-memo.jpg',alt:'마차를 끄는 말'},'added-orchestration':{file:'radded-orchestration-memo.jpg',alt:'지휘하는 사람'},'added-loop-engineering':{file:'radded-loop-engineering-memo.jpg',alt:'국을 떠서 맛보는 모습'},'added-ssh':{file:'radded-ssh-memo.jpg',alt:'문에 꽂힌 열쇠'},'glossary-r060':{file:'r060-memo.jpg',alt:'칸이 나뉜 도시락'},'glossary-r066':{file:'r066-memo.jpg',alt:'세 가지 색 신호등'},'glossary-r091':{file:'r091-memo.jpg',alt:'접는 의자'},'glossary-r092':{file:'r092-memo.jpg',alt:'교복을 맞춰 입은 학생들'},'glossary-r106':{file:'r106-memo.jpg',alt:'문손잡이'},'glossary-r123':{file:'r123-memo.jpg',alt:'위에서 본 장난감 마을'},'glossary-r128-part-3':{file:'r128-part-3-memo.jpg',alt:'놀이공원의 그네 기구'},'glossary-r132':{file:'r132-memo.jpg',alt:'이름표를 붙인 바구니'},'glossary-r140':{file:'r140-memo.jpg',alt:'목록을 적는 손'},'glossary-r144':{file:'r144-memo.jpg',alt:'눈 위의 발자국'},'glossary-r152':{file:'r152-memo.jpg',alt:'냉장고에 붙인 사진들'},'glossary-r171':{file:'r171-memo.jpg',alt:'선반의 양념 통'},'glossary-r190':{file:'r190-memo.jpg',alt:'흩어 놓은 못과 연장'},'glossary-r192':{file:'r192-memo.jpg',alt:'옛날 전화기'},'glossary-r197':{file:'r197-memo.jpg',alt:'소금 통'},'glossary-r198':{file:'r198-memo.jpg',alt:'메뉴를 적은 칠판'},'glossary-r201':{file:'r201-memo.jpg',alt:'체로 곡식을 고르는 모습'},'glossary-r206':{file:'r206-memo.jpg',alt:'피아노 위의 악보'},'glossary-r208':{file:'r208-memo.jpg',alt:'도서관에서 일하는 사람'},'glossary-r209':{file:'r209-memo.jpg',alt:'해 질 녘의 청룡열차'},'glossary-r202':{file:'r202-memo.jpg',alt:'가게 앞을 오가는 사람들'},'glossary-r203':{file:'r203-memo.jpg',alt:'승강기의 층 단추'},'glossary-r212':{file:'r212-memo.jpg',alt:'도구가 갖춰진 부엌'},'glossary-r213':{file:'r213-memo.jpg',alt:'비어 있는 가게 안'},'glossary-r227':{file:'r227-memo.jpg',alt:'돌아가는 물레방아'},'glossary-r228':{file:'r228-memo.jpg',alt:'긴 운반 띠'},'glossary-r235':{file:'r235-memo.jpg',alt:'작은 접시에 음식을 담는 손'},'glossary-r239':{file:'r239-memo.jpg',alt:'주문을 적는 손'},'added-cohort':{file:'radded-cohort-memo.jpg',alt:'함께 졸업하는 학생들'},'added-llm-wiki':{file:'radded-llm-wiki-memo.jpg',alt:'책장에서 카드를 넘기는 손'},'added-hook':{file:'radded-hook-memo.jpg',alt:'문의 잠금 손잡이'},'added-mcp':{file:'radded-mcp-memo.jpg',alt:'여러 갈래의 충전 줄'},'added-artifact':{file:'radded-artifact-memo.jpg',alt:'건물 모형'},'added-e2e':{file:'radded-e2e-memo.jpg',alt:'식당에서 식사하는 사람들'},'added-token':{file:'radded-token-memo.jpg',alt:'쌓여 있는 작은 표'},'glossary-r129':{file:'r129-memo.jpg',alt:'선생님 곁에서 요리를 배우는 사람들'},'glossary-r131':{file:'r131-memo.jpg',alt:'바다 위의 작은 섬'},'glossary-r139':{file:'r139-memo.jpg',alt:'벽의 스위치에 뻗은 손'},'glossary-r141':{file:'r141-memo.jpg',alt:'전구를 만지는 손'},'glossary-r142':{file:'r142-memo.jpg',alt:'바늘귀에 꿴 실'},'glossary-r143':{file:'r143-memo.jpg',alt:'자동차 옆 거울'},'glossary-r146':{file:'r146-memo.jpg',alt:'접시에 담은 케이크 한 조각'},'glossary-r147':{file:'r147-memo.jpg',alt:'걸어 둔 부엌 도구'},'glossary-r154':{file:'r154-memo.jpg',alt:'손으로 쓴 공책'},'glossary-r160':{file:'r160-memo.jpg',alt:'설계도를 그리는 손'},'glossary-r163':{file:'r163-memo.jpg',alt:'단추가 달린 자판 기계'},'glossary-r166':{file:'r166-memo.jpg',alt:'산길의 화살표 표지판'},'glossary-r172':{file:'r172-memo.jpg',alt:'화덕에서 빵을 굽는 사람'},'glossary-r176':{file:'r176-memo.jpg',alt:'지붕이 덮인 통로'},'glossary-r181':{file:'r181-memo.jpg',alt:'지도를 함께 보는 손'},'glossary-r182':{file:'r182-memo.jpg',alt:'검은 우산 옆의 빨간 우산'},'glossary-r183':{file:'r183-memo.jpg',alt:'나무 블록 쌓기'},'glossary-r195':{file:'r195-memo.jpg',alt:'낡은 양동이'},'glossary-r196':{file:'r196-memo.jpg',alt:'갈라진 나뭇가지'},'glossary-r200':{file:'r200-memo.jpg',alt:'함께 음식을 맛보는 가족'},'glossary-r012':{file:'r012-memo.jpg',alt:'벽에 못을 박는 손'},'glossary-r015':{file:'r015-memo.jpg',alt:'병원 대기실'},'glossary-r022':{file:'r022-memo.jpg',alt:'줄지어 붙인 작은 인형'},'glossary-r050':{file:'r050-memo.jpg',alt:'큰 짐을 진 사람'},'glossary-r059':{file:'r059-memo.jpg',alt:'꽃과 그릇을 놓은 잔칫상'},'glossary-r077':{file:'r077-memo.jpg',alt:'빗방울이 맺힌 창'},'glossary-r079':{file:'r079-memo.jpg',alt:'지하철의 긴 의자'},'glossary-r085':{file:'r085-memo.jpg',alt:'탁자에 놓인 리모컨'},'glossary-r098':{file:'r098-memo.jpg',alt:'나무에 묶은 끈'},'glossary-r101':{file:'r101-memo.jpg',alt:'벽에 걸어 둔 냄비'},'glossary-r102':{file:'r102-memo.jpg',alt:'마트의 진열대'},'glossary-r103':{file:'r103-memo.jpg',alt:'빨간 고추'},'glossary-r104':{file:'r104-memo.jpg',alt:'개어 둔 빨래'},'glossary-r110':{file:'r110-memo.jpg',alt:'시장에서 채소를 고르는 사람들'},'glossary-r111':{file:'r111-memo.jpg',alt:'교실의 학생들'},'glossary-r112':{file:'r112-memo.jpg',alt:'두 그릇을 든 손'},'glossary-r118':{file:'r118-memo.jpg',alt:'우산을 쓴 사람'},'glossary-r120':{file:'r120-memo.jpg',alt:'붓글씨를 쓰는 손'},'glossary-r121':{file:'r121-memo.jpg',alt:'나무 도장'},'glossary-r125':{file:'r125-memo.jpg',alt:'바닥에 드리운 그림자'},'glossary-r211':{file:'r211-memo.jpg',alt:'김이 오르는 밥'},'glossary-r214':{file:'r214-memo.jpg',alt:'콘센트에 꽂개를 꽂는 손'},'glossary-r215':{file:'r215-memo.jpg',alt:'길에서 지도를 보는 손'},'glossary-r216':{file:'r216-memo.jpg',alt:'오려 붙인 신문 조각과 가위'},'glossary-r218':{file:'r218-memo.jpg',alt:'부엌에서 음식을 만드는 사람들'},'glossary-r230':{file:'r230-memo.jpg',alt:'김치찌개'},'glossary-r237':{file:'r237-memo.jpg',alt:'주방에 걸린 주문 쪽지'},'glossary-r240':{file:'r240-memo.jpg',alt:'리모컨'},'added-agent':{file:'radded-agent-memo.jpg',alt:'장바구니에 담은 채소'},'added-llm':{file:'radded-llm-memo.jpg',alt:'텔레비전을 보는 사람'},'added-obsidian':{file:'radded-obsidian-memo.jpg',alt:'실에 꿴 구슬'},'added-router':{file:'radded-router-memo.jpg',alt:'안내 창구'},'glossary-r137':{file:'r137-memo.jpg',alt:'무대의 붉은 막'},'glossary-r145':{file:'r145-memo.jpg',alt:'거실에 놓인 텔레비전'},'glossary-r148':{file:'r148-memo.jpg',alt:'길의 교통 표지판'},'glossary-r149':{file:'r149-memo.jpg',alt:'층이 있는 케이크'},'glossary-r153':{file:'r153-memo.jpg',alt:'할 일을 적은 공책'},'glossary-r155':{file:'r155-memo.jpg',alt:'작은 집 모형과 돋보기'},'glossary-r156':{file:'r156-memo.jpg',alt:'줄지은 보관함'},'glossary-r159':{file:'r159-memo.jpg',alt:'번호가 적힌 우편함'},'glossary-r162':{file:'r162-memo.jpg',alt:'신문을 펼쳐 든 사람'},'glossary-r164':{file:'r164-memo.jpg',alt:'점수를 적는 표'},'glossary-r170':{file:'r170-memo.jpg',alt:'여러 모양의 꽂개'},'glossary-r173':{file:'r173-memo.jpg',alt:'산길 안내 팻말'},'glossary-r177':{file:'r177-memo.jpg',alt:'함께 일하는 주방'},'glossary-r184':{file:'r184-memo.jpg',alt:'와플'},'glossary-r187':{file:'r187-memo.jpg',alt:'음식을 내주는 점원'},'glossary-r189':{file:'r189-memo.jpg',alt:'도구를 담은 가방'},'glossary-r191':{file:'r191-memo.jpg',alt:'장 봐 온 채소와 과일'},'glossary-r193':{file:'r193-memo.jpg',alt:'펼쳐 놓은 요리책'},'glossary-r199':{file:'r199-memo.jpg',alt:'마주 앉아 이야기하는 사람들'},'glossary-r207':{file:'r207-memo.jpg',alt:'음반과 재생기'},'glossary-r086-part-2':{file:'r086-part-2-memo.jpg',alt:'색인표가 달린 서류'},'glossary-r090':{file:'r090-memo.jpg',alt:'도구를 꽂아 둔 통'},'glossary-r093':{file:'r093-memo.jpg',alt:'과일에 손을 뻗는 모습'},'glossary-r094':{file:'r094-memo.jpg',alt:'종이에 글을 적는 손'},'glossary-r095':{file:'r095-memo.jpg',alt:'칸을 나눈 도시락'},'glossary-r096':{file:'r096-memo.jpg',alt:'노선도를 가리키는 손'},'glossary-r099':{file:'r099-memo.jpg',alt:'여러 가지 낚시 미끼'},'glossary-r100':{file:'r100-memo.jpg',alt:'거리에 모인 사람들'},'glossary-r105':{file:'r105-memo.jpg',alt:'여러 가지 손 도구'},'glossary-r108':{file:'r108-memo.jpg',alt:'물이 새는 관'},'glossary-r109':{file:'r109-memo.jpg',alt:'창문 블라인드'},'glossary-r113':{file:'r113-memo.jpg',alt:'환영 글이 적힌 발판'},'glossary-r116':{file:'r116-memo.jpg',alt:'빵이 놓인 선반'},'glossary-r117':{file:'r117-memo.jpg',alt:'길거리 음식 가게'},'glossary-r124':{file:'r124-memo.jpg',alt:'접이식 부채'},'glossary-r126':{file:'r126-memo.jpg',alt:'주문을 적는 점원'},'glossary-r127':{file:'r127-memo.jpg',alt:'옷걸이에 걸린 옷'},'glossary-r130':{file:'r130-memo.jpg',alt:'세탁기와 빨래 바구니'},'glossary-r133':{file:'r133-memo.jpg',alt:'마주 앉아 이야기하는 두 사람'},'glossary-r134':{file:'r134-memo.jpg',alt:'자리를 마련한 긴 식탁'},'glossary-r038':{file:'r038-memo.jpg',alt:'화가의 작업 책상'},'glossary-r041':{file:'r041-memo.jpg',alt:'나무 액자'},'glossary-r042':{file:'r042-memo.jpg',alt:'카메라 렌즈'},'glossary-r043':{file:'r043-memo.jpg',alt:'층층이 쌓은 케이크'},'glossary-r046':{file:'r046-memo.jpg',alt:'파랑과 빨강 빛'},'glossary-r051':{file:'r051-memo.jpg',alt:'선풍기'},'glossary-r055':{file:'r055-memo.jpg',alt:'식탁에 모인 가족'},'glossary-r057':{file:'r057-memo.jpg',alt:'그릇이 놓인 밥상'},'glossary-r058':{file:'r058-memo.jpg',alt:'자석이 붙은 냉장고'},'glossary-r061':{file:'r061-memo.jpg',alt:'완충재 비닐'},'glossary-r063':{file:'r063-memo.jpg',alt:'도면과 연필'},'glossary-r064':{file:'r064-memo.jpg',alt:'과일을 진열한 가게'},'glossary-r067':{file:'r067-memo.jpg',alt:'게임기 조종기'},'glossary-r068':{file:'r068-memo.jpg',alt:'네 가지 색 잉크병'},'glossary-r073':{file:'r073-memo.jpg',alt:'여러 색의 누름 버튼'},'glossary-r075':{file:'r075-memo.jpg',alt:'허리가 편한 바지'},'glossary-r078':{file:'r078-memo.jpg',alt:'통에 담아 둔 음식 재료'},'glossary-r080':{file:'r080-memo.jpg',alt:'음식이 나오기 전의 상'},'glossary-r081':{file:'r081-memo.jpg',alt:'전화 수화기'},'glossary-r082':{file:'r082-memo.jpg',alt:'컵에 물을 따르는 모습'},'glossary-r003':{file:'r003-memo.jpg',alt:'펜으로 글을 적는 손'},'glossary-r004':{file:'r004-memo.jpg',alt:'사진을 모아 둔 앨범'},'glossary-r006':{file:'r006-memo.jpg',alt:'머리를 다듬는 미용사'},'glossary-r009':{file:'r009-memo.jpg',alt:'메뉴판을 보는 사람'},'glossary-r010':{file:'r010-memo.jpg',alt:'완만한 경사로'},'glossary-r011':{file:'r011-memo.jpg',alt:'칸을 나눠 정리한 서랍'},'glossary-r011-card-sorting':{file:'r011-card-sorting-memo.jpg',alt:'정리된 냉장고 속'},'glossary-r016':{file:'r016-memo.jpg',alt:'나무 손잡이 도장'},'glossary-r018':{file:'r018-memo.jpg',alt:'가게 주인'},'glossary-r019':{file:'r019-memo.jpg',alt:'기기의 버튼'},'glossary-r023':{file:'r023-memo.jpg',alt:'조각을 붙인 모자이크'},'glossary-r024':{file:'r024-memo.jpg',alt:'여러 가게가 있는 백화점'},'glossary-r025':{file:'r025-memo.jpg',alt:'색이 번지는 노을 하늘'},'glossary-r028':{file:'r028-memo.jpg',alt:'접시와 식기를 놓은 상'},'glossary-r029':{file:'r029-memo.jpg',alt:'겹겹이 놓인 샌드위치 재료'},'glossary-r032':{file:'r032-memo.jpg',alt:'과일 가게'},'glossary-r033':{file:'r033-memo.jpg',alt:'작은 부엌'},'glossary-r034':{file:'r034-memo.jpg',alt:'진열 선반이 있는 가게'},'glossary-r035':{file:'r035-memo.jpg',alt:'손뼉을 마주치는 두 사람'},'glossary-r036':{file:'r036-memo.jpg',alt:'줄지어 놓인 의자'},'glossary-r205':{file:'r205-memo.jpg',alt:'바닥 공사를 하는 사람'},'glossary-r219':{file:'r219-memo.jpg',alt:'펼쳐 놓은 요리책'},'glossary-r225':{file:'r225-memo.jpg',alt:'빨강 노랑 초록 신호등'},'glossary-r231':{file:'r231-memo.jpg',alt:'요리사들이 일하는 주방'},'glossary-r232':{file:'r232-memo.jpg',alt:'물건을 늘어놓은 진열대'},'glossary-r236':{file:'r236-memo.jpg',alt:'작업대에서 일하는 사람'},'glossary-r107':{file:'r107-memo.jpg',alt:'책장을 넘기는 손'},'glossary-r114':{file:'r114-memo.jpg',alt:'열려 있는 서랍'},'glossary-r115':{file:'r115-memo.jpg',alt:'글자를 바꿔 끼우는 메뉴판'},'glossary-r115-part-2':{file:'r115-part-2-memo.jpg',alt:'번호를 누르는 잠금판'},'glossary-r119':{file:'r119-memo.jpg',alt:'간판이 늘어선 시장 골목'},'glossary-r122':{file:'r122-memo.jpg',alt:'반죽에 찍은 쿠키 틀'},'glossary-r135':{file:'r135-memo.jpg',alt:'빗자루'},'glossary-r136':{file:'r136-memo.jpg',alt:'펼쳐 놓은 광고 전단'},'glossary-r150':{file:'r150-memo.jpg',alt:'이름표와 펜'},'glossary-r157':{file:'r157-memo.jpg',alt:'옷걸이에 걸린 옷'},'glossary-r158':{file:'r158-memo.jpg',alt:'작은 서랍이 많은 기록함'},'glossary-r161':{file:'r161-memo.jpg',alt:'비어 있는 임대용 가게 자리'},'glossary-r165':{file:'r165-memo.jpg',alt:'손질해 둔 음식 재료'},'glossary-r169':{file:'r169-memo.jpg',alt:'벽에 붙은 집 번호판'},'glossary-r174':{file:'r174-memo.jpg',alt:'물방울이 떨어지는 수도꼭지'},'glossary-r178':{file:'r178-memo.jpg',alt:'식당 주문 창구에서 주문하는 손님'},'glossary-r179':{file:'r179-memo.jpg',alt:'칸을 조립한 선반'},'glossary-r185':{file:'r185-memo.jpg',alt:'붓글씨를 쓰는 손'},'glossary-r186':{file:'r186-memo.jpg',alt:'공책에 글을 적는 손'},'glossary-r188':{file:'r188-memo.jpg',alt:'도장으로 붙인 봉투'},'glossary-r083':{file:'r083-memo.jpg',alt:'수첩의 네모 칸에 표시하는 손'},'glossary-r084':{file:'r084-memo.jpg',alt:'방울토마토를 나누는 손'},'glossary-r054':{file:'r054-memo.jpg',alt:'이삿짐 상자를 옮기는 사람'},'glossary-r089':{file:'r089-memo.jpg',alt:'창에 드리운 얇은 흰 천'},'glossary-r070':{file:'r070-memo.jpg',alt:'배의 운전대'},'glossary-r065':{file:'r065-memo.jpg',alt:'뜨개질하는 손'},'glossary-r051-part-2':{file:'r051-part-2-memo.jpg',alt:'요리를 담는 요리사의 손'},'glossary-r052':{file:'r052-memo.jpg',alt:'서류가 어질러진 책상'},'glossary-r071':{file:'r071-memo.jpg',alt:'도시락에 나눠 담은 음식'},'glossary-r056':{file:'r056-memo.jpg',alt:'지휘하는 지휘자'},'glossary-r097':{file:'r097-memo.jpg',alt:'나란히 놓인 양념 병'},'glossary-r088':{file:'r088-memo.jpg',alt:'줄지어 붙인 노란 쪽지'},'glossary-r053':{file:'r053-memo.jpg',alt:'봉투와 빈 카드'},'glossary-r074':{file:'r074-memo.jpg',alt:'책장이 늘어선 도서관'},'glossary-r072':{file:'r072-memo.jpg',alt:'크기가 다른 나무 그릇'},'glossary-r062':{file:'r062-memo.jpg',alt:'벽에 진열한 책'},'glossary-r069':{file:'r069-memo.jpg',alt:'노선도를 짚는 손가락'},'glossary-r076':{file:'r076-memo.jpg',alt:'길에 걸린 주황색 현수막'},'glossary-r087':{file:'r087-memo.jpg',alt:'접시에 담긴 붕어빵'},'glossary-r086':{file:'r086-memo.jpg',alt:'서로 어깨에 팔을 두른 친구들'},'glossary-r030':{file:'r030-memo.jpg',alt:'지도 위에 길을 적는 손'},'glossary-r031':{file:'r031-memo.jpg',alt:'칸을 채워 가는 십자수'},'glossary-r037':{file:'r037-memo.jpg',alt:'겹쳐 쌓인 사진들'},'glossary-r039':{file:'r039-memo.jpg',alt:'망치와 펜치 같은 공구'},'glossary-r040':{file:'r040-memo.jpg',alt:'펜으로 쓴 손글씨'},'glossary-r044':{file:'r044-memo.jpg',alt:'가게 진열창'},'glossary-r045':{file:'r045-memo.jpg',alt:'그릇에 담긴 김치'},'glossary-r047':{file:'r047-memo.jpg',alt:'줄이 만나는 곳에 놓인 바둑돌'},'glossary-r048':{file:'r048-memo.jpg',alt:'사진첩을 넘기는 손'},'glossary-r049':{file:'r049-memo.jpg',alt:'물감이 묻은 팔레트'},'glossary-r005':{file:'r005-memo.jpg',alt:'가게에서 손님을 맞는 점원'},'glossary-r007':{file:'r007-memo.jpg',alt:'직접 기른 채소를 늘어놓은 가판대'},'glossary-r008':{file:'r008-memo.jpg',alt:'가게가 늘어선 전통시장'},'glossary-r013':{file:'r013-memo.jpg',alt:'그릇이 가지런히 놓인 부엌 선반'},'glossary-r014':{file:'r014-memo.jpg',alt:'천을 꿰매는 손'},'glossary-r017':{file:'r017-memo.jpg',alt:'보기 좋게 담아낸 음식'},'glossary-r020':{file:'r020-memo.jpg',alt:'사진과 종이를 모아 붙인 게시판'},'glossary-r021':{file:'r021-memo.jpg',alt:'가게 간판'},'glossary-r026':{file:'r026-memo.jpg',alt:'줄에 길게 널린 빨래'},'glossary-r027':{file:'r027-memo.jpg',alt:'서 있는 기린'},'glossary-r167':{file:'waiter.jpg',alt:'손님의 주문을 받는 웨이터'}};
const storyBlock=term=>TERM_STORIES[term.id]?`<section class="definition-example term-story"><h2>이와 관련된 재미있는 이야기</h2>${sectionImage(STORY_IMAGES[term.id]?.file,STORY_IMAGES[term.id]?.alt)}<p class="preserve">${e(TERM_STORIES[term.id]).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')}</p></section>`:'';
// A question and its answer get a title of their own, so they do not appear out of nowhere.
const qaTable=table=>table?`<div class="compare-scroll" tabindex="0" role="region" aria-label="${e(table.label)}"><table class="board-table compare-table"><thead><tr>${table.columns.map(name=>`<th scope="col">${e(name)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(([head,...cells])=>`<tr><th scope="row">${e(head)}</th>${cells.map(cell=>`<td>${e(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
// ==a sentence== is the highlighted one under a word's meaning; places that show plain text drop the marks.
const marked=html=>html.replace(/==([^=]+)==/g,'<mark class="key-point">$1</mark>');
const plain=text=>String(text??'').replace(/==([^=]+)==/g,'$1');
const prose=(text,table)=>String(text).split(/^(Q\..*(?:\n+[AQ]\..*)*)$/m).map((part,i)=>i%2?`<div class="term-qa"><h3>💡 관련 질문 &amp; 대답</h3><p class="preserve">${marked(e(part))}</p>${qaTable(table)}</div>`:part.trim()?`<p class="preserve">${marked(e(part.replace(/^\n+|\n+$/g,'')))}</p>`:'').join('');
const exampleBlock=term=>term.explanation?`<section class="definition-example"><h2>회사에서 이 단어를 언제 듣거나 보게 될까요?</h2>${sectionImage(EXAMPLE_IMAGE,'회의하며 노트북을 보는 모습')}${prose(term.explanation)}</section>`:'';
// A word that can be seen: a title under its meaning, then its picture once the owner gives one (public/images/terms/).
// '위와 동일' stands alone: a photo would make the short answer look like a section of its own.
const vibeBlock=term=>VIBE_USES[term.id]?`<section class="definition-example term-vibe"><h2>${VIBE_TITLE}</h2>${VIBE_USES[term.id]==='위와 동일'?'':sectionImage('vibe.jpg','노트북으로 혼자 일하는 모습')}<p class="preserve">${e(VIBE_USES[term.id])}</p></section>`:'';
// Question 1 is answered with the card's own picture or code; the others with its written answers.
const practiceAnswer=(term,index)=>{
 const look=TERM_LOOKS[term.id],answer=PRACTICE_ANSWERS[term.id];
 if(index===0)return look?look.code?`<pre class="code-example"><code>${markKeys(look.code,look.keys)}</code></pre>`:sectionImage(look.image,look.alt??`${term.term} 생김새`):'';
 const text=answer&&[answer.word,answer.sentence,answer.explain][index-1];
 return text?`<p>${e(text)}</p>`:'';
};
const practiceList=term=>`<ol class="practice-list">${PRACTICE_QUESTIONS.map((question,index)=>{const answer=practiceAnswer(term,index);return `<li><p>${e(question)}</p>${answer?`<details class="practice-answer"><summary>정답 보기</summary>${answer}</details>`:''}</li>`;}).join('')}</ol>`;
const memoryBlock=term=>MEMORY_AIDS[term.id]?`<section class="definition-example term-memory"><h2>${MEMORY_TITLE}</h2>${sectionImage(MEMORY_IMAGES[term.id]?.file,MEMORY_IMAGES[term.id]?.alt)}<h3>${PRACTICE_TITLE}</h3><p class="preserve">${e(practiceIntro(term.term))}</p>${practiceList(term)}</section>`:'';
// Words worth learning together with a word, as cards at the very bottom of its screen: three at most.
const comparisonBlock=term=>{const tables=[].concat(COMPARISONS[term.id]||[]);return tables.length?`<section class="definition-example term-compare"><h2>${COMPARISON_TITLE}</h2>${tables.map(table=>`<div class="compare-scroll" tabindex="0" role="region" aria-label="비교표"><table class="board-table compare-table"><thead><tr><th scope="col">비교 항목</th>${table.columns.map((name,i)=>{const id=table.links?.[i];return `<th scope="col">${id&&id!==term.id?`<a class="term-link" href="#/term/${id}" target="_blank" rel="noopener" aria-label="${e(name)} 뜻 보기 (새 탭)">${e(name)}</a>`:e(name)}</th>`;}).join('')}</tr></thead><tbody>${table.rows.map(([label,cells])=>`<tr><th scope="row">${e(label)}</th>${cells.map(cell=>`<td>${e(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${table.note?`<p class="preserve">${e(table.note)}</p>`:''}`).join('')}</section>`:'';};
const RELATED_WORDS={
 'glossary-r144-part-2':['glossary-r144','glossary-r110'],
 'glossary-r204':['glossary-r226','glossary-r238'],
 'glossary-r210':['added-e2e','glossary-r221'],
 'glossary-r222':['glossary-r221','glossary-r224'],
 'glossary-r223':['glossary-r224','glossary-r222'],
 'glossary-r234':['glossary-r208','glossary-r233'],
 
 'glossary-r220':['glossary-r221','added-e2e'],
 'glossary-r221':['added-e2e','glossary-r220'],
 'glossary-r224':['glossary-r106','glossary-r092'],
 'glossary-r226':['glossary-r229','glossary-r238'],
 'glossary-r229':['glossary-r092','glossary-r226'],
 'glossary-r233':['glossary-r203','glossary-r197'],
 'glossary-r238':['added-e2e','added-ssh'],
 'added-harness':['added-orchestration','added-hook'],
 'added-orchestration':['added-harness','added-loop-engineering'],
 'added-loop-engineering':['added-orchestration','added-e2e'],
 'added-ssh':['glossary-r238','glossary-r239'],
 
 'glossary-r060':['glossary-r066','glossary-r022'],
 'glossary-r066':['glossary-r060','glossary-r022'],
 'glossary-r091':['glossary-r079','glossary-r012'],
 'glossary-r092':['glossary-r060','added-token'],
 'glossary-r106':['glossary-r139','glossary-r050'],
 'glossary-r123':['glossary-r077','glossary-r041'],
 'glossary-r128-part-3':['added-token','glossary-r209'],
 'glossary-r132':['glossary-r129','glossary-r104'],
 'glossary-r140':['glossary-r050','glossary-r139'],
 'glossary-r144':['glossary-r110','glossary-r129'],
 'glossary-r152':['glossary-r098','glossary-r015'],
 'glossary-r171':['glossary-r163','glossary-r092'],
 'glossary-r190':['glossary-r178','glossary-r165','glossary-r163'],
 'glossary-r192':['glossary-r187','glossary-r176'],
 'glossary-r197':['glossary-r206','glossary-r176'],
 'glossary-r198':['glossary-r190','glossary-r203'],
 'glossary-r201':['glossary-r104','glossary-r235'],
 'glossary-r206':['glossary-r197','glossary-r163'],
 'glossary-r208':['added-cohort','glossary-r104'],
 'glossary-r209':['glossary-r128-part-3','glossary-r176'],
 
 'glossary-r202':['glossary-r235','added-cohort'],
 'glossary-r203':['glossary-r098','glossary-r102'],
 'glossary-r212':['glossary-r213','glossary-r172'],
 'glossary-r213':['glossary-r212','glossary-r172'],
 'glossary-r227':['glossary-r228','added-hook'],
 'glossary-r228':['glossary-r227','added-hook'],
 'glossary-r235':['glossary-r202','glossary-r103'],
 'glossary-r239':['glossary-r237','glossary-r240'],
 'added-cohort':['glossary-r104','glossary-r202'],
 'added-llm-wiki':['added-llm','added-obsidian'],
 'added-hook':['added-agent','glossary-r154'],
 'added-mcp':['added-agent','glossary-r154'],
 'added-artifact':['added-llm','glossary-r172'],
 'added-e2e':['glossary-r172','glossary-r196'],
 'added-sop':['added-agent','added-harness'],
 'added-schema':['glossary-r158','glossary-r208'],
 'added-query':['glossary-r208','glossary-r158','added-schema'],
 'added-seo':['added-geo','added-satellite','glossary-r201'],
 'added-geo':['added-seo','added-llm','added-satellite'],
 'added-satellite':['added-seo','added-geo','glossary-r159'],
 'added-cloudflare':['glossary-r159','glossary-r167','glossary-r161'],
 'added-warehouse':['glossary-r158','glossary-r218','glossary-r208'],
 'added-token':['added-llm','glossary-r041'],
 
 'glossary-r129':['glossary-r110','glossary-r133'],
 'glossary-r131':['glossary-r132','glossary-r149'],
 'glossary-r139':['glossary-r085','glossary-r101'],
 'glossary-r141':['glossary-r050','glossary-r101'],
 'glossary-r142':['glossary-r143','glossary-r050'],
 'glossary-r143':['glossary-r142','glossary-r085'],
 'glossary-r146':['glossary-r147','glossary-r012'],
 'glossary-r147':['glossary-r146','glossary-r022'],
 'glossary-r154':['glossary-r160','glossary-r200'],
 'glossary-r160':['glossary-r154','glossary-r102'],
 'glossary-r163':['glossary-r183','glossary-r172'],
 'glossary-r166':['glossary-r103','glossary-r181'],
 'glossary-r172':['glossary-r196','glossary-r163'],
 'glossary-r176':['glossary-r195','glossary-r172'],
 'glossary-r181':['glossary-r182','glossary-r104'],
 'glossary-r182':['glossary-r181','glossary-r104'],
 'glossary-r183':['glossary-r163','glossary-r079'],
 'glossary-r195':['glossary-r196','glossary-r172'],
 'glossary-r196':['glossary-r195','glossary-r172'],
 'glossary-r200':['glossary-r101','glossary-r103'],
 
 'glossary-r012':['glossary-r079','glossary-r041'],
 'glossary-r015':['glossary-r118','glossary-r102'],
 'glossary-r022':['glossary-r019','glossary-r079'],
 'glossary-r050':['glossary-r085','glossary-r101'],
 'glossary-r059':['glossary-r120','glossary-r077'],
 'glossary-r077':['glossary-r125','glossary-r149'],
 'glossary-r079':['glossary-r012','glossary-r061'],
 'glossary-r085':['glossary-r050','glossary-r093'],
 'glossary-r098':['glossary-r096','glossary-r102'],
 'glossary-r101':['glossary-r050','glossary-r155'],
 'glossary-r102':['glossary-r098','glossary-r096'],
 'glossary-r103':['glossary-r133','glossary-r164'],
 'glossary-r104':['glossary-r100','glossary-r103'],
 'glossary-r110':['glossary-r133','glossary-r015'],
 'glossary-r111':['glossary-r112','glossary-r064'],
 'glossary-r112':['glossary-r111','glossary-r064'],
 'glossary-r118':['glossary-r015','glossary-r104'],
 'glossary-r120':['glossary-r121','glossary-r059'],
 'glossary-r121':['glossary-r120','glossary-r059'],
 'glossary-r125':['glossary-r077','glossary-r149'],
 
 'glossary-r211':['glossary-r199','glossary-r207'],
 'glossary-r214':['glossary-r207','glossary-r230'],
 'glossary-r215':['glossary-r216','glossary-r162'],
 'glossary-r216':['glossary-r215','glossary-r191'],
 'glossary-r218':['glossary-r158','added-warehouse','glossary-r173'],
 'glossary-r230':['glossary-r214','glossary-r189'],
 'glossary-r237':['glossary-r189','glossary-r240'],
 'glossary-r240':['glossary-r237','glossary-r189'],
 'added-agent':['added-llm','glossary-r237'],
 'added-llm':['added-agent','glossary-r191'],
 'added-obsidian':['glossary-r153','added-llm'],
 'added-router':['glossary-r159','glossary-r187'],
 
 'glossary-r137':['glossary-r113','glossary-r080'],
 'glossary-r145':['glossary-r051','glossary-r075'],
 'glossary-r148':['glossary-r046','glossary-r127'],
 'glossary-r149':['glossary-r028','glossary-r035'],
 'glossary-r153':['glossary-r162','glossary-r189'],
 'glossary-r155':['glossary-r105','glossary-r064'],
 'glossary-r156':['glossary-r145','glossary-r187'],
 'glossary-r159':['glossary-r170','glossary-r187'],
 'glossary-r162':['glossary-r153','glossary-r170'],
 'glossary-r164':['glossary-r064','glossary-r100'],
 'glossary-r170':['glossary-r162','glossary-r159'],
 'glossary-r173':['glossary-r067','glossary-r177'],
 'glossary-r177':['glossary-r173','glossary-r156'],
 'glossary-r184':['glossary-r189','glossary-r145'],
 'glossary-r187':['glossary-r156','glossary-r159'],
 'glossary-r189':['glossary-r199','glossary-r184'],
 'glossary-r191':['glossary-r187','glossary-r199'],
 'glossary-r193':['glossary-r199','glossary-r191'],
 'glossary-r199':['glossary-r193','glossary-r189'],
 'glossary-r207':['glossary-r199','glossary-r184'],
 
 'glossary-r086-part-2':['glossary-r096','glossary-r124'],
 'glossary-r090':['glossary-r019','glossary-r086-part-2'],
 'glossary-r093':['glossary-r035','glossary-r019'],
 'glossary-r094':['glossary-r109','glossary-r073'],
 'glossary-r095':['glossary-r057','glossary-r028'],
 'glossary-r096':['glossary-r086-part-2','glossary-r090'],
 'glossary-r099':['glossary-r100','glossary-r064'],
 'glossary-r100':['glossary-r099','glossary-r117'],
 'glossary-r105':['glossary-r018','glossary-r130'],
 'glossary-r108':['glossary-r011','glossary-r018'],
 'glossary-r109':['glossary-r073','glossary-r094'],
 'glossary-r113':['glossary-r018','glossary-r096'],
 'glossary-r116':['glossary-r117','glossary-r024'],
 'glossary-r117':['glossary-r116','glossary-r024'],
 'glossary-r124':['glossary-r086-part-2','glossary-r109'],
 'glossary-r126':['glossary-r109','glossary-r113'],
 'glossary-r127':['glossary-r046','glossary-r068'],
 'glossary-r130':['glossary-r063','glossary-r105'],
 'glossary-r133':['glossary-r134','glossary-r064'],
 'glossary-r134':['glossary-r133','glossary-r055'],
 
 'glossary-r038':['glossary-r041','glossary-r058'],
 'glossary-r041':['glossary-r038','glossary-r028'],
 'glossary-r042':['glossary-r016','glossary-r078'],
 'glossary-r043':['glossary-r036','glossary-r028'],
 'glossary-r046':['glossary-r068','glossary-r025'],
 'glossary-r051':['glossary-r006','glossary-r003'],
 'glossary-r055':['glossary-r009','glossary-r032'],
 'glossary-r057':['glossary-r061','glossary-r028'],
 'glossary-r058':['glossary-r041','glossary-r029'],
 'glossary-r061':['glossary-r057','glossary-r028'],
 'glossary-r063':['glossary-r009','glossary-r064'],
 'glossary-r064':['glossary-r063','glossary-r018'],
 'glossary-r067':['glossary-r004','glossary-r041'],
 'glossary-r068':['glossary-r046','glossary-r023'],
 'glossary-r073':['glossary-r019','glossary-r016'],
 'glossary-r075':['glossary-r028','glossary-r034'],
 'glossary-r078':['glossary-r016','glossary-r029'],
 'glossary-r080':['glossary-r081','glossary-r082'],
 'glossary-r081':['glossary-r080','glossary-r082'],
 'glossary-r082':['glossary-r081','glossary-r080'],
 
 'glossary-r003':['glossary-r006','glossary-r236'],
 'glossary-r004':['glossary-r186','glossary-r236'],
 'glossary-r006':['glossary-r003','glossary-r051-part-2'],
 'glossary-r009':['glossary-r011','glossary-r018'],
 'glossary-r010':['glossary-r225','glossary-r019'],
 'glossary-r011':['glossary-r011-card-sorting','glossary-r009'],
 'glossary-r011-card-sorting':['glossary-r011'],
 'glossary-r016':['glossary-r074','glossary-r087'],
 'glossary-r018':['glossary-r019','glossary-r009'],
 'glossary-r019':['glossary-r018','glossary-r035'],
 'glossary-r023':['glossary-r031','glossary-r026'],
 'glossary-r024':['glossary-r007','glossary-r008'],
 'glossary-r025':['glossary-r049'],
 'glossary-r028':['glossary-r047','glossary-r029'],
 'glossary-r029':['glossary-r037','glossary-r028'],
 'glossary-r032':['glossary-r017','glossary-r076'],
 'glossary-r033':['glossary-r034','glossary-r019'],
 'glossary-r034':['glossary-r033','glossary-r157'],
 'glossary-r035':['glossary-r019','glossary-r086'],
 'glossary-r036':['glossary-r040','glossary-r047'],
 
 'glossary-r205':['glossary-r167','glossary-r186'],
 'glossary-r219':['glossary-r231','glossary-r232'],
 'glossary-r225':['glossary-r157','glossary-r065'],
 'glossary-r231':['glossary-r232','glossary-r158'],
 'glossary-r232':['glossary-r231','glossary-r062'],
 'glossary-r236':['glossary-r186','glossary-r157'],
 
 'glossary-r107':['glossary-r076'],
 'glossary-r114':['glossary-r097'],
 'glossary-r115':['glossary-r115-part-2','glossary-r074'],
 'glossary-r115-part-2':['glossary-r115'],
 'glossary-r119':['glossary-r069','glossary-r070'],
 'glossary-r135':['glossary-r136'],
 'glossary-r136':['glossary-r135'],
 'glossary-r150':['glossary-r088'],
 'glossary-r157':['glossary-r062'],
 'glossary-r158':['glossary-r161','glossary-r167','added-warehouse'],
 'glossary-r161':['glossary-r167','glossary-r158','glossary-r169'],
 'glossary-r165':['glossary-r185','glossary-r074'],
 'glossary-r169':['glossary-r188'],
 'glossary-r178':['glossary-r190','glossary-r167','added-mcp'],
 'glossary-r179':['glossary-r165','glossary-r185'],
 'glossary-r185':['glossary-r165'],
 'glossary-r188':['glossary-r169'],
 
 'glossary-r051-part-2':['glossary-r167'],
 'glossary-r052':['glossary-r054'],
 'glossary-r053':['glossary-r054'],
 'glossary-r054':['glossary-r045','glossary-r053'],
 'glossary-r056':['glossary-r013'],
 'glossary-r062':['glossary-r014','glossary-r065'],
 'glossary-r065':['glossary-r030','glossary-r071'],
 'glossary-r069':['glossary-r070'],
 'glossary-r070':['glossary-r069'],
 'glossary-r071':['glossary-r065'],
 'glossary-r074':['glossary-r087'],
 'glossary-r076':['glossary-r044'],
 'glossary-r084':['glossary-r088'],
 'glossary-r087':['glossary-r074'],
 'glossary-r088':['glossary-r084'],
 'glossary-r089':['glossary-r037'],
 'glossary-r097':['glossary-r070'],
 'glossary-r167':['glossary-r158','glossary-r161'],
 'glossary-r030':['glossary-r031','glossary-r065'],
 'glossary-r031':['glossary-r030'],
 'glossary-r037':['glossary-r047'],
 'glossary-r039':['glossary-r185','glossary-r236'],
 'glossary-r040':['glossary-r047','glossary-r049'],
 'glossary-r044':['glossary-r021','glossary-r076'],
 'glossary-r045':['glossary-r054'],
 'glossary-r047':['glossary-r037','glossary-r026'],
 'glossary-r048':['glossary-r087'],
 'glossary-r049':['glossary-r040','glossary-r157'],
 'glossary-r005':['glossary-r231','glossary-r158'],
 'glossary-r007':['glossary-r008'],
 'glossary-r008':['glossary-r007'],
 'glossary-r013':['glossary-r056','glossary-r014'],
 'glossary-r014':['glossary-r062','glossary-r232','glossary-r157'],
 'glossary-r017':['glossary-r021','glossary-r076'],
 'glossary-r020':['glossary-r021'],
 'glossary-r021':['glossary-r020','glossary-r076'],
 'glossary-r026':['glossary-r027'],
 'glossary-r027':['glossary-r026']};
const relatedCard=t=>`<li><a class="related-card" href="#/term/${encodeURIComponent(t.id)}" target="_blank" rel="noopener">${tags(t)}<h3>${e(t.term)}</h3>${bilingual(t)?`<p class="english">${e(bilingual(t))}</p>`:''}</a></li>`;
// The same on every word, right above the related words. Instagram does not fill the message box
// from a link, so the reader copies the card address first and pastes it into the DM.
const DM_LINK='https://ig.me/m/uxui_needesignlab';
const pageAddress=term=>`${location.origin}${location.pathname}#/term/${encodeURIComponent(term.id)}`;
const feedbackBlock=term=>`<section class="definition-example term-feedback"><h2>어려운 부분이 있었다면 알려주세요</h2><p>어려웠던 부분, 아직도 잘 이해가지 않는 부분이 있었다면 알려주세요. 좀 더 쉽게 풀어서 설명해드릴게요.</p><div class="feedback-actions"><button type="button" class="btn secondary" data-copy-address="${e(pageAddress(term))}">① 링크 복사</button><a class="btn primary" href="${DM_LINK}" target="_blank" rel="noopener noreferrer">② DM으로 알려주기</a></div><p class="feedback-hint" role="status">링크를 복사한 뒤 DM에 붙여넣어 보내 주세요.</p></section>`;
// Some in-app browsers refuse the clipboard API, so the older copy command is tried next.
async function copyText(text){try{await navigator.clipboard.writeText(text);return;}catch{}const area=document.createElement('textarea');area.value=text;area.style.cssText='position:fixed;opacity:0';document.body.append(area);area.select();const done=document.execCommand?.('copy');area.remove();if(!done)throw new Error('copy');}
document.addEventListener('click',async ev=>{const button=ev.target.closest?.('[data-copy-address]');if(!button)return;const hint=button.closest('.term-feedback').querySelector('.feedback-hint');try{await copyText(button.dataset.copyAddress);hint.textContent='링크를 복사했어요. DM에 붙여넣어 보내 주세요.';}catch{hint.textContent=`복사하지 못했어요. 이 주소를 직접 복사해 주세요: ${button.dataset.copyAddress}`;}});
// The share button next to 암기 완료 copies the address of the word.
const shareIcon='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M23 20a5 5 0 0 0-3.89 1.89l-7.31-4.57a4.46 4.46 0 0 0 0-2.64l7.31-4.57A5 5 0 1 0 18 7a4.79 4.79 0 0 0 .2 1.32l-7.31 4.57a5 5 0 1 0 0 6.22l7.31 4.57A4.79 4.79 0 0 0 18 25a5 5 0 1 0 5-5Zm0-16a3 3 0 1 1-3 3 3 3 0 0 1 3-3ZM7 19a3 3 0 1 1 3-3 3 3 0 0 1-3 3Zm16 9a3 3 0 1 1 3-3 3 3 0 0 1-3 3Z"/></svg>';
const shareButton=term=>`<button type="button" class="share-button" data-share="${e(pageAddress(term))}" aria-label="${e(term.term)} 링크 복사" title="링크 복사">${shareIcon}</button>`;
document.addEventListener('click',async ev=>{const button=ev.target.closest?.('[data-share]');if(!button)return;try{await copyText(button.dataset.share);message('링크를 복사했어요.');}catch{message('복사하지 못했어요. 주소창의 주소를 복사해 주세요.');}});
const relatedBlock=term=>{const list=(RELATED_WORDS[term.id]??[]).map(id=>terms.find(item=>item.id===id)).filter(Boolean).slice(0,3);return list.length?`<section class="definition-example term-related"><h2>관련 단어를 함께 학습하면 더 좋아요</h2><ul class="related-list">${list.map(relatedCard).join('')}</ul></section>`:'';};
const referenceBlock=term=>term.sources.length?`<section class="definition-example term-references"><h2>참고 자료</h2>${term.sources.map(src=>`<a href="${e(src.url)}" target="_blank" rel="noopener noreferrer">${e(src.title)}</a>`).join('')}</section>`:'';
// The important parts of a code block (look.keys) are marked, so they show in red.
const markKeys=(code,keys=[])=>keys.reduce((html,key)=>html.split(e(key)).join(`<span class="code-key">${e(key)}</span>`),e(code));
const lookBlock=term=>{const look=TERM_LOOKS[term.id];return look?`<section class="definition-example term-look"><h2>${e(look.title)}</h2>${look.code?`<pre class="code-example"><code>${markKeys(look.code,look.keys)}</code></pre>`:`<img src="./images/terms/${e(look.image)}" alt="${e(look.alt??`${term.term} 생김새`)}" loading="lazy">`}${look.note?`<p class="look-note">${e(look.note)}</p>`:''}${look.credit?`<p class="look-credit"><a href="${e(look.creditUrl)}" target="_blank" rel="noopener noreferrer">${e(look.credit)}</a></p>`:''}</section>`:'';};
const relationBlock=(value,label)=>value?`<section class="term-relation"><h2>${label}</h2><p class="preserve">${e(value)}</p></section>`:'';
const referenceImageOverrides={
 'https://cursor.com/help/ai-features/agent?utm_source=chatgpt.com':'https://cursor.com/docs-static/icon-512x512.png'
};
// '이렇게 생겼어요' 그림과 같은 내용이라 위쪽 참고 이미지를 보여 주지 않는 단어
const HIDDEN_REFERENCE=new Set(['glossary-r009']);
const referenceMedia=term=>{
 if(!term.imageUrl||HIDDEN_REFERENCE.has(term.id))return '';
 const url=referenceImageOverrides[term.imageUrl]||term.imageUrl,alt=`${term.term} 참고 이미지`;
 return /\.mp4(?:[?#]|$)/i.test(url)
  ? `<video class="term-reference-media" controls preload="metadata" playsinline aria-label="${e(alt)}"><source src="${e(url)}" type="video/mp4"></video>`
  : `<img class="term-reference-media" src="${e(url)}" alt="${e(alt)}" loading="lazy" decoding="async">`;
};
const arrow='<span aria-hidden="true">↗</span>';
const PICKLE_PROMPT=`다음 웹사이트에 로그인해 내 단어 학습 현황을 확인하고, 매주 월~금 저녁 9시에 알림 띄워. 음성으로 단어 암기 테스트를 진행해 줘.

https://realbeginnerr.github.io/flashcards/

학습 규칙

1. 매일 단어 10개씩 질문한다.
2. 하루는 새로운 단어, 다음 날은 이전에 틀렸거나 모르는 단어를 복습하는 방식으로 번갈아 진행한다.
3. 복습할 단어가 없으면 새로운 단어를 질문한다.
4. 내 답변의 정답 여부를 직접 판단하고 학습 기록에 반영한다.
5. 매일 웹사이트의 최신 학습 현황을 확인해 다음 테스트에 반영한다.

이 작업을 반복 일정으로 설정하고, 필요한 로그인 정보나 접근 권한이 있으면 요청해 줘.`;
const picklePrompt=()=>`<button class="pickle-prompt-trigger" type="button" data-action="show-pickle-prompt">피클에게 이렇게 요청해보세요</button><dialog class="pickle-prompt-dialog" aria-labelledby="pickle-prompt-title"><div class="prompt-dialog-heading"><h2 id="pickle-prompt-title">피클에게 요청할 프롬프트</h2><div class="prompt-dialog-actions"><button class="prompt-copy-button" type="button" data-action="copy-pickle-prompt" aria-label="프롬프트 텍스트 복사" title="텍스트 복사"><svg class="copy-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M5 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/></svg><svg class="copy-check" aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg><span class="sr-only copy-status" aria-live="polite"></span></button><button class="prompt-dialog-close" type="button" data-action="close-pickle-prompt" aria-label="팝업 닫기">닫기</button></div></div><p class="pickle-prompt-copy">${e(PICKLE_PROMPT)}</p></dialog>`.replaceAll('피클','ChatGPT');
async function copyPicklePrompt(target){
 const status=target.querySelector('.copy-status');
 try{
  await navigator.clipboard.writeText(PICKLE_PROMPT);target.classList.add('copied');target.title='복사 완료';status.textContent='프롬프트를 복사했어요.';
  setTimeout(()=>{if(!target.isConnected)return;target.classList.remove('copied');target.title='텍스트 복사';status.textContent='';},1800);
 }catch{target.title='복사하지 못했어요';status.textContent='복사하지 못했어요. 브라우저의 클립보드 권한을 확인해주세요.';}
}
function focusTitle(){requestAnimationFrame(()=>{main.querySelector('h1')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});});}
function message(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('visible');clearTimeout(message.timer);message.timer=setTimeout(()=>el.classList.remove('visible'),3500);}
function banner(text){notice.innerHTML=`<div class="notice" role="alert">${e(text)}</div>`;}
function persist(){
 if(!activeUser)return;
 const snapshot=state;
 cloudSaveQueue=cloudSaveQueue.catch(()=>{}).then(()=>saveStudyState(snapshot)).catch(error=>banner(error.message||'학습 기록을 저장소에 저장하지 못했어요. 다시 시도해주세요.'));
}
function setHeaderUser(user,isAdmin=false){setHeaderAccount(document,window,user?{photoURL:user.photoURL,isAdmin}:null);}
function clearRecallTimer(){if(recallInterval!==null){window.clearInterval(recallInterval);recallInterval=null;}}
window.addEventListener('pagehide',clearRecallTimer);
function startRecallTimer(active,index){
 const timer=main.querySelector('.recall-timer'),fill=timer?.querySelector('span'),text=main.querySelector('.timer-text');if(!timer||!fill||!text)return;
 const tick=()=>{
  if(session!==active||active.index!==index){clearRecallTimer();return;}
  const elapsed=Math.min(RECALL_LIMIT_MS,Date.now()-active.timerStartedAt),seconds=Math.min(10,Math.floor(elapsed/RECALL_LIMIT_MS*10));
  fill.style.width=`${(1-elapsed/RECALL_LIMIT_MS)*100}%`;text.textContent=`${seconds} / 10초`;timer.setAttribute('aria-valuenow',String(seconds));timer.setAttribute('aria-valuetext',`10초 중 ${seconds}초 경과`);
  if(elapsed>=RECALL_LIMIT_MS)clearRecallTimer();
 };
 tick();if(session===active&&Date.now()-active.timerStartedAt<RECALL_LIMIT_MS)recallInterval=window.setInterval(tick,100);
}
// Highlight the header menu item for the current screen: 가이드 = home, 단어장 = #/study.
// The browser tab title is always the current menu name; screens outside the menu use the site name.
function markHeaderMenu(){const hash=location.hash||'#/';let title='JarvisT';document.querySelectorAll('.header-menu-link').forEach(link=>{const target=link.getAttribute('href');const on=target==='#/'?hash==='#/':hash===target||hash.startsWith(target+'/');if(on){link.setAttribute('aria-current','page');title=link.textContent;}else link.removeAttribute('aria-current');});document.title=title;}
function render(content,{wide=false}={}){clearRecallTimer();updateReplayForRoute(location.hash);markHeaderMenu();main.className=wide?'wide':'';main.innerHTML=content;arrive();focusTitle();goBackToPlace();}
// Coming back shows the screen where it was left. Every history entry gets a name in history.state, so an entry
// that already has one was reached by going back or forward; a new one starts at the top.
const placeByEntry=new Map(),placeByHash=new Map();
let entry='',entryHash='',returnTo=0,backLink=false;
history.scrollRestoration='manual';
window.addEventListener('scroll',()=>{if(location.hash!==entryHash)return;placeByEntry.set(entry,window.scrollY);placeByHash.set(entryHash,window.scrollY);},{passive:true});
function arrive(){
 const known=history.state?.entry;
 if(known&&known===entry&&location.hash===entryHash)return;
 entry=known||String(Math.random());entryHash=location.hash;
 returnTo=(known?placeByEntry.get(known):backLink&&placeByHash.get(entryHash))||0;backLink=false;
 if(!known)history.replaceState({...history.state,entry},'');
}
// After focusTitle has moved to the top. It tries again for a few frames while pictures make the page longer.
// Back draws the screen more than once, so the place is kept until the person touches the screen again.
for(const type of ['pointerdown','wheel','touchstart','keydown'])window.addEventListener(type,()=>{returnTo=0;},{passive:true,capture:true});
function goBackToPlace(){
 const at=returnTo;let tries=0;
 if(!at)return;
 const step=()=>{window.scrollTo({top:at,behavior:'instant'});if(Math.abs(window.scrollY-at)>2&&++tries<30&&returnTo===at)requestAnimationFrame(step);};
 requestAnimationFrame(step);
}
function categoryProgress(category){
 const categoryTerms=eligible(terms,category),known=categoryTerms.filter(term=>state.ratings[term.id]==='known').length;
 return `${known}/${categoryTerms.length}`;
}
// Same icon box as the guide cards on the home screen.
// Field group names shared by the home cards and 단어장.
const FIELD_GROUPS={planning:'기획, 관리',design:'디자인, 브랜딩',development:'개발, 기술',marketing:'마케팅',etc:'기타'};
const CATEGORY_ICONS={'AI 툴':'M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3z','개발':'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16','UX/UI 디자인':'M3 4h18v16H3zM3 9h18M9 9v11','피그마':'M5 3l14 7-6 2-2 6z','마케팅':'M3 10v4h4l9 5V5l-9 5H3M19 9v6','디자인 시스템':'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13l3.5 3.5-3.5 3.5-3.5-3.5z'};
// 단어장 cards share the home guide card markup; pressing a card starts that category right away.
function categoryCard(category){
 // A card without a word category yet is shown disabled.
 if(!CATEGORIES.includes(category))return `<li><div class="card ai-task-card is-disabled" aria-disabled="true"><span class="ai-task-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${CATEGORY_ICONS[category]}"/></svg></span><span class="ai-task-title">${e(category)}</span><span class="ai-task-description">단어 준비 중</span></div></li>`;
 const total=eligible(terms,category),done=new Set(state.completed[category]||[]),finished=total.length>0&&total.every(t=>done.has(t.id));
 return `<li><button type="button" class="card ai-task-card ai-task-link" data-action="start" data-category="${e(category)}"><span class="ai-task-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${CATEGORY_ICONS[category]}"/></svg></span><span class="ai-task-title">${e(HOME_CATEGORY_LABELS[category])}</span><span class="ai-task-description category-count">${categoryProgress(category)}<span>개</span></span><span class="ai-task-open">${finished?'처음부터 다시 학습':'학습하기'}</span></button></li>`;
}
// The category screen. Shown on #/study as the 단어장 main screen; home keeps a hidden copy.
const STUDY_HEADING='<h2 id="start-title"><span aria-hidden="true">📖 </span><strong>단어장</strong></h2><p class="muted">이동할 때 들으면서 공부해요. 내 AI를 잘 쓰기 위해서 내가 알고 있어야 하는 단어, 개념들</p>';
// 단어장 uses the same group names and order as the home cards. Groups without a category are not shown.
const CATEGORY_GROUPS=[[FIELD_GROUPS.design,['UX/UI 디자인','피그마','디자인 시스템']],[FIELD_GROUPS.development,['AI 툴','개발']],[FIELD_GROUPS.marketing,['마케팅']]];
const categoryGroupsMarkup=(gridMarkup)=>CATEGORY_GROUPS.map(([name,categories])=>`<h3 class="ai-group-title">${name}</h3>${gridMarkup(categories,name)}`).join('');
function studyFieldSection(hidden){
 const unknown=unknownCards(terms,state).length;
 return `<section class="study-field-section" aria-labelledby="start-title"${hidden?' hidden':''}><div class="start-panel"><div class="panel-heading">${STUDY_HEADING}</div>${categoryGroupsMarkup((categories,name)=>`<ul class="ai-task-grid category-list" aria-label="${name}">${categories.map(categoryCard).join('')}</ul>`)}<div class="start-actions">${button(`<span class="review-copy">틀린 단어 복습 <span class="count">${unknown}</span></span>${arrow}`,'review','secondary')}</div></div></section>`;
}
// 단어장 (#/study): every word on screen at once, one a row, the important ones first.
// wordFilter, wordLevel: the category and the level chosen in the two filters above the list.
let wordFilter='전체',wordLevel='전체',wordSort='레벨 낮은순',audioWatch=null;
// One button a word: the check marks it as known.
const checkIcon='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13 24l-9-9 1.414-1.414L13 21.171 26.586 7.586 28 9 13 24z"/></svg>';
// The sort orders of the list. Words of the same level go by name.
const byName=(a,b)=>a.term.localeCompare(b.term,'ko');
const levelOf=t=>TERM_LEVELS[t.id]??6;
const WORD_SORTS={
 'ㄱ-ㅎ순':byName,
 'ㅎ-ㄱ순':(a,b)=>byName(b,a),
 '레벨 낮은순':(a,b)=>levelOf(a)-levelOf(b)||byName(a,b),
 '레벨 높은순':(a,b)=>(TERM_LEVELS[b.id]??0)-(TERM_LEVELS[a.id]??0)||byName(a,b),
};
const listed=()=>eligible(terms,wordFilter).filter(t=>wordLevel==='전체'||`Lv${TERM_LEVELS[t.id]}`===wordLevel).sort(WORD_SORTS[wordSort]);
const checkButton=(t,label='')=>`<button type="button" class="word-rate${label?' labelled':''}" data-action="word-rate" data-id="${e(t.id)}" data-value="known" aria-pressed="${state.ratings[t.id]==='known'}" aria-label="${e(t.term)} ${label||'알아요'}" title="${label||'알아요'}">${checkIcon}${label?`<span>${label}</span>`:''}</button>`;
const wordRow=t=>{
 const english=bilingual(t);
 // Only what is written opens the detail screen. The title is the one link for the keyboard; these repeat it for the mouse.
 const open=inner=>`<a class="word-link" tabindex="-1" href="#/term/${encodeURIComponent(t.id)}">${inner}</a>`;
 return `<li class="word-row"><div class="word-text">${open(tags(t))}<h3 class="word-term"><a href="#/term/${encodeURIComponent(t.id)}">${e(t.term)}</a></h3>${english?`<p class="english">${open(e(english))}</p>`:''}<p class="preserve">${open(e(plain(t.definition)))}</p><audio class="term-audio" controls preload="none" hidden data-src="./audio/${encodeURIComponent(t.id)}.mp3" aria-label="${e(t.term)} 듣기"></audio></div>${checkButton(t)}</li>`;
};
// A list filter: a Carbon dropdown (a field with a chevron that opens a list of options).
const filterChevron='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 11 3 6l.7-.7L8 9.6l4.3-4.3.7.7z"/></svg>';
// The name of a filter is for screen readers only; what is chosen says which filter it is.
const filterMarkup=(key,label,values,now,shown=value=>value)=>`<div class="word-filter"><span class="sr-only" id="filter-${key}-label">${label}</span><div class="cds-dropdown" data-filter="${key}"><button type="button" class="cds-dropdown-field" id="filter-${key}" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="filter-${key}-list" aria-labelledby="filter-${key}-label filter-${key}"><span>${e(shown(now))}</span>${filterChevron}</button><ul class="cds-dropdown-list" id="filter-${key}-list" role="listbox" aria-labelledby="filter-${key}-label" hidden>${values.map((value,i)=>`<li role="option" id="filter-${key}-${i}" data-value="${e(value)}" aria-selected="${value===now}">${e(shown(value))}${value===now?checkIcon.replace('<svg','<svg class="cds-dropdown-check"'):''}</li>`).join('')}</ul></div></div>`;
function filterOpen(box,open,at){
 const field=box.querySelector('.cds-dropdown-field'),options=[...box.querySelectorAll('[role="option"]')];
 field.setAttribute('aria-expanded',String(open));box.querySelector('.cds-dropdown-list').hidden=!open;
 options.forEach(option=>option.classList.remove('is-active'));
 if(!open){field.removeAttribute('aria-activedescendant');return;}
 const active=options[Math.min(options.length-1,Math.max(0,at??options.findIndex(option=>option.getAttribute('aria-selected')==='true')))];
 active.classList.add('is-active');field.setAttribute('aria-activedescendant',active.id);
}
function filterChoose(box,value){
 const key=box.dataset.filter;
 if(key==='category')wordFilter=value;else if(key==='level')wordLevel=value;else wordSort=value;
 stopListening();showWordbook();main.querySelector(`#filter-${key}`)?.focus({preventScroll:true});
}
// An option, Enter or Space chooses; the arrow keys, Home and End move; Esc, Tab or a press elsewhere close the list.
document.addEventListener('click',ev=>{
 const box=ev.target.closest?.('[data-filter]');
 main.querySelectorAll('[data-filter]').forEach(other=>{if(other!==box)filterOpen(other,false);});
 if(!box)return;
 const option=ev.target.closest('[role="option"]');
 if(option)return filterChoose(box,option.dataset.value);
 const field=ev.target.closest('.cds-dropdown-field');
 if(field)filterOpen(box,field.getAttribute('aria-expanded')!=='true');
});
document.addEventListener('keydown',ev=>{
 const box=ev.target.matches?.('[data-filter] .cds-dropdown-field')&&ev.target.closest('[data-filter]');
 if(!box)return;
 const open=ev.target.getAttribute('aria-expanded')==='true',options=[...box.querySelectorAll('[role="option"]')],now=options.findIndex(option=>option.classList.contains('is-active')),key=ev.key;
 const to={ArrowDown:now+1,ArrowUp:now-1,Home:0,End:options.length-1}[key];
 if(key==='ArrowDown'||key==='ArrowUp'){ev.preventDefault();return filterOpen(box,true,open?to:undefined);}
 if(open&&(key==='Home'||key==='End')){ev.preventDefault();return filterOpen(box,true,to);}
 if(key==='Enter'||key===' '){
  ev.preventDefault();
  if(!open)return filterOpen(box,true);
  return filterChoose(box,options[now].dataset.value);
 }
 if(open&&(key==='Escape'||key==='Tab')){if(key==='Escape')ev.preventDefault();filterOpen(box,false);}
});
// 음성 학습: the mp3s of the words not yet marked as known, one after another, in the order of the list.
// One player is reused, so a phone lets the next file start by itself.
// A word without an mp3 is read by the browser's own (machine) voice, when it has one.
let listening=false,paused=false,listenPlayer=null,spoken=null,resumeVoice=null;
// The button: a play mark to start or go on, a pause mark while it plays.
const speakerIcon='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M17 5v22a1 1 0 0 1-1.7.7L8.600 21H4a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h4.6l6.7-6.7A1 1 0 0 1 17 5Z"/><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M21.5 11.5a6.400 6.4 0 0 1 0 9M25 8a11.3 11.3 0 0 1 0 16"/></svg>';
const pauseIcon='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 5h6v22H8zM18 5h6v22h-6z"/></svg>';
const listenInner=()=>`${listening&&!paused?pauseIcon:speakerIcon}<span>${!listening?'음성 학습':paused?'이어 듣기':'일시 중지'}</span>`;
// The one listen button, the same on the list and on a word's own screen.
const listenButton=()=>`<button type="button" class="btn primary listen-button" data-action="listen">${listenInner()}</button>`;
function paintListen(){const button=main.querySelector('[data-action="listen"]');if(button)button.innerHTML=listenInner();}
const canSpeak=()=>Boolean(window.speechSynthesis&&window.SpeechSynthesisUtterance);
const utterance=text=>Object.assign(new window.SpeechSynthesisUtterance(text),{lang:'ko-KR'});
// Everything written on the word's card: name, meaning, example and story, a sentence at a time.
// Some browsers cut off a long reading partway, so a long sentence is read in pieces too.
const pieces=text=>text.match(/.{1,80}(?=\s|$)|\S+/g)??[];
function speakWord(term,done){
 const story=TERM_STORIES[term.id]?.replaceAll('**','');
 // The subheadings written on the screen are read too, each before its text.
 const body=[plain(term.definition),term.explanation&&`회사에서 이 단어를 언제 듣거나 보게 될까요?\n${term.explanation}`,VIBE_USES[term.id]&&`${VIBE_TITLE}\n${VIBE_USES[term.id]}`,story&&`이와 관련된 재미있는 이야기\n${story}`,MEMORY_AIDS[term.id]&&`${MEMORY_TITLE}\n${PRACTICE_TITLE}\n${practiceText(term.term)}`].filter(Boolean).join('\n');
 const parts=[term.term,...body.split(/(?<=[.?!])\s+|\n+/)].flatMap(part=>pieces(part.replace(/(?<=[A-Z])\/(?=[A-Z])/g,' ').trim())).map(part=>part.trim()).filter(Boolean);
 let i=0;
 const say=()=>{
  if(!listening)return;
  resumeVoice=say;
  if(paused)return;
  if(i>=parts.length){resumeVoice=null;return done();}
  // Kept in a variable so that it is not thrown away before it ends.
  spoken=utterance(parts[i]);
  // A voice that cannot play reports an error, or an end at once. Either would run through the whole list in silence.
  const failed=()=>{stopListening();banner('이 브라우저에서는 기계 음성을 틀지 못했어요.');},began=window.performance.now();
  spoken.onend=()=>{if(window.performance.now()-began<100)return failed();i++;say();};
  spoken.onerror=failed;
  window.speechSynthesis.speak(spoken);
 };
 say();
}
function stopListening(){
 if(!listening)return;
 listening=false;paused=false;resumeVoice=null;listenPlayer.onended=listenPlayer.onerror=null;listenPlayer.pause();
 silence();paintListen();
}
function silence(){
 if(spoken){spoken.onend=spoken.onerror=null;spoken=null;window.speechSynthesis.cancel();}
}
// Pause keeps the place: the mp3 where it is, or the sentence the machine voice was reading.
function pauseListening(){
 paused=true;
 if(resumeVoice)silence();else listenPlayer.pause();
 paintListen();
}
function resumeListening(){
 paused=false;paintListen();
 if(resumeVoice)resumeVoice();else listenPlayer.play()?.catch(()=>{});
}
async function toggleListening(){
 if(listening)return paused?resumeListening():pauseListening();
 // Some phones allow a voice only if it first starts on the press itself.
 if(canSpeak())window.speechSynthesis.speak(utterance(''));
 if(!studyReady){
  try{await ensureStudyData();}
  catch(error){banner(error.message);return;}
 }
 // On a word's own screen that one word is read, marked as known or not.
 const id=location.hash.startsWith('#/term/')?decodeURIComponent(location.hash.slice('#/term/'.length)):'';
 const queue=id?terms.filter(t=>t.id===id):listed().filter(t=>state.ratings[t.id]!=='known');
 if(!queue.length){banner('들을 미암기 단어가 없어요.');return;}
 listening=true;listenPlayer??=new window.Audio();
 paintListen();
 let at=-1,heard=0;
 const next=()=>{
  if(!listening)return;
  // A word checked while listening is passed over.
  do at++;while(!id&&at<queue.length&&state.ratings[queue[at].id]==='known');
  if(at>=queue.length){stopListening();if(!heard)banner('아직 들을 수 있는 음성 파일이 없어요.');return;}
  let done=false;resumeVoice=null;
  const word=queue[at],finish=()=>{heard++;next();};
  // Both the error event and play() report a missing file, so it is handled once.
  const missing=()=>{if(done)return;done=true;if(canSpeak())speakWord(word,finish);else next();};
  listenPlayer.onended=()=>{if(!done){done=true;finish();}};
  listenPlayer.onerror=missing;
  listenPlayer.src=`./audio/${encodeURIComponent(queue[at].id)}.mp3`;
  listenPlayer.play()?.catch(error=>{
   if(error.name==='NotAllowedError'){stopListening();banner('버튼을 한 번 더 눌러 주세요.');}
   else if(error.name!=='AbortError')missing();
  });
 };
 next();
}
window.addEventListener('hashchange',()=>stopListening());
function wordbookMarkup(){
 const rows=listed();
 return `<div class="home-sections wordbook"><h1 class="sr-only" tabindex="-1">단어장</h1><section class="study-field-section" aria-labelledby="start-title"><div class="start-panel"><div class="panel-heading">${STUDY_HEADING}</div><div class="word-bar"><div class="word-filters">${filterMarkup('category','카테고리',['전체',...CATEGORIES],wordFilter,value=>value==='전체'?'전체 카테고리':value)}${filterMarkup('level','레벨',['전체','Lv1','Lv2','Lv3','Lv4','Lv5'],wordLevel,value=>value==='전체'?'전체 레벨':value)}${filterMarkup('sort','정렬 순서',Object.keys(WORD_SORTS),wordSort)}</div><div class="start-actions study-entry">${listenButton()}</div></div>${rows.length?`<ul class="word-list">${rows.map(wordRow).join('')}</ul>`:'<p class="word-empty">조건에 맞는 단어가 없어요.</p>'}</div></section></div>`;
}
// A player shows only for a word that has its mp3. The file is asked for when its row comes near the screen.
function watchAudio(){
 audioWatch?.disconnect();
 if(typeof window.IntersectionObserver!=='function')return;
 audioWatch=new window.IntersectionObserver(entries=>{for(const {isIntersecting,target} of entries){
  if(!isIntersecting)continue;
  audioWatch.unobserve(target);
  const audio=target.querySelector('.term-audio');if(!audio)continue;
  audio.addEventListener('loadedmetadata',()=>{audio.hidden=false;},{once:true});
  audio.preload='metadata';audio.src=audio.dataset.src;
 }},{rootMargin:'200px'});
 main.querySelectorAll('.word-row').forEach(row=>audioWatch.observe(row));
}
function showWordbook(){
 render(wordbookMarkup(),{wide:true});watchAudio();
}
async function rateWord(target){
 // What the button shows decides: a detail screen opened by its address has not read the saved record yet,
 // so it is read first and a press never takes off a mark that was not on screen.
 const {id,value}=target.dataset,off=target.getAttribute('aria-pressed')==='true';
 if(!studyReady){
  try{await ensureStudyData();}
  catch(error){banner(error.message);return;}
 }
 if(off){const ratings={...state.ratings};delete ratings[id];state={...state,ratings};}
 else state=rate(state,id,value);
 persist();
 // Only the button changes, so the list stays where it was scrolled.
 target.setAttribute('aria-pressed',String(!off));
}
// The guide cards of the 가이드 screen; the search screen looks through the same list.
const aiTasks=[
 ['Threads 마케팅','M4 5h16v11H9l-5 4V5M8 9h8M8 12h5','기획, 2D 디자인 업무 포함'],
 ['Instagram 마케팅','M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 7h.01','피드·릴스 기획, 이미지 제작 포함'],
 ['Youtube 마케팅','M3 5h18v14H3zM10 9l5 3-5 3z','기획, 대본, 썸네일 업무 포함'],
 ['브런치스토리 마케팅','M4 4h16v16H4zM8 8h8M8 12h8M8 16h5','글쓰기 업무 포함'],
 ['링크드인 마케팅','M4 4h16v16H4zM8 10v7M8 7h.01M12 17v-7M12 13a3 3 0 0 1 6 0v4','기획, 글쓰기, 프로필 관리 업무 포함'],
 ['이메일 마케팅','M3 5h18v14H3zM3 6l9 7 9-7','뉴스레터 기획, 작성, 발송 업무 포함'],
 ['사업 아이템 고르기','M5 3h10l4 4v14H5zM15 3v4h4M8 11h8M8 14h8M8 17h5','사업 목표, 시장 조사, 제품 기획 업무 포함'],
 ['상세 페이지 디자인','M5 3h14v18H5zM8 7h8v5H8zM8 16h8','기획, 문구, 디자인 업무 포함'],
 ['웹사이트/모바일앱 기획','M3 4h8v6H3zM13 14h8v6h-8zM7 10v4h6','요구사항, 화면 흐름, 기획서 업무 포함'],
 ['웹사이트/모바일앱 UXUI 디자인','M3 4h18v16H3zM3 9h18M7 6.5h.01M10 6.5h.01M9 13l-2 2 2 2M15 13l2 2-2 2','기획, UI 디자인, 테스트 업무 포함'],
 ['웹사이트 개발','M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16','화면 개발, 서버·데이터 개발, 배포 업무 포함'],
 ['모바일앱 개발','M7 3h10v18H7zM11 18h2','화면 개발, 데이터 저장, 스토어 배포 업무 포함'],
 ['브랜드 디자인','M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3z','로고, 브랜드 가이드, 패키지 디자인 업무 포함'],
 ['문서 디자인','M5 3h9l5 5v13H5zM14 3v5h5M8 12h8M8 16h8','포트폴리오, 사업소개서 제작 업무 포함'],
 ['이미지 제작','M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15.5 8.5h.01','상품·SNS 이미지 생성, 편집 업무 포함'],
 ['영상 제작','M3 6h13v12H3zM16 10l5-3v10l-5-3','영상 기획, 촬영, 편집 업무 포함'],
 ['프로젝트 관리 (PM)','M8 5H4v16h16V5h-4M8 3h8v4H8zM8 12h8M8 16h5','일정, 요구사항, 진행 관리 포함'],
 ['토큰 절약 방법','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v10M9 10h6M9 14h6','대화 나누기, 요청 방법, 모델 고르기 포함'],
 ['식단 관리','M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 1-3 4-3 8h3v10','식단 계획, 식사 기록 업무 포함'],
 ['운동 관리','M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12','운동 계획, 운동 기록 업무 포함']
];
const guidePages={'Threads 마케팅':'./thread-marketer.html','상세 페이지 디자인':'./detail-page-designer.html','웹사이트/모바일앱 UXUI 디자인':'./uxui-designer.html','웹사이트 개발':'./web-development.html','모바일앱 개발':'./app-development.html','프로젝트 관리 (PM)':'./project-management.html','사업 아이템 고르기':'./business-item.html','웹사이트/모바일앱 기획':'./planning.html','브랜드 디자인':'./brand-design.html','이미지 제작':'./image-production.html','문서 디자인':'./document-design.html','토큰 절약 방법':'./token-saving.html'};
function home(){
 session=null;dirty=false;editing=null;
 const studySection=studyFieldSection(true);
 const requestCard=`<li><a class="card ai-task-card ai-task-link ai-request-card" href="https://www.instagram.com/uxui_needesignlab/" aria-label="다른 가이드가 필요하다면? (인스타그램)"><span class="ai-task-icon ai-task-logo ai-request-robot" aria-hidden="true">🙂</span><h4>다른 가이드가 필요하다면?</h4><span class="ai-request-description">필요한 가이드를 인스타그램 DM으로 알려주세요.</span><span class="ai-task-open">DM으로 요청하기</span></a></li>`;
 const platformLogos={'Threads 마케팅':'threads.svg','Instagram 마케팅':'instagram.svg','Youtube 마케팅':'youtube.svg','브런치스토리 마케팅':'brunchstory.png','링크드인 마케팅':'linkedin.svg','이메일 마케팅':'gmail.svg','문서 디자인':'pdf.svg'};
 // In each group, cards that already have a step page come first; the rest keep the list order above.
 const taskGroups=[
  [FIELD_GROUPS.planning,['사업 아이템 고르기','웹사이트/모바일앱 기획','프로젝트 관리 (PM)']],
  [FIELD_GROUPS.design,['상세 페이지 디자인','웹사이트/모바일앱 UXUI 디자인','브랜드 디자인','문서 디자인','이미지 제작','영상 제작']],
  [FIELD_GROUPS.development,['웹사이트 개발','모바일앱 개발']],
  [FIELD_GROUPS.marketing,['Threads 마케팅','Instagram 마케팅','Youtube 마케팅','브런치스토리 마케팅','링크드인 마케팅','이메일 마케팅']],
  [FIELD_GROUPS.etc,['토큰 절약 방법','식단 관리','운동 관리']]
 ];
 const taskCard=([title,icon,description])=>{const href=guidePages[title],logo=platformLogos[title];return `<li>${href?`<a class="card ai-task-card ai-task-link" href="${href}">`:'<div class="card ai-task-card is-disabled" aria-disabled="true">'}<span class="ai-task-icon${logo?' ai-task-logo':''}" aria-hidden="true">${logo?`<img src="./logos/${logo}" alt="" width="28" height="28">`:`<svg viewBox="0 0 24 24"><path d="${icon}"/></svg>`}</span><h4>${e(title)}</h4><span class="ai-task-description">${e(description)}</span>${href?'<span class="ai-task-open">읽어보기</span></a>':'</div>'}</li>`;};
 // The request card closes the last group.
 const taskGroupsMarkup=taskGroups.map(([name,titles],index)=>{const tasks=aiTasks.filter(([title])=>titles.includes(title)).sort((a,b)=>Number(Boolean(guidePages[b[0]]))-Number(Boolean(guidePages[a[0]])));return `<h3 class="ai-group-title">${name}</h3><ul class="ai-task-grid">${tasks.map(taskCard).join('')}${index===taskGroups.length-1?requestCard:''}</ul>`;}).join('');
 const firstStudySection=`<section class="study-field-section" aria-labelledby="ai-guide-title"><div class="start-panel"><div class="panel-heading"><h2 id="ai-guide-title"><span aria-hidden="true">🙂 </span><strong>학습 가이드</strong></h2><p class="muted">가이드를 하나씩 따라 하며 내 AI가 특정 업무를 잘 수행하도록 세팅해요</p></div>${taskGroupsMarkup}</div></section>`;
 render(`<div class="home-sections guide-home">${firstStudySection}${studySection}<section class="home-intro" aria-labelledby="home-intro-title" hidden><h1 id="home-intro-title" tabindex="-1">AI시대 뒤처지긴 싫고 시간은 없고,<br><span>하루 단어 딱 10개씩만.</span></h1><p class="intro-copy">내 AI 비서 "피클"을 연결해 두면<br>매일 저녁 8시, 단어 퀴즈 전화가 와요. 물론 ChatGPT에게 단어 질문해달라고 해도 돼요. 단, ChatGPT는 정해진 시간에 내게 전화를 해주지는 못해요.</p><div class="store-links" aria-label="피클 앱 다운로드"><a href="https://play.google.com/store/apps/details?id=com.pickle.client" target="_blank" rel="noopener noreferrer"><img src="./google-play.svg" alt="">Google Play에서 받기 <span aria-hidden="true">↗</span></a><a href="https://apps.apple.com/kr/app/id6795790129" target="_blank" rel="noopener noreferrer"><img src="./app-store.svg" alt="">App Store에서 받기 <span aria-hidden="true">↗</span></a></div></section></div>`,{wide:true});
 main.querySelector('.intro-copy').innerHTML='10분이면 충분해요.<br>저녁 먹고 릴스 켜기 전에, 딱 한 번만 해보세요.';
 const storeLinks=main.querySelector('.store-links'),downloadLinks=storeLinks.querySelectorAll('a');
 storeLinks.setAttribute('aria-label','ChatGPT 앱 다운로드');downloadLinks[0].href='https://play.google.com/store/apps/details?id=com.openai.chatgpt';downloadLinks[1].href='https://apps.apple.com/app/openai-chatgpt/id6448311069';
 main.querySelector('.home-intro').insertAdjacentHTML('beforeend',picklePrompt());
}
function begin(mode='normal',queue){
 if(mode==='normal'){
  let cards=nextBatch(terms,state,scope);
  if(!cards.length&&eligible(terms,scope).length){state=resetScope(state,scope);persist();cards=nextBatch(terms,state,scope);}
  if(!cards.length)return empty('이 분야에 등록된 단어가 없어요.','다른 분야를 선택해보세요.');
  session={mode,scope,queue:cards,ids:cards.map(c=>c.id),index:0,back:true,ratings:{},history:[],future:[],done:false};
 }else{
  const cards=queue||unknownCards(terms,state);
  if(!cards.length)return empty('모르는 단어가 아직 없어요.','학습 중 몰라요로 표시한 카드를 여기서 다시 만날 수 있어요.');
  if(mode==='page'&&!cards.length)return empty('이 페이지의 단어를 찾지 못했어요.','단어 목록이 바뀌었을 수 있어요. 홈에서 다른 단어를 학습해보세요.');
  session={mode,scope:'전체',remaining:cards.slice(10),queue:cards.slice(0,10),index:0,back:true,ratings:{},history:[],future:[],done:false};
 }
 track('study_started',{mode:session.mode,category:session.scope,card_count:session.queue.length});
 study();
}
function empty(title,description){session=null;render(`<section class="empty-state"><span class="eyebrow">가볍게, 다시 시작</span><h1 tabindex="-1">${e(title)}</h1><p>${e(description)}</p>${button('학습하러 가기','home')}</section>`);}
function study(){
 const s=session;if(!s)return home();const term=s.queue[s.index];if(!term)return finish();
 if(s.timerIndex!==s.index){s.timerIndex=s.index;s.timerStartedAt=Date.now();}
 const elapsed=Math.min(RECALL_LIMIT_MS,Date.now()-s.timerStartedAt),elapsedSeconds=Math.min(10,Math.floor(elapsed/RECALL_LIMIT_MS*10));
 const english=bilingual(term);const name=s.mode==='normal'?s.scope+' 단어 학습 중':s.mode==='page'?'이 페이지 단어 학습 중':'모르는 단어 복습';
 render(`<section class="study-shell study-session is-back"><div class="study-toolbar"><div class="study-position"><span class="session-name">${e(name)}</span><span class="numeric">${s.index+1} <span class="muted">/ ${s.queue.length}</span></span></div><div class="recall-clock"><div class="progress recall-timer" role="progressbar" aria-label="뜻을 떠올린 경과 시간" aria-valuenow="${elapsedSeconds}" aria-valuemin="0" aria-valuemax="10" aria-valuetext="10초 중 ${elapsedSeconds}초 경과"><span style="width:${(1-elapsed/RECALL_LIMIT_MS)*100}%"></span></div><span class="timer-text numeric">${elapsedSeconds} / 10초</span></div></div><article class="flashcard back" tabindex="0" aria-label="학습 카드">${tags(term)}<div class="term-heading"><p class="eyebrow">뜻을 확인해보세요</p><h1 tabindex="-1">${e(term.term)}</h1>${english?`<p class="english">${e(english)}</p>`:''}${audioBlock(term)}</div>${s.back?`${referenceMedia(term)}<div class="definition">${prose(term.definition,QA_TABLES[term.id])}${lookBlock(term)}${exampleBlock(term)}${vibeBlock(term)}${comparisonBlock(term)}${storyBlock(term)}${memoryBlock(term)}${term.sources.length?`<details class="references"><summary>참고 자료</summary>${term.sources.map(src=>`<a href="${e(src.url)}" target="_blank" rel="noopener noreferrer">${e(src.title)} ↗</a>`).join('')}</details>`:''}</div>`:``}</article><div class="rating-dock"><div class="rating-buttons">${button('몰라요','unknown','secondary')}${button('알아요','known','primary')}</div></div><div class="card-footer">${button('학습 종료','exit','text-button')}</div></section>`,{wide:true});
 const stepNumber=main.querySelector('.study-position>.numeric');
 stepNumber?.insertAdjacentHTML('beforebegin',`<button class="study-step study-previous" type="button" data-action="undo-rating" aria-label="이전 카드로 돌아가기"${s.history.length?'':' disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>`);
 stepNumber?.insertAdjacentHTML('afterend',`<button class="study-step study-next" type="button" data-action="redo-rating" aria-label="다음 카드로 다시 이동하기"${s.future.length?'':' disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>`);
 if(s.back){
  const relations=relationBlock(term.synonyms,'유의어')+relationBlock(term.antonyms,'반의어'),references=main.querySelector('.references'),definition=main.querySelector('.definition');
  if(relations)(references||definition).insertAdjacentHTML(references?'beforebegin':'beforeend',relations);
 }
 startRecallTimer(s,s.index);
}
// A word whose mp3 is not there (yet) shows no player.
main.addEventListener('error',ev=>{if(ev.target.matches?.('.term-audio'))ev.target.remove();},true);
let swipe=null,suppressFlip=false;
const mobileSwipeEnabled=()=>window.matchMedia('(max-width: 760px)').matches;
function resetSwipe(card){if(card){card.style.transform='';card.style.opacity='';card.classList.remove('is-swiping');}swipe=null;}
main.addEventListener('pointerdown',ev=>{
 const card=ev.target.closest('.flashcard');
 if(!card||!mobileSwipeEnabled()||busy||ev.button!==0||ev.target.closest('a,button,input,textarea,select,summary,details,.preserve'))return;
 swipe={card,pointerId:ev.pointerId,startX:ev.clientX,startY:ev.clientY,dx:0,dragging:false};card.setPointerCapture?.(ev.pointerId);
});
main.addEventListener('pointermove',ev=>{
 if(!swipe||ev.pointerId!==swipe.pointerId)return;
 const dx=ev.clientX-swipe.startX,dy=ev.clientY-swipe.startY;
 if(!swipe.dragging&&Math.abs(dx)<8)return;
 if(!swipe.dragging&&Math.abs(dx)<=Math.abs(dy)){resetSwipe(swipe.card);return;}
 swipe.dragging=true;swipe.dx=dx;ev.preventDefault();swipe.card.classList.add('is-swiping');swipe.card.style.transform=`translateX(${dx}px) rotate(${dx/35}deg)`;swipe.card.style.opacity=String(Math.max(.55,1-Math.abs(dx)/600));
});
main.addEventListener('pointerup',ev=>{
 if(!swipe||ev.pointerId!==swipe.pointerId)return;
 const {card,dx,dragging}=swipe,threshold=Math.min(110,Math.max(72,card.getBoundingClientRect().width*.2));swipe=null;card.releasePointerCapture?.(ev.pointerId);
 if(!dragging){resetSwipe(card);return;}
 suppressFlip=true;window.setTimeout(()=>{suppressFlip=false;},300);
 if(Math.abs(dx)>=threshold){card.classList.remove('is-swiping');evaluate(dx>0?'known':'unknown',dx);return;}
 if(card.animate)card.animate([{transform:`translateX(${dx}px) rotate(${dx/35}deg)`,opacity:card.style.opacity||1},{transform:'translateX(0) rotate(0)',opacity:1}],{duration:180,easing:'ease-out'}).finished.finally(()=>resetSwipe(card));
 else resetSwipe(card);
});
main.addEventListener('pointercancel',()=>resetSwipe(swipe?.card));
async function evaluate(value,fromX=0){
 if(busy||!session||session.done)return;
 busy=true;
 const active=session,term=active.queue[active.index],card=main.querySelector('.flashcard');
 active.future=[];active.history.push({index:active.index,id:term.id,previous:state.ratings[term.id],value});
 state=rate(state,term.id,value);active.ratings[term.id]=value;persist();
 let advanced=false;
 const advance=()=>{
  if(advanced||session!==active)return false;
  advanced=true;active.index++;active.back=true;
  if(active.index===active.queue.length)finish();else study();
  return true;
 };
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{
  if(reduced||!card?.animate){advance();return;}
  card.setAttribute('aria-busy','true');
  const direction=value==='known'?1:-1;
  await card.animate([
   {transform:`translateX(${fromX}px)`,opacity:1},
   {transform:`translateX(${direction*110}%)`,opacity:0}
  ],{duration:240,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'}).finished;
  if(!advance())return;
  const next=main.querySelector('.flashcard')||main.querySelector('.complete-panel');
  if(!next)return;
  next.setAttribute('aria-busy','true');
  await next.animate([
   {transform:'translateY(100%)',opacity:0},
   {transform:'translateY(0)',opacity:1}
  ],{duration:280,easing:'cubic-bezier(.16,1,.3,1)'}).finished;
  if(session===active&&next.isConnected){
   next.removeAttribute('aria-busy');
   next.querySelector('h1')?.focus({preventScroll:true});
  }
 }catch{
  if(session===active){
   if(!advanced)advance();
   else if(active.done)finish();
   else study();
  }
 }finally{busy=false;}
}
function undoRating(){
 if(busy||!session||session.done)return;
 const active=session,entry=active.history.pop();if(!entry)return;
 active.future.push(entry);
 const ratings={...state.ratings};
 if(entry.previous===undefined)delete ratings[entry.id];else ratings[entry.id]=entry.previous;
 state={...state,ratings};delete active.ratings[entry.id];
 active.index=entry.index;active.back=true;
 persist();study();
}
function redoRating(){
 if(busy||!session||session.done)return;
 const active=session,entry=active.future.pop();if(!entry)return;
 state=rate(state,entry.id,entry.value);active.ratings[entry.id]=entry.value;active.history.push(entry);
 active.index=entry.index+1;active.back=true;
 persist();if(active.index===active.queue.length)finish();else study();
}
function finish(){
 // finish() can run again for the same session, to redraw it after an interrupted animation.
 const s=session,first=!s.done;s.done=true;
 if(s.mode==='normal'){state=completeBatch(state,s.scope,s.ids);persist();}
 const unknown=s.queue.filter(t=>s.ratings[t.id]==='unknown'),known=s.queue.length-unknown.length;
 if(first)track('study_completed',{mode:s.mode,category:s.scope,card_count:s.queue.length,unknown_count:unknown.length});
 const next=s.mode==='normal'?nextBatch(terms,state,s.scope):s.remaining;
 const allDone=s.mode==='normal'&&!next.length;
 const completedScope=s.scope==='전체'?'전체 단어':`${HOME_CATEGORY_LABELS[s.scope]||s.scope} 관련 단어`;
 render(`<section class="complete-panel"><img class="completion-image" src="./boongeoppang-complete.png" alt="완성된 붕어빵"><h1 tabindex="-1">${allDone?`${e(completedScope)}를 모두 학습했어요.`:'이번 학습을 마쳤어요.'}</h1><p class="muted">조금 더 익숙해진 단어가 생겼네요.</p><div class="result-stats"><div><span>학습한 카드</span><strong>${s.queue.length}<small>장</small></strong></div><div><span>알아요</span><strong>${known}<small>장</small></strong></div><div><span>몰라요</span><strong>${unknown.length}<small>장</small></strong></div></div><div class="complete-actions">${unknown.length?button(`틀린 단어 복습 ${arrow}`,'review-session',next.length||allDone?'secondary':'primary'):'<p class="muted">이번에 모른다고 표시한 단어가 없어요.</p>'}${next.length?button(`${next.length<10?'남은 '+next.length+'장':'다음 10장'} 학습 ${arrow}`,'next'):allDone?button('처음부터 다시 학습','restart'):''}${button('처음으로','to-study','text-button')}</div></section>`);
}
// Every wait that is not a button says more after 8 seconds and offers a reload after 20.
function watchWait(status){
 return watchSlowLoad({status,
  onSlow:()=>{(status.querySelector('.loading-text')||status).textContent='조금 오래 걸리고 있어요.';},
  onStuck:()=>status.insertAdjacentHTML('afterend',`<div class="start-actions">${button('다시 시도','reload','primary')}</div>`)});
}
// A pressed button shows that it is working and cannot be pressed again.
function setBusy(control,on){control.disabled=on;if(on)control.setAttribute('aria-busy','true');else control.removeAttribute('aria-busy');}
function checkingLogin(){
 render(`<div class="loading" role="status">${loadingMarkup('로그인 상태를 확인하는 중이에요.')}</div>`);
 watchWait(main.querySelector('.loading'));
}
async function userAccount(){
 session=null;dirty=false;
 if(!configured){render(`<section class="admin-login"><h1 tabindex="-1">로그인</h1><p>로그인 연결을 준비 중이에요.</p></section>`);return;}
 checkingLogin();
 try{
  const user=await currentUser();activeUser=user;
  // Everyone lands on 마이 페이지 after logging in. The admin also gets the way into 단어 관리 (#/admin) there.
  const isAdmin=Boolean(user&&await currentAdmin());
  setHeaderUser(user,isAdmin);
  if(user&&!studyReady)await ensureStudyData();
  if(user){
   const known=Object.values(state.ratings).filter(value=>value==='known').length,unknown=Object.values(state.ratings).filter(value=>value==='unknown').length;
   render(`<section class="admin-login account-page"><h1 tabindex="-1">마이 페이지</h1><p>${e(user.email||'')}</p><div class="account-stats"><div><span>학습한 단어</span><strong>${known+unknown}</strong></div><div><span>알아요</span><strong>${known}</strong></div><div><span>몰라요</span><strong>${unknown}</strong></div></div>${isAdmin?'<a class="btn primary" href="#/admin">단어 관리</a>':''}${button('비밀번호 변경 메일 받기','password-change','secondary')}${button('로그아웃','user-logout','secondary')}${button('계정 삭제 요청','show-delete-request','text-button')}</section>`);return;
  }
  render(`<section class="admin-login user-login"><p class="eyebrow">승인된 사용자 전용</p><h1 tabindex="-1">로그인</h1><p>관리자가 미리 등록한 이메일만 이용할 수 있어요.</p><form id="user-login-form"><label>이메일<input name="email" type="email" autocomplete="username" required></label><label>비밀번호<input name="password" type="password" autocomplete="current-password" minlength="6" required></label><div id="login-error" role="alert"></div><button class="btn primary" type="submit">로그인</button><button class="btn text-button" type="button" data-action="password-setup">최초 비밀번호 설정·재설정</button></form>${button('Google 계정으로 로그인','login','secondary')}</section>`);
 }catch(err){render(`<section class="empty-state"><h1 tabindex="-1">로그인을 준비하지 못했어요.</h1><p>${e(err.message)}</p>${button('다시 시도','user-account')}</section>`);}
}
// #/admin is admin mode. Anyone who is not the logged-in admin is sent to the one 로그인 screen.
async function admin(){
 session=null;
 if(!configured){history.replaceState(null,'','#/login');return userAccount();}
 checkingLogin();
 try{const user=await currentAdmin();if(user){setHeaderUser(user,true);await ensureCatalog();return adminList();}history.replaceState(null,'','#/login');return userAccount();}catch(err){render(`<section class="empty-state"><h1 tabindex="-1">로그인을 준비하지 못했어요.</h1><p>${e(err.message)}</p>${button('다시 시도','admin')}</section>`);}
}
function adminList(){
 editing=null;dirty=false;
 render(`<section class="admin-shell"><div class="admin-heading"><div><p class="eyebrow">운영자</p><h1 tabindex="-1">단어 관리</h1></div>${button('로그아웃','logout','text-button')}</div><div class="admin-tools"><label class="sr-only" for="term-search">단어명 검색</label><input id="term-search" type="search" placeholder="단어명 또는 영문 검색" value="${e(search)}">${button('단어 추가 +','add')}</div><div id="admin-error" role="alert"></div><p class="muted" id="result-count"></p><div id="term-list"></div>${!terms.length?button('초기 단어 239개 등록','seed','secondary'):''}</section>`);filterList();
}
function filterList(){
 const found=terms.filter(t=>(t.term+' '+t.englishTerm).toLocaleLowerCase().includes(search.toLocaleLowerCase()));
 const list=main.querySelector('#term-list');if(!list)return;
 main.querySelector('#result-count').textContent=`총 ${found.length}개`;
 list.innerHTML=found.length?found.map(t=>`<div class="admin-term"><div><strong>${e(t.term)}</strong>${bilingual(t)?`<span class="english">${e(t.englishTerm)}</span>`:''}${tags(t)}</div>${button('수정','edit','secondary',`data-id="${e(t.id)}"`)}</div>`).join(''):'<p class="empty-copy">검색 결과가 없어요. 다른 단어로 찾아보세요.</p>';
}
function editor(term){
 editing=term||null;dirty=false;const t=term||{term:'',englishTerm:'',imageUrl:'',definition:'',explanation:'',synonyms:'',antonyms:'',categories:[],importance:3,sources:[]};
 render(`<section class="admin-shell editor"><p class="eyebrow">단어 관리</p><h1 tabindex="-1">${term?'단어 수정':'새 단어 추가'}</h1><form id="term-form"><label>단어명 <span class="required">필수</span><input name="term" value="${e(t.term)}" maxlength="200" required></label><label>영문·약어 <span class="optional">선택</span><input name="englishTerm" value="${e(t.englishTerm)}" maxlength="500"></label><label>참고 이미지 URL <span class="optional">선택</span><input name="imageUrl" type="url" value="${e(t.imageUrl)}" maxlength="2000" placeholder="https://"></label><fieldset><legend>분야 <span class="required">하나 이상 선택</span></legend><div class="check-grid">${CATEGORIES.map(c=>`<label><input type="checkbox" name="categories" value="${e(c)}" ${t.categories.includes(c)?'checked':''}>${e(c)}</label>`).join('')}</div><p class="field-error" id="category-error" aria-live="polite"></p></fieldset><label>언급량 <span class="required">회의·프로젝트 문서 기준 1~5점</span><input name="importance" type="number" min="1" max="5" step="1" value="${t.importance}" required></label>${[['definition','뜻','필수'],['explanation','업무 관련 예시','선택']].map(([name,label,req])=>`<label>${label} <span class="${req==='필수'?'required':'optional'}">${req}</span><textarea name="${name}" maxlength="20000" rows="${name==='definition'?6:4}" ${req==='필수'?'required':''}>${e(t[name])}</textarea></label>`).join('')}<label>참고 출처 <span class="optional">선택 · 한 줄에 URL 하나</span><textarea name="sources" rows="3">${e(t.sources.map(s=>s.url).join('\n'))}</textarea></label><div id="form-error" role="alert"></div><div class="form-actions"><button type="submit" class="btn primary">저장</button>${button('취소','cancel','secondary')}</div>${term?`<div class="delete-area">${button('이 단어 삭제','delete','danger')}</div>`:''}</form></section>`);
 const sourcesField=main.querySelector('textarea[name="sources"]').closest('label');
 sourcesField.insertAdjacentHTML('beforebegin',`<label>유의어 <span class="optional">선택</span><textarea name="synonyms" maxlength="5000" rows="3">${e(t.synonyms)}</textarea></label><label>반의어 <span class="optional">선택</span><textarea name="antonyms" maxlength="5000" rows="3">${e(t.antonyms)}</textarea></label>`);
}
function canLeave(){return !dirty||confirm('저장하지 않은 내용이 있어요. 변경 내용을 버리고 나갈까요?');}
async function saveForm(form){
 if(busy)return;const values=new FormData(form),categories=values.getAll('categories');
 const categoryError=form.querySelector('#category-error');categoryError.textContent='';if(!categories.length){categoryError.textContent='분야를 하나 이상 선택해주세요.';form.querySelector('[name=categories]').focus();return;}
 const sources=String(values.get('sources')).split('\n').map(x=>x.trim()).filter(Boolean);
 if(sources.some(url=>!/^https?:\/\//i.test(url))){form.querySelector('#form-error').textContent='참고 출처는 https:// 또는 http://로 시작하는 URL을 입력해주세요.';return;}
 let sourceObjects;try{sourceObjects=sources.map(url=>({title:new URL(url).hostname,url}));}catch{form.querySelector('#form-error').textContent='참고 출처의 URL 형식을 확인해주세요.';return;}
 const value={id:editing?.id||'term-'+crypto.randomUUID(),...Object.fromEntries(['term','englishTerm','imageUrl','definition','explanation','synonyms','antonyms'].map(key=>[key,values.get(key)])),example:'',categories,importance:Number(values.get('importance')),sources:sourceObjects};
 busy=true;const submit=form.querySelector('[type=submit]');setBusy(submit,true);submit.textContent='저장 중…';form.querySelector('#form-error').textContent='';
 try{await writeTerm(value,editing);dirty=false;terms=await loadCatalog();adminList();message('단어를 저장했어요.');}catch(err){form.querySelector('#form-error').textContent=err.message;}finally{busy=false;if(submit.isConnected){setBusy(submit,false);submit.textContent='저장';}}
}
async function startStudyOnDemand(target,mode='normal'){
 if(!studyReady){
  target.disabled=true;target.setAttribute('aria-busy','true');
  const status=target.closest('.study-entry')?.querySelector('.study-load-status');
  if(status){status.hidden=false;status.innerHTML=loadingMarkup('단어를 불러오는 중이에요.');}
  try{await ensureStudyData();}
  catch(error){if(target.isConnected){if(status)status.textContent=error.message;else banner(error.message);}return;}
  finally{target.disabled=false;target.removeAttribute('aria-busy');}
  if(!target.isConnected)return;
  if(status)status.hidden=true;
 }
 begin(mode);
}
main.addEventListener('change',ev=>{if(ev.target.closest('#term-form'))dirty=true;});
main.addEventListener('input',ev=>{if(ev.target.id==='term-search'){search=ev.target.value;filterList();}if(ev.target.closest('#term-form'))dirty=true;});
main.addEventListener('submit',async ev=>{
 if(ev.target.id==='term-form'){ev.preventDefault();saveForm(ev.target);return;}
 if(ev.target.id==='user-login-form'){
  ev.preventDefault();if(busy)return;const form=ev.target,error=form.querySelector('#login-error'),submit=form.querySelector('[type=submit]');
  busy=true;setBusy(submit,true);error.textContent='';
   try{await userLogin(form.elements.email.value,form.elements.password.value);activeUser=await currentUser();const saved=await loadStudyState();if(saved)state=saved;else await saveStudyState(state);await userAccount();}
  catch(err){error.textContent=err.code==='auth/invalid-credential'?'이메일 또는 비밀번호를 확인해주세요.':err.message;}
  finally{busy=false;if(submit.isConnected)setBusy(submit,false);}
 }
});
main.addEventListener('click',async ev=>{
 if(ev.target.matches('.pickle-prompt-dialog')){ev.target.close();return;}
 if(ev.target.closest('.term-back a'))backLink=true;
 const target=ev.target.closest('[data-action]');
 if(!target){
  const card=ev.target.closest('.flashcard');
  suppressFlip=false;
  return;
 }
 if(target.disabled)return;const action=target.dataset.action;
  if(['known','unknown'].includes(action))return evaluate(action);
 if(busy&&action!=='exit')return;
 switch(action){
  case 'home':if(canLeave()){dirty=false;if(location.hash!=='#/')location.hash='#/';else home();}break;
   case 'show-pickle-prompt':main.querySelector('.pickle-prompt-dialog')?.showModal();break;
   case 'copy-pickle-prompt':await copyPicklePrompt(target);break;
   case 'close-pickle-prompt':target.closest('dialog')?.close();break;
   case 'start':scope=target.dataset.category||scope;await startStudyOnDemand(target);break;
   case 'review':await startStudyOnDemand(target,'review');break;
   case 'word-rate':rateWord(target);break;
   case 'listen':await toggleListening();break;
  case 'undo-rating':undoRating();break;
  case 'redo-rating':redoRating();break;
  case 'to-study':session=null;if(location.hash!=='#/study')location.hash='#/study';else await openStudy();break;
  case 'exit':session=null;if(location.hash==='#/study')await openStudy();else home();break;
  case 'next':{const s=session;if(s.mode==='normal')begin();else begin(s.mode==='page'?'page':'review',s.remaining);break;}
  case 'restart':state=resetScope(state,scope);persist();begin();break;
  case 'review-session':begin('review',session.queue.filter(t=>session.ratings[t.id]==='unknown'));break;
  case 'retry':route();break;
  case 'reload':location.reload();break;
  case 'admin':await admin();break;
   case 'user-account':await userAccount();break;
   case 'user-logout':setBusy(target,true);await userLogout();activeUser=null;state=emptyState();setHeaderUser(null);await userAccount();break;
   case 'password-change':{
    const user=await currentUser();if(!user)break;
    setBusy(target,true);try{await requestPasswordSetup(user.email);message('비밀번호 변경 메일을 보냈어요.');}catch(err){banner(err.message);}finally{setBusy(target,false);}break;
   }
   case 'show-delete-request':render(`<section class="admin-login delete-request"><p class="eyebrow">계정 삭제</p><h1 tabindex="-1">계정 삭제를 요청할까요?</h1><div class="delete-warning"><p>요청을 확인하고 삭제하기까지 약 1일이 소요될 수 있어요.</p><p>계정이 삭제되면 암기 기록을 포함한 모든 학습 기록은 다시 복구할 수 없어요.</p></div>${button('삭제 요청 보내기','confirm-account-delete','danger')}${button('취소','user-account','secondary')}</section>`);break;
   case 'confirm-account-delete':
    busy=true;setBusy(target,true);
    try{await requestAccountDeletion();render(`<section class="admin-login"><p class="eyebrow">요청 완료</p><h1 tabindex="-1">삭제 요청을 보냈어요.</h1><p>관리자가 확인한 뒤 약 1일 이내에 처리할게요.<br>삭제가 완료되면 암기 기록은 복구할 수 없어요.</p>${button('마이페이지로','user-account','secondary')}</section>`);}
    catch(err){banner(err.code==='permission-denied'?'이미 삭제 요청을 보냈거나 요청을 저장할 수 없어요.':err.message);setBusy(target,false);}
    finally{busy=false;}break;
   case 'password-setup':{
    const form=target.closest('form'),email=form.elements.email,error=form.querySelector('#login-error');
    if(!email.reportValidity())break;
    busy=true;setBusy(target,true);error.textContent='';
    try{await requestPasswordSetup(email.value);error.textContent='비밀번호 설정 메일을 보냈어요. 메일함을 확인해주세요.';}
    catch(err){error.textContent=err.code==='auth/invalid-email'?'이메일 주소를 확인해주세요.':err.message;}
    finally{busy=false;setBusy(target,false);}
    break;
   }
  case 'login':busy=true;setBusy(target,true);try{await login();studyReady=false;studyPromise=null;await userAccount();}catch(err){const error=main.querySelector('#login-error,#admin-error');if(error)error.textContent=err.code==='auth/popup-closed-by-user'?'로그인을 취소했어요. 다시 시도할 수 있어요.':err.message;}finally{busy=false;setBusy(target,false);}break;
  case 'logout':if(canLeave()){setBusy(target,true);await logout();dirty=false;activeUser=null;state=emptyState();setHeaderUser(null);history.replaceState(null,'','#/login');await userAccount();}break;
  case 'add':editor();break;
  case 'edit':editor(terms.find(t=>t.id===target.dataset.id));break;
  case 'cancel':if(canLeave())adminList();break;
  case 'delete':if(confirm(`‘${editing.term}’ 단어를 삭제할까요? 삭제 후에는 되돌릴 수 없어요.`)){busy=true;setBusy(target,true);try{await deleteTerm(editing);dirty=false;terms=await loadCatalog();adminList();message('단어를 삭제했어요.');}catch(err){main.querySelector('#form-error').textContent=err.message;}finally{busy=false;setBusy(target,false);}}break;
  case 'seed':if(confirm('검토한 초기 단어 239개를 이 프로젝트에 등록할까요?')){busy=true;setBusy(target,true);try{await seedCatalog();terms=await loadCatalog();adminList();message('초기 단어를 등록했어요.');}catch(err){main.querySelector('#admin-error').textContent=err.message;}finally{busy=false;setBusy(target,false);}}break;
 }
});
window.addEventListener('beforeunload',ev=>{if(dirty){ev.preventDefault();ev.returnValue='';}});
// Step pages link here with the ids of the terms they mention, in reading order: #/study/terms/id1,id2,...
const PAGE_STUDY_PREFIX='#/study/terms/';
async function openPageStudy(){
 const requestedHash=location.hash;
 const ids=[...new Set(decodeURIComponent(requestedHash.slice(PAGE_STUDY_PREFIX.length)).split(',').map(id=>id.trim()).filter(Boolean))];
 render(`<section class="study-entry"><h1 class="sr-only" tabindex="-1">이 페이지 단어 학습</h1><div class="study-load-status" role="status"></div></section>`);
 const status=main.querySelector('.study-load-status');status.innerHTML=loadingMarkup('단어를 불러오는 중이에요.');
 const stopWatching=watchWait(status);
 try{await ensureStudyData();}
 catch(error){if(location.hash===requestedHash){status.textContent=error.message;main.querySelector('.study-entry .start-actions')?.remove();main.querySelector('.study-entry').insertAdjacentHTML('beforeend',button('다시 시도','retry','primary'));}return;}
 finally{stopWatching();}
 if(location.hash!==requestedHash)return;
 const byId=new Map(terms.map(term=>[term.id,term]));
 begin('page',ids.map(id=>byId.get(id)).filter(Boolean));
}
// 단어장 (#/study): load the words, then show the category screen. 학습 시작 / 틀린 단어 복습 start the cards.
async function openStudy(){
 session=null;dirty=false;
 const requestedHash=location.hash;
 render(`<div class="home-sections wordbook study-entry"><h1 class="sr-only" tabindex="-1">단어장</h1><section class="study-field-section"><div class="start-panel"><div class="panel-heading">${STUDY_HEADING}</div><div class="study-load-status" role="status"><span class="sr-only">단어를 불러오는 중이에요.</span></div>${skeletonWordsMarkup(6)}</div></section></div>`,{wide:true});
 const status=main.querySelector('.study-load-status');
 const stopWatching=watchWait(status);
 try{await ensureStudyData();}
 catch(error){if(location.hash===requestedHash){status.textContent=error.message;main.querySelector('.skeleton-grid')?.remove();main.querySelector('.study-entry .start-actions')?.remove();status.insertAdjacentHTML('afterend',`<div class="start-actions">${button('다시 시도','retry','primary')}</div>`);}return;}
 finally{stopWatching();}
 if(location.hash!==requestedHash)return;
 showWordbook();
}
async function openTerm(){
 const requestedHash=location.hash;
 session=null;
 render(`<section class="study-shell term-detail"><h1 class="sr-only" tabindex="-1">단어를 불러오고 있어요</h1><div class="study-load-status" role="status"></div>${skeletonTermMarkup()}</section>`,{wide:true});
 const stopWatching=watchWait(main.querySelector('.study-load-status'));
 try{
  const id=decodeURIComponent(requestedHash.slice('#/term/'.length));
  await ensureCatalog();
  if(location.hash!==requestedHash)return;
  const term=terms.find(item=>item.id===id);
  if(!term)return empty('이 단어를 찾을 수 없어요.','삭제되었거나 링크가 변경되었을 수 있어요.');
  const english=bilingual(term);
  render(`<section class="study-shell term-detail"><div class="term-back"><a href="#/study"><span aria-hidden="true">← </span>단어목록으로 돌아가기</a></div><article class="flashcard back">${tags(term).replace(/<\/div>$/,`<div class="term-actions">${listenButton()}${checkButton(term,'암기 완료')}${shareButton(term)}</div></div>`)}<div class="term-heading"><p class="eyebrow">단어 뜻</p><h1 tabindex="-1">${e(term.term)}</h1>${english?`<p class="english">${e(english)}</p>`:''}</div>${referenceMedia(term)}<div class="definition">${prose(term.definition,QA_TABLES[term.id])}${lookBlock(term)}${exampleBlock(term)}${vibeBlock(term)}${comparisonBlock(term)}${storyBlock(term)}${memoryBlock(term)}${relationBlock(term.synonyms,'비슷한 말')}${relationBlock(term.antonyms,'반대말')}${referenceBlock(term)}${feedbackBlock(term)}${relatedBlock(term)}</div></article></section>`,{wide:true});
  linkTerms(main.querySelector('.term-detail .definition'),terms,term.id);
 }catch{
  if(location.hash===requestedHash)render(`<section class="empty-state"><h1 tabindex="-1">단어를 불러오지 못했어요.</h1><p>잠시 후 다시 시도해주세요.</p>${button('다시 시도','retry')}</section>`);
 }finally{stopWatching();}
}
// Search results, on a screen of their own (docs/prd.md 6장 ‘검색창 정책’).
function searchScreen(){
 session=null;dirty=false;
 const {query,from}=parseSearch(location.hash);
 // amp-mask: the heading and rows repeat what was typed, so a recording must not show them.
 render(`<div class="home-sections search amp-mask" data-amp-mask><section class="study-field-section" aria-labelledby="search-title"><div class="start-panel"><div class="panel-heading"><h1 id="search-title" tabindex="-1">‘${e(query)}’ 검색 결과</h1></div></div></section></div>`,{wide:true});
 const field=document.querySelector('#home-term-search');if(field)field.value=query;
 if(!query)return;
 const guides=aiTasks.map(([title,,description])=>({title,description,href:guidePages[title]}));
 mountSearch({root:main.querySelector('.search .start-panel'),window,query,from,guides,getTerms:()=>catalogReady?terms:null,loadTerms:async()=>{await ensureCatalog();return terms;},e,bilingual,
  termText:term=>[plain(term.definition),term.explanation,term.example,VIBE_USES[term.id],TERM_STORIES[term.id]].filter(Boolean).join(' '),
  loadGuideText:async()=>{const reply=await fetch('./guide-text.json');if(!reply.ok)throw new Error('guide text');return reply.json();}});
}
// The goal screen is one screen per class: my card first, my classmates' cards after it.
// ‘#/goal/<class>/<n>’, from a search result, opens that class at that teammate’s card.
function goal(){const [,team,member]=location.hash.match(/^#\/goal\/([^/]+)\/(\d+)$/)||[];session=null;dirty=false;render(`<div class="home-sections goal"><h1 class="sr-only" tabindex="-1">학습 현황</h1><section class="study-field-section" aria-labelledby="menu-page-title"><div class="start-panel"></div></section></div>`,{wide:true});mountGoalBoard(main.querySelector('.goal .start-panel'),window,team?{open:{team:decodeURIComponent(team),member}}:undefined);}
// 자료실: the board in library.js.
function library(){session=null;dirty=false;render(libraryMarkup(e),{wide:true});}
function route(){
 // 학습 가이드 (#/) is the first screen while 학습 현황 is put away.
 if(!location.hash)history.replaceState(null,'','#/');
 if(location.hash==='#/goal'||location.hash.startsWith('#/goal/'))return goal();if(location.hash.startsWith('#/search'))return searchScreen();if(location.hash.startsWith('#/term/'))return openTerm();if(location.hash.startsWith(PAGE_STUDY_PREFIX))return openPageStudy();if(location.hash==='#/study')return openStudy();if(location.hash.startsWith('#/admin'))return admin();if(location.hash==='#/library')return library();if(location.hash.startsWith('#/login'))return userAccount();return home();}
window.addEventListener('hashchange',()=>{if(dirty&&!canLeave()){history.replaceState(null,'','#/admin');return;}dirty=false;route();});
document.addEventListener('click',ev=>{
 const link=ev.target.closest('a[href]');
 if(!link||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||link.target==='_blank'||link.hasAttribute('download'))return;
 const destination=new URL(link.href,location.href);
 const homeControl=link.matches('.site-header .brand');
  if(!homeControl&&(destination.origin!==location.origin||destination.pathname!==location.pathname||!['#/','#/admin','#/login'].includes(destination.hash)))return;
 const route=homeControl?'#/':destination.hash;
 // Explicitly handle application navigation, even when a host intercepts the
 // anchor default action or rewrites its href to an absolute same-site URL.
 ev.preventDefault();
 if(dirty&&!canLeave())return;
 dirty=false;
 if(location.hash!==route)history.pushState(null,'',route);
  route==='#/goal'?goal():route==='#/admin'?admin():route==='#/login'?userAccount():home();
},true);
window.addEventListener('popstate',()=>{
 if(dirty&&!canLeave())return;
 dirty=false;route();
});

initHeader({document,window,navigate:hash=>{window.location.hash=hash;},loadAccount:async()=>{if(!configured)return null;const user=await currentUser();return user?{photoURL:user.photoURL,isAdmin:Boolean(await currentAdmin())}:null;}});
route();

// Words written here go out with the site, so they are public only after a deploy.
// The live database is not changed. A word the admin saves there later wins over the one here.
export const ADDED_TERMS=[
 {id:'added-agent',term:'에이전트',englishTerm:'Agent',categories:['AI 툴'],importance:4,
  definition:"'에이전트'라는 영어는 '대리인'이라는 뜻이다. AI 분야에서는 목표를 주면 필요한 단계를 스스로 정하고, 도구를 써 가며 일을 진행하는 AI를 말한다.",
  explanation:`"이 작업은 에이전트에게 맡겨 봅시다."라는 말을 들을 수 있다.

"경쟁 앱 5곳의 가입 화면을 정리해 줘"라고 하면, 에이전트는 자료를 찾고 비교한 뒤 표로 만든다. 질문에 답만 하는 챗봇이 안내 데스크라면, 에이전트는 심부름을 맡아 다녀오는 직원에 가깝다. 다만 결과는 사람이 확인해야 한다.`},
 {id:'added-cohort',term:'코호트',englishTerm:'Cohort',categories:['마케팅'],importance:3,
  definition:"'코호트'라는 영어는 '같은 특징을 가진 무리'라는 뜻이다. 데이터 분석에서는 같은 시기에 가입한 사람처럼, 공통점이 있는 사용자 묶음을 말한다.",
  explanation:`"3월 가입 코호트의 재방문율을 확인해 주세요."라는 말을 들을 수 있다.

입학한 해가 같은 학번끼리 묶어 보는 것과 비슷하다. 3월 가입자와 4월 가입자를 나눠 보면, 화면을 바꾼 뒤에 들어온 사람이 더 오래 남는지 비교할 수 있다.`},
 {id:'added-harness',term:'하네스',englishTerm:'Harness',categories:['AI 툴'],importance:3,
  definition:"'하네스'라는 영어는 말에 채우는 '마구', 또는 '안전띠'를 뜻한다. AI 분야에서는 AI 모델이 실제로 일할 수 있도록 도구 사용, 기억, 권한, 작업 순서를 관리해 주는 프로그램 틀을 말한다.",
  explanation:`"같은 모델이라도 하네스에 따라 결과가 달라요."라는 말을 들을 수 있다.

AI 모델이 힘센 말이라면 하네스는 그 힘을 원하는 방향으로 쓰게 해 주는 마구다. 파일을 읽게 하고, 삭제 전에는 허락을 받게 하는 일이 여기에 해당한다.`},
 {id:'added-orchestration',term:'오케스트레이션',englishTerm:'Orchestration',categories:['AI 툴','개발'],importance:3,
  definition:"'오케스트레이션'이라는 영어는 관현악곡을 악기별로 '편성'한다는 뜻이다. IT와 AI 분야에서는 여러 AI나 프로그램이 순서에 맞게 함께 일하도록 나누고 조율하는 것을 말한다.",
  explanation:`"조사, 작성, 검토 에이전트를 오케스트레이션해 봅시다."라는 말을 들을 수 있다.

지휘자가 악기마다 들어올 때를 알려 주듯, 조사 담당이 끝나면 작성 담당에게 넘기고, 검토에서 걸리면 다시 돌려보낸다.`},
 {id:'added-llm',term:'LLM',englishTerm:'Large Language Model',categories:['AI 툴'],importance:5,
  definition:"LLM은 Large Language Model의 줄임말로 '대규모 언어 모델'이라는 뜻이다. 아주 많은 글을 학습해, 앞의 말에 이어질 말을 예측하는 방식으로 글을 만드는 AI 모델이다.",
  explanation:`"이 서비스에는 어떤 LLM을 연결했나요?"라는 질문을 들을 수 있다.

ChatGPT나 Claude 같은 대화 서비스의 안쪽에서 답을 만드는 두뇌가 LLM이다. 그럴듯한 문장을 만드는 데 능하지만 틀린 내용을 사실처럼 말할 수 있어 확인이 필요하다.`},
 {id:'added-llm-wiki',term:'LLM 위키',englishTerm:'LLM Wiki',categories:['AI 툴'],importance:3,
  definition:"LLM Wiki는 LLM이 자료를 읽고 직접 정리하며 키워 가는 개인용 위키(서로 연결된 지식 문서 모음)를 말한다. 2026년 4월 안드레 카파시(Andrej Karpathy)가 소개하면서 널리 알려졌다.",
  explanation:`"회의록과 자료를 LLM 위키로 정리해 봅시다."라는 말을 들을 수 있다.

질문할 때마다 자료 더미를 처음부터 뒤지는 대신, AI가 새 자료를 읽고 요약 문서를 만들고 관련 문서끼리 연결해 둔다. 사서가 책이 들어올 때마다 목록과 안내 카드를 고쳐 두는 것과 비슷하다. 사람은 자료를 고르고 내용을 확인한다.`},
 {id:'added-obsidian',term:'옵시디언',englishTerm:'Obsidian',categories:['AI 툴'],importance:3,
  definition:"옵시디언은 내 컴퓨터의 마크다운(간단한 기호로 꾸미는 글 형식) 파일로 메모를 쓰고, 메모끼리 링크로 연결하는 노트 앱이다. 이름은 흑요석이라는 돌에서 왔다.",
  explanation:`"리서치 메모는 옵시디언에 연결해서 정리해 주세요."라는 말을 들을 수 있다.

'온보딩' 메모 안에서 [[이탈률]]이라고 쓰면 두 메모가 이어지고, 연결 관계를 그림으로도 볼 수 있다. 파일이 내 컴퓨터에 남아 AI에게 읽히기에도 좋다.

함께 알아 둘 말로 '제텔카스텐'이 있다. 독일어로 '메모 상자'라는 뜻으로, 한 장에 생각 하나를 적고 서로 연결해 두는 방법이다. 사회학자 니클라스 루만이 수만 장의 메모 카드로 실천한 것으로 유명하며, 옵시디언의 링크 기능으로 비슷하게 해 볼 수 있다.`},
 {id:'added-loop-engineering',term:'루프 엔지니어링',englishTerm:'Loop Engineering',categories:['AI 툴','개발'],importance:3,
  definition:"Loop는 '반복되는 고리'라는 뜻이다. 루프 엔지니어링은 사람이 매번 지시하는 대신, AI가 일하고 확인하고 고치는 반복 과정을 설계하는 일을 말한다. 2026년에 퍼진 새 말이라 쓰는 사람마다 범위가 조금씩 다르다.",
  explanation:`"이 작업은 프롬프트를 계속 치지 말고 루프를 만들어 봅시다."라는 말을 들을 수 있다.

'코드 작성 → 테스트 실행 → 실패하면 수정 → 다시 테스트'를 AI가 돌게 하고, 언제 멈출지와 언제 사람에게 물을지를 정해 둔다. 멈출 조건이 없으면 비용만 쓰며 계속 돌 수 있다.`},
 {id:'added-hook',term:'후크',englishTerm:'Hook',categories:['AI 툴','개발'],importance:3,
  definition:"Hook은 '갈고리'라는 뜻이다. AI 코딩 도구에서 후크는 파일 수정 전이나 작업이 끝난 뒤처럼 정해 둔 순간에 자동으로 실행되게 걸어 두는 명령이다.",
  explanation:`"파일을 고친 뒤에는 검사가 돌아가게 후크를 걸어 주세요."라는 요청을 받을 수 있다.

AI에게 "꼭 검사해"라고 부탁하면 잊을 수 있지만, 후크는 그 순간이 오면 프로그램이 알아서 실행한다. 현관문이 닫히면 저절로 잠기는 자동 잠금장치와 비슷하다.`},
 {id:'added-mcp',term:'MCP',englishTerm:'Model Context Protocol',categories:['AI 툴','개발'],importance:4,
  definition:"MCP는 Model Context Protocol의 줄임말이다. AI 모델이 외부의 도구나 자료에 연결할 때 따르는 공통 규칙으로, Anthropic이 2024년 11월에 공개했다.",
  explanation:`"Figma를 MCP로 연결해 주세요."라는 요청을 받을 수 있다. AI가 Figma 파일을 읽거나 작업할 수 있게 연결하라는 뜻이다.

기기마다 다르던 충전 단자를 하나로 맞추면 편해지듯, 서비스마다 따로 만들던 연결 방식을 하나의 규칙으로 맞춘 것이다. 연결하면 AI가 할 수 있는 일이 늘어나므로 권한을 확인해야 한다.`},
 {id:'added-artifact',term:'아티팩트',englishTerm:'Artifact',categories:['AI 툴','개발'],importance:3,
  definition:"Artifact는 '사람이 만든 물건', '결과물'이라는 뜻이다. 개발에서는 빌드 과정에서 나온 파일 같은 산출물을 말하고, Claude 같은 AI 서비스에서는 대화 옆에 따로 열어 보고 고치는 문서나 화면을 말한다.",
  explanation:`"결과를 아티팩트로 만들어 주세요."라는 말을 들을 수 있다.

AI에게 랜딩 페이지를 부탁하면 긴 코드를 대화에 늘어놓는 대신, 옆 창에 실제 화면으로 만들어 보여줄 수 있다. 말로 설명만 하는 것과 시제품을 책상에 올려놓는 것의 차이와 비슷하다.`},
 {id:'added-ssh',term:'SSH',englishTerm:'Secure Shell',categories:['개발'],importance:3,
  definition:"SSH는 Secure Shell의 줄임말이다. 떨어져 있는 컴퓨터에 암호화된 통로로 접속해 명령을 내리는 통신 방식이다.",
  explanation:`"SSH로 서버에 접속해서 로그를 확인해 주세요."라는 요청을 받을 수 있다.

내 노트북에서 멀리 있는 서버의 검은 명령 창을 열어 파일을 보거나 프로그램을 다시 켤 수 있다. 비밀번호 대신 'SSH 키'라는 열쇠 파일 한 쌍을 쓰기도 한다. 개인 키는 남에게 보내면 안 된다.`},
 {id:'added-router',term:'라우터',englishTerm:'Router',categories:['개발'],importance:3,
  definition:"Router는 '길을 정해 주는 장치'라는 뜻이다. 네트워크에서는 데이터를 목적지까지 어느 길로 보낼지 정해 전달하는 장치다. 웹 개발에서는 주소에 따라 보여줄 화면을 정하는 기능도 라우터라고 부른다.",
  explanation:`"와이파이가 안 되면 라우터를 다시 켜 보세요."라는 말을 들을 수 있다. 집의 공유기가 라우터 역할을 한다.

우체국이 주소를 보고 편지를 어느 쪽으로 보낼지 나누는 것과 비슷하다. 개발자가 "라우터에 /login 경로를 추가해 주세요."라고 하면 그 주소로 들어왔을 때 로그인 화면이 나오게 하라는 뜻이다.`},
 {id:'added-e2e',term:'E2E 테스트',englishTerm:'End-to-End Test',categories:['개발'],importance:3,
  definition:"E2E는 End-to-End의 줄임말로 '끝에서 끝까지'라는 뜻이다. E2E 테스트는 사용자가 하는 것처럼 처음부터 끝까지 전체 흐름이 제대로 이어지는지 확인하는 테스트다.",
  explanation:`"결제 흐름은 E2E 테스트로 확인해 주세요."라는 요청을 받을 수 있다.

상품 고르기 → 장바구니 담기 → 로그인 → 결제 → 주문 완료까지를 실제 브라우저에서 자동으로 눌러 본다. 버튼 하나는 잘 작동해도 다음 화면으로 넘어가지 않는 문제를 찾을 수 있다. 식당에서 요리만 맛보는 것이 아니라 주문부터 계산까지 손님처럼 겪어 보는 것과 비슷하다. 시간이 오래 걸려 중요한 흐름 위주로 한다.`},
 {id:'added-warehouse',term:'웨어하우스',englishTerm:'Warehouse',categories:['개발'],importance:3,
  definition:"'웨어하우스'라는 영어는 '창고'라는 뜻이에요. 컴퓨터 일에서는 보통 '데이터 웨어하우스'를 줄여 이렇게 불러요. 데이터는 숫자나 글로 남은 기록이에요. 데이터 웨어하우스는 여러 곳의 기록을 한곳에 모아 둔 저장 창고예요.\nQ. 데이터베이스와 무엇이 다른가요?\nA. 데이터베이스는 서비스가 지금 쓰는 정보를 담아요. 회사는 지난 기록을 모아 두고 비교할 때 웨어하우스를 써요.\n\nQ. 데이터베이스는 지난 기록을 모아 두지 못하나요?\nA. 아니에요. 데이터베이스도 지난 기록을 담을 수 있어요. 다만 기록이 많이 쌓인 데이터베이스에서 큰 계산까지 하면 서비스가 느려질 수 있어요. 그래서 회사는 살펴볼 기록을 웨어하우스에 따로 모아요.\n\nQ. 지난 기록과 지금 쓰는 정보는 어떻게 나누나요?\nA. 날짜로 딱 정해진 기준은 없어요. 서비스가 지금 일을 처리하는 데 필요하면 지금 쓰는 정보예요. 회사가 나중에 비교해 보려고 남기는 것이면 지난 기록이에요. 예를 들어 배송 중인 주문은 데이터베이스에서 봐요. 작년 주문과 올해 주문의 비교는 웨어하우스에서 해요.\n\nQ. 왜 두 가지가 따로 생겼나요?\nA. 하는 일이 서로 다르기 때문이에요. 데이터베이스는 손님을 바로 맞는 계산대와 비슷해요. 웨어하우스는 지난 장부를 모아 두고 살펴보는 뒷방과 비슷해요. 계산대에서 몇 년 치 장부를 뒤지면 손님이 기다려야 해요. 여러 곳에 흩어진 기록을 한곳에 모을 필요도 있었어요.",
  explanation:`"웨어하우스에서 지난달 가입자 수를 뽑아 주세요."라는 말을 들을 수 있어요. 모아 둔 기록에서 지난달에 새로 가입한 사람이 몇 명인지 찾아 달라는 뜻이에요.
Q. 왜 기록을 한곳에 모아 두나요?
A. 회원 기록과 주문 기록이 흩어져 있으면 함께 비교하기 어렵기 때문이에요.

유튜브 같은 서비스를 만드는 회사는 시청 기록과 광고 기록을 웨어하우스에 모을 수 있어요. 그러면 회사는 사람들이 어떤 영상에서 광고를 많이 봤는지 살펴볼 수 있어요.`},
 {id:'added-sop',term:'SOP',englishTerm:'Standard Operating Procedure',categories:['AI 툴'],importance:3,
  definition:"'스탠더드 오퍼레이팅 프로시저'라는 영어는 '기준이 되는 일하는 순서'라는 뜻이에요. 우리말로는 '표준 업무 절차'라고 해요. 누가 어떤 일을 어떤 순서로 하는지 적어 둔 안내서예요.\nQ. 왜 순서를 적어 두나요?\nA. 사람마다 다르게 일하면 결과가 달라지기 때문이에요. 적어 둔 순서가 있으면 처음 온 사람도 같은 방법으로 일해요.",
  explanation:"\"환불 처리 SOP를 만들어 주세요.\"라는 말을 들을 수 있어요. 직원이 환불을 처리하는 순서를 처음부터 끝까지 적어 달라는 뜻이에요.\n\n식당의 조리법과 비슷해요. 조리법이 있으면 다른 요리사도 같은 맛을 낼 수 있어요."},
 {id:'added-schema',term:'스키마',englishTerm:'Schema',categories:['개발'],importance:3,
  definition:"'스키마'라는 영어는 '뼈대가 되는 설계도'라는 뜻이에요. 컴퓨터 일에서는 정보를 어떤 칸에 어떤 모양으로 담을지 정한 틀을 말해요. 예를 들어 회원 표에 이름 칸과 가입 날짜 칸을 두기로 정하는 것이에요.\nQ. 왜 틀을 먼저 정하나요?\nA. 같은 칸에 날짜와 아무 글이 섞이면 컴퓨터가 찾거나 계산하기 어렵기 때문이에요.",
  explanation:"\"회원 테이블 스키마를 먼저 정해 주세요.\"라는 말을 들을 수 있어요. 테이블은 칸이 나뉜 표예요. 그 표에 어떤 칸을 둘지 먼저 정해 달라는 뜻이에요.\n\n서류 양식과 비슷해요. 신청서에 이름 칸과 전화번호 칸이 있으면 누구나 같은 모양으로 적어요."},
 {id:'added-query',term:'쿼리',englishTerm:'Query',categories:['개발'],importance:3,
  definition:"'쿼리'라는 영어는 '물어보는 말'이라는 뜻이에요. 컴퓨터 일에서는 저장해 둔 정보에게 원하는 것을 요청하는 문장을 말해요. 정보를 찾아 달라고 하거나, 고치거나 지워 달라고 할 때도 써요.\nQ. SQL과 무엇이 다른가요?\nA. SQL은 요청할 때 쓰는 컴퓨터용 말이에요. 쿼리는 그 말로 적은 요청 하나예요.",
  explanation:"\"이 화면이 느려요. 쿼리를 확인해 주세요.\"라는 말을 들을 수 있어요. 컴퓨터가 정보를 가져올 때 보내는 요청이 오래 걸리는지 봐 달라는 뜻이에요.\n\n도서관에서 사서에게 책을 부탁하는 것과 비슷해요. \"올해 나온 요리책을 찾아 주세요.\"라는 부탁이 쿼리에 해당해요."},
 {id:'added-token',term:'토큰',englishTerm:'Token',categories:['AI 툴','UX/UI 디자인','피그마'],importance:5,
  definition:"'토큰'이라는 영어는 '표시', '증표'라는 뜻이다. 분야에 따라 다르게 쓴다. AI에서는 모델이 글을 읽고 쓸 때 나누는 작은 단위이고, 디자인 시스템에서는 색·간격 같은 디자인 값에 이름을 붙여 둔 것이다.",
  explanation:`[AI에서]
"토큰을 너무 많이 써서 비용이 늘었어요."라는 말을 들을 수 있다. AI는 글을 단어 전체나 단어의 일부, 문장부호 같은 조각으로 나눠 처리하고, 서비스에 따라 이 양으로 요금이나 한 번에 읽을 수 있는 길이를 정한다. 토큰 하나가 꼭 단어 하나는 아니다.

[디자인 시스템에서]
"색은 직접 넣지 말고 토큰을 써 주세요."라는 요청을 받을 수 있다. 예를 들어 주요 색에 color-primary라는 이름을 붙여 여러 버튼에 쓰면, 값을 한 번 바꿔 모두 함께 바꿀 수 있다. 정식 이름은 '디자인 토큰'이다.`},
];
import {REWORDED,RETOLD} from './reworded-terms.js';
import {polite} from './polite.js';
import {askedAfter} from './questions.js';
import {plainTerm} from './plain-words.js';
import {rewriteCard} from './rewritten-cards.js';
// Applied last, so the texts above are still matched as they were written.
// Read aloud, a slash between words sounds odd, so these two are written the way they are said.
const said=text=>polite(text).replaceAll('웹/앱','웹이나 앱').replaceAll('UX/UI','UX와 UI');
const politeTerm=term=>({...term,...Object.fromEntries(['definition','explanation','example','synonyms','antonyms'].filter(key=>typeof term[key]==='string').map(key=>[key,said(term[key])]))});
// The live database may still keep a paragraph in the older example field, so both are looked at.
const explain=term=>(RETOLD.get(term.id)??[]).reduce((next,[was,now])=>{
 const key=['explanation','example'].find(name=>next[name]?.includes(was));
 return key?{...next,[key]:next[key].replace(was,now)}:next;
},term);
const reword=term=>{
 const pair=REWORDED.get(term.id);
 return pair&&term.definition.includes(pair[0])?{...term,definition:term.definition.replace(pair[0],pair[1])}:term;
};
// Words already in the list: 스킬 gets a new text, the others get more added. Not if the admin has changed them since.
const REWRITTEN=[
 {id:'glossary-r154',was:"'스킬'이라는 영어는 '기술', '능력'이라는 뜻이다. AI 분야에서는 특정 작업을 어떤 순서와 기준으로 수행해야 하는지 알려주는 지침과 관련 자료의 묶음을 뜻하기도 한다.",
  definition:"'스킬'이라는 영어는 '기술, 능력'이라는 뜻이다. AI 분야에서는 특정 작업을 어떤 순서와 기준으로 해야 하는지 적어 둔 지침과 자료의 묶음을 말한다.",
  explanation:`"반복하는 작업은 스킬로 만들어 둡시다."라는 말을 들을 수 있다.

새 직원에게 건네는 업무 설명서와 비슷하다. 상세페이지 제작 순서와 확인 항목을 스킬로 만들면, 매번 다시 설명하지 않아도 같은 기준으로 작업을 맡길 수 있다.`},
 {id:'glossary-r201',was:"'퍼널'이라는 영어는 '깔때기'라는 뜻이다. 마케팅과 UX에서는 사용자가 목표 행동을 완료하기까지 거치는 여러 단계를 분석하는 개념이다.",
  add:`AARRR(해적 지표)도 퍼널로 함께 알아 둔다. 사용자를 데려오기(Acquisition), 첫 좋은 경험(Activation), 다시 오기(Retention), 추천하기(Referral), 돈 내기(Revenue)의 다섯 단계로 나눠 어디에서 새는지 살피는 틀이다. 투자자 데이브 매클루어가 제안했고, 머리글자를 읽으면 해적이 내는 '아르' 소리처럼 들려 이런 별명이 붙었다. 실제 순서는 서비스마다 다를 수 있다.`},
 {id:'glossary-r187',was:"HTTP는 Hypertext Transfer Protocol의 줄임말이다. Hypertext는 '연결된 문서', Transfer는 '전송', Protocol은 '통신 규칙'이라는 뜻이다. 웹브라우저와 서버가 요청과 응답을 주고받을 때 사용하는 통신 규칙이다.",
  add:`'스트리밍 가능한 HTTP(Streamable HTTP)'라는 말도 듣는다. 스트리밍은 결과를 다 만든 뒤 한 번에 보내지 않고, 만들어지는 대로 조금씩 이어 보낸다는 뜻이다. Streamable HTTP는 새 HTTP가 아니라 MCP에서 AI와 도구 서버가 HTTP로 주고받는 방식의 이름이다. 짧은 답은 한 번에 보내고, 오래 걸리는 작업은 진행 상황을 나눠 보낼 수 있다. 음식이 한 접시씩 먼저 나오는 것과 비슷하다.`},
 {id:'glossary-r220',was:"Linter는 Lint(옷이나 천에 붙은 보풀, 먼지)에서 유래한 이름이다. 개발에서는 소스코드를 검사해 문법 문제, 잠재적인 오류, 정해진 코딩 규칙 위반 등을 찾아주는 도구를 뜻한다.",term:'린트·린터',
  add:`"커밋하기 전에 린트 돌려 주세요."라는 말도 자주 듣는다. 린트는 코드를 검사하는 일이고, 린터는 그 검사를 하는 도구다. 터미널에서 'npm run lint' 같은 명령으로 실행하기도 한다.`},
];
// Now inside the one 토큰 card: AI 토큰 and 디자인 토큰. They stay in the database, and are only left out of the site.
const MERGED=new Set(['glossary-r128','glossary-r128-part-2']);
export function withAdded(terms){
 const rewritten=terms.filter(term=>!MERGED.has(term.id)).map(reword).map(explain).map(term=>{
  const next=REWRITTEN.find(item=>item.id===term.id&&item.was===term.definition);
  if(!next)return term;
  if(next.add)return {...term,term:next.term??term.term,example:[term.example,next.add].filter(Boolean).join('\n\n')};
  return {...term,definition:next.definition,explanation:next.explanation,example:''};
 });
 const has=added=>terms.some(term=>term.id===added.id||term.term===added.term);
 return [...rewritten,...ADDED_TERMS.filter(added=>!has(added))].map(politeTerm).map(plainTerm).map(askedAfter).map(rewriteCard);
}

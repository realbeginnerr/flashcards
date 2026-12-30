import {polite} from './polite.js';
// '관련 이야기' of a word: something fun connected to it, 500 characters at most with spaces.
// Only checked facts; what is only told is written as told. Sources are noted above each story.
// A line break starts a new paragraph, and **words** are shown in bold.
const STORIES={
 // A story may start with a bold title on its own line.
 // 서버 (the owner approved this text on 2026-12-30). https://home.cern/science/computing/the-birth-of-the-web/short-history-web/
 'glossary-r167':`**전원을 끄지 마세요!**
세계 첫 웹 서버에는 손으로 쓴 쪽지가 붙어 있었어요. 웹을 만든 팀 버너스리가 유럽의 CERN이라는 연구소에서 쓰던 컴퓨터였어요. 쪽지에는 빨간 잉크로 이렇게 적혀 있었어요. "이 기계는 서버예요. 전원을 끄지 마세요!!"
서버가 꺼지면 다른 컴퓨터가 홈페이지를 받아 올 수 없거든요. 그래서 지금도 서버는 밤낮없이 켜 두는 경우가 많아요.`,
 // 5 Whys (the owner's text of 2026-12-22, rewritten in the site's voice)
 // Source not given, and searching did not find this project, so the designer is not named (owner, 2026-12-28).
 'glossary-r108':`한 디자이너가 대학원 과정에서 13주 동안 진행한 모바일 앱 프로젝트가 있다. 출발점은 아주 일상적인 불편함이었다.
"가방에 영수증이 너무 많이 쌓인다."
디자이너는 5 Whys로 그 이유를 파고들었다. 왜 영수증 관리가 어려울까? 가방에 그냥 넣어 두기 때문이다. 왜 그냥 넣어 둘까? 산 물건과 영수증을 제대로 챙기기 어렵기 때문이다. 그렇다고 버릴 수도 없다. 교환이나 환불에 필요할 수 있어서다. 하지만 모아 두면 자리를 차지하고, 시간이 지나면 쓸모가 없어지기도 한다.
이후 잠재 사용자 3명을 인터뷰해 실제 행동과 필요를 조사했고, 영수증을 한곳에 모아 관리하는 앱을 기획했다. 와이어프레임(화면의 뼈대 그림)을 만들고 사용성 테스트까지 진행했다.`,
 // 에이전트. https://sri.com/hoi/shakey-the-robot
 'added-agent':`AI 에이전트의 조상뻘은 사실 로봇이다. 1960년대 후반 미국 스탠퍼드 연구소(SRI)에서 만든 '셰이키(Shakey)'다. 그때의 로봇은 대부분 정해진 동작만 반복했지만, 셰이키는 카메라와 센서로 주변을 살피고, 상황을 따져 계획을 세운 뒤 직접 움직였다. 물건을 옮기라고 하면 어디로 어떻게 갈지부터 스스로 정한 것이다.
답을 말하는 것과 직접 해내는 것은 다르다. "내 컴퓨터 바탕화면 정리하는 법을 알려 줘"는 ChatGPT에게 물으면 되지만, 바탕화면을 실제로 정리하려면 둘러보고, 계획하고, 행동해야 한다. 에이전트는 바로 이 뒤쪽을 맡는 AI다.`,
 // 코호트. https://the-past.com/shorts/ideas/war-of-words-cohort/
 'added-cohort':`코호트는 원래 고대 로마 군대의 부대 이름이었다. 로마의 큰 부대인 '군단'은 10개의 코호트로 이루어졌고, 한 코호트는 보통 480명 안팎이었다. 함께 먹고 자고 싸우며 같은 일을 겪는 한 무리였다.
그 뜻이 점점 넓어져, 지금은 통계와 마케팅에서 공통점이나 경험을 함께 가진 사람들의 묶음을 가리킨다. 앱을 1월에 가입한 사람들, 2월에 가입한 사람들이 각각 하나의 코호트다. 이렇게 나눠 살펴보는 것을 '코호트 분석'이라고 한다. 칼 대신 가입 날짜로 부대를 짜는 셈이다.`,
 // 하네스. https://openai.com/index/harness-engineering/
 'added-harness':`2026년 2월, OpenAI의 한 개발팀이 흥미로운 실험 결과를 공개했다. 사람이 직접 쓴 코드 한 줄 없이, AI 코딩 도구 Codex만으로 내부용 제품을 만든 것이다. 5개월 동안 쌓인 코드는 약 100만 줄이었고, 처음 3명이던 팀이 약 1,500건의 코드 변경 요청(Pull Request)을 처리했다.
처음에는 생각보다 느렸다. Codex의 실력이 모자라서가 아니라, AI가 일할 환경이 제대로 갖춰지지 않아서였다. 그래서 팀은 코드를 직접 쓰는 대신 규칙을 문서로 정리하고, 결과를 시험하고 화면을 확인하며 오류를 스스로 고칠 수 있게 만들었다. 이렇게 AI의 일터를 설계하는 일을 '하네스 엔지니어링'이라고 불렀다.`,
 // 오케스트레이션. https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/
 'added-orchestration':`AI 에이전트를 여러 개 두면 각자 전문 분야를 맡으니 결과가 더 좋아질 것 같지만, 꼭 그렇지는 않다. Google Research가 180가지 구성을 실험해 보니, 서로 확인 없이 따로 일하는 에이전트들은 오류를 17.2배까지 키웠다. 작업을 조율하는 오케스트레이터를 두자 4.4배로 줄었다.
조사 담당이 틀린 정보를 가져오면 기획, 디자인, 개발 담당이 차례로 믿고 쌓아 올리기 때문이다. 그래서 오케스트레이션은 일을 나눠 주는 데서 끝나지 않고, 결과를 확인해 넘기는 것까지 챙긴다.
모든 일을 AI에게 맡길 필요도 없다. 환불 가능 여부처럼 규칙이 분명한 일은 일반 코드가 더 안정적이고, 복잡한 불만을 이해하는 일은 AI가 잘 맞는다.`,
 // 스킬. https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills
 'glossary-r154':`똑똑한 신입 직원도 우리 회사의 버튼 규칙이나 여백 기준은 모른다. 일을 맡길 때마다 설명하는 대신 업무 매뉴얼을 건네면 어떨까? Anthropic이 2025년 10월에 소개한 'Agent Skills'가 바로 그런 매뉴얼로, 지침과 자료를 묶은 폴더다.
스킬이 100개라도 AI는 전부 읽지 않는다. 처음에는 이름과 설명만 보고, 맡은 일에 맞는 것을 찾았을 때 자세한 지침을 펼친다. 필요한 정보만 그때 보여 주는 화면 설계와 닮았다.
2025년 12월에는 이 형식이 누구나 쓸 수 있는 공개 표준이 됐다. 코딩을 몰라도 자신의 디자인 노하우를 적어 두면, 이 형식을 지원하는 여러 AI에서 다시 꺼내 쓸 수 있다.`,
};
export const TERM_STORIES=Object.fromEntries(Object.entries(STORIES).map(([id,story])=>[id,polite(story)]));

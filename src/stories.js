import {polite} from './polite.js';
// '관련 이야기' of a word: something fun connected to it, 500 characters at most with spaces.
// Only checked facts; what is only told is written as told. Sources are noted above each story.
// A line break starts a new paragraph, and **words** are shown in bold.
const STORIES={
 // 서버 (the owner approved this text on 2026-12-30). https://home.cern/science/computing/the-birth-of-the-web/short-history-web/
 'glossary-r167':`"전원을 끄지 마세요!"
'웹'은 인터넷으로 보는 화면들을 말해요. 세계 첫 웹 서버에는 손으로 쓴 쪽지가 붙어 있었어요. 웹을 만든 팀 버너스리가 유럽의 CERN이라는 연구소에서 쓰던 컴퓨터였어요. 쪽지에는 빨간 잉크로 이렇게 적혀 있었어요. "이 기계는 서버예요. 전원을 끄지 마세요!!"
서버가 꺼지면 다른 컴퓨터가 홈페이지를 받아 올 수 없거든요. 그래서 지금도 서버는 밤낮없이 켜 두는 경우가 많아요.`,
 // 5 Whys (the owner's text of 2026-12-22, rewritten in the site's voice)
 // Source not given, and searching did not find this project, so the designer is not named (owner, 2026-12-28).
 'glossary-r108':`한 디자이너가 대학원 과정에서 13주 동안 진행한 모바일 앱 프로젝트가 있다. 출발점은 아주 일상적인 불편함이었다.
"가방에 영수증이 너무 많이 쌓인다."
디자이너는 5 Whys로 그 이유를 파고들었다. 왜 영수증 관리가 어려울까? 가방에 그냥 넣어 두기 때문이다. 왜 그냥 넣어 둘까? 산 물건과 영수증을 제대로 챙기기 어렵기 때문이다. 그렇다고 버릴 수도 없다. 교환이나 환불에 필요할 수 있어서다. 하지만 모아 두면 자리를 차지하고, 시간이 지나면 쓸모가 없어지기도 한다.
이후 잠재 사용자 3명을 인터뷰해 실제 행동과 필요를 조사했고, 영수증을 한곳에 모아 관리하는 앱을 기획했다. 와이어프레임(화면의 뼈대 그림)을 만들고 사용성 테스트까지 진행했다.`,
 // 에이전트. https://sri.com/hoi/shakey-the-robot
 'added-agent':`AI 에이전트의 조상뻘은 사실 로봇이다. 1960년대 후반 미국 스탠퍼드 연구소(SRI)에서 만든 '셰이키(Shakey)'다. 그때의 로봇은 대부분 정해진 동작만 반복했지만, 셰이키는 카메라로 주변을 살폈어요. 그리고 상황을 따져 계획을 세운 뒤 직접 움직였다. 물건을 옮기라고 하면 어디로 어떻게 갈지부터 스스로 정한 것이다.
답을 말하는 것과 직접 해내는 것은 다르다. "내 컴퓨터 바탕화면 정리하는 법을 알려 줘"는 ChatGPT에게 물으면 되지만, 바탕화면을 실제로 정리하는 일은 다르다. AI가 둘러보고, 계획하고, 행동해야 한다. 에이전트는 바로 이 뒤쪽을 맡는 AI다.`,
 // 코호트. https://the-past.com/shorts/ideas/war-of-words-cohort/
 'added-cohort':`코호트는 원래 고대 로마 군대의 부대 이름이었다. 로마의 큰 부대인 '군단'은 10개의 코호트로 이루어졌고, 한 코호트는 보통 480명 안팎이었다. 함께 먹고 자고 싸우며 같은 일을 겪는 한 무리였다.
그 뜻이 점점 넓어져, 지금은 통계와 마케팅에서 공통점이나 경험을 함께 가진 사람들의 묶음을 가리킨다. 앱을 1월에 가입한 사람들, 2월에 가입한 사람들이 각각 하나의 코호트다. 이렇게 나눠 살펴보는 것을 '코호트 분석'이라고 한다. 칼 대신 가입 날짜로 부대를 짜는 셈이다.`,
 // 하네스. https://openai.com/index/harness-engineering/
 'added-harness':`2026년 2월, OpenAI의 한 개발팀이 흥미로운 실험 결과를 공개했다. 사람이 직접 쓴 코드 한 줄 없이, AI 코딩 도구 Codex만으로 내부용 제품을 만든 것이다. 5개월 동안 쌓인 코드는 약 100만 줄이었어요. 처음 3명이던 팀이 약 1,500건의 코드 변경 요청(Pull Request)을 처리했다.
처음에는 생각보다 느렸다. Codex의 실력이 모자라서가 아니라, AI가 일할 환경이 제대로 갖춰지지 않아서였다. 그래서 팀은 코드를 직접 쓰는 대신 규칙을 문서로 정리했어요. 그리고 AI가 결과를 시험하고 화면을 확인하며 오류를 스스로 고칠 수 있게 만들었다. 이렇게 AI의 일터를 설계하는 일을 '하네스 엔지니어링'이라고 불렀다.`,
 // 오케스트레이션. https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/
 'added-orchestration':`AI 에이전트를 여러 개 두면 각자 전문 분야를 맡으니 결과가 더 좋아질 것 같지만, 꼭 그렇지는 않다. Google Research는 180가지 구성을 실험했어요. 그 결과 서로 확인 없이 따로 일하는 에이전트들은 오류를 17.2배까지 키웠다. 작업을 조율하는 오케스트레이터를 두자 4.4배로 줄었다.
조사 담당이 틀린 정보를 가져오면 기획, 디자인, 개발 담당이 차례로 믿고 쌓아 올리기 때문이다. 그래서 오케스트레이션은 일을 나눠 주는 데서 끝나지 않고, 결과를 확인해 넘기는 것까지 챙긴다.
모든 일을 AI에게 맡길 필요도 없다. 환불 가능 여부처럼 규칙이 분명한 일은 일반 코드가 더 안정적이고, 복잡한 불만을 이해하는 일은 AI가 잘 맞는다.`,
 // 스킬. https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills
 'glossary-r154':`똑똑한 신입 직원도 우리 회사의 버튼 규칙이나 여백 기준은 모른다. 일을 맡길 때마다 설명하는 대신 업무 설명서를 건네면 어떨까요? Anthropic이 2025년 10월에 소개한 'Agent Skills'가 바로 그런 설명서로, 지침과 자료를 묶은 폴더다.
스킬이 100개라도 AI는 전부 읽지 않는다. 처음에는 이름과 설명만 보고, 맡은 일에 맞는 것을 찾았을 때 자세한 지침을 펼친다. 필요한 정보만 그때 보여 주는 화면 설계와 닮았다.
2025년 12월에는 이 형식이 누구나 쓸 수 있는 공개 표준이 됐다. 코딩을 몰라도 자신의 디자인 노하우를 적어 두면, 이 형식을 지원하는 여러 AI에서 다시 꺼내 쓸 수 있다.`,
 // Level 1, first ten (2026-12-30): written by Claude from the sources above each story.
 // https://news.mit.edu/2021/amplitude-analytics-0824 https://www.ycombinator.com/blog/sonalight-yc-w12-team-relaunches-as-a-new-mobile-analytics-service-amplitude
 'glossary-r005':"원래는 말을 알아듣는 앱을 만들던 사람들이었어요.\n앰플리튜드를 만든 사람들은 처음에 '소나라이트'라는 음성 앱을 만들었어요.\n그 앱을 살피려고 사람들이 한 일을 세는 도구도 직접 만들었어요. 다른 회사들이 그 도구를 더 탐냈어요.\n그래서 곁다리였던 도구를 주인공으로 바꿨어요. 그것이 앰플리튜드예요.",
 // https://www.opb.org/article/2025/05/22/nike-to-start-selling-its-products-directly-on-amazon-s-us-website-again/
 'glossary-r007':"나이키는 아마존에서 직접 파는 일을 그만둔 적이 있어요.\n2019년에 나이키는 자기 가게에서 손님을 직접 만나겠다고 했어요.\n아마존은 미국의 큰 인터넷 시장이에요. 그런데 2025년에 나이키는 다시 아마존에서 팔겠다고 발표했어요.\n회사에 자사몰이 있어도 손님이 많은 시장은 버리기 어렵다는 이야기예요.",
 // https://www.ebayinc.com/stories/news/meet-the-buyer-of-the-broken-laser-pointer/ https://time.com/4018841/first-item-sold-listed-ebay/
 'glossary-r008':"첫 손님이 사 간 물건은 고장 난 것이었어요.\n1995년, 미국의 인터넷 시장 이베이를 만든 사람이 고장 난 레이저 포인터를 팔겠다고 올렸어요.\n레이저 포인터는 빨간 빛으로 화면을 가리키는 작은 막대예요. 그런데 이것이 14.83달러에 팔렸어요.\n산 사람은 고장 난 레이저 포인터를 모은다고 말했다고 전해져요.",
 // https://web.media.mit.edu/~ascii/papers/norman_chapter1_2013.pdf
 'glossary-r013':"밀어야 할지 당겨야 할지 헷갈리는 문에는 별명이 있어요. '노먼 문'이에요.\n디자인 학자 도널드 노먼이 책에서 그런 문 이야기를 했기 때문이에요.\n노먼은 문을 못 열면 사람 탓이 아니라고 봤어요. 여는 방법을 알려 주지 않은 디자인 탓이라는 거예요.",
 // https://home.cern/science/computing/the-birth-of-the-web/short-history-web/
 'glossary-r014':"세계 첫 홈페이지의 주제는 홈페이지였어요.\n유럽의 연구소 CERN에서 일하던 팀 버너스리가 그 홈페이지를 만들었어요.\n'웹'은 인터넷으로 보는 화면들을 말해요. 그 화면은 웹이 무엇이고 어떻게 쓰는지 알려 주는 안내문이었어요. 웹이 처음 생긴 것이라 웹 설명부터 필요했기 때문이에요.",
 // https://gds.blog.gov.uk/2014/03/14/what-we-mean-when-we-talk-about-content-design/ https://contentdesign.london/blog/history-of-content-design-in-the-uk-government
 'glossary-r017':"'콘텐츠 디자이너'라는 이름은 일부러 새로 지은 것이기도 해요.\n영국 정부의 안내 홈페이지를 만들던 팀이 이 이름을 골랐어요.\n그 사람의 일이 틀린 글자만 고치는 일이 아니라는 것을 알리고 싶었기 때문이에요.",
 // https://www.coca-colacompany.com/about-us/history/haddon-sundblom-and-the-coca-cola-santas
 'glossary-r021':"산타 할아버지는 광고의 대표 얼굴이 된 적이 있어요.\n코카콜라는 1931년에 화가 해든 선드블롬에게 산타 그림을 맡겼어요.\n이 따뜻한 산타 그림은 여러 해 동안 크리스마스 광고에 쓰였어요.\n다만 빨간 옷의 산타는 그 전에도 있었어요. 코카콜라가 처음 만든 것은 아니에요.",
 // https://journals.spiedigitallibrary.org/conference-proceedings-of-spie/6069/606901/A-brief-history-of-pixel/10.1117/12.644941.full
 'glossary-r026':"'픽셀'은 두 낱말을 줄여 붙인 말이에요.\n그림이라는 영어 'picture'와 조각이라는 영어 'element'가 합쳐졌어요.\n그림을 이루는 조각이라는 뜻이에요. 1965년 미국 연구자 프레드 빌링슬리의 논문에 실린 기록이 있어요.",
 // https://support.google.com/accessibility/android/answer/7101858
 'glossary-r027':"손가락에게도 필요한 높이가 있어요.\n구글은 누르는 부분의 가로와 세로를 48 이상으로 하라고 권해요.\n여기서 48은 휴대폰 화면에서 약 9밀리미터예요.\n버튼이 이보다 작으면 옆의 것을 잘못 누르기 쉽기 때문이에요.",
 // https://en.wikipedia.org/wiki/Sketchpad https://spectrum.ieee.org/sketchpad
 'glossary-r030':"화면에 선을 직접 그리던 첫 프로그램이 있어요.\n1963년 무렵 이반 서덜랜드가 '스케치패드'를 만들었어요.\n사람이 빛이 나는 펜으로 화면에 대고 선을 그렸어요.\n프로그램은 그림을 점이 아니라 선과 모양으로 기억했어요.",
 // https://www.nist.gov/node/1697961
 'glossary-r031':"첫 컴퓨터 사진 가운데 하나는 아기 얼굴이었어요.\n1957년 미국의 연구원 러셀 커시는 석 달 된 아들의 사진을 컴퓨터에 넣었어요.\n그 그림은 가로 176칸, 세로 176칸이었어요.\n지금 휴대폰 사진과 비교하면 아주 거친 그림이에요.",
 // https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says
 'glossary-r040':"글씨 수업이 컴퓨터를 바꾼 이야기예요.\n애플을 만든 스티브 잡스는 대학에서 글씨를 아름답게 쓰는 수업을 들었어요.\n10년 뒤 매킨토시 컴퓨터를 만들 때 그 수업이 떠올랐다고 말했어요.\n그래서 여러 글꼴이 컴퓨터에 담겼다고 해요.",
 // https://www.etymonline.com/word/project
 'glossary-r045':"'프로젝트'는 원래 '앞으로 던진 것'이었어요.\n옛 라틴어에서 온 말이기 때문이에요.\n공을 앞으로 던지듯 할 일을 미리 앞에 그려 본다고 기억하면 쉬워요.",
 // https://www.merriam-webster.com/dictionary/grid
 'glossary-r047':"'그리드'의 친척은 고기 굽는 석쇠예요.\n영어로 석쇠를 '그리드아이언'이라고 해요.\n이 긴 말이 짧아져 그리드가 되었어요.\n석쇠의 가로세로 살을 떠올리면 모양이 바로 그려져요.",
 // https://www.google.com/intl/en/about/company/ https://en.wikipedia.org/wiki/PageRank
 'glossary-r048':"구글에는 말장난 같은 이름이 있어요.\n검색 결과의 순서를 정하는 방법을 '페이지랭크'라고 해요.\n웹 페이지의 순위라는 뜻처럼 들려요.\n그런데 만든 사람 래리 페이지의 성도 페이지예요.",
 // #C0FFEE = rgb(192,255,238), checked by arithmetic
 'glossary-r049':"색 이름표에는 '커피'도 숨어 있어요.\n16진수에는 A부터 F까지 글자가 있어서 낱말처럼 적을 수 있어요.\n#C0FFEE는 영어 coffee(커피)를 닮았어요.\n그런데 실제로 넣어 보면 갈색이 아니라 옅은 민트색이에요.",
 // https://home.dartmouth.edu/about/artificial-intelligence-ai-coined-dartmouth
 'glossary-r051-part-2':"'인공지능'이라는 이름은 돈을 부탁하는 글에서 나왔어요.\n'인공지능'은 AI를 우리말로 부르는 이름이에요.\n1955년에 존 매카시와 동료들이 여름 연구 모임을 열 돈을 신청했어요.\n그 신청서 제목에 이 말이 처음 쓰인 것으로 알려져 있어요. 모임은 1956년 여름에 열렸어요.",
 // https://resources.rework.com/libraries/history-of-project-management/history-of-work-breakdown-structure
 'glossary-r054':"WBS라는 방식은 큰 무기를 만드는 일과 함께 자랐어요.\n1950년대 말 미국 해군은 '폴라리스'라는 미사일을 만들고 있었어요.\n'미사일'은 멀리 날아가는 무기예요. 일이 너무 많아서 잘게 묶어 관리해야 했어요.\n1960년대에 미국 국방부는 이 방식을 문서의 기준으로 정했어요.",
 // https://www.w3.org/press-releases/2001/svg1
 'glossary-r065':"SVG는 여러 회사가 함께 정한 약속이에요.\n2001년 9월에 웹의 기준을 정하는 단체가 SVG의 첫 정식 기준을 발표했어요.\n'웹'은 인터넷으로 보는 화면들을 말해요. 이 단체의 이름은 'W3C'예요.\n약속이 같아야 어느 회사의 프로그램에서도 그림이 비슷하게 보이기 때문이에요.",
 // https://www.etymonline.com/word/navigation
 'glossary-r070':"'내비게이션'이라는 말에는 배가 숨어 있어요.\n이 말은 옛 라틴어 '나비가레'에서 왔어요. '배를 몰다'라는 뜻이에요.\n그 안의 '나비스'가 '배'예요.\n바다에서 길을 찾던 말이 이제는 앱 속 길 안내에도 쓰이는 거예요.",
 // https://en.wikipedia.org/wiki/HotWired
 'glossary-r076':"초기의 인터넷 광고 배너는 \"여기를 눌러 본 적 있나요?\"라고 물었어요.\n1994년 10월 '핫와이어드'라는 인터넷 잡지에 통신 회사 AT&T의 배너가 실렸어요.\n이 배너에는 \"눌러 보게 될 거예요.\"라는 말도 있었어요.\n가장 널리 알려진 초기 배너예요. 다만 그 전에도 누르는 광고는 있었어요.",
 // https://en.wikipedia.org/wiki/Alvy_Ray_Smith
 'glossary-r089':"그림의 비치는 정도를 컴퓨터에 함께 적는 방법이 있어요.\n이름은 '알파 채널'이에요.\n1970년대 후반 미국의 앨비 레이 스미스와 에드 캣멀이 만들었어요.\n두 사람은 뒤에 영화 회사 '픽사'를 세우는 데 함께했어요.\n이 일이 담긴 그림 합치기 기술은 아카데미 기술상을 받았어요.",
 // https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content-discovered/
 'glossary-r136':"눈이 어디를 보는지 기계로 따라가 본 연구가 있어요.\n2006년에 닐슨 노먼 그룹은 232명의 눈 움직임을 살폈어요. 화면 사용을 연구하는 회사예요.\n수천 개의 화면에서 F를 닮은 모양이 자주 나타났어요.\n그때부터 'F 패턴'이라는 말이 널리 퍼졌어요.",
 // https://www.etymonline.com/word/avatar
 'glossary-r150':"'아바타'는 원래 '내려온다'는 뜻의 옛 인도 말에서 왔어요.\n이 옛말은 '산스크리트어'라고 해요. 신이 사람이나 동물의 모습으로 땅에 내려온 것을 가리켰어요.\n1985년에 나온 게임 '울티마 4'가 게임 속의 나를 아바타라고 불렀어요.\n이 쓰임이 널리 알려지며 지금의 뜻이 퍼졌어요.",
 // https://www.w3.org/People/howcome/p/cascade.html
 'glossary-r157':"CSS는 화면을 꾸밀 방법이 부족해서 제안된 것이에요.\n1994년 10월, 유럽의 연구소 CERN에서 일하던 호콘 비움 리가 제안서를 냈어요.\n만든 사람과 보는 사람의 꾸밈 규칙을 차례로 겹쳐 쓰자는 생각이었어요.\n그래서 이름에 '겹쳐 적용하는'이라는 말이 들어갔어요.",
 // https://www.si.edu/object/log-book-computer-bug%3Anmah_334663
 'glossary-r174':"컴퓨터에서 진짜 벌레가 나온 기록이 있어요.\n1947년 미국 하버드 대학의 큰 컴퓨터에 나방이 끼어 있었어요.\n일하던 사람들은 나방을 기록장에 테이프로 붙였어요. 그 옆에 \"진짜 벌레를 찾은 첫 사례\"라고 적었어요.\n'버그'라는 말은 그 전에도 기술자들이 쓰고 있었어요.",
 // https://github.com/readme/react
 'glossary-r179':"리액트는 '페이스북'이 회사에서 쓰려고 만든 것이에요.\n'페이스북'은 글과 사진을 나누는 서비스예요. 그곳의 개발자 조던 워크가 만들기 시작했어요.\n2013년 5월에 누구나 쓸 수 있게 내놓았어요.\n회사 밖 사람들도 가져다 쓰고 고치면서 널리 퍼졌어요.",
 // https://www.computerworld.com/article/1457456/after-controversy-torvalds-begins-work-on-git.html
 'glossary-r186':"이 이름은 만든 사람의 농담에서 나왔어요.\n2005년에 리누스 토르발스가 Git을 만들었어요.\n'git'은 영국에서 '못된 녀석'을 뜻하는 속된 말이에요.\n토르발스는 '내 일에는 내 이름을 붙인다'며 스스로를 놀렸어요.",
 // https://www.techradar.com/pro/its-35-years-since-linus-torvalds-first-revealed-linux-calling-it-just-a-hobby-how-wrong-he-was
 'glossary-r205':"리눅스를 만든 사람은 처음에 \"그냥 취미\"라고 했어요.\n1991년 8월, 핀란드의 대학생 리누스 토르발스가 인터넷 게시판에 글을 올렸어요.\n크고 전문적인 것은 안 될 취미 프로그램이라고 소개했어요.\n지금은 전 세계의 많은 서버가 리눅스를 써요. 리눅스를 나타내는 그림은 펭귄이에요.",
 // https://w3.org/blog/2019/10/happy-25th-anniversary-world-wide-web-consortium
 'glossary-r225':"W3C는 웹을 만든 사람이 세웠어요.\n1994년 10월, 팀 버너스리가 미국의 대학 MIT에 이 모임을 만들었어요.\n웹이 여러 갈래로 나뉘지 않고 함께 자라려면 약속이 필요했기 때문이에요.",
 // https://www.theregister.com/2015/04/29/visual_studio_code/
 'glossary-r236':"VS Code는 마이크로소프트가 내놓았어요.\n'마이크로소프트'는 윈도우를 만든 회사예요.\n2015년 4월 개발자 행사에서 이 프로그램을 처음 알렸어요.\n윈도우뿐 아니라 맥과 리눅스에서도 무료로 쓸 수 있게 해서 눈길을 끌었어요.",
 // https://cameronmcefee.com/work/the-octocat/
 'glossary-r004':"GitHub의 상징은 고양이와 문어를 섞은 그림이에요.\n이 그림의 이름은 '옥토캣'이에요.\n영국의 그림 작가 사이먼 옥슬리가 그린 그림에서 시작했어요.\nGitHub가 그 그림의 권리를 사서 마스코트로 삼았어요. '마스코트'는 상징 캐릭터예요.",
 // https://www.theregister.com/2025/11/06/vibe_coding_escape_the_clutches/
 'glossary-r006':"'바이브 코딩'은 글 하나에서 퍼진 말이에요.\n2025년 2월에 AI 연구자 안드레이 카파시가 인터넷에 쓴 표현이에요.\n그는 '느낌에 몸을 맡기고 코드를 잊는다'는 뜻으로 이 말을 소개했어요.\n그해 영국의 콜린스 사전이 이 말을 올해의 단어로 뽑았어요.",
 // https://www.designcouncil.org.uk/our-resources/the-double-diamond/history-of-the-double-diamond/
 'glossary-r009':"이 마름모 그림은 영국의 디자인 진흥 기관이 퍼뜨렸어요.\n기관 이름은 '디자인 카운슬'이에요. 이 기관은 사람들이 디자인을 널리 쓰게 도와요.\n2003년에 \"디자인 과정을 어떻게 설명하지?\"라는 질문이 나왔어요.\n기관의 팀이 여러 디자인 일을 살펴 2004년에 이 그림을 내놓았어요.",
 // https://en.wikipedia.org/wiki/Jiro_Kawakita
 'glossary-r011':"이 방법은 'KJ법'이라고도 불려요.\n'KJ'는 일본의 학자 가와키타 지로의 이름 앞 글자를 딴 것이에요.\n그는 1960년대에 현장에서 모은 많은 기록을 정리하려고 이 방법을 다듬었어요.\n지금은 디자인 회의에서 이 방법으로 쪽지를 붙이는 모습을 자주 볼 수 있어요.",
 // https://www.nngroup.com/people/don-norman/
 'glossary-r018':"'사용자 경험'이라는 말은 컴퓨터 회사의 직함에도 쓰였어요.\n'직함'은 일하는 자리의 이름이에요.\n1990년대에 도널드 노먼은 컴퓨터 회사 애플에서 일했어요.\n그의 팀 이름이 '사용자 경험' 사무실이었어요. 노먼의 팀은 화면만이 아니라 사람이 겪는 일 전체를 보려 했어요.",
 // https://blog.adobe.com/en/publish/2025/02/19/celebrating-35-years-of-creativity-community-innovation-with-adobe-photoshop
 'glossary-r029':"유명한 사진 고치기 도구에도 처음에는 겹이 없었어요.\n'포토샵'이라는 도구예요.\n1994년에 나온 세 번째 판에서 레이어 기능이 생겼어요.\n그래서 사람들이 그림의 한 부분만 따로 고칠 수 있게 되었어요.",
 // https://en.wikipedia.org/wiki/Leading
 'glossary-r043':"영어에서는 행간을 '레딩'이라고도 불러요.\n'레드'는 '납'이라는 금속이에요.\n옛날 인쇄공은 금속 글자로 한 줄씩 짜 맞췄어요.\n인쇄공은 줄 사이를 띄우려고 얇은 납 조각을 끼웠어요.\n그 납 조각의 이름이 지금까지 남았어요.",
 // https://www.fastcompany.com/1403230/googles-marissa-mayer-assaults-designers-data
 'glossary-r064':"구글은 파란색 하나를 고르려고 41가지 파란색을 시험했다고 해요.\n디자이너들이 두 파란색 가운데 고르지 못했어요.\n그래서 팀은 그 사이의 색을 잘게 나누었어요.\n어느 색의 글자를 사람들이 더 누르는지 견주었어요.\n숫자를 지나치게 따른다는 비판도 있었어요.",
 // https://en.wikipedia.org/wiki/CMYK_color_model
 'glossary-r068':"CMYK의 K는 '검정(black)'의 첫 글자가 아니에요.\nK는 '열쇠'라는 뜻의 영어 'Key'에서 왔어요.\n옛 인쇄에서는 가장 자세한 그림을 담은 판을 '키 판'이라고 불렀어요.\n다른 색의 판들은 이 키 판에 위치를 맞췄어요.\n키 판에는 주로 검정 잉크를 썼어요.",
 // https://amitmerchant.com/why-radio-buttons-are-called-radio-buttons
 'glossary-r073':"이 이름은 옛날 라디오에서 왔다고 해요.\n특히 자동차 라디오에는 방송을 골라 두는 버튼이 줄지어 있었어요.\n운전하는 사람이 한 버튼을 누르면 눌려 있던 버튼이 튀어나왔어요.\n화면의 동그라미도 똑같이 하나만 눌려요.",
 // https://www.cs.cmu.edu/~bam/papers/percentdoneCHI85.pdf
 'glossary-r082':"1985년에 연구자 브래드 마이어스가 진행 표시를 시험했어요.\n48명이 진행 표시가 있는 화면과 없는 화면을 써 봤어요.\n열 명 가운데 아홉 명 가까이가 진행 표시를 좋아했어요.\n마이어스는 표시가 정확하지 않아도 없는 것보다 낫게 여겼다고 말했어요.",
 // https://www.etymonline.com/word/navigation
 'glossary-r096':"'내비게이션'은 원래 바다에서 쓰던 말이에요.\n옛 라틴말에서 '나비스'는 '배'를 뜻해요.\n여기에 '몰다'라는 뜻의 말이 붙었어요.\n배를 모는 일이 길을 찾는 일이 되었어요.\n이제는 화면의 메뉴 길에도 이 말을 써요.",
 // https://www.merriam-webster.com/dictionary/audience
 'glossary-r100':"'오디언스'는 '듣는다'는 말에서 왔어요.\n옛 라틴말 '아우디레'가 '듣다'라는 뜻이에요.\n영어에서도 처음에는 '듣는 일'을 뜻했어요.\n나중에 '듣는 사람들'을 가리키게 되었어요.\n이제는 광고를 '보는' 사람들도 오디언스라고 불러요.",
 // https://en.wikipedia.org/wiki/Cyrill_Demian
 'glossary-r124':"'아코디언'이라는 악기 이름은 1829년 특허에 쓰였어요.\n'특허'는 새 발명을 지켜 주는 권리예요.\n오스트리아 빈의 시릴 데미안이 이 악기의 특허를 받았어요.\n이름은 '화음'을 뜻하는 독일말에서 왔다고 해요.\n'화음'은 여러 음이 함께 나는 소리예요.",
 // https://news.microsoft.com/source/2001/10/15/microsoft-hails-10-years-of-publisher
 'glossary-r126':"마이크로소프트의 '퍼블리셔'라는 도구가 위저드를 알렸어요.\n1991년 무렵에 나온, 안내문을 만드는 도구예요.\n디자인을 모르는 사람도 질문에 답하면 문서가 만들어졌어요.\n회사는 이 안내 기능을 '위저드'라고 불렀어요.",
 // https://en.wikipedia.org/wiki/Markdown
 'glossary-r153':"마크다운은 2004년에 존 그루버가 내놓았어요.\n그루버는 전자 우편을 쓰는 버릇에서 가장 많이 배웠다고 했어요.\n사람들은 편지에서 별표로 말을 강조하곤 했어요.\n그루버는 그런 기호를 글쓰기 규칙으로 만들었어요.",
 // https://www.weforum.org/stories/2015/03/why-do-we-call-it-the-cloud
 'glossary-r156':"왜 하필 '구름'일까요?\n통신 기술자는 복잡한 연결망을 그림에 다 그리지 않았어요.\n기술자는 속을 몰라도 되는 부분을 구름 모양으로 그렸어요.\n그 구름 그림이 인터넷 너머를 가리키는 말이 되었다고 해요.",
 // https://contentsnare.com/html-history/
 'glossary-r162':"팀 버너스리는 스위스의 연구소 'CERN'에서 일했어요.\n그 사람은 연구 문서를 서로 연결해 읽는 방법을 만들었어요.\n1991년에 나온 설명서에는 표시가 18가지 있었어요.\n지금의 HTML은 그때보다 표시가 훨씬 많아요.",
 // https://en.wikipedia.org/wiki/Flutter_(software)
 'glossary-r184':"Flutter의 처음 이름은 '스카이'(하늘)였어요.\n구글은 2015년에 이 도구를 '스카이'라는 이름으로 소개했어요.\n화면을 1초에 120번 그릴 만큼 빠르게 하겠다고 했어요.\n같은 해에 이름이 Flutter로 바뀌었어요.",
 // https://spectrum.ieee.org/from-punch-cards-to-python
 'glossary-r199':"그레이스 호퍼는 1952년에 'A-0'이라는 초기의 컴파일러를 만들었어요.\n호퍼는 처음에 사람들이 이것을 쓰려 하지 않았다고 돌아봤어요.\n사람들은 컴퓨터가 셈만 할 수 있다고 여겼기 때문이에요.",
 // https://siliconangle.com/blog/2013/04/01/the-birth-of-node-where-did-it-come-from-creator-ryan-dahl-shares-the-history/
 'glossary-r214':"라이언 달은 2009년에 Node.js를 발표했어요.\n달은 사진을 올릴 때 보이는 진행 막대를 보며 고민했다고 돌아봤어요.\n서버가 파일이 얼마나 올라갔는지 창에 알려 주기가 까다로웠기 때문이에요.\n'서버'는 자료를 받고 보내는 컴퓨터예요.",
 // https://en.wikipedia.org/wiki/World_Wide_Web_Wanderer
 'glossary-r215':"1993년에 미국의 대학생 매슈 그레이가 '원더러'를 만들었어요.\n'원더러'는 '떠돌아다니는 사람'이라는 뜻이에요.\n이 도구는 인터넷 화면을 돌며 웹이 얼마나 커졌는지 쟀어요.\n웹을 돌아다니는 초기의 자동 도구로 꼽혀요.",
 // https://computer.rip/2024-02-25-a-history-of-the-tty.pdf
 'glossary-r237':"초기의 컴퓨터에는 지금 같은 화면이 없었어요.\n사람들은 '텔레타이프'라는 글자 치는 기계를 이어 썼어요.\n사람이 글자를 치면 컴퓨터의 답이 종이에 찍혔어요.\n그 흔적으로 지금도 'tty'라는 줄임말이 남아 있어요.",
 // https://www.uni-bielefeld.de/fakultaeten/soziologie/forschung/luhmann-archiv/pdf/jschmidt_zettelkasten-als-uberraschungsgenerator.pdf
 'added-obsidian':"메모를 이어 두는 방법으로 '제텔카스텐'이 유명해요.\n독일말로 '쪽지 상자'라는 뜻이에요.\n독일의 학자 니클라스 루만은 약 9만 장의 카드를 모았어요.\n루만은 카드마다 번호를 붙여 서로 이었어요.\n옵시디언의 잇기 기능으로 비슷하게 해 볼 수 있어요.",
 // https://link.springer.com/article/10.1007/s10648-019-09465-5
 'glossary-r050':"'인지부하 이론'은 호주의 학자 존 스웰러가 정리한 것으로 알려져 있어요.\n스웰러는 1988년에 문제를 풀며 배우는 과정을 다룬 글을 냈어요.\n문제를 푸느라 머리가 바쁘면 배우는 데 쓸 힘이 모자란다고 보았어요.",
 // https://sites.pitt.edu/~dash/grimm015.html
 'glossary-r098':"'헨젤과 그레텔' 이야기를 아시나요?\n헨젤은 돌아올 길을 표시하려고 빵 부스러기를 떨어뜨렸어요.\n그런데 새들이 부스러기를 먹어 버려 길을 잃었어요.\n화면의 브레드크럼은 다행히 사라지지 않아요.",
 // https://www.nngroup.com/articles/ten-usability-heuristics/
 'glossary-r101':"덴마크 출신의 전문가 야콥 닐슨과 롤프 몰리히는 1990년 무렵 점검 원칙을 발표했어요.\n닐슨은 1994년에 사용성 문제 249개를 분석해 원칙을 다듬었어요.\n그렇게 정리한 10가지가 지금도 널리 쓰여요.",
 // https://www.library.hbs.edu/working-knowledge/clay-christensens-milkshake-marketing
 'glossary-r118':"'밀크셰이크' 이야기가 유명해요.\n학자 클레이 크리스텐슨은 한 가게의 손님이 왜 셰이크를 사는지 살폈어요.\n아침 손님은 긴 출근길의 심심함과 허기를 달래려고 샀다고 해요.\n같은 셰이크라도 손님이 맡기는 일은 다를 수 있다는 뜻이에요.",
 // https://learn.microsoft.com/en-us/typography/truetype/history
 'glossary-r121':"TrueType은 '애플'이 1980년대 후반에 만든 글꼴 기술이에요.\n당시에는 '어도비'라는 회사의 글꼴 기술이 앞서 있었어요.\n애플은 '마이크로소프트'도 TrueType을 쓰게 해 주었어요.\n그래서 TTF가 여러 컴퓨터에 퍼졌어요.",
 // https://www.yorku.ca/mack/hhci2018.html
 'glossary-r139':"1954년 '폴 피츠'는 사람의 손 움직임을 재는 실험 결과를 발표했어요.\n사람들은 두 판을 막대로 번갈아 빠르게 두드렸어요.\n판이 좁고 멀수록 두드리는 데 시간이 더 걸렸어요.",
 // https://en.wikipedia.org/wiki/Occam%27s_razor
 'glossary-r141':"'윌리엄 오컴'은 14세기에 활동한 영국의 학자예요.\n정작 오컴은 이 원칙을 '면도날'이라고 부르지 않았다고 해요.\n'면도날'이라는 이름은 수백 년 뒤인 17세기에 나타났어요.",
 // https://brendaneich.com/?p=1400
 'glossary-r163':"'브렌던 아이크'는 1995년에 '넷스케이프'라는 회사에서 이 언어를 만들었어요.\n처음 시험판은 열흘 만에 만들었다고 해요.\n이름은 '모카', '라이브스크립트'를 거쳐 JavaScript가 됐어요.\n당시 인기 있던 'Java'의 덕을 보려 했다는 이야기가 있어요.",
 // https://www.whatmatters.com/stories/the-origin-story
 'glossary-r166':"OKR은 '인텔'이라는 회사의 '앤디 그로브'가 널리 쓰게 한 것으로 알려져 있어요.\n그로브에게 배운 '존 도어'는 1999년 무렵 '구글'에 이 방법을 소개했어요.\n그 뒤 많은 회사가 따라 쓰게 됐어요.",
 // https://en.wikipedia.org/wiki/Rosser_Reeves
 'glossary-r182':"USP는 광고인 '로서 리브스'가 널리 알린 말로 알려져 있어요.\n리브스는 'M&M's' 초콜릿 광고에 \"손이 아니라 입에서 녹아요\"라는 말을 썼어요.\n겉을 감싼 초콜릿의 다른 점을 한 문장으로 알린 거예요.",
 // https://getbootstrap.com/docs/4.0/about/history/
 'glossary-r183':"Bootstrap은 '트위터'의 '마크 오토'와 '제이컵 손턴'이 만들었어요.\n회사 안에서 화면을 비슷한 모양으로 만들려고 시작했어요.\n2011년에 누구나 쓸 수 있게 공개했어요.",
 // https://www.google.com/press/pressrel/urchin.html
 'glossary-r202':"GA는 처음부터 '구글'이 만든 것이 아니에요.\n'어친(Urchin)'이라는 회사가 홈페이지 방문을 분석하는 도구를 만들었어요.\n2005년에 '구글'이 그 회사를 사들여 GA로 키웠어요.",
 // https://dev.to/mohsinalipro/the-weird-story-behind-n8n-why-its-spelled-that-way-and-what-it-really-means-3c3c
 'glossary-r227':"이 도구를 만든 '얀 오버하우저'는 처음에 'nodemation'이라고 불렀어요.\n이름이 길어 명령 창에 적기 번거로웠다고 해요.\n그래서 첫 n과 끝 n 사이의 8글자를 숫자 8로 줄여 n8n이 됐어요.",
 // https://www.businesswire.com/news/home/20220222005231/en/Integromat-Evolves
 'glossary-r228':"Make의 옛 이름은 '인테그로맷'이에요.\n2022년 2월에 'Make'라는 새 이름으로 바꿨어요.\n그래서 옛 설명 글에는 '인테그로맷'이라고 적혀 있기도 해요.",
 // https://multicians.org/shell.html
 'glossary-r239':"'셸'이라는 이름은 프랑스의 컴퓨터 학자 '루이 푸쟁'이 지었다고 해요.\n1964년 무렵 'Multics'라는 컴퓨터 체계를 만들 때였어요.\n안쪽의 핵심을 감싼 바깥 껍데기라는 그림으로 이해할 수 있어요.",
 // https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
 'added-llm-wiki':"'LLM 위키'라는 생각은 '안드레 카파시'가 2026년 4월에 소개하며 널리 알려졌어요.\nAI에게 자료를 읽히고 위키를 가꾸게 하자는 제안이었어요.",
 // https://alistapart.com/article/responsive-web-design
 'glossary-r091':"'에단 마콧'은 2010년에 '반응형 웹 디자인'이라는 글을 발표했어요.\n'반응형'은 화면 크기에 맞춰 모양이 바뀐다는 뜻이에요.\n그 뒤 브레이크포인트라는 말도 널리 쓰이게 됐어요.",
 // https://en.wikipedia.org/wiki/The_Design_of_Everyday_Things
 'glossary-r106':"'어포던스'는 심리학자 '제임스 깁슨'이 만든 말로 알려져 있어요.\n'도널드 노먼'은 1988년 책에서 이 말을 물건 디자인에 끌어왔어요.\n노먼은 나중에 알아보게 하는 표시를 '시그니파이어'라고 따로 불렀어요.",
 // https://pubmed.ncbi.nlm.nih.gov/13310704/
 'glossary-r140':"'조지 밀러'는 1956년에 「마법의 숫자 7, 더하기 빼기 2」라는 글을 냈어요.\n여러 실험을 모아 사람이 다룰 수 있는 양의 한계를 살폈어요.\n'7'은 눈길을 끄는 표현이었고, 지금은 더 적게 보는 연구도 있어요.",
 // https://en.wikipedia.org/wiki/Mermaid_(software)
 'glossary-r152':"머메이드는 스웨덴의 개발자 '크누트 스베이드크비스트'가 2014년에 만들었어요.\n아이들이 보던 영화 '인어공주'에서 이름을 따왔다는 이야기가 있어요.",
 // https://amplitude.com/blog/pirate-metrics-framework
 'glossary-r201':"'AARRR'는 투자자 '데이브 매클루어'가 2007년 발표에서 알린 틀이에요.\n영어 머리글자를 이어 읽으면 해적의 '아르' 소리처럼 들려요.\n그래서 '해적 지표'라는 별명이 붙었어요.",
 // https://en.wikipedia.org/wiki/SQL
 'glossary-r208':"SQL은 'IBM'의 '도널드 체임벌린'과 '레이먼드 보이스'가 만들었어요.\n처음 이름은 '시퀄(SEQUEL)'이었어요.\n다른 회사의 상표와 겹쳐 SQL로 줄였다는 이야기가 있어요.",
 // https://en.wikipedia.org/wiki/Lint_(software)
 'glossary-r220':"'스티븐 존슨'은 1978년 '벨 연구소'에서 '린트'라는 도구를 만들었어요.\n옷의 보풀을 걸러 내는 건조기 필터처럼 작은 흠을 잡는다는 이름이에요.\n지금은 비슷한 검사 도구를 모두 '린터'라고 불러요.",
 // https://www.infoq.com/news/2020/01/playwright-browser-automation/
 'glossary-r221':"플레이롸이트는 '마이크로소프트'가 2020년 1월에 알린 도구예요.\n앞서 '퍼피티어'라는 비슷한 도구를 만들던 개발자들이 참여했어요.",
 // https://www.w3.org/press-releases/1999/wcag/
 'glossary-r224':"WCAG 1.0은 1999년 5월 5일 '월드 와이드 웹 컨소시엄'이 발표했어요.\n이 단체는 웹의 표준을 정해요. 2008년에는 2.0이 나왔어요.",
 // https://en.wikipedia.org/wiki/Tatu_Yl%C3%B6nen
 'added-ssh':"핀란드의 연구자 '타투 윌뢰넨'은 1995년에 SSH를 만들어 공개했어요.\n학교 통신망에서 비밀번호를 엿본 공격이 계기가 됐다고 알려져 있어요.",
 // https://en.wikipedia.org/wiki/Parallel_coordinates
 'glossary-r144-part-2':"이 그림의 뿌리는 1885년 프랑스의 수학자 '모리스 도카뉴'라는 설이 있어요.\n'앨프리드 인셀버그'는 나중에 여러 값을 보는 방법으로 다듬어 널리 알렸어요.",
 // https://en.wikipedia.org/wiki/Kent_Beck
 'glossary-r210':"'켄트 벡'은 2003년에 『테스트 주도 개발』이라는 책을 냈어요.\n벡은 이 방식을 새로 만든 것이 아니라 다시 찾아냈다고 말했다고 해요.",
 // https://en.wikipedia.org/wiki/Bob_Bemer
 'glossary-r234':"'밥 비머'는 1960년에 글자 규칙을 넓히는 '이스케이프' 방식을 제안했어요.\n컴퓨터 글자 약속 '아스키'를 만드는 데에도 참여했어요.",

};
export const TERM_STORIES=Object.fromEntries(Object.entries(STORIES).map(([id,story])=>[id,polite(story)]));

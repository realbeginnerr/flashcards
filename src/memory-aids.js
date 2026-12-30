// '이 개념 까먹지 않게 도와드릴게요' of a word: ties the new idea to something the reader knows,
// 500 characters at most with spaces (docs/term-definition-guide.md, section 18).
export const MEMORY_TITLE='이 개념 까먹지 않게 도와드릴게요';
// Every card's text opens with the same sentences, so the reader knows to read this part.
const LEAD='지금은 확실히 이해했고 기억에 남을 것 같아도 내일이면 까먹을 수 있어요. 그러니 이 부분도 잘 읽어봐주세요.';
const BODIES={
 // The owner approved this text on 2026-12-30.
 'glossary-r167':`식당의 웨이터를 떠올려 보세요. 손님이 "물 주세요" 하면 웨이터가 물을 가져다줘요.
이렇게 가져다주는 일을 '서빙'이라고 해요. '서빙'과 '서버'는 같은 말에서 나왔어요.
그러니 서버는 컴퓨터 나라의 웨이터예요. 휴대폰이 "주문 내역 주세요" 하면 서버가 가져다줘요.`,
 // Level 1, first ten (2026-12-30): written by Claude, waiting for the owner to read.
 'glossary-r005':"가게 앞에서 손님을 세는 점원을 떠올려 보세요. 점원은 몇 명이 왔고 무엇을 만졌는지 적어요.\n앰플리튜드는 홈페이지에 서 있는 그 점원이에요. '앰프'처럼 작은 움직임도 크게 들려준다고 기억해도 좋아요.",
 'glossary-r007':"할머니가 직접 기른 채소를 자기 집 앞에서 파는 모습을 떠올려 보세요.\n'자기 회사'의 '몰'이 자사몰이에요. 내 집 앞 가게라고 기억하면 돼요.",
 'glossary-r008':"명절 앞 전통시장을 떠올려 보세요. 가게가 여러 곳이고 누구네 사과가 싼지 비교해요.\n오픈마켓은 휴대폰 속에 들어온 그 시장이에요.",
 'glossary-r013':"우리 집 부엌을 떠올려 보세요. 자주 쓰는 그릇이 손 닿는 곳에 있으면 편해요.\n프로덕트 디자이너는 화면 속 그릇 자리를 편하게 정해 주는 사람이에요.",
 'glossary-r014':"옷본을 보고 실제 옷을 만드는 재봉사를 떠올려 보세요.\n디자이너의 그림이 옷본이라면, 퍼블리셔는 누를 수 있는 화면으로 바느질하는 사람이에요.",
 'glossary-r017':"잔칫상 차리기를 떠올려 보세요. 같은 음식도 보기 좋게 담으면 손이 먼저 가요.\n콘텐츠는 음식, 디자인은 담는 일이라고 기억하면 돼요.",
 'glossary-r020':"미용실에서 사진을 보여 주며 \"이런 느낌으로요\" 하는 모습을 떠올려 보세요.\n그 사진들을 한 판에 모은 것이 무드보드예요.",
 'glossary-r021':"가게 간판을 떠올려 보세요. 멀리서 간판만 봐도 어느 가게인지 알아요.\n키비주얼은 광고의 간판이에요. '키'는 열쇠처럼 가장 중요한 것이라고 기억해요.",
 'glossary-r026':"이불을 널 때 양팔을 옆으로 벌리는 모습을 떠올려 보세요.\n그 양팔 길이 방향이 너비예요. W는 두 팔을 벌린 모양 같다고 기억해도 좋아요.",
 'glossary-r027':"아이 키를 문틀에 표시하던 모습을 떠올려 보세요.\n바닥에서 머리까지가 높이예요. H는 키를 재는 사다리 모양이라고 기억해요.",
};
export const MEMORY_AIDS=Object.fromEntries(Object.entries(BODIES).map(([id,body])=>[id,`${LEAD}\n${body}`]));

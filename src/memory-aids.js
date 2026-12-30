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
};
export const MEMORY_AIDS=Object.fromEntries(Object.entries(BODIES).map(([id,body])=>[id,`${LEAD}\n${body}`]));

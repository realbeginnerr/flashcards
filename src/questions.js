// A question the reader may have, with its answer, after a paragraph (docs/term-definition-guide.md).
// Each entry: the sentence that ends the paragraph, the question, the answer.
export const QUESTIONS=new Map([
 ['glossary-r167',[
  ["컴퓨터나 프로그램을 서버라고 해요.","아무 컴퓨터나 '서버'라고 부를 수 있는 건가요?","아니에요. 크기나 모양이 아니라 하는 일을 보고 불러요. 다른 컴퓨터가 요청하는 것을 내주고 있으면 서버예요. 집에 있는 보통 컴퓨터도 그 일을 맡으면 서버가 돼요."],
  ["회원 정보를 서버에 보관해 두기 때문이에요.","회원 정보를 왜 휴대폰에 두지 않고 서버에 두나요?","휴대폰을 잃어버리거나 바꿔도 다시 로그인할 수 있어야 해서예요. 회원 정보를 휴대폰에만 두면 휴대폰과 함께 사라져요."],
  ["집에 있는 보통 컴퓨터도 서버 일을 할 수 있어요.","서버가 고장 나면 어떻게 되나요?","앱이 주문 내역을 받아 올 수 없어요. 그래서 '잠시 후 다시 해 주세요' 같은 말이 나와요. 서버가 다시 일하면 보통 다시 볼 수 있어요."],
 ]],
]);
export const askedAfter=term=>(QUESTIONS.get(term.id)??[]).reduce((next,[end,question,answer])=>{
 const key=['definition','explanation','example'].find(name=>next[name]?.includes(end));
 return key?{...next,[key]:next[key].replace(end,`${end}\n\nQ. ${question}\nA. ${answer}`)}:next;
},term);

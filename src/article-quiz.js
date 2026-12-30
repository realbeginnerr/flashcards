// The multiple-choice quiz at the end of each step: picking an option says right or wrong at once, and it can be retried.
export function initArticleQuiz({document}){
 document.addEventListener('change',event=>{
  const input=event.target.closest?.('.quiz input[type="radio"]');
  if(!input)return;
  const quiz=input.closest('.quiz'),right=input.value===quiz.dataset.answer;
  quiz.querySelector('.quiz-result').textContent=right?'정답이에요. '+quiz.dataset.explain:'아쉬워요. 다시 골라 보세요.';
  quiz.classList.toggle('is-correct',right);
  quiz.classList.toggle('is-wrong',!right);
 });
}

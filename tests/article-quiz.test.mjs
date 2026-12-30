import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {initArticleQuiz} from '../src/article-quiz.js';
import {renderWebDevelopmentPage,renderAppDevelopmentPage} from '../scripts/development-article.mjs';

test('every step of the development guides ends with one quiz that answers right or wrong',async()=>{
 for(const render of [renderWebDevelopmentPage,renderAppDevelopmentPage]){
  const win=new Window();
  try{
   const doc=win.document;
   doc.write((await render()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<link\b[^>]*>/g,''));
   const quizzes=[...doc.querySelectorAll('.quiz')];
   assert.equal(quizzes.length,7);
   for(const quiz of quizzes){
    const next=quiz.nextElementSibling;
    assert.ok(next.matches('h2, .step-anchor'),'the quiz closes its step');
    assert.equal(quiz.querySelectorAll('input[type="radio"]').length,3);
    assert.equal(quiz.querySelectorAll('a').length,0);
   }
   initArticleQuiz({document:doc});
   const quiz=quizzes[0],inputs=[...quiz.querySelectorAll('input')],answer=Number(quiz.dataset.answer);
   const pick=input=>{input.checked=true;input.dispatchEvent(new win.Event('change',{bubbles:true}));return quiz.querySelector('.quiz-result').textContent;};
   assert.match(pick(inputs[(answer+1)%3]),/다시 골라/);
   assert.match(pick(inputs[answer]),/^정답이에요/);
  }finally{win.close();}
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {initArticleQuiz} from '../src/article-quiz.js';
import {renderWebDevelopmentPage,renderAppDevelopmentPage} from '../scripts/development-article.mjs';
import {renderProjectManagementPage} from '../scripts/project-management-article.mjs';
import {renderBusinessItemPage} from '../scripts/business-item-article.mjs';
import {renderPlanningPage,renderBrandPage,renderImagePage,renderDocumentPage} from '../scripts/creative-articles.mjs';
import {renderThreadPage} from '../scripts/thread-article.mjs';
import {renderDetailDesignerPage} from '../scripts/detail-designer-article.mjs';
import {renderUxuiDesignerPage} from '../scripts/uxui-designer-article.mjs';

test('every step of every guide ends with one quiz that answers right or wrong',async()=>{
 for(const [render,steps] of [[renderWebDevelopmentPage,7],[renderAppDevelopmentPage,7],[renderThreadPage,7],[renderDetailDesignerPage,7],[renderUxuiDesignerPage,10],[renderProjectManagementPage,7],[renderBusinessItemPage,7],[renderPlanningPage,7],[renderBrandPage,7],[renderImagePage,7],[renderDocumentPage,7]]){
  const win=new Window();
  try{
   const doc=win.document;
   doc.write((await render()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<link\b[^>]*>/g,''));
   const quizzes=[...doc.querySelectorAll('.quiz')];
   assert.equal(quizzes.length,steps,render.name);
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

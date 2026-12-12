import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {CHIPS,TEMPLATES,GRAPE_KEY,grapeInfo,loadGrapes,bunchRows,mountGoalBoard,initGrapeSteps} from '../src/grapes.js';
import {renderThreadPage} from '../scripts/thread-article.mjs';
import {renderDetailDesignerPage} from '../scripts/detail-designer-article.mjs';
import {renderUxuiDesignerPage} from '../scripts/uxui-designer-article.mjs';

function board(saved){
 const win=new Window({url:'http://localhost:4174/'});
 if(saved)win.localStorage.setItem(GRAPE_KEY,JSON.stringify(saved));
 win.confirm=()=>true;
 const root=win.document.createElement('div');win.document.body.append(root);
 mountGoalBoard(root,win);
 return {win,root,stored:()=>loadGrapes(win.localStorage),click:selector=>root.querySelector(selector).click()};
}

test('chip steps match the built step pages',async()=>{
 const pages={'thread-marketer':renderThreadPage,'detail-page-designer':renderDetailDesignerPage,'uxui-designer':renderUxuiDesignerPage};
 for(const chip of CHIPS.filter(item=>item.page)){
  const doc=new Window().document;doc.write((await pages[chip.id]()).replace(/<script\b[^>]*>[\s\S]*?<\/script>|<link\b[^>]*>/g,''));
  const titles=[...doc.querySelectorAll('.article-body h2')].map(h=>h.textContent.match(/Step \d+\. (.+)$/)?.[1]).filter(Boolean);
  assert.deepEqual(titles,chip.steps);
  assert.equal(doc.querySelectorAll('.grape-step-button').length,chip.steps.length);
  for(let n=1;n<=chip.steps.length;n++)assert.ok(doc.getElementById(`step-${n}`));
 }
});

test('every recommended goal uses real grapes and rows add up',()=>{
 for(const template of TEMPLATES)for(const key of template.grapes)assert.ok(grapeInfo(key),`${template.name} ${key}`);
 for(let n=1;n<=40;n++)assert.equal(bunchRows(n).reduce((a,b)=>a+b,0),n);
});

test('one press on a ready goal fills a bunch; grapes without content stay closed',()=>{
 const ui=board();
 assert.equal(ui.root.querySelectorAll('.goal-option').length,TEMPLATES.length);
 assert.equal(ui.root.querySelectorAll('input').length,0);
 assert.equal(ui.root.querySelectorAll('.grape.is-empty').length,10);
 ui.click('[data-template="0"]');
 const goal=ui.stored().goals[0];
 assert.equal(goal.name,'iOS 모바일 앱 출시하기');
 assert.equal(ui.root.querySelectorAll('.goal-option').length,0);
 assert.equal(goal.grapes.length,TEMPLATES[0].grapes.length);
 assert.ok(goal.grapes.includes('business:1'));
 const locked=ui.root.querySelectorAll('.grape.is-disabled');
 assert.equal(locked.length,TEMPLATES[0].grapes.filter(key=>!grapeInfo(key).href).length);
 assert.ok([...locked].every(el=>el.tagName==='SPAN'&&!el.hasAttribute('href')));
 assert.equal(ui.root.querySelectorAll('.grape-list li.is-disabled button,.grape-list li.is-disabled a').length,0);
 ui.click('.grape-actions [data-goal-action="attach"]');
 assert.deepEqual(ui.stored().done,['uxui-designer:1']);
 assert.equal(ui.root.querySelector('.grape-count').textContent,`1 / ${goal.grapes.length}`);
 ui.win.close();
});

test('custom goal picks single steps, shares stickers and keeps them when removed',()=>{
 const ui=board({goals:[{id:'a',name:'<b>내 목표</b>',grapes:['detail-page-designer:2']}],done:['uxui-designer:4']});
 assert.equal(ui.root.querySelector('.grape-bunch h3').textContent,'<b>내 목표</b>');
 ui.click('[data-goal-action="new"]');
 ui.click('[data-goal-action="custom"]');
 const name=ui.root.querySelector('.goal-name input');name.value='디자인만';name.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
 const box=ui.root.querySelector('input[value="uxui-designer:4"]');box.checked=true;box.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
 ui.root.querySelector('.goal-editor').dispatchEvent(new ui.win.Event('submit',{cancelable:true,bubbles:true}));
 assert.deepEqual(ui.stored().goals.map(goal=>goal.name),['<b>내 목표</b>','디자인만']);
 assert.equal([...ui.root.querySelectorAll('.grape-count')].at(-1).textContent,'1 / 1');
 ui.click('[data-goal-action="remove"][data-goal="a"]');
 assert.equal(ui.stored().goals.length,1);
 assert.deepEqual(ui.stored().done,['uxui-designer:4']);
 ui.win.close();
});

test('broken saved data does not break the board and a step button attaches a grape',()=>{
 const win=new Window();
 win.localStorage.setItem(GRAPE_KEY,'{oops');
 assert.deepEqual(loadGrapes(win.localStorage),{goals:[],done:[]});
 win.document.body.innerHTML='<p class="grape-step" hidden><button data-grape-key="thread-marketer:1"></button></p>';
 initGrapeSteps({document:win.document,window:win});
 const button=win.document.querySelector('button');
 assert.equal(win.document.querySelector('.grape-step').hasAttribute('hidden'),false);
 button.click();
 assert.equal(button.getAttribute('aria-pressed'),'true');
 assert.deepEqual(loadGrapes(win.localStorage).done,['thread-marketer:1']);
 button.click();
 assert.deepEqual(loadGrapes(win.localStorage).done,[]);
 win.close();
});

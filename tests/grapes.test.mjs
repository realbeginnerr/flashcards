import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {CHIPS,TEMPLATES,GRAPE_KEY,grapeInfo,loadGrapes,bunchRows,mountGoalBoard,initGrapeSteps} from '../src/grapes.js';
import {renderThreadPage} from '../scripts/thread-article.mjs';
import {renderDetailDesignerPage} from '../scripts/detail-designer-article.mjs';
import {renderUxuiDesignerPage} from '../scripts/uxui-designer-article.mjs';

function board(saved,teams=[]){
 const win=new Window({url:'http://localhost:4174/'});
 if(saved)win.localStorage.setItem(GRAPE_KEY,JSON.stringify(saved));
 win.confirm=()=>true;
 const root=win.document.createElement('div');win.document.body.append(root);
 const teamRoot=win.document.createElement('section');win.document.body.append(teamRoot);
 mountGoalBoard(root,win,{teamRoot,teams});
 return {win,root,teamRoot,stored:()=>loadGrapes(win.localStorage),click:selector=>root.querySelector(selector).click()};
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

const pick=(ui,selector,value)=>{ui.click(`${selector} .dropdown-trigger`);ui.click(`${selector} [data-value="${value}"]`);};
const chosen=(ui,selector)=>ui.root.querySelector(`${selector} [aria-selected="true"]`).textContent;

test('the goal dropdown opens, moves with arrow keys and closes with Escape',()=>{
 const ui=board();
 const field=ui.root.querySelector('.dropdown-trigger'),menu=ui.root.querySelector('.dropdown-menu');
 const press=key=>ui.win.document.activeElement.dispatchEvent(new ui.win.KeyboardEvent('keydown',{key,bubbles:true}));
 field.click();
 assert.equal(menu.hidden,false);
 assert.equal(field.getAttribute('aria-expanded'),'true');
 assert.equal(ui.win.document.activeElement.textContent,'Android 모바일 앱 출시하기');
 press('ArrowDown');
 assert.equal(ui.win.document.activeElement.textContent,'웹사이트 완성하기');
 press('Escape');
 assert.equal(menu.hidden,true);
 assert.equal(ui.win.document.activeElement,field);
 ui.win.close();
});

test('a first visit has the Android goal chosen; without a class there is no way to add a card',()=>{
 const ui=board();
 assert.equal(chosen(ui,'[data-goal-select="goal-default"]'),'Android 모바일 앱 출시하기');
 assert.equal(ui.root.querySelectorAll('.grape-bunch').length,1);
 assert.equal(ui.root.querySelectorAll('[data-bunch="new"],[data-goal-action="custom"],.grape-badge,.grape-waiting').length,0);
 assert.equal(ui.root.querySelectorAll('[data-goal-action="remove"]').length,0);
 assert.deepEqual(ui.stored().goals,[]);
 ui.win.close();
});

test('a class without a card offers one empty bunch, and filling it ends the adding',()=>{
 const ui=board(undefined,TEAMS);
 assert.equal(ui.root.querySelectorAll('.grape-bunch').length,2);
 // The empty card offers two buttons, a ready goal or one built by hand, and no box to type in.
 assert.deepEqual([...ui.root.querySelectorAll('[data-bunch="new"] .grape-bunch-head button')].map(button=>button.textContent),['목표 고르기','직접 만들기']);
 assert.equal(ui.root.querySelector('[data-bunch="new"] .grape-team').textContent,'A반');
 assert.equal(ui.root.querySelectorAll('[data-bunch="new"] .grape.is-empty').length,10);
 assert.equal(ui.root.querySelector('[data-goal-select=""] [data-value="1"]').getAttribute('aria-disabled'),'true');
 pick(ui,'[data-goal-select=""]','0');
 assert.deepEqual(ui.stored().goals.map(goal=>[goal.name,goal.team]),[['Android 모바일 앱 출시하기','b'],['iOS 모바일 앱 출시하기','a']]);
 assert.equal(ui.root.querySelectorAll('[data-bunch="new"]').length,0);
 assert.deepEqual([...ui.root.querySelectorAll('.grape-bunch .grape-team')].map(el=>el.textContent),['A반','B반']);
 ui.win.close();
});

test('the card title changes the goal; grapes without content stay closed',()=>{
 const ui=board();
 pick(ui,'[data-goal-select="goal-default"]','0');
 const goal=ui.stored().goals[0];
 assert.equal(goal.name,'iOS 모바일 앱 출시하기');
 assert.equal(ui.stored().goals.length,1);
 assert.equal(ui.root.querySelectorAll('input').length,0);
 assert.equal(goal.grapes.length,TEMPLATES[0].grapes.length);
 assert.ok(goal.grapes.includes('business:1'));
 const locked=ui.root.querySelectorAll('.grape.is-disabled');
 assert.equal(locked.length,TEMPLATES[0].grapes.filter(key=>!grapeInfo(key).href).length);
 assert.ok([...locked].every(el=>el.tagName==='SPAN'&&!el.hasAttribute('href')));
 // One grape marks where to start; the card only opens it, there is nothing to tick off here.
 assert.deepEqual([...ui.root.querySelectorAll('.grape.is-next')].map(el=>el.getAttribute('href')),['./uxui-designer.html#step-1']);
 assert.equal(ui.root.querySelector('.grape-actions .btn.primary').getAttribute('href'),'./uxui-designer.html#step-1');
 // The button names the grape it starts.
 assert.equal(ui.root.querySelector('.grape-actions .btn.primary').textContent,`${ui.root.querySelector('.grape.is-next').textContent}번 포도알 시작하기`);
 assert.equal(ui.root.querySelectorAll('.grape-actions button').length,0);
 ui.win.close();
 // A grape stuck on the step page moves the mark on.
 const later=board({goals:[goal],done:['uxui-designer:1']});
 assert.deepEqual([...later.root.querySelectorAll('.grape.is-next')].map(el=>el.getAttribute('href')),['./uxui-designer.html#step-2']);
 assert.equal(later.root.querySelector('.grape-count').textContent,`1 / ${goal.grapes.length}`);
 later.win.close();
});

test('the grapes are listed in a popup, and the hand-picking editor opens as one too',()=>{
 const ui=board();
 const dialog=()=>ui.root.querySelector('dialog.goal-dialog');
 assert.equal(dialog(),null);
 const opener=ui.root.querySelector('[data-goal-action="detail"]');
 assert.match(opener.textContent,/포도알 18개 자세히 보기/);
 opener.click();
 assert.equal(dialog().open,true);
 assert.equal(dialog().querySelectorAll('li').length,18);
 assert.equal(dialog().querySelectorAll('li.is-disabled a').length,0);
 ui.click('.goal-dialog [data-goal-action="cancel"]');
 assert.equal(dialog(),null);
 ui.click('[data-goal-action="edit"]');
 assert.equal(dialog().open,true);
 assert.equal(dialog().querySelector('#goal-dialog-title').textContent,'목표 고치기');
 ui.click('.goal-dialog [data-goal-action="cancel"]');
 assert.equal(dialog(),null);
 ui.win.close();
});

test('a goal with every grape stuck says it is complete by itself',()=>{
 const ui=board({goals:[{id:'a',name:'Threads',grapes:['thread-marketer:1']}],done:['thread-marketer:1']});
 const card=ui.root.querySelector('[data-bunch="a"]');
 assert.ok(card.classList.contains('is-complete'));
 assert.match(card.querySelector('[role="status"]').textContent,/다 완료했어요/);
 assert.equal(card.querySelector('.grape-summary .grape-badge').textContent,'완료');
 assert.equal(card.querySelectorAll('.grape-actions>*').length,0);
 ui.win.close();
});

test('custom goal picks single steps, shares stickers and keeps them when removed',()=>{
 const ui=board({goals:[{id:'a',name:'<b>내 목표</b>',grapes:['detail-page-designer:2']}],done:['uxui-designer:4']},TEAMS);
 assert.equal(chosen(ui,'[data-goal-select="a"]'),'<b>내 목표</b>');
 // Class B has no card yet, so its empty bunch offers building one by hand.
 ui.click('[data-goal-action="custom"]');
 const name=ui.root.querySelector('.goal-name input');name.value='디자인만';name.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
 const box=ui.root.querySelector('input[value="uxui-designer:4"]');box.checked=true;box.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
 ui.root.querySelector('.goal-editor').dispatchEvent(new ui.win.Event('submit',{cancelable:true,bubbles:true}));
 assert.deepEqual(ui.stored().goals.map(goal=>goal.name),['<b>내 목표</b>','디자인만']);
 assert.equal(ui.root.querySelector(`[data-bunch="${ui.stored().goals[1].id}"] .grape-count`).textContent,'1 / 1');
 ui.click('[data-goal-action="remove"][data-goal="a"]');
 assert.equal(ui.stored().goals.length,1);
 assert.deepEqual(ui.stored().done,['uxui-designer:4']);
 ui.win.close();
});

const TEAMS=[
 {id:'a',name:'A반',status:'member',members:[{nickname:'<i>새싹</i>',card:{name:'웹사이트 완성하기',done:2,total:12}}]},
 {id:'b',name:'B반',status:'member',members:[]},
 {id:'c',name:'C반',status:'pending',members:[{nickname:'비밀',card:{name:'비밀',done:0,total:1}}]}
];

const toggle=(ui,selector)=>{const box=ui.root.querySelector(selector);box.checked=!box.checked;box.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};

test('a card shows its one class and is public by default; making it private closes that class',()=>{
 const ui=board(undefined,TEAMS);
 const tab=id=>ui.teamRoot.querySelector(`[data-team-tab="${id}"]`).click();
 const card=()=>ui.root.querySelector('[data-bunch="goal-default"]');
 // There is no class to choose: the first card joins the newest approved class by itself.
 assert.equal(card().querySelector('.grape-team').textContent,'B반');
 assert.equal(card().querySelectorAll('input').length,1);
 assert.equal(card().querySelector('[data-public]').checked,true);
 // The section opens on the class that has my card. I have none in A yet, so A is closed; C still waits.
 assert.equal(ui.teamRoot.querySelector('[aria-selected="true"]').dataset.teamTab,'b');
 tab('a');
 assert.match(ui.teamRoot.textContent,/속한 내 카드가 아직 없어요/);
 tab('c');
 assert.match(ui.teamRoot.textContent,/승인을 기다리고/);
 // Filling the class's empty bunch opens that class.
 pick(ui,'[data-goal-select=""]','4');
 tab('a');
 // My card leads, then the teammates; the goal leads each card and the nickname follows.
 const texts=selector=>[...ui.teamRoot.querySelectorAll(selector)].map(el=>el.textContent);
 assert.equal(texts('.team-card h3')[1],'웹사이트 완성하기');
 assert.deepEqual(texts('.team-member span:last-child'),['나','<i>새싹</i>']);
 assert.equal(texts('.team-card h3')[0],ui.stored().goals[1].name);
 assert.equal(ui.teamRoot.querySelectorAll('.team-card .grape.is-done').length,2);
 const second=ui.stored().goals[1].id;
 assert.equal(ui.stored().goals[1].team,'a');
 toggle(ui,`[data-public="${second}"]`);
 assert.equal(ui.stored().goals[1].private,true);
 assert.equal(ui.teamRoot.querySelectorAll('.team-card').length,0);
 assert.match(ui.teamRoot.textContent,/공개하면/);
 // Each class is separate: B is still open to me, with only my card so far.
 tab('b');
 assert.match(ui.teamRoot.textContent,/아직 팀원이 없어요/);
 assert.equal(ui.teamRoot.querySelectorAll('.team-card').length,1);
 // Changing a card's goal keeps its class and keeps it private.
 pick(ui,`[data-goal-select="${second}"]`,'0');
 assert.deepEqual([ui.stored().goals[1].team,ui.stored().goals[1].private],['a',true]);
 assert.equal(ui.root.querySelector(`[data-bunch="${second}"] .grape-share label`).textContent,'팀에 비공개');
 toggle(ui,`[data-public="${second}"]`);
 assert.equal(ui.stored().goals[1].private,undefined);
 ui.win.close();
});

test('each class holds one card, and removing it leaves that class its empty bunch',()=>{
 const older={goals:[{id:'x',name:'첫째',grapes:['uxui-designer:1'],team:'b'},{id:'y',name:'둘째',grapes:['uxui-designer:2'],team:'b'},{id:'z',name:'셋째',grapes:['uxui-designer:3'],team:'a'}]};
 const ui=board(older,TEAMS);
 const shown=()=>[...ui.root.querySelectorAll('.grape-bunch')].map(el=>el.dataset.bunch);
 // An older record with two cards in one class shows the first and keeps the other stored.
 assert.deepEqual(shown(),['z','x']);
 assert.equal(ui.stored().goals.length,3);
 ui.click('[data-goal-action="remove"][data-goal="z"]');
 assert.deepEqual(shown(),['x','new']);
 ui.win.close();
});

test('without a class there is nothing to choose, only how to join',()=>{
 const ui=board();
 assert.equal(ui.root.querySelectorAll('[data-public],.grape-share').length,0);
 assert.match(ui.teamRoot.textContent,/초대 링크/);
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

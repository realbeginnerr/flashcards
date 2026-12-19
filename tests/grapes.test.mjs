import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {CHIPS,TEMPLATES,GRAPE_KEY,grapeInfo,loadGrapes,bunchRows,mountGoalBoard,initGrapeSteps} from '../src/grapes.js';
import {initAnalytics,resetAnalyticsForTest} from '../src/analytics.js';
import {renderThreadPage} from '../scripts/thread-article.mjs';
import {renderDetailDesignerPage} from '../scripts/detail-designer-article.mjs';
import {renderUxuiDesignerPage} from '../scripts/uxui-designer-article.mjs';

function board(saved,teams=[]){
 const win=new Window({url:'http://localhost:4174/'});
 if(saved)win.localStorage.setItem(GRAPE_KEY,JSON.stringify(saved));
 win.confirm=()=>true;
 const root=win.document.createElement('div');win.document.body.append(root);
 mountGoalBoard(root,win,{teams});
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

// Everything done to my card sits in its ‘더보기’ menu: 목표 변경, 팀에 공개, 팀 탈퇴.
const act=(ui,id,action)=>ui.root.querySelector(`[data-card-menu="${id}"] [data-menu-action="${action}"]`).click();
const pick=(ui,id,value)=>{act(ui,id,'change');ui.click(`[data-goal-option="${value}"]`);};
const chosen=(ui,id)=>ui.root.querySelector(`[data-bunch="${id}"] .grape-title`).textContent;

test('the card menu opens at the top right, moves with arrow keys and closes with Escape',()=>{
 const ui=board();
 const trigger=ui.root.querySelector('.card-menu-trigger'),list=ui.root.querySelector('.card-menu-list');
 const press=key=>ui.win.document.activeElement.dispatchEvent(new ui.win.KeyboardEvent('keydown',{key,bubbles:true}));
 assert.equal(trigger.getAttribute('aria-label'),'내 카드 메뉴');
 assert.ok(ui.root.querySelector('.grape-mark').contains(trigger));
 trigger.click();
 assert.equal(list.hidden,false);
 assert.equal(trigger.getAttribute('aria-expanded'),'true');
 assert.equal(ui.win.document.activeElement.textContent,'목표 변경');
 // Without a class there is no team to make it public to or to leave.
 assert.deepEqual([...list.querySelectorAll('[role^="menuitem"]')].map(el=>el.textContent),['목표 변경','하위 목표 변경']);
 press('Escape');
 assert.equal(list.hidden,true);
 assert.equal(ui.win.document.activeElement,trigger);
 // The old controls on the card are gone.
 assert.equal(ui.root.querySelectorAll('.dropdown,.goal-change,.grape-share,[data-public]').length,0);
 ui.win.close();
});

test('in a class the menu holds 목표 변경, 팀에 공개 and 팀 탈퇴; 팀 탈퇴 only asks and can be cancelled',()=>{
 const ui=board(undefined,TEAMS);
 const list=ui.root.querySelector('.card-menu-list');
 assert.deepEqual([...list.querySelectorAll('[role^="menuitem"]')].map(el=>el.textContent),['목표 변경','하위 목표 변경','팀에 공개','팀 탈퇴']);
 assert.equal(list.querySelector('[role="menuitemcheckbox"]').getAttribute('aria-checked'),'true');
 act(ui,'goal-default-a','leave');
 const dialog=ui.root.querySelector('.goal-dialog');
 assert.match(dialog.textContent,/팀 탈퇴/);
 assert.match(dialog.textContent,/팀장이 승인하면/);
 ui.click('.goal-dialog [data-goal-action="cancel"]');
 assert.equal(ui.root.querySelectorAll('.goal-dialog').length,0);
 assert.equal(ui.root.querySelector('.is-mine .grape-badge'),null);
 // Asking keeps the card; it only shows that the leader has not answered yet.
 act(ui,'goal-default-a','leave');
 ui.click('[data-goal-action="ask-leave"]');
 assert.equal(ui.root.querySelectorAll('.goal-dialog').length,0);
 assert.equal(ui.root.querySelector('.is-mine .grape-badge').textContent,'탈퇴 승인 대기');
 assert.ok(!ui.root.querySelector('[data-menu-action="leave"]'));
 act(ui,'goal-default-a','keep');
 assert.equal(ui.root.querySelector('.is-mine .grape-badge'),null);
 assert.ok(ui.root.querySelector('[data-menu-action="leave"]'));
 ui.win.close();
});

test('the leader answers a teammate’s request: rejecting keeps the card, approving removes it',()=>{
 const teams=[{id:'a',name:'A반',status:'member',mineLeader:true,members:['새싹','곰'].map(nickname=>({nickname,leaving:true,card:{name:'웹사이트 완성하기',done:1,total:12}}))}];
 const ui=board(undefined,teams);
 const cards=()=>[...ui.root.querySelectorAll('.team-card .team-member')].map(el=>el.textContent);
 ui.click('[data-member-key="a:0"]');
 assert.match(ui.root.querySelector('.goal-dialog').textContent,/되살릴 수 없어요/);
 ui.click('[data-goal-action="reject"]');
 assert.equal(cards().length,2);
 assert.equal(ui.root.querySelector('[data-member-key="a:0"]'),null);
 ui.click('[data-member-key="a:1"]');
 ui.click('[data-goal-action="approve"]');
 assert.equal(cards().length,1);
 assert.match(cards()[0],/새싹/);
 ui.win.close();
});

test('a first visit has the Android goal chosen; without a class there is no way to add a card',()=>{
 const ui=board();
 assert.equal(chosen(ui,'goal-default'),'Android 모바일 앱 출시하기');
 assert.equal(ui.root.querySelectorAll('.grape-bunch').length,1);
 assert.equal(ui.root.querySelectorAll('[data-bunch="new"],[data-goal-action="custom"],.grape-badge,.grape-waiting').length,0);
 assert.equal(ui.root.querySelectorAll('[data-goal-action="remove"]').length,0);
 assert.equal(ui.root.querySelectorAll('.team-card,.team-message,.grape-mark').length,1);
 assert.equal(ui.root.querySelector('.grape-mark .team-member'),null);
 assert.deepEqual(ui.stored().goals,[]);
 ui.win.close();
});

// The cards of the class on screen (my own, one per class), not the teammates'.
const mine=ui=>[...ui.root.querySelectorAll('.grape-bunches>.grape-bunch:not(.team-card)')];

test('one class on screen at a time; every class has its own card from the start, so there is no empty card',()=>{
 const ui=board(undefined,TEAMS);
 const tab=id=>ui.root.querySelector(`[data-team-tab="${id}"]`).click();
 // It opens on A, the first class; my first card sits in B, the newest class, and A got a default card.
 assert.deepEqual(mine(ui).map(el=>el.dataset.bunch),['goal-default-a']);
 assert.equal(ui.root.querySelector('[aria-pressed="true"]').dataset.teamTab,'a');
 assert.equal(chosen(ui,'goal-default-a'),'Android 모바일 앱 출시하기');
 assert.match(mine(ui)[0].querySelector('.grape-mark').textContent,/내 카드/);
 assert.equal(ui.root.querySelectorAll('[data-bunch="new"],[data-goal-action="custom"]').length,0);
 tab('b');
 assert.deepEqual(mine(ui).map(el=>el.dataset.bunch),['goal-default']);
 // The same goal in another class does not block it here.
 tab('a');
 act(ui,'goal-default-a','change');
 assert.equal(ui.root.querySelectorAll('.goal-choices [aria-disabled]').length,0);
 assert.equal(ui.root.querySelectorAll('.goal-choices [aria-current="true"]').length,1);
 ui.click('.goal-dialog [data-goal-action="cancel"]');
 pick(ui,'goal-default-a','0');
 assert.deepEqual(ui.stored().goals.map(goal=>[goal.name,goal.team]),[['Android 모바일 앱 출시하기','b'],['iOS 모바일 앱 출시하기','a']]);
 // C still waits for approval: no card of mine there.
 tab('c');
 assert.equal(mine(ui).length,0);
 ui.win.close();
});

test('the card title changes the goal; grapes without content stay closed',()=>{
 const ui=board();
 pick(ui,'goal-default','0');
 assert.equal(ui.root.querySelectorAll('.goal-dialog').length,0);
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
 assert.deepEqual([...ui.root.querySelectorAll('a.grape.is-next')].map(el=>el.getAttribute('href')),['./uxui-designer.html#step-1']);
 // There is no start button: the grape and the line under the bunch start it.
 assert.equal(ui.root.querySelectorAll('.grape-actions,.btn.primary,.grape-foot').length,0);
 // The line under the bunch starts with that grape's number, so it can be matched with the bunch.
 const lines=[...ui.root.querySelectorAll('.grape-next .grape-step-line')];
 assert.equal(lines.length,2);
 // Each line opens its own step page, as the grape of the same number does.
 assert.equal(lines[0].querySelector('a').getAttribute('href'),'./uxui-designer.html#step-1');
 assert.equal(lines[0].querySelector('a').getAttribute('aria-label'),`${ui.root.querySelector('a.grape.is-next').textContent}번 포도알 시작하기: ${lines[0].textContent.slice(String(ui.root.querySelector('a.grape.is-next').textContent).length)}`);
 assert.equal(lines[1].querySelector('a')?.getAttribute('href'),'./uxui-designer.html#step-2');
 const number=Number(ui.root.querySelector('a.grape.is-next').textContent);
 // In progress: the same number and color as the marked grape. Next: the grape after it, in its own state's color.
 assert.equal(lines[0].querySelector('.grape').textContent,String(number));
 assert.ok(lines[0].querySelector('.grape').classList.contains('is-next'));
 // The lines carry no label: the circle's number and color say which grape each one is.
 assert.equal(ui.root.querySelectorAll('.grape-step-label').length,0);
 assert.equal(lines[1].querySelector('.grape').textContent,String(number+1));
 const bunchGrape=ui.root.querySelectorAll('.grape-cluster .grape')[number];
 for(const state of ['is-done','is-next','is-disabled'])assert.equal(lines[1].querySelector('.grape').classList.contains(state),bunchGrape.classList.contains(state));
 ui.win.close();
 // A grape stuck on the step page moves the mark on.
 const later=board({goals:[goal],done:['uxui-designer:1']});
 assert.deepEqual([...later.root.querySelectorAll('a.grape.is-next')].map(el=>el.getAttribute('href')),['./uxui-designer.html#step-2']);
 assert.equal(later.root.querySelector('.grape-count').textContent,`1 / ${goal.grapes.length}`);
 later.win.close();
});

test('the grapes are listed in a popup, and the hand-picking editor opens as one too',()=>{
 const ui=board();
 const dialog=()=>ui.root.querySelector('dialog.goal-dialog');
 assert.equal(dialog(),null);
 const opener=ui.root.querySelector('[data-goal-action="detail"]');
 // It starts with the circle of the grape after the two lines above (here the 9th), then ‘더보기’.
 const inProgress=Number(ui.root.querySelector('a.grape.is-next').textContent);
 assert.equal(opener.querySelector('.grape-mini').textContent,String(inProgress+2));
 assert.equal(opener.textContent,`${inProgress+2}더보기`);
 assert.equal(opener.getAttribute('aria-label'),'포도알 18개 더보기');
 // It sits under the line that says what comes next.
 assert.equal(opener.closest('.grape-summary').previousElementSibling.className,'grape-next');
 opener.click();
 assert.equal(dialog().open,true);
 assert.equal(dialog().querySelectorAll('li').length,18);
 assert.equal(dialog().querySelectorAll('li.is-disabled a').length,0);
 ui.click('.goal-dialog [data-goal-action="cancel"]');
 assert.equal(dialog(),null);
 // ‘하위 목표 변경’ (once ‘포도알 고르기’) now lives in the card menu.
 assert.equal(ui.root.querySelectorAll('.grape-manage,.grape-text-button').length,0);
 act(ui,'goal-default','edit');
 assert.equal(dialog().open,true);
 assert.equal(dialog().querySelector('#goal-dialog-title').textContent,'하위 목표 변경');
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
 assert.equal(card.querySelectorAll('a.grape-step-link').length,0);
 ui.win.close();
});

test('custom goal picks single steps and shares stickers',()=>{
 const ui=board({goals:[{id:'a',name:'<b>내 목표</b>',grapes:['detail-page-designer:2']}],done:['uxui-designer:4']},TEAMS);
 // The saved card went to B, the newest class; A opened with a default card of its own.
 ui.click('[data-team-tab="b"]');
 assert.equal(chosen(ui,'a'),'<b>내 목표</b>');
 act(ui,'a','edit');
 const box=ui.root.querySelector('input[value="uxui-designer:4"]');box.checked=true;box.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
 ui.root.querySelector('.goal-editor').dispatchEvent(new ui.win.Event('submit',{cancelable:true,bubbles:true}));
 assert.deepEqual(ui.stored().goals.map(goal=>goal.name),['<b>내 목표</b>','Android 모바일 앱 출시하기']);
 assert.equal(ui.root.querySelector('[data-bunch="a"] .grape-count').textContent,'1 / 2');
 assert.deepEqual(ui.stored().done,['uxui-designer:4']);
 ui.win.close();
});

const TEAMS=[
 {id:'a',name:'A반',status:'member',members:[{nickname:'<i>새싹</i>',card:{name:'웹사이트 완성하기',done:2,total:12}}]},
 {id:'b',name:'B반',status:'member',members:[]},
 {id:'c',name:'C반',status:'pending',members:[{nickname:'비밀',card:{name:'비밀',done:0,total:1}}]}
];

test('a card shows its one class and is public by default; making it private closes that class',()=>{
 const ui=board(undefined,TEAMS);
 const tab=id=>ui.root.querySelector(`[data-team-tab="${id}"]`).click();
 const card=()=>ui.root.querySelector('[data-bunch="goal-default"]');
 const people=()=>ui.root.querySelector('.team-message');
 // The screen opens on A, where a default card of mine waits; C still waits for approval.
 assert.equal(ui.root.querySelector('[aria-pressed="true"]').dataset.teamTab,'a');
 // There is no class to choose: the first card joins the newest approved class by itself.
 tab('b');
 assert.equal(ui.root.querySelector('[aria-pressed="true"]').dataset.teamTab,'b');
 assert.match(card().querySelector('.grape-mark').textContent,/내 카드/);
 assert.equal(card().querySelectorAll('input').length,0);
 assert.equal(card().querySelector('[data-menu-action="public"]').getAttribute('aria-checked'),'true');
 tab('c');
 assert.match(people().textContent,/승인을 기다리고/);
 assert.equal(mine(ui).length,0);
 tab('a');
 // My card is on top; under it only the teammates, the goal leads each card and the nickname follows.
 const texts=selector=>[...ui.root.querySelectorAll(selector)].map(el=>el.textContent);
 assert.equal(texts('.team-card h3')[0],'웹사이트 완성하기');
 assert.deepEqual(texts('.team-card .team-member span:last-child'),['<i>새싹</i>']);
 assert.equal(mine(ui)[0].querySelector('h3').textContent,'Android 모바일 앱 출시하기');
 assert.equal(ui.root.querySelectorAll('.team-card .grape.is-done').length,2);
 const second='goal-default-a';
 act(ui,second,'public');
 assert.equal(ui.stored().goals[1].team,'a');
 assert.equal(ui.stored().goals[1].private,true);
 assert.equal(ui.root.querySelectorAll('.team-card').length,0);
 assert.match(people().textContent,/공개하면/);
 // Each class is separate: B is still open to me, but has no teammates yet.
 tab('b');
 assert.match(people().textContent,/아직 팀원이 없어요/);
 assert.equal(mine(ui)[0].dataset.bunch,'goal-default');
 // Changing a card's goal keeps its class and keeps it private.
 tab('a');
 pick(ui,second,'0');
 assert.deepEqual([ui.stored().goals[1].team,ui.stored().goals[1].private],['a',true]);
 assert.equal(ui.root.querySelector(`[data-bunch="${second}"] [data-menu-action="public"]`).getAttribute('aria-checked'),'false');
 act(ui,second,'public');
 assert.equal(ui.stored().goals[1].private,undefined);
 ui.win.close();
});

test('each class holds one card; an older record with two shows the first',()=>{
 const older={goals:[{id:'x',name:'첫째',grapes:['uxui-designer:1'],team:'b'},{id:'y',name:'둘째',grapes:['uxui-designer:2'],team:'b'},{id:'z',name:'셋째',grapes:['uxui-designer:3'],team:'a'}]};
 const ui=board(older,TEAMS);
 // It opens on A, the first class with my card, and shows only that class's card.
 assert.deepEqual(mine(ui).map(el=>el.dataset.bunch),['z']);
 ui.click('[data-team-tab="b"]');
 assert.deepEqual(mine(ui).map(el=>el.dataset.bunch),['x']);
 assert.equal(ui.stored().goals.length,3);
 ui.win.close();
});

test('all the teammates of a class are listed under my card, with no tab to pick one',()=>{
 const people=[{nickname:'보라',card:{name:'가',done:1,total:3}},{nickname:'새싹',card:{name:'나',done:2,total:3}},{nickname:'곰',card:{name:'다',done:3,total:3}}];
 const ui=board(undefined,[{id:'a',name:'A반',status:'member',members:people},{id:'b',name:'B반',status:'member',members:[]}]);
 const names=()=>[...ui.root.querySelectorAll('.team-card .team-member span:last-child')].map(el=>el.textContent);
 // A opens first with its default card of mine, so its teammates are open from the start.
 assert.deepEqual(names(),['보라','새싹','곰']);
 assert.equal(ui.root.querySelectorAll('[data-member-tab]').length,0);
 // The only tabs left on the screen are the classes.
 // My card and the teammates' cards share one list, and the only tabs left are the classes.
 assert.equal(ui.root.querySelectorAll('.grape-bunches').length,1);
 assert.equal(ui.root.querySelectorAll('.team-tabs').length,1);
 ui.click('[data-team-tab="b"]');ui.click('[data-team-tab="a"]');
 assert.deepEqual(names(),['보라','새싹','곰']);
 ui.win.close();
});

test('a teammate card has the same parts as mine, with the two lines and ‘더보기’, but no links',()=>{
 const ui=board(undefined,[{id:'a',name:'A반',status:'member',members:[{nickname:'보라',card:{name:'Android 모바일 앱 출시하기',done:7,total:18}}]}]);
 const parts=el=>[...el.children].map(child=>child.className.split(' ')[0]);
 const theirs=ui.root.querySelector('.team-card'),my=mine(ui)[0];
 assert.deepEqual(parts(theirs),parts(my));
 const lines=[...theirs.querySelectorAll('.grape-next .grape-step-line')];
 assert.equal(lines.length,2);
 assert.equal(lines[0].querySelector('.grape').textContent,'8');
 assert.equal(theirs.querySelector('.grape-detail').textContent,'10더보기');
 assert.equal(theirs.querySelectorAll('a').length,0);
 // Their popup only lists the grapes.
 theirs.querySelector('.grape-detail').click();
 assert.equal(ui.root.querySelectorAll('.goal-dialog li').length,18);
 assert.equal(ui.root.querySelectorAll('.goal-dialog a').length,0);
 ui.win.close();
});

test('without a class there is nothing to choose, only how to join',()=>{
 const ui=board();
 assert.equal(ui.root.querySelectorAll('[data-menu-action="public"],[data-menu-action="leave"],.grape-share,[data-team-tab]').length,0);
 assert.equal(ui.root.querySelectorAll('.team-card,.team-message').length,0);
 ui.win.close();
});

test('my card and the teammates share one list; only my card and the leader are marked',()=>{
 const people=[{nickname:'보라',card:{name:'가',done:1,total:3}},{nickname:'새싹',card:{name:'나',done:3,total:3}}];
 // I lead the class, so my card wears the crown.
 const ui=board(undefined,[{id:'a',name:'A반',status:'member',mineLeader:true,members:people}]);
 const cards=[...ui.root.querySelectorAll('.grape-bunches>.grape-bunch')];
 assert.equal(ui.root.querySelectorAll('.grape-bunches').length,1);
 assert.equal(cards.length,3);
 // Mine comes first and is the only card with the purple border class.
 assert.equal(ui.root.querySelectorAll('.is-mine').length,1);
 assert.ok(cards[0].classList.contains('is-mine'));
 // Every card has the same parts in the same order; what only I can do is left blank on the others.
 const parts=card=>[...card.children].map(el=>el.className.split(' ')[0]);
 assert.deepEqual(parts(cards[1]),parts(cards[0]));
 assert.deepEqual(parts(cards[2]),parts(cards[0]));
 // The leader's crown comes first on the owner line; nobody else has one.
 assert.equal(ui.root.querySelectorAll('.team-crown').length,1);
 assert.ok(cards[0].querySelector('.team-member').firstElementChild.classList.contains('team-crown'));
 assert.equal(cards[0].querySelector('.team-crown').getAttribute('aria-label'),'팀장');
 ui.win.close();
 // When someone else leads, the crown is on their card and not on mine.
 const other=board(undefined,[{id:'b',name:'B반',status:'member',members:[{nickname:'보라',leader:true,card:{name:'가',done:1,total:3}}]}]);
 const row=[...other.root.querySelectorAll('.grape-bunches>.grape-bunch')];
 assert.equal(row[0].querySelector('.team-crown'),null);
 assert.ok(row[1].querySelector('.team-crown'));
 other.win.close();
 // A finished card says so the same way on every card.
 assert.equal(cards[2].querySelector('.grape-badge').textContent,'완료');
 assert.equal(ui.root.querySelectorAll('.team-section,.team-title').length,0);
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

test('grape and goal events carry no typed name, and a typed name is hidden from recordings',async()=>{
 const sent=[];
 resetAnalyticsForTest();
 await initAnalytics({window:{document:{},location:{hash:'#/'}},load:async()=>({initAll:async()=>{},track:(...args)=>sent.push(args)})});
 const win=new Window({url:'http://localhost:4174/'});
 win.localStorage.setItem(GRAPE_KEY,JSON.stringify({goals:[{id:'g',name:'홍길동 이직',grapes:['thread-marketer:1','thread-marketer:2']}],done:['thread-marketer:1']}));
 win.document.body.innerHTML='<button data-grape-key="thread-marketer:2"></button>';
 initGrapeSteps({document:win.document,window:win});
 const button=win.document.querySelector('button');
 button.click();button.click();await Promise.resolve();
 assert.deepEqual(sent.map(([name])=>name),['grape_added','goal_completed','grape_removed']);
 assert.deepEqual(sent[1][1],{goal_type:'직접 만든 목표',grape_count:2});
 assert.equal(sent[0][1].sticker_count,2);
 assert.ok(!JSON.stringify(sent).includes('홍길동'));
 const root=win.document.createElement('div');win.document.body.append(root);
 mountGoalBoard(root,win,{teams:[]});
 assert.ok(root.querySelector('.grape-title').classList.contains('amp-mask'));
 assert.ok(root.querySelector('.grape-title').hasAttribute('data-amp-mask'));
 resetAnalyticsForTest();win.close();
});

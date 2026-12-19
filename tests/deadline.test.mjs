import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {mountGoalBoard} from '../src/grapes.js';
import {daysLeft,dayLabel,shiftMonth} from '../src/deadline.js';

const today=new Date(2026,11,16);
const teams=(extra={})=>[
 {id:'lead',name:'A반',status:'member',mineLeader:true,members:[{nickname:'새싹',card:{name:'웹사이트 완성하기',done:1,total:12}}]},
 {id:'join',name:'B반',status:'member',deadline:'2027-01-15',members:[{nickname:'곰',leader:true,card:{name:'웹사이트 완성하기',done:1,total:12}}]},
 ...(extra.more||[])
];
function board(list=teams(),day=today,saved){
 const win=saved||new Window({url:'http://localhost:4174/'});
 const root=win.document.createElement('div');win.document.body.replaceChildren(root);
 mountGoalBoard(root,win,{teams:list,today:day});
 const click=selector=>root.querySelector(selector).click();
 return {win,root,click,text:selector=>root.querySelector(selector)?.textContent,tab:id=>click(`[data-team-tab="${id}"]`),
  menu:action=>click(`.is-mine [data-menu-action="${action}"]`)};
}

test('days left count whole days, across months and years',()=>{
 assert.equal(dayLabel(daysLeft('2027-01-15',today)),'D-30');
 assert.equal(dayLabel(daysLeft('2026-12-16',today)),'D-DAY');
 assert.equal(dayLabel(daysLeft('2026-12-14',today)),'D+2');
 assert.equal(shiftMonth('2026-12',1),'2027-01');
});

test('the leader picks one deadline on their own card; every card of the class shows it as D-n',()=>{
 const ui=board();ui.tab('lead');
 assert.equal(ui.text('[data-due-key="lead:0"]'),'마감일');
 // A teammate’s card only shows it.
 ui.click('[data-due-key="lead:0"]');
 assert.match(ui.text('.goal-dialog'),/내 카드에서 정해요/);
 assert.equal(ui.root.querySelector('[data-day]'),null);
 ui.click('.goal-dialog [data-goal-action="cancel"]');
 ui.click('[data-due-key="lead:mine"]');
 assert.ok(ui.root.querySelector('[data-day="2026-12-15"]').disabled);
 ui.click('[data-goal-action="month"][data-step="1"]');
 ui.click('[data-day="2027-01-15"]');
 assert.equal(ui.root.querySelector('.goal-dialog'),null);
 assert.equal(ui.text('[data-due-key="lead:mine"]'),'D-30');
 assert.equal(ui.text('[data-due-key="lead:0"]'),'D-30');
 ui.click('[data-due-key="lead:mine"]');
 ui.click('[data-goal-action="clear-due"]');
 assert.equal(ui.text('[data-due-key="lead:0"]'),'마감일');
 ui.win.close();
});

test('a member only looks at the calendar',()=>{
 const ui=board();ui.tab('join');
 assert.equal(ui.text('[data-due-key="join:mine"]'),'D-30');
 ui.click('[data-due-key="join:mine"]');
 assert.match(ui.text('.goal-dialog'),/팀장만 정할 수 있어요/);
 assert.equal(ui.root.querySelectorAll('[data-day],[data-goal-action="clear-due"]').length,0);
 assert.ok(ui.root.querySelector('.calendar-day.is-chosen'));
 ui.win.close();
});

test('the leader’s menu has 팀 해체: announced a week ahead, then the card moves to 기타',()=>{
 const list=teams(),ui=board(list);ui.tab('lead');
 assert.ok(!ui.root.querySelector('.is-mine [data-menu-action="leave"]'));
 ui.menu('disband');
 assert.match(ui.text('.goal-dialog'),/12월 23일\(수\)/);
 assert.match(ui.text('.goal-dialog'),/팀원 1명/);
 ui.click('[data-goal-action="confirm-disband"]');
 assert.match(ui.text('.team-notice'),/12월 23일\(수\)에 해체돼요/);
 assert.ok(ui.root.querySelector('.is-mine [data-menu-action="stay"]'));
 // A week later the class is gone from the tabs and ‘기타’ is the last one.
 const later=board(list,new Date(2026,11,23),ui.win);
 assert.deepEqual([...later.root.querySelectorAll('[data-team-tab]')].map(el=>el.textContent),['B반','기타']);
 assert.match(later.text('.team-notice'),/‘A반’이 해체됐어요/);
 later.click('[data-goal-action="seen"]');
 assert.equal(later.root.querySelector('.team-notice'),null);
 later.tab('other');
 assert.doesNotMatch(later.text('.is-mine'),/A반|해체/);
 assert.equal(later.root.querySelectorAll('.grape-bunches>li').length,1);
 assert.equal(later.root.querySelector('.card-menu'),null);
 ui.win.close();
});

test('a disbanding can be called off before the day',()=>{
 const ui=board();ui.tab('lead');
 ui.menu('disband');ui.click('[data-goal-action="confirm-disband"]');
 ui.menu('stay');
 assert.equal(ui.root.querySelector('.team-notice'),null);
 assert.ok(ui.root.querySelector('.is-mine [data-menu-action="disband"]'));
 ui.win.close();
});

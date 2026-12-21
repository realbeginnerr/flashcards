import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {CHIPS,GOALS,STICKERS,DIARY_KEY,TEXT_MAX,loadDiary,mountGoalBoard,stickerCount,tidyEntries} from '../src/grapes.js';
import {initAnalytics,resetAnalyticsForTest} from '../src/analytics.js';
import {renderThreadPage} from '../scripts/thread-article.mjs';
import {renderDetailDesignerPage} from '../scripts/detail-designer-article.mjs';
import {renderUxuiDesignerPage} from '../scripts/uxui-designer-article.mjs';

const TODAY=new Date(2026,11,21);
function board(saved,teams=[],today=TODAY){
 const win=new Window({url:'http://localhost:4174/'});
 if(saved)win.localStorage.setItem(DIARY_KEY,JSON.stringify(saved));
 win.confirm=()=>true;
 const root=win.document.createElement('div');win.document.body.append(root);
 mountGoalBoard(root,win,{teams,today});
 return {win,root,stored:()=>loadDiary(win.localStorage),click:selector=>root.querySelector(selector).click()};
}

test('chip steps match the built step pages, which carry step anchors but no sticker buttons',async()=>{
 const pages={'thread-marketer':renderThreadPage,'detail-page-designer':renderDetailDesignerPage,'uxui-designer':renderUxuiDesignerPage};
 for(const chip of CHIPS.filter(item=>item.page)){
  const doc=new Window().document;doc.write((await pages[chip.id]()).replace(/<script\b[^>]*>[\s\S]*?<\/script>|<link\b[^>]*>/g,''));
  const titles=[...doc.querySelectorAll('.article-body h2')].map(h=>h.textContent.match(/Step \d+\. (.+)$/)?.[1]).filter(Boolean);
  assert.deepEqual(titles,chip.steps);
  assert.equal(doc.querySelectorAll('.grape-step,[data-grape-key]').length,0);
  for(let n=1;n<=chip.steps.length;n++)assert.ok(doc.getElementById(`step-${n}`));
 }
});

const act=(ui,id,action)=>ui.root.querySelector(`[data-card-menu="${id}"] [data-menu-action="${action}"]`).click();
const pick=(ui,id,value)=>{act(ui,id,'change');ui.click(`[data-goal-option="${value}"]`);};
// The title with its logo read as the word (Android, iOS).
const chosen=(ui,id)=>{const title=ui.root.querySelector(`[data-bunch="${id}"] .grape-title`),logo=title.querySelector(".goal-icon");return (logo?logo.getAttribute("aria-label")+" ":"")+title.textContent;};
const mine=ui=>[...ui.root.querySelectorAll('.grape-bunches>.grape-bunch:not(.team-card):not(.sticker-tray)')];

// A sticker is dragged with pointer events; the page has no size in happy-dom, so the test gives it one (400 x 300).
const pageSize=ui=>{ui.root.querySelector('[data-drop]').getBoundingClientRect=()=>({left:0,top:0,right:400,bottom:300,width:400,height:300});};
const pointer=(ui,type,x,y,target=ui.win)=>target.dispatchEvent(new ui.win.MouseEvent(type,{bubbles:true,clientX:x,clientY:y,button:0}));
const drag=(ui,from,x,y)=>{
 pageSize(ui);
 pointer(ui,'pointerdown',500,500,from);
 pointer(ui,'pointermove',300,200);pointer(ui,'pointermove',x,y);
 pointer(ui,'pointerup',x,y);
};
const page=ui=>ui.stored().goals[0].entries['2026-12-21'];

test('my card shows today: the day number, the placeholder, the T button; the sticker card is right after it',()=>{
 const ui=board();
 // The Android goal shows the Android logo instead of the word.
 assert.equal(ui.root.querySelector('.grape-title').textContent,'모바일 앱 출시하기');
 assert.equal(ui.root.querySelector('.grape-title .goal-icon').getAttribute('aria-label'),'Android');
 assert.equal([...ui.root.querySelector('.diary-date').childNodes].filter(node=>node.nodeType===3).map(node=>node.textContent).join(''),'21');
 assert.equal(ui.root.querySelector('.diary-date').firstElementChild.textContent,'12월 ');
 assert.equal(ui.root.querySelector('.diary-hint').textContent,'스티커를 드래그앤드롭해서 붙여 보세요.');
 assert.equal(ui.root.querySelector('.sticker-tray .diary-text-toggle').textContent,'T');
 assert.equal(ui.root.querySelector('.grape-count').textContent,'스티커 0종 획득');
 const cards=[...ui.root.querySelectorAll('.grape-bunches>li')];
 assert.ok(cards[0].classList.contains('is-mine'));
 assert.ok(cards[1].classList.contains('sticker-tray'));
 assert.equal(cards[1].querySelectorAll('.tray-sticker').length,STICKERS.length);
 // No calendar, no photo any more.
 assert.equal(ui.root.querySelectorAll('.calendar-grid,.stamp,input[type="file"],.diary-photo').length,0);
 ui.win.close();
});

test('pressing a sticker of the sticker card sticks it on today’s page; the count grows by one kind per day of tasks, not per sticker',()=>{
 const ui=board({goals:[{id:'goal-default',name:'웹사이트 완성하기',days:['2026-12-18','2026-12-19']}]});
 assert.equal(ui.root.querySelector('.grape-count').textContent,'스티커 2종 획득');
 ui.click('.tray-sticker');
 assert.deepEqual(ui.stored().goals[0].days,['2026-12-18','2026-12-19','2026-12-21']);
 assert.equal(page(ui).stickers.length,1);
 assert.equal(ui.root.querySelectorAll('.diary-frame .placed-sticker').length,1);
 assert.equal(ui.root.querySelector('.diary-hint'),null);
 ui.root.querySelectorAll('.tray-sticker')[3].click();
 assert.equal(page(ui).stickers.length,2);
 assert.notDeepEqual([page(ui).stickers[0].x,page(ui).stickers[0].y],[page(ui).stickers[1].x,page(ui).stickers[1].y]);
 assert.equal(ui.root.querySelector('.grape-count').textContent,'스티커 3종 획득');
 ui.win.close();
});

test('a sticker dragged onto the page lands where it is dropped; dropped elsewhere nothing happens',()=>{
 const ui=board();
 const tray=ui.root.querySelectorAll('.tray-sticker')[1];
 // Dropped outside the page (below it): nothing.
 drag(ui,tray,200,900);
 assert.equal(ui.root.querySelectorAll('.placed-sticker').length,0);
 assert.equal(ui.root.querySelector('.grape-count').textContent,'스티커 0종 획득');
 assert.equal(ui.win.document.querySelectorAll('.drag-ghost').length,0);
 // Dropped on the page: stuck at that spot (200/400 and 150/300 of it).
 drag(ui,ui.root.querySelectorAll('.tray-sticker')[1],200,150);
 assert.deepEqual(page(ui).stickers,[{s:STICKERS[1].s,x:50,y:50}]);
 assert.equal(ui.root.querySelector('.grape-count').textContent,'스티커 1종 획득');
 // The click that follows a drag does not stick a second one.
 ui.root.querySelectorAll('.tray-sticker')[1].click();
 assert.equal(page(ui).stickers.length,1);
 ui.win.close();
});

// The sticker card is a drop place too: it is given a place beside the page (500..900 across).
const traySize=ui=>{ui.root.querySelector('.sticker-tray').getBoundingClientRect=()=>({left:500,top:0,right:900,bottom:300,width:400,height:300});};
const dragOut=(ui,from)=>{pageSize(ui);traySize(ui);pointer(ui,'pointerdown',100,100,from);pointer(ui,'pointermove',300,200);pointer(ui,'pointermove',700,150);pointer(ui,'pointerup',700,150);};
const press=(ui,el,key)=>el.dispatchEvent(new ui.win.KeyboardEvent('keydown',{key,bubbles:true}));

test('a sticker on the page is moved by dragging and taken off by dragging it onto the sticker card',()=>{
 const ui=board();
 drag(ui,ui.root.querySelector('.tray-sticker'),200,150);
 drag(ui,ui.root.querySelector('.placed-sticker'),100,60);
 assert.deepEqual(page(ui).stickers.map(item=>[item.x,item.y]),[[25,20]]);
 // There is no × button: a press does nothing.
 ui.root.querySelector('.placed-sticker').click();
 assert.equal(ui.root.querySelector('.sticker-remove'),null);
 assert.equal(page(ui).stickers.length,1);
 // Dragged onto the sticker card it comes off, and the day no longer counts.
 dragOut(ui,ui.root.querySelector('.placed-sticker'));
 assert.equal(ui.root.querySelectorAll('.placed-sticker').length,0);
 assert.deepEqual(ui.stored().goals[0].days,[]);
 assert.equal(ui.root.querySelector('.grape-count').textContent,'스티커 0종 획득');
 assert.ok(ui.root.querySelector('.diary-hint'));
 assert.equal(ui.win.document.querySelectorAll('.drag-ghost').length,0);
 ui.win.close();
});

test('a sticker comes off with the Delete key too, for keyboard use',()=>{
 const ui=board();
 ui.click('.tray-sticker');
 press(ui,ui.root.querySelector('.placed-sticker'),'Delete');
 assert.equal(ui.root.querySelectorAll('.placed-sticker').length,0);
 ui.win.close();
});

test('the T button is on the sticker card; the words can be written once and then only taken off',()=>{
 const ui=board();
 const toggle=()=>ui.root.querySelector('.sticker-tray .diary-text-toggle');
 assert.equal(ui.root.querySelector('.is-mine .diary-text-toggle'),null);
 assert.equal(toggle().textContent,'T');
 assert.equal(ui.root.querySelector('.diary-caption-input'),null);
 toggle().click();
 const input=ui.root.querySelector('.diary-caption-input');
 assert.match(input.getAttribute('placeholder'),/한 번만/);
 assert.equal(ui.win.document.activeElement,input);
 // Escape drops the line without keeping anything; the button is still on.
 press(ui,input,'Escape');
 assert.equal(ui.root.querySelector('.diary-caption-input'),null);
 assert.equal(toggle().disabled,false);
 // Enter keeps the words on the page, and the T button goes off.
 toggle().click();
 const again=ui.root.querySelector('.diary-caption-input');
 again.value='스토어 소개 문구 완성';
 press(ui,again,'Enter');
 assert.equal(page(ui).text,'스토어 소개 문구 완성');
 assert.equal(ui.root.querySelector('.diary-caption').textContent,'스토어 소개 문구 완성');
 assert.equal(toggle().disabled,true);
 toggle().click();
 assert.equal(ui.root.querySelector('.diary-caption-input'),null);
 // A sticker does not change the words.
 ui.click('.tray-sticker');
 assert.equal(ui.root.querySelector('.diary-caption').textContent,'스토어 소개 문구 완성');
 // The words are taken off by dragging them onto the sticker card; then the T button is on again.
 dragOut(ui,ui.root.querySelector('.diary-caption'));
 assert.equal(ui.root.querySelector('.diary-caption'),null);
 assert.equal(page(ui).text,undefined);
 assert.equal(toggle().disabled,false);
 assert.equal(page(ui).stickers.length,1);
 assert.equal(tidyEntries({'2026-12-21':{text:'가'.repeat(TEXT_MAX+50)}})['2026-12-21'].text.length,TEXT_MAX);
 ui.win.close();
});

test('the words can be dragged to another place on the page, and stay there',()=>{
 const ui=board();
 ui.root.querySelector('.diary-text-toggle').click();
 const input=ui.root.querySelector('.diary-caption-input');
 input.value='옮길 문구';
 press(ui,input,'Enter');
 assert.equal(ui.root.querySelector('.diary-caption').classList.contains('is-placed'),false);
 drag(ui,ui.root.querySelector('.diary-caption'),200,150);
 assert.deepEqual([page(ui).textPos.x,page(ui).textPos.y],[50,50]);
 const caption=ui.root.querySelector('.diary-caption');
 assert.equal(caption.classList.contains('is-placed'),true);
 assert.match(caption.getAttribute('style'),/left:50%;top:50%/);
 // Dropped on the sticker card it is taken off, with its spot.
 dragOut(ui,ui.root.querySelector('.diary-caption'));
 assert.equal(page(ui)?.text,undefined);
 assert.equal(page(ui)?.textPos,undefined);
 ui.win.close();
});

test('the app name and link: written in a popup, shown under the count, the link opens in a new window with an icon',()=>{
 const ui=board();
 const edit=()=>ui.root.querySelector('[data-goal-action="app"]');
 assert.equal(edit().textContent,'내 앱 이름·링크 적기');
 // Before anything is written the row is faint, and the button has the link icon in front.
 assert.equal(ui.root.querySelector('.is-mine .card-app').classList.contains('is-empty'),true);
 assert.equal(Boolean(edit().querySelector('.card-app-icon')),true);
 assert.equal(ui.root.querySelector('.is-mine .card-app-link'),null);
 edit().click();
 const form=ui.root.querySelector('.app-form');
 form.elements.name.value='앱모아';
 // Not a web address: told, and the popup stays.
 form.elements.link.value='javascript:alert(1)';
 form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
 assert.ok(ui.root.querySelector('.app-form .field-error').textContent.includes('링크 주소'));
 assert.equal(ui.stored()?.goals?.[0]?.app,undefined);
 form.elements.link.value='example.com/app';
 form.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
 assert.equal(ui.root.querySelector('.app-form'),null);
 assert.deepEqual(ui.stored().goals[0].app,{name:'앱모아',link:'https://example.com/app'});
 const link=ui.root.querySelector('.is-mine .card-app-link');
 assert.equal(link.getAttribute('href'),'https://example.com/app');
 assert.equal(link.getAttribute('target'),'_blank');
 assert.match(link.getAttribute('rel'),/noopener/);
 assert.ok(link.querySelector('.card-app-icon'));
 assert.equal(link.textContent.includes('앱모아'),true);
  assert.equal(edit().textContent,'앱 정보 고치기');
 assert.equal(ui.root.querySelector('.is-mine .card-app').classList.contains('is-empty'),false);
 // A name without a link has no icon and no link.
 edit().click();
 const again=ui.root.querySelector('.app-form');
 again.elements.link.value='';
 again.dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
 assert.equal(ui.root.querySelector('.is-mine .card-app-link'),null);
 assert.equal(Boolean(ui.root.querySelector('.is-mine .card-app-icon')),false);
 assert.equal(ui.root.querySelector('.is-mine .card-app-name').textContent,'앱모아');
 // Teammates' apps show too, without the button.
 assert.equal(ui.root.querySelectorAll('.team-card [data-goal-action="app"]').length,0);
 ui.win.close();
});

test('the teammates can be sorted by stickers or by name, and my card and the sticker card stay first',()=>{
 const people=[{nickname:'다람',card:{name:'가',days:['2026-12-01','2026-12-02']}},{nickname:'가지',card:{name:'나',days:['2026-12-01','2026-12-02','2026-12-03']}},{nickname:'나무',card:{name:'다',days:['2026-12-01']}}];
 const ui=board(undefined,[{id:'a',name:'A반',status:'member',mineLeader:true,members:people}]);
 const names=()=>[...ui.root.querySelectorAll('.team-card .team-member')].map(el=>el.lastElementChild.textContent);
 const bar=ui.root.querySelector('.team-bar');
 assert.equal(bar.lastElementChild.classList.contains('team-sort'),true);
 assert.deepEqual([...bar.querySelectorAll('option')].map(o=>o.textContent),['스티커 많은순','스티커 적은순','이름 순 (ㄱ-ㅎ)','이름 역순 (ㅎ-ㄱ)']);
 assert.deepEqual(names(),['가지','다람','나무']);
 const pick=value=>{const select=ui.root.querySelector('[data-team-sort]');select.value=value;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
 pick('count-asc');assert.deepEqual(names(),['나무','다람','가지']);
 pick('name-asc');assert.deepEqual(names(),['가지','나무','다람']);
 pick('name-desc');assert.deepEqual(names(),['다람','나무','가지']);
 assert.equal(ui.root.querySelector('[data-team-sort] option[selected]').value,'name-desc');
 const cards=[...ui.root.querySelectorAll('.grape-bunches>.grape-bunch')];
 assert.equal(cards[0].classList.contains('is-mine'),true);
 assert.equal(cards[1].classList.contains('sticker-tray'),true);
 ui.win.close();
});

test('an empty line keeps nothing, and leaving the line keeps what was typed',()=>{
 const ui=board();
 const open=()=>ui.root.querySelector('.diary-text-toggle').click();
 open();
 press(ui,ui.root.querySelector('.diary-caption-input'),'Enter');
 assert.equal(ui.root.querySelector('.diary-caption'),null);
 assert.equal(ui.root.querySelector('.diary-text-toggle').disabled,false);
 open();
 const input=ui.root.querySelector('.diary-caption-input');
 input.value='  오늘의 한 줄  ';
 input.dispatchEvent(new ui.win.FocusEvent('focusout',{bubbles:true}));
 assert.equal(page(ui).text,'오늘의 한 줄');
 ui.win.close();
});

test('broken or old saved data does not break the board; bad days, stickers and pages are dropped',()=>{
 const win=new Window();
 win.localStorage.setItem(DIARY_KEY,'{oops');
 assert.deepEqual(loadDiary(win.localStorage),{goals:[]});
 const stickers=[{s:'⭐',x:10,y:200},{s:'🦄',x:10,y:10},{s:'⭐',x:'a',y:1},{s:'🔥',x:50,y:50}];
 win.localStorage.setItem(DIARY_KEY,JSON.stringify({goals:[{id:'a',name:'가',days:['2026-12-02','2026-12-02','x',5],entries:{'2026-12-02':{text:'글',photo:'data:image/png;base64,AAAA',stickers},bad:{text:'나'},'2026-12-03':{}}}]}));
 const goal=loadDiary(win.localStorage).goals[0];
 assert.deepEqual(goal.days,['2026-12-02']);
 // The old photo is gone, the unknown sticker and the one without a place are dropped, and a spot is kept inside the page.
 assert.deepEqual(goal.entries,{'2026-12-02':{text:'글',stickers:[{s:'⭐',x:10,y:94},{s:'🔥',x:50,y:50}]}});
 // An older record without pages still loads, and its days count as one sticker each.
 win.localStorage.setItem(DIARY_KEY,JSON.stringify({goals:[{id:'b',name:'나',days:['2026-12-01','2026-12-02']}]}));
 assert.deepEqual(loadDiary(win.localStorage).goals[0].entries,{});
 assert.equal(stickerCount(loadDiary(win.localStorage).goals[0]),2);
 win.close();
});

test('the card menu opens at the top right, moves with arrow keys and closes with Escape',()=>{
 const ui=board();
 const trigger=ui.root.querySelector('.card-menu-trigger'),list=ui.root.querySelector('.card-menu-list');
 const press=key=>ui.win.document.activeElement.dispatchEvent(new ui.win.KeyboardEvent('keydown',{key,bubbles:true}));
 assert.equal(trigger.getAttribute('aria-label'),'내 다이어리 메뉴');
 assert.ok(ui.root.querySelector('.grape-mark').contains(trigger));
 trigger.click();
 assert.equal(list.hidden,false);
 assert.equal(ui.win.document.activeElement.textContent,'목표 변경');
 // Without a class there is no team to make it public to or to leave; there are no steps to change any more.
 assert.deepEqual([...list.querySelectorAll('[role^="menuitem"]')].map(el=>el.textContent),['목표 변경']);
 press('Escape');
 assert.equal(list.hidden,true);
 assert.equal(ui.win.document.activeElement,trigger);
 ui.win.close();
});

const TEAMS=[
 {id:'a',name:'A반',status:'member',members:[{nickname:'<i>새싹</i>',card:{name:'웹사이트 완성하기',days:['2026-12-20','2026-12-21']}}]},
 {id:'b',name:'B반',status:'member',members:[]},
 {id:'c',name:'C반',status:'pending',members:[{nickname:'비밀',card:{name:'비밀',days:[]}}]}
];

test('in a class the menu holds 목표 변경, 팀에 공개 and 팀 탈퇴; 팀 탈퇴 only asks and can be cancelled',()=>{
 const ui=board(undefined,TEAMS);
 const list=ui.root.querySelector('.card-menu-list');
 assert.deepEqual([...list.querySelectorAll('[role^="menuitem"]')].map(el=>el.textContent),['목표 변경','팀에 공개','팀 탈퇴']);
 assert.equal(list.querySelector('[role="menuitemcheckbox"]').getAttribute('aria-checked'),'true');
 act(ui,'goal-default-a','leave');
 assert.match(ui.root.querySelector('.goal-dialog').textContent,/팀장이 승인하면/);
 ui.click('.goal-dialog [data-goal-action="cancel"]');
 assert.equal(ui.root.querySelectorAll('.goal-dialog').length,0);
 act(ui,'goal-default-a','leave');
 ui.click('[data-goal-action="ask-leave"]');
 assert.equal(ui.root.querySelector('.is-mine .grape-badge').textContent,'탈퇴 승인 대기');
 act(ui,'goal-default-a','keep');
 assert.equal(ui.root.querySelector('.is-mine .grape-badge'),null);
 ui.win.close();
});

test('the leader answers a teammate’s request: rejecting keeps the card, approving removes it',()=>{
 const teams=[{id:'a',name:'A반',status:'member',mineLeader:true,members:['새싹','곰'].map(nickname=>({nickname,leaving:true,card:{name:'웹사이트 완성하기',days:[]}}))}];
 const ui=board(undefined,teams);
 const cards=()=>[...ui.root.querySelectorAll('.team-card .team-member')].map(el=>el.lastElementChild.textContent);
 ui.click('[data-member-key="a:0"]');
 ui.click('[data-goal-action="reject"]');
 assert.equal(cards().length,2);
 ui.click('[data-member-key="a:1"]');
 ui.click('[data-goal-action="approve"]');
 assert.equal(cards().length,1);
 assert.match(cards()[0],/새싹/);
 ui.win.close();
});

test('every class has its own card from the start; changing the goal keeps the stickers and the class',()=>{
 const ui=board(undefined,TEAMS);
 const tab=id=>ui.root.querySelector(`[data-team-tab="${id}"]`).click();
 assert.deepEqual(mine(ui).map(el=>el.dataset.bunch),['goal-default-a']);
 tab('b');
 assert.deepEqual(mine(ui).map(el=>el.dataset.bunch),['goal-default']);
 tab('c');
 assert.equal(mine(ui).length,0);
 tab('a');
 ui.click('.tray-sticker');
 pick(ui,'goal-default-a','0');
 assert.equal(chosen(ui,'goal-default-a'),GOALS[0]);
 const goal=ui.stored().goals.find(item=>item.id==='goal-default-a');
 assert.deepEqual([goal.team,goal.days],['a',['2026-12-21']]);
 ui.win.close();
});

test('a card is public by default; making it private closes the class to me, and teammates are listed under my card',()=>{
 const ui=board(undefined,TEAMS);
 const tab=id=>ui.root.querySelector(`[data-team-tab="${id}"]`).click();
 const texts=selector=>[...ui.root.querySelectorAll(selector)].map(el=>el.textContent);
 assert.equal(texts('.team-card h3')[0],'웹사이트 완성하기');
 assert.deepEqual(texts('.team-card .team-member span:last-child'),['<i>새싹</i>']);
 // A teammate's page only shows their stickers and words: nothing can be pressed, dragged or typed.
 assert.equal(ui.root.querySelectorAll('.team-card [data-drop],.team-card .tray-sticker,.team-card .diary-text-toggle').length,0);
 assert.equal(ui.root.querySelectorAll('.team-card .diary-page button,.team-card .diary-page input').length,0);
 assert.equal(ui.root.querySelector('.team-card .grape-count').textContent,'스티커 2종 획득');
 act(ui,'goal-default-a','public');
 assert.equal(ui.stored().goals.find(item=>item.id==='goal-default-a').private,true);
 assert.equal(ui.root.querySelectorAll('.team-card').length,0);
 assert.match(ui.root.querySelector('.team-message').textContent,/다이어리를 볼 수 있어요/);
 tab('c');
 assert.match(ui.root.querySelector('.team-message').textContent,/승인을 기다리고/);
 ui.win.close();
});

test('the class deadline is inside the tab box right after the class name, once; the cards do not carry it',()=>{
 const ui=board(undefined,[{id:'a',name:'A반',status:'member',deadline:'2027-01-20',members:[{nickname:'새싹',card:{name:'웹사이트 완성하기',days:[]}}]}]);
 const tabs=ui.root.querySelector('.team-tabs');
 assert.equal(tabs.querySelector('[data-team-tab="a"]').nextElementSibling.textContent,'D-30');
 assert.ok(tabs.contains(tabs.querySelector('.card-due')));
 assert.equal(ui.root.querySelectorAll('.card-due').length,1);
 assert.equal(ui.root.querySelectorAll('.grape-bunches .card-due').length,0);
 ui.win.close();
});

test('goals that start with Android or iOS show that logo instead of the word',()=>{
 const ui=board({goals:[{id:'g',name:'iOS 모바일 앱 출시하기',days:[]}]});
 const title=ui.root.querySelector('.grape-title');
 assert.equal(title.querySelector('.goal-icon').getAttribute('aria-label'),'iOS');
 assert.equal(title.textContent,'모바일 앱 출시하기');
 ui.win.close();
});

test('my card and the teammates share one list; only my card and the leader are marked',()=>{
 const people=[{nickname:'보라',card:{name:'가',days:[]}},{nickname:'새싹',leader:false,card:{name:'나',days:['2026-12-01']}}];
 const ui=board(undefined,[{id:'a',name:'A반',status:'member',mineLeader:true,members:people}]);
 const cards=[...ui.root.querySelectorAll('.grape-bunches>.grape-bunch')];
 assert.equal(cards.length,4);
 assert.equal(ui.root.querySelectorAll('.is-mine').length,1);
 // The app row only shows on a card that has an app, or on mine (with its button).
 const parts=card=>[...card.children].map(el=>el.className.split(' ')[0]).filter(name=>name!=='card-app');
 assert.deepEqual(parts(cards[2]),parts(cards[0]));
 assert.deepEqual(parts(cards[1]),parts(cards[0]));
 assert.equal(ui.root.querySelectorAll('.team-crown').length,1);
 assert.ok(cards[0].querySelector('.team-member').firstElementChild.classList.contains('team-crown'));
 assert.equal(cards[1].classList.contains('sticker-tray'),true);
 ui.win.close();
});

test('sticker and goal events carry no typed name, and a typed name is hidden from recordings',async()=>{
 const sent=[];
 resetAnalyticsForTest();
 await initAnalytics({window:{document:{},location:{hash:'#/'}},load:async()=>({initAll:async()=>{},track:(...args)=>sent.push(args)})});
 const ui=board({goals:[{id:'g',name:'홍길동 이직',days:[]}]});
 ui.click('.tray-sticker');press(ui,ui.root.querySelector('.placed-sticker'),'Delete');
 await Promise.resolve();
 assert.deepEqual(sent.map(([name])=>name),['sticker_added','sticker_removed']);
 assert.deepEqual(sent[0][1],{goal_type:'직접 만든 목표',sticker_count:1});
 assert.ok(!JSON.stringify(sent).includes('홍길동'));
 assert.ok(ui.root.querySelector('.grape-title').classList.contains('amp-mask'));
 assert.ok(ui.root.querySelector('.grape-title').hasAttribute('data-amp-mask'));
 resetAnalyticsForTest();ui.win.close();
});

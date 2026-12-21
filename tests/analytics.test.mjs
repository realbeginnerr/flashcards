import test from 'node:test';
import assert from 'node:assert/strict';
import {initAnalytics,updateReplayForRoute,isPrivateRoute,resetAnalyticsForTest,track,identifyUser,resetUser,hideSearchQuery} from '../src/analytics.js';

function fakeSdk(){
 const calls=[];
 const replay={stop:()=>calls.push('stop'),start:()=>calls.push('start')};
 return {calls,sdk:{initAll:async(...args)=>{calls.push(['initAll',...args]);},sessionReplay:()=>replay}};
}
const windowAt=hash=>({document:{},location:{hash}});

test('initializes Amplitude once with the exact unified options',async()=>{
 resetAnalyticsForTest();
 const {calls,sdk}=fakeSdk();let loads=0;
 const load=async()=>{loads++;return sdk;};
 const first=initAnalytics({window:windowAt('#/'),load}),second=initAnalytics({window:windowAt('#/'),load});
 assert.equal(first,second);
 assert.equal(await first,sdk);
 assert.equal(loads,1);
 assert.deepEqual(calls[0],['initAll','d19602a487de4a067a2bd398c09763c4',{analytics:{autocapture:true},sessionReplay:{sampleRate:1}}]);
 assert.equal(calls[1],'start');
});

test('session replay stops on admin and login screens and resumes elsewhere',async()=>{
 resetAnalyticsForTest();
 const {calls,sdk}=fakeSdk();
 await initAnalytics({window:windowAt('#/admin'),load:async()=>sdk});
 assert.equal(calls.at(-1),'stop');
 updateReplayForRoute('#/study');await Promise.resolve();await Promise.resolve();
 assert.equal(calls.at(-1),'start');
 updateReplayForRoute('#/login');await Promise.resolve();await Promise.resolve();
 assert.equal(calls.at(-1),'stop');
 assert.ok(isPrivateRoute('#/admin/edit'));
 assert.ok(!isPrivateRoute('#/administrator'));
 assert.ok(!isPrivateRoute('#/term/x'));
});

test('a blocked CDN disables analytics without throwing',async()=>{
 resetAnalyticsForTest();
 const warn=console.warn;console.warn=()=>{};
 try{
  assert.equal(await initAnalytics({window:windowAt('#/'),load:async()=>{throw new Error('blocked');}}),null);
 }finally{console.warn=warn;resetAnalyticsForTest();}
});

test('custom events and the account id reach the SDK; logout resets it',async()=>{
 resetAnalyticsForTest();
 track('ignored');
 const {calls,sdk}=fakeSdk();
 Object.assign(sdk,{add:plugin=>calls.push(['add',plugin.name]),track:(...args)=>calls.push(['track',...args]),setUserId:id=>calls.push(['user',id]),reset:()=>calls.push('reset')});
 const loading=initAnalytics({window:windowAt('#/'),load:async()=>sdk});
 identifyUser('uid-1');track('sticker_added',{step:1});resetUser();
 await loading;await Promise.resolve();
 assert.deepEqual(calls[0],['add','hide-search-query-first']);
 assert.equal(calls[1][0],'initAll');
 assert.deepEqual(calls[2],['add','hide-search-query']);
 assert.deepEqual(calls.slice(4),[['user','uid-1'],['track','sticker_added',{step:1}],'reset']);
});

test('search words are cut out of everything sent, and the results screen is not recorded',()=>{
 assert.equal(hideSearchQuery('http://x/flashcards/#/search?q=%EA%B9%80&from=goal'),'http://x/flashcards/#/search?q=&from=goal');
 assert.deepEqual(hideSearchQuery({a:['#/search?q=abc'],n:3,z:null}),{a:['#/search?q='],n:3,z:null});
 assert.equal(hideSearchQuery('http://x/#/term/q=1'),'http://x/#/term/q=1');
 assert.ok(isPrivateRoute('#/search?q=a&from=goal'));
});

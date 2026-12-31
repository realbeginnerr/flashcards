import test from 'node:test';
import assert from 'node:assert/strict';
import {Window} from 'happy-dom';
import {linkTerms} from '../src/term-links.js';

const terms=[
 {id:'server',term:'서버',englishTerm:'Server'},
 {id:'serverless',term:'서버리스',englishTerm:'Serverless'},
 {id:'margin',term:'마진 (여백)',englishTerm:'Margins'},
 {id:'api',term:'API',englishTerm:'API'},
 {id:'self',term:'배포',englishTerm:'Deploy'},
];

function linked(html){
 const win=new Window();
 win.document.body.innerHTML=`<div class="definition">${html}</div>`;
 const root=win.document.querySelector('.definition');
 linkTerms(root,terms,'self');
 return {root,links:[...root.querySelectorAll('a.term-link')]};
}

test('each other word is linked once, where it first appears, in a new window',()=>{
 const {root,links}=linked('<p>서버에서 API를 불러요. 서버는 API로 답해요.</p><p>서버 마진을 봐요.</p>');
 assert.deepEqual(links.map(link=>link.textContent),['서버','API','마진']);
 assert.equal(links[0].getAttribute('href'),'#/term/server');
 assert.equal(links[0].target,'_blank');
 assert.equal(root.textContent,'서버에서 API를 불러요. 서버는 API로 답해요.서버 마진을 봐요.');
});

test('the open word, longer words, headings and buttons are left alone',()=>{
 const {links}=linked('<h2>서버</h2><button>서버</button><p>배포와 Deploy, 웹서버, 서버실, APIs, 서버리스</p>');
 assert.deepEqual(links.map(link=>link.textContent),['서버리스']);
});

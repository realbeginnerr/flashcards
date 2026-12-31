import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Window} from 'happy-dom';
import {renderThreadPage,articleSource,commonClosingSource} from '../scripts/thread-article.mjs';
import {renderDetailDesignerPage,detailDesignerSource} from '../scripts/detail-designer-article.mjs';
import {renderUxuiDesignerPage,uxuiDesignerSource} from '../scripts/uxui-designer-article.mjs';
import {renderWebDevelopmentPage,renderAppDevelopmentPage,webDevelopmentSource,appDevelopmentSource} from '../scripts/development-article.mjs';
import {renderProjectManagementPage,projectManagementSource} from '../scripts/project-management-article.mjs';
import {renderBusinessItemPage,businessItemSource} from '../scripts/business-item-article.mjs';
import {renderPlanningPage,renderBrandPage,renderImagePage,renderDocumentPage,planningSource,brandSource,imageSource,documentSource} from '../scripts/creative-articles.mjs';

const common=await readFile(new URL('../'+commonClosingSource,import.meta.url),'utf8');
const commonText=common.trim().split(/\r?\n/).at(-1).trim();
const commonSubheadings=[...common.matchAll(/^### (.+)$/gm)].map(match=>match[1].trim());

test('the shared 기타 section lives in one file, not in each page source',async()=>{
 for(const source of [articleSource,detailDesignerSource,uxuiDesignerSource,webDevelopmentSource,appDevelopmentSource,projectManagementSource,businessItemSource,planningSource,brandSource,imageSource,documentSource]){
  const markdown=await readFile(new URL('../'+source,import.meta.url),'utf8');
  assert.doesNotMatch(markdown,/^## 기타/m,source);
 }
});

test('every step page highlights 1 to 5 key sentences and leaves no raw == marks',async()=>{
 for(const render of [renderThreadPage,renderDetailDesignerPage,renderUxuiDesignerPage,renderWebDevelopmentPage,renderAppDevelopmentPage,renderProjectManagementPage,renderBusinessItemPage,renderPlanningPage,renderBrandPage,renderImagePage,renderDocumentPage]){
  const win=new Window();
  win.document.body.innerHTML=await render();
  const marks=win.document.querySelectorAll('.article-body mark.key-point');
  assert(marks.length>=1&&marks.length<=5,`${render.name}: ${marks.length} highlights`);
  assert.doesNotMatch(win.document.querySelector('.article-body').textContent,/==/);
  win.close();
 }
});

test('every step page ends with the same shared 기타 section, after the final image',async()=>{
 for(const html of [await renderThreadPage(),await renderDetailDesignerPage(),await renderUxuiDesignerPage(),await renderWebDevelopmentPage(),await renderAppDevelopmentPage(),await renderProjectManagementPage(),await renderBusinessItemPage(),await renderPlanningPage(),await renderBrandPage(),await renderImagePage(),await renderDocumentPage()]){
  const win=new Window();
  try{
   win.document.write(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<link\b[^>]*>/g,''));
   const doc=win.document,article=doc.querySelector('.article-body');
   const h2s=[...article.querySelectorAll('h2')];
   assert.equal(h2s.filter(h=>h.textContent==='기타').length,1);
   const last=h2s.at(-1);
   assert.equal(last.textContent,'기타');
   for(const element of article.querySelectorAll('figure'))assert.ok(element.compareDocumentPosition(last)&4,'기타 comes after every image');
   assert.equal(article.lastElementChild.previousElementSibling.textContent.replace(/\s+/g,' ').trim(),commonText.replace(/\s+/g,' '));
   assert.deepEqual([...article.querySelectorAll('h3')].filter(h=>h.compareDocumentPosition(last)&2).map(h=>h.textContent),commonSubheadings);
   const toc=[...doc.querySelectorAll('.blog-toc > nav > ol > li > a')];
   assert.equal(toc.at(-1).textContent,'기타');
   assert.equal(toc.at(-1).getAttribute('href'),'#'+last.id);
   // Second level: each Step's sub-sections are listed under it.
   assert.deepEqual([...toc.at(-1).parentElement.querySelectorAll('.toc-sub a')].map(a=>a.textContent),commonSubheadings);
   assert.equal(doc.querySelectorAll('.blog-toc .toc-sub a').length,article.querySelectorAll('h3').length);
   assert.equal(new Set([...doc.querySelectorAll('[id]')].map(e=>e.id)).size,doc.querySelectorAll('[id]').length,'ids stay unique');
  }finally{win.close();}
 }
});

test('every step page title gets the decorative robot icon without changing the title text',async()=>{
 const css=await readFile(new URL('../src/article.css',import.meta.url),'utf8');
 assert.match(css,/\.article-body h1::before\{[^}]*content:"🙂" \/ ""/);
 for(const html of [await renderThreadPage(),await renderDetailDesignerPage(),await renderUxuiDesignerPage(),await renderWebDevelopmentPage(),await renderAppDevelopmentPage(),await renderProjectManagementPage(),await renderBusinessItemPage(),await renderPlanningPage(),await renderBrandPage(),await renderImagePage(),await renderDocumentPage()])assert.doesNotMatch(html.match(/<h1[^>]*>[^<]*/)[0],/🙂/);
});

test('every step page has one page-term study link at the end of the article, listing only its linked terms',async()=>{
 for(const html of [await renderThreadPage(),await renderDetailDesignerPage(),await renderUxuiDesignerPage(),await renderWebDevelopmentPage(),await renderAppDevelopmentPage(),await renderProjectManagementPage(),await renderBusinessItemPage(),await renderPlanningPage(),await renderBrandPage(),await renderImagePage(),await renderDocumentPage()]){
  const win=new Window();
  try{
   win.document.write(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<link\b[^>]*>/g,''));
   const article=win.document.querySelector('.article-body');
   const links=[...article.querySelectorAll('.page-study-link')];
   assert.equal(links.length,1);
   const subtitle=article.querySelector('h1').nextElementSibling;
   assert.equal(subtitle.className,'article-subtitle');
   assert.equal(subtitle.textContent,article.querySelector('h1').textContent+' 가이드 세팅하는 방법');
   assert.equal(subtitle.querySelector('a'),null);
   assert.equal(subtitle.nextElementSibling.querySelector('.page-study-link'),null);
   assert.equal(article.lastElementChild.querySelector('.page-study-link'),links[0]);
   const ids=[...new Set([...article.querySelectorAll('a.article-term-link')].map(a=>decodeURIComponent(a.getAttribute('href').split('/').pop())))];
   assert.ok(ids.length>0);
   for(const link of links){
    assert.match(link.textContent,/^이 페이지에 나오는 단어 학습하기/);
    assert.equal(link.target,'_blank');
    assert.equal(link.getAttribute('href'),'./#/study/terms/'+ids.map(encodeURIComponent).join(','));
    assert.equal(link.querySelector('.article-term-link'),null);
   }
  }finally{win.close();}
 }
});

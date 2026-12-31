import {readFile,writeFile} from 'node:fs/promises';
import {renderArticle,renderGuidePage} from './thread-article.mjs';

export const businessItemSource='사업_아이템_고르기_만들기.md';
export async function renderBusinessItemPage(){
 const markdown=await readFile(new URL('../'+businessItemSource,import.meta.url),'utf8');
 const {body,headings}=renderArticle(markdown.trimEnd());
 return renderGuidePage({body,headings,title:'사업 아이템 고르기',description:'불편 찾기부터 PMF 테스트까지 내 AI와 함께하는 7단계 가이드'});
}
export async function buildBusinessItemArticle(){
 await writeFile('dist/business-item.html',await renderBusinessItemPage());
}

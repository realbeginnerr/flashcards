import {readFile,writeFile} from 'node:fs/promises';
import {renderArticle,renderGuidePage} from './thread-article.mjs';

export const tokenSavingSource='토큰_절약_만들기.md';
export async function renderTokenSavingPage(){
 const markdown=await readFile(new URL('../'+tokenSavingSource,import.meta.url),'utf8');
 const {body,headings}=renderArticle(markdown.trimEnd());
 return renderGuidePage({body,headings,title:'토큰 절약 방법',subtitle:'AI 토큰을 아끼는 습관 만들기',description:'대화 나누기, 구체적인 요청, 모델 고르기로 AI 토큰을 아끼는 6단계 가이드'});
}
export async function buildTokenSavingArticle(){
 await writeFile('dist/token-saving.html',await renderTokenSavingPage());
}

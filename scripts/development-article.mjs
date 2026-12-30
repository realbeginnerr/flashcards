import {readFile,writeFile} from 'node:fs/promises';
import {renderArticle,renderGuidePage} from './thread-article.mjs';

export const developmentSource='웹앱_개발_만들기.md';
export async function renderDevelopmentPage(){
 const markdown=await readFile(new URL('../'+developmentSource,import.meta.url),'utf8');
 const {body,headings}=renderArticle(markdown.trimEnd());
 return renderGuidePage({body,headings,title:'웹/앱 개발 (F/E, B/E)',description:'기획서와 디자인을 받아 AI와 함께 웹·앱을 만들고 공개하는 7단계 가이드'});
}
export async function buildDevelopmentArticle(){
 await writeFile('dist/development.html',await renderDevelopmentPage());
}

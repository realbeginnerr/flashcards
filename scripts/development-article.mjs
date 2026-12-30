import {readFile,writeFile} from 'node:fs/promises';
import {renderArticle,renderGuidePage} from './thread-article.mjs';

export const webDevelopmentSource='웹_개발_만들기.md';
export const appDevelopmentSource='앱_개발_만들기.md';
async function render(source,title,description){
 const markdown=await readFile(new URL('../'+source,import.meta.url),'utf8');
 const {body,headings}=renderArticle(markdown.trimEnd());
 return renderGuidePage({body,headings,title,description});
}
export const renderWebDevelopmentPage=()=>render(webDevelopmentSource,'웹사이트 개발','기획서와 디자인을 받아 AI와 함께 웹사이트를 만들고 공개하는 7단계 가이드');
export const renderAppDevelopmentPage=()=>render(appDevelopmentSource,'모바일앱 개발','기획서와 디자인을 받아 AI와 함께 휴대폰 앱을 만들고 스토어에 올리는 7단계 가이드');
export async function buildDevelopmentArticles(){
 await writeFile('dist/web-development.html',await renderWebDevelopmentPage());
 await writeFile('dist/app-development.html',await renderAppDevelopmentPage());
}

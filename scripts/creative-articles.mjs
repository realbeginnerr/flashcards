import {readFile,writeFile} from 'node:fs/promises';
import {renderArticle,renderGuidePage} from './thread-article.mjs';

export const planningSource='웹앱_기획_만들기.md';
export const brandSource='브랜드_디자인_만들기.md';
export const imageSource='이미지_제작_만들기.md';
export const documentSource='문서_디자인_만들기.md';

async function render(source,title,description){
 const markdown=await readFile(new URL('../'+source,import.meta.url),'utf8');
 const {body,headings}=renderArticle(markdown.trimEnd());
 return renderGuidePage({body,headings,title,description});
}
export const renderPlanningPage=()=>render(planningSource,'웹사이트/모바일앱 기획','내 AI와 기획서를 완성하는 7단계 가이드');
export const renderBrandPage=()=>render(brandSource,'브랜드 디자인','내 AI와 브랜드 가이드를 만드는 7단계 가이드');
export const renderImagePage=()=>render(imageSource,'이미지 제작','내 AI와 상품·SNS 이미지를 만드는 7단계 가이드');
export const renderDocumentPage=()=>render(documentSource,'문서 디자인','내 AI와 포트폴리오·소개서를 만드는 7단계 가이드');
export async function buildCreativeArticles(){
 await writeFile('dist/planning.html',await renderPlanningPage());
 await writeFile('dist/brand-design.html',await renderBrandPage());
 await writeFile('dist/image-production.html',await renderImagePage());
 await writeFile('dist/document-design.html',await renderDocumentPage());
}

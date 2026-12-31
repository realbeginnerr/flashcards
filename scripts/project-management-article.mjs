import {readFile,writeFile} from 'node:fs/promises';
import {renderArticle,renderGuidePage} from './thread-article.mjs';

export const projectManagementSource='프로젝트_관리_만들기.md';
export async function renderProjectManagementPage(){
 const markdown=await readFile(new URL('../'+projectManagementSource,import.meta.url),'utf8');
 const {body,headings}=renderArticle(markdown.trimEnd());
 return renderGuidePage({body,headings,title:'프로젝트 관리 (PM)',description:'할 일·일정·진행·보고를 내 AI와 함께 챙기는 7단계 가이드'});
}
export async function buildProjectManagementArticle(){
 await writeFile('dist/project-management.html',await renderProjectManagementPage());
}

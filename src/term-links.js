// Links the other words of this site inside a word page (docs/term-definition-guide.md 3장 ‘단어 링크’).
// Each word is linked once, where it first appears, and opens in a new window.
const SKIP='a,button,h1,h2,h3,h4,h5,h6,summary,code,pre,.english,.term-feedback,.term-related,.references,.compare-table th';
const escapePattern=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// ‘마진 (여백)’ is written as ‘마진’ in a sentence, and ‘AS-IS / TO-BE’ as either half.
const namesOf=term=>[term.term,term.englishTerm].flatMap(raw=>{const name=raw?.trim()??'';return [name,...name.replace(/\([^)]*\)/g,'').split(' / ')];}).map(name=>name.trim().toLowerCase()).filter(name=>name.length>=2);

export function linkTerms(root,terms,selfId){
 if(!root)return;
 const names=new Map();
 // The open word's own names come first, so that they are never linked to another word.
 for(const term of [...terms.filter(item=>item.id===selfId),...terms.filter(item=>item.id!==selfId)])
  for(const name of namesOf(term))if(!names.has(name))names.set(name,term.id);
 if(!names.size)return;
 const pattern=new RegExp([...names.keys()].sort((a,b)=>b.length-a.length).map(escapePattern).join('|'),'giu');
 const doc=root.ownerDocument,walker=doc.createTreeWalker(root,4),nodes=[],linked=new Set([selfId]);
 while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
  if(node.parentElement.closest(SKIP))continue;
  const value=node.textContent,parts=[];let cursor=0;
  const fullNames=[...value.matchAll(/'[A-Za-z][A-Za-z-]*(?: [A-Za-z-]+)+'/g)].map(found=>[found.index,found.index+found[0].length]);
  for(const match of value.matchAll(pattern)){
   const label=match[0],start=match.index,end=start+label.length,id=names.get(label.toLowerCase());
   // A name inside a longer word is left alone. Korean particles may follow a Korean name.
   if(/[a-z0-9가-힣]/i.test(value[start-1]??'')&&!(/^[a-z0-9]/i.test(label)&&/[가-힣]/.test(value[start-1])))continue;
   if(/[a-z0-9]$/i.test(label)&&/[a-z0-9]/i.test(value[end]??''))continue;
   // ‘개발자’, ‘개발팀’ are other words than ‘개발’.
   if(/[가-힣]$/.test(label)&&/^[자팀실용]/.test(value.slice(end)))continue;
   if(fullNames.some(([from,to])=>start>from&&end<to))continue;
   if(linked.has(id))continue;
   linked.add(id);
   const link=doc.createElement('a');
   link.className='term-link';link.href=`#/term/${encodeURIComponent(id)}`;link.target='_blank';link.rel='noopener';
   link.setAttribute('aria-label',`${label} 뜻 보기 (새 창)`);link.textContent=label;
   parts.push(value.slice(cursor,start),link);cursor=end;
  }
  if(parts.length)node.replaceWith(...parts,value.slice(cursor));
 }
}

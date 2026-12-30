// The reader does not know the word "IT" (docs/term-definition-guide.md). Each pair: as written, then as shown.
// Matched against the text in its 해요 form, so it works on the live database too.
const PAIRS=[
 ['IT 분야 여러 곳에서 사용하는 단어인데','컴퓨터를 다루는 여러 곳에서 쓰는 말인데'],
 ['IT 분야에서는 여러 사람이 특정 활동을','컴퓨터 쪽에서는 여러 사람이 특정 활동을'],
 ['IT 분야에서는 소프트웨어나 프로그램을','컴퓨터를 다룰 때는 소프트웨어나 프로그램을'],
 ['IT 분야에서는 스마트폰','여기서는 스마트폰'],
 ['IT에서는 인터넷을 통해','인터넷을 통해'],
 ['IT에서는 서로 다른 컴퓨터나','컴퓨터에서는 서로 다른 컴퓨터나'],
 ["IT는 Information Technology(정보기술), Service는","IT는 Information Technology의 줄임말로, 컴퓨터로 정보를 다루는 기술이에요. Service는"],
 ['기업에서 IT 서비스를','회사에서 컴퓨터 관련 서비스를'],
 ['IT에서는 프로그램이나 웹사이트','컴퓨터에서는 프로그램이나 웹사이트'],
 ['IT 분야에서는 여러 앱과 서비스를','여러 앱과 서비스를'],
 ['IT에서는 다른 시스템에','컴퓨터에서는 다른 시스템에'],
 ['IT와 AI 분야에서는','컴퓨터와 AI 쪽에서는'],
];
const plain=text=>PAIRS.reduce((next,[from,to])=>next.replace(from,to),text);
export const plainTerm=term=>({...term,...Object.fromEntries(['definition','explanation','example'].filter(key=>typeof term[key]==='string').map(key=>[key,plain(term[key])]))});

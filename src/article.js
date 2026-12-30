import {initHeader} from './header.js';
import {initAnalytics} from './analytics.js';
import {loadCatalog,configured,currentUser,currentAdmin} from './cloud.js';
import {escapeHtml as e,bilingual} from './core.js';
import {initArticleCopy} from './article-copy.js';
import {initArticleToc} from './article-toc.js';
import {initReadingBar} from './article-reading-bar.js';
import {initArticleQuiz} from './article-quiz.js';

initAnalytics();
initArticleCopy({document,navigator});
initArticleToc({document,window});
initReadingBar({document,window});
initArticleQuiz({document});

let terms=null,request=null;
initHeader({document,window,e,bilingual,getTerms:()=>terms,loadTerms:()=>request??=(async()=>{
 try{terms=await loadCatalog();return terms;}
 finally{request=null;}
})(),loadAccount:async()=>{if(!configured)return null;const user=await currentUser();return user?{photoURL:user.photoURL,isAdmin:Boolean(await currentAdmin())}:null;}});

// Amplitude analytics + session replay, shared by the home app and every step page.
// The site has no bundler, so @amplitude/unified is loaded as an ES module from a pinned CDN URL.
// It is loaded lazily so a blocked or offline CDN never breaks the site: tracking just becomes a no-op.

// Amplitude ingestion key — public by design; move to an env var when you set up environments.
const AMPLITUDE_API_KEY='d19602a487de4a067a2bd398c09763c4';
const SDK_URL='https://cdn.jsdelivr.net/npm/@amplitude/unified@1.2.2/+esm';

// Screens that must not be recorded by session replay (admin tools, account/login forms,
// and search results, which repeat what the visitor typed).
const PRIVATE_ROUTES=['#/admin','#/login','#/search'];
export const isPrivateRoute=hash=>PRIVATE_ROUTES.some(prefix=>hash===prefix||hash.startsWith(prefix+'/')||hash.startsWith(prefix+'?'));

// The search words are part of the address (#/search?q=…), so they are cut out of every value sent.
const SEARCH_QUERY=/(#\/search\?(?:[^\s#"']*?&)?q=)[^&#\s"']*/g;
export function hideSearchQuery(value){
 if(typeof value==='string')return value.replace(SEARCH_QUERY,'$1');
 if(Array.isArray(value))return value.map(hideSearchQuery);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,hideSearchQuery(item)]));
 return value;
}
const searchQueryFilter=name=>({name,type:'enrichment',execute:async event=>({
 ...event,
 ...(event.event_properties?{event_properties:hideSearchQuery(event.event_properties)}:{}),
 ...(event.user_properties?{user_properties:hideSearchQuery(event.user_properties)}:{})
})});
// The SDK keeps the last page address in sessionStorage and reports it as the previous page.
function cleanStoredAddresses(storage){
 try{
  for(let i=0;i<storage.length;i++){
   const key=storage.key(i),value=storage.getItem(key),clean=hideSearchQuery(value);
   if(clean!==value)storage.setItem(key,clean);
  }
 }catch{}
}

let ready=null;
// Initializes Amplitude once per page load and resolves to the SDK, or null when it cannot load.
export function initAnalytics({window:win=globalThis.window,load=()=>import(SDK_URL)}={}){
 if(ready)return ready;
 if(!win?.document)return ready=Promise.resolve(null);
 ready=(async()=>{
  try{
   const amplitude=await load();
   // The filter is added twice: before initAll for the first page view, and after it so that it
   // also runs behind autocapture's own plugins, which add page addresses.
   cleanStoredAddresses(win.sessionStorage);
   amplitude.add?.(searchQueryFilter('hide-search-query-first'));
   await amplitude.initAll(AMPLITUDE_API_KEY,{"analytics":{"autocapture":true},"sessionReplay":{"sampleRate":1}});
   amplitude.add?.(searchQueryFilter('hide-search-query'));
   syncReplayToRoute(win.location.hash,amplitude);
   return amplitude;
  }catch(error){
   console.warn('Amplitude could not load — analytics disabled',error);
   return null;
  }
 })();
 return ready;
}

function syncReplayToRoute(hash,amplitude){
 const replay=amplitude.sessionReplay?.();
 if(!replay)return;
 if(isPrivateRoute(hash))replay.stop();else replay.start();
}

// Call on every in-app route change so admin/login screens are never recorded.
export function updateReplayForRoute(hash){
 ready?.then(amplitude=>{if(amplitude)syncReplayToRoute(hash,amplitude);});
}


// Calls made while the SDK is still loading run in order once it is ready.
// Tracking must never break the screen it is called from.
function withAmplitude(use){
 ready?.then(amplitude=>{if(amplitude)use(amplitude);}).catch(error=>console.warn('Amplitude call failed',error));
}
// Never pass what a visitor typed, an e-mail address or a name.
export function track(name,properties){withAmplitude(amplitude=>amplitude.track(name,properties));}
// uid is the internal account id, not an e-mail address or a name.
export function identifyUser(uid){withAmplitude(amplitude=>amplitude.setUserId(uid));}
// On logout only: it also starts a new anonymous device id.
export function resetUser(){withAmplitude(amplitude=>amplitude.reset());}

// Test hook: forget the loaded SDK.
export function resetAnalyticsForTest(){ready=null;}

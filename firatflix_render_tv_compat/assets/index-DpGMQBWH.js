(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const n of a.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&i(n)}).observe(document,{childList:!0,subtree:!0});function t(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(s){if(s.ep)return;s.ep=!0;const a=t(s);fetch(s.href,a)}})();const X=["error","warn","info","debug"];function ne(){try{const r=window.localStorage.getItem("ffx.debug.level");if(X.includes(r))return r}catch{return"warn"}return"warn"}function L(r){const e=ne(),t=X.indexOf(e);return{error:(...i)=>{t>=0&&console.error(`[${r}]`,...i)},warn:(...i)=>{t>=1&&console.warn(`[${r}]`,...i)},info:(...i)=>{t>=2&&console.info(`[${r}]`,...i)},debug:(...i)=>{t>=3&&console.debug(`[${r}]`,...i)}}}const E=L("local-store");function oe(r){const e=`${r}:`;function t(n,o){try{const l=window.localStorage.getItem(e+n);return l?JSON.parse(l):o}catch(l){return E.warn("read failed",n,l),o}}function i(n,o){try{return window.localStorage.setItem(e+n,JSON.stringify(o)),o}catch(l){return E.warn("write failed",n,l),o}}function s(n){try{window.localStorage.removeItem(e+n)}catch(o){E.warn("remove failed",n,o)}}function a(){try{Object.keys(window.localStorage).filter(n=>n.startsWith(e)).forEach(n=>window.localStorage.removeItem(n))}catch(n){E.warn("clear failed",n)}}return{read:t,write:i,remove:s,clear:a}}const T=L("session-store");function le(r){const e=`${r}:`;return{read(t,i){try{const s=window.sessionStorage.getItem(e+t);return s?JSON.parse(s):i}catch(s){return T.warn("read failed",t,s),i}},write(t,i){try{window.sessionStorage.setItem(e+t,JSON.stringify(i))}catch(s){T.warn("write failed",t,s)}return i},remove(t){try{window.sessionStorage.removeItem(e+t)}catch(i){T.warn("remove failed",t,i)}}}}class ce{constructor(){this._focus=null,this._previous=null,this._collection=[],this.straightOnly=!0,this.straightOverlapThreshold=.5,this.ignoreHiddenElement=!0,this.rememberSource=!0,this.navigableFilter=null,this.silent=!1,this._listeners={}}on(e,t){var i;(i=this._listeners)[e]??(i[e]=[]),this._listeners[e].includes(t)||this._listeners[e].push(t)}emit(e,t){(this._listeners[e]??[]).forEach(i=>i({...t,target:this}))}setCollection(e){this.unfocus(),this._collection=[],this.multiAdd(e)}multiAdd(e=[]){Array.from(e).forEach(t=>{t&&!this._collection.includes(t)&&this._collection.push(t)})}focus(e){const t=e??this._collection.find(i=>this._isNavigable(i));return!t||!this._collection.includes(t)||!this._isNavigable(t)?!1:(this.unfocus(),this._focus=t,this.silent||this.emit("focus",{elem:t}),!0)}unfocus(){if(!this._focus)return!0;const e=this._focus;return this._focus=null,this.silent||this.emit("unfocus",{elem:e}),!0}getFocusedElement(){return this._focus}canmove(e){return this._focus?this.navigate(this._focus,e):!1}move(e){if(!this._focus)return this.focus();const t=this.navigate(this._focus,e);if(!t)return!1;const i={left:"right",right:"left",up:"down",down:"up"};return this.rememberSource&&(this._previous={source:this._focus,destination:t,reverse:i[e]}),this.focus(t),!0}navigate(e,t){if(!e||!t||!this._collection.length)return null;const i=this._getRect(e);if(!i)return null;const s=this._getAllRects(e);if(!s.length)return null;const a=this._getDistanceFunctions(i),n=this._partition(s,i),o=this._partition(n[4],i.center),l=this._buildPriorities(t.toLowerCase(),n,o,a);if(!l)return null;const c=this._prioritize(l,e,t.toLowerCase());return(c==null?void 0:c.element)??null}_buildPriorities(e,t,i,s){switch(e){case"left":return[{group:i[0].concat(i[3],i[6]),distance:[s.nearPlumbLine,s.top]},{group:t[3],distance:[s.nearPlumbLine,s.top]},{group:t[0].concat(t[6]),distance:[s.nearHorizon,s.right,s.nearTargetTop]}];case"right":return[{group:i[2].concat(i[5],i[8]),distance:[s.nearPlumbLine,s.top]},{group:t[5],distance:[s.nearPlumbLine,s.top]},{group:t[2].concat(t[8]),distance:[s.nearHorizon,s.left,s.nearTargetTop]}];case"up":return[{group:i[0].concat(i[1],i[2]),distance:[s.nearHorizon,s.left]},{group:t[1],distance:[s.nearHorizon,s.left]},{group:t[0].concat(t[2]),distance:[s.nearPlumbLine,s.bottom,s.nearTargetLeft]}];case"down":return[{group:i[6].concat(i[7],i[8]),distance:[s.nearHorizon,s.left]},{group:t[7],distance:[s.nearHorizon,s.left]},{group:t[6].concat(t[8]),distance:[s.nearPlumbLine,s.top,s.nearTargetLeft]}];default:return null}}_prioritize(e,t,i){const a=(this.straightOnly?e.slice(0,2):e).find(n=>n.group.length);if(!a)return null;if(this.rememberSource&&this._previous&&t===this._previous.destination&&i===this._previous.reverse){const n=a.group.find(o=>o.element===this._previous.source);if(n)return n}return a.group.sort((n,o)=>a.distance.reduce((l,c)=>l||c(n)-c(o),0)),a.group[0]}_isNavigable(e){if(!e||this.navigableFilter&&!this.navigableFilter(e))return!1;if(this.ignoreHiddenElement&&e instanceof HTMLElement){const t=window.getComputedStyle(e);if(e.offsetWidth<=0&&e.offsetHeight<=0||t.visibility==="hidden"||t.display==="none"||e.hasAttribute("aria-hidden"))return!1}return!0}_getRect(e){if(!this._isNavigable(e))return null;const t=e.getBoundingClientRect();return{element:e,left:t.left,top:t.top,width:t.width,height:t.height,right:t.left+t.width,bottom:t.top+t.height,center:{x:t.left+t.width/2,y:t.top+t.height/2}}}_getAllRects(e){return this._collection.filter(t=>t!==e).map(t=>this._getRect(t)).filter(Boolean)}_partition(e,t){const i=Math.max(0,Math.min(1,this.straightOverlapThreshold)),s=[[],[],[],[],[],[],[],[],[]];return e.forEach(a=>{const n=a.center,o=n.x<t.left?0:n.x<=t.right?1:2,c=(n.y<t.top?0:n.y<=t.bottom?1:2)*3+o;s[c].push(a),[0,2,6,8].includes(c)&&(a.left<=t.right-t.width*i&&(c===2&&s[1].push(a),c===8&&s[7].push(a)),a.right>=t.left+t.width*i&&(c===0&&s[1].push(a),c===6&&s[7].push(a)),a.top<=t.bottom-t.height*i&&(c===6&&s[3].push(a),c===8&&s[5].push(a)),a.bottom>=t.top+t.height*i&&(c===0&&s[3].push(a),c===2&&s[5].push(a)))}),s}_getDistanceFunctions(e){return{nearPlumbLine:t=>Math.max(0,t.center.x<e.center.x?e.center.x-t.right:t.left-e.center.x),nearHorizon:t=>Math.max(0,t.center.y<e.center.y?e.center.y-t.bottom:t.top-e.center.y),nearTargetLeft:t=>Math.max(0,t.center.x<e.center.x?e.left-t.right:t.left-e.left),nearTargetTop:t=>Math.max(0,t.center.y<e.center.y?e.top-t.bottom:t.top-e.top),top:t=>t.top,bottom:t=>-t.bottom,left:t=>t.left,right:t=>-t.right}}}const p=(r,e=document)=>e.querySelector(r),S=(r,e=document)=>Array.from(e.querySelectorAll(r));function d(r=""){return String(r).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function de(r,e,t){return Math.min(t,Math.max(e,r))}function ue(r){if(!(!r||typeof r.focus!="function"))try{r.focus({preventScroll:!0})}catch{r.focus()}}function he(r){if(r!=null&&r.scrollIntoView)try{r.scrollIntoView({block:"nearest",inline:"nearest",behavior:"smooth"})}catch{r.scrollIntoView()}}function pe(r){return!!(r&&(r.tagName==="INPUT"||r.tagName==="TEXTAREA"||r.tagName==="SELECT"||r.isContentEditable))}function ve(r){if(!r||!(r instanceof HTMLElement))return!1;const e=window.getComputedStyle(r);return!r.hidden&&r.offsetParent!==null&&e.visibility!=="hidden"&&e.display!=="none"&&e.pointerEvents!=="none"}class fe{constructor(e=document){this.root=e,this.scopeStack=[],this.currentScope=e,this.lastFocused=null,this.lastFocusedByScope=new Map,this.navigator=new ce,this.navigator.on("focus",({elem:t})=>{t.classList.add("is-focused"),this.lastFocused=t,this.lastFocusedByScope.set(this.scopeKey(this.currentScope),t),ue(t),he(t),t.dispatchEvent(new CustomEvent("tvfocus",{bubbles:!0}))}),this.navigator.on("unfocus",({elem:t})=>{t.classList.remove("is-focused"),t.dispatchEvent(new CustomEvent("tvblur",{bubbles:!0}))})}scopeKey(e){return!e||e===document?"document":(e.dataset.focusScopeId||(e.dataset.focusScopeId=`scope-${Math.random().toString(36).slice(2,9)}`),e.dataset.focusScopeId)}getSelectable(e=this.currentScope){return S(".selector",e===document?document:e).filter(ve)}refresh(e=this.currentScope,t){this.currentScope=e;const i=this.getSelectable(e);this.navigator.setCollection(i);const s=t||this.lastFocusedByScope.get(this.scopeKey(e))||this.lastFocused||i[0];s&&i.includes(s)?this.navigator.focus(s):i[0]&&this.navigator.focus(i[0])}pushScope(e,t){this.scopeStack.push({scope:this.currentScope,preferred:this.navigator.getFocusedElement()}),this.refresh(e,t)}popScope(e){const t=this.scopeStack.pop();if(!t){this.refresh(document,e);return}this.refresh(t.scope,e||t.preferred)}move(e){return this.navigator.move(e)}getFocusedElement(){return this.navigator.getFocusedElement()}clickFocused(){const e=this.getFocusedElement();return e?(e.click(),!0):!1}bindRemote(e){return e.subscribe(t=>["left","right","up","down"].includes(t)?this.move(t):t==="enter"?this.clickFocused():!1)}}function f(r,e){return e.includes(r.key)||e.includes(r.keyCode)||e.includes(r.code)}function me(r){const e=String(r.code??""),t=String(r.key??"");return/^(Digit|Numpad)[0-9]$/.test(e)||/^[0-9]$/.test(t)?`digit:${/^[0-9]$/.test(t)?t:e.replace(/^(Digit|Numpad)/,"")}`:f(r,["ArrowLeft",37])?"left":f(r,["ArrowRight",39])?"right":f(r,["ArrowUp",38])?"up":f(r,["ArrowDown",40])?"down":f(r,["Enter","NumpadEnter","MediaEnter",13])?"enter":f(r,["Escape","Backspace","BrowserBack",8,27,461,10009])?"back":f(r,["MediaPlayPause",179])?"playpause":f(r,["MediaPlay",415])?"play":f(r,["MediaPause",19])?"pause":f(r,["MediaFastForward",417,228])?"ff":f(r,["MediaRewind",412,227])?"rw":f(r,["ChannelUp","PageUp",33,427])?"channelup":f(r,["ChannelDown","PageDown",34,428])?"channeldown":f(r,["ContextMenu","Menu","Apps",93])?"menu":f(r,["BrowserHome","Home",36,172])?"home":f(r,["Info","MediaInfo","Display",457])?"info":f(r,["Search","BrowserSearch",170])?"search":null}class ge{constructor(){this.listeners=new Set,this.handleKeydown=this.handleKeydown.bind(this)}start(){document.addEventListener("keydown",this.handleKeydown,!0)}stop(){document.removeEventListener("keydown",this.handleKeydown,!0)}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}handleKeydown(e){const t=me(e);if(!t||pe(document.activeElement)&&["left","right","up","down"].includes(t))return;e.preventDefault();const i=Array.from(this.listeners).reverse();for(const s of i)if(s(t,e)===!0)break}}function ye(){return{status:"idle",loadedAt:null,sourceLabel:"Demo Library",sourceType:"demo",diagnostics:null,featured:[],hero:null,categories:{movies:[],series:[],live:[]},movies:[],series:[],live:[],lookup:{},searchIndex:[]}}const J={theme:"aurora",language:"tr",liveProfile:"stable",autoplayPreview:!0,compactCards:!1,previewMuted:!0},Y={favorites:{movies:[],series:[],live:[]},continueWatching:[],recentChannels:[],lastSearches:[]},Q={list:[],activeSourceId:null,cacheStamp:null,diagnostics:null},Z={controlsVisible:!0,playbackRate:1,muted:!1,selectedAudioTrack:null};function be({preferences:r=J,user:e=Y,sources:t=Q,player:i=Z}={}){return{app:{ready:!1,loading:!0,route:{name:"home",params:{},query:{}},clock:{dateLabel:"",timeLabel:""},drawers:{left:!1,right:!1,search:!1},utilityPanel:"status",overlays:{channelDigits:"",channelDigitsVisible:!1},filters:{liveCategory:"all",liveCollection:"all",moviesCategory:"all",seriesCategory:"all"},selectedLiveId:null,searchQuery:"",searchResults:[],lastHealthCheck:null,toast:null,error:null},preferences:r,user:e,sources:t,library:ye(),player:i}}function we(r){let e=structuredClone(r);const t=new Set;function i(){t.forEach(l=>l(e))}function s(){return e}function a(l){return e=l,i(),e}function n(l){const c=structuredClone(e);return l(c),e=c,i(),e}function o(l){return t.add(l),()=>t.delete(l)}return{getState:s,setState:a,update:n,subscribe:o}}const U=[{name:"home",pattern:""},{name:"home",pattern:"home"},{name:"movies",pattern:"movies"},{name:"series",pattern:"series"},{name:"live",pattern:"live"},{name:"detail",pattern:"detail/:kind/:id"},{name:"player",pattern:"player/:kind/:id"}];function M(r=""){return r.split("/").filter(Boolean)}function _e(r=""){const e=M(r);for(const t of U){const i=M(t.pattern);if(e.length!==i.length)continue;const s={};let a=!0;if(i.forEach((n,o)=>{if(!a)return;const l=e[o];if(n.startsWith(":")){s[n.slice(1)]=decodeURIComponent(l);return}n!==l&&(a=!1)}),a)return{name:t.name,params:s}}return{name:"home",params:{}}}function g(r,e={},t={}){const i=U.find(n=>n.name===r)??U[0],s=M(i.pattern).map(n=>n.startsWith(":")?encodeURIComponent(e[n.slice(1)]??""):n).filter(Boolean).join("/"),a=new URLSearchParams(Object.entries(t).filter(([,n])=>n!=null&&n!=="")).toString();return!s&&!a?"#/":a?`#/${s}?${a}`:`#/${s}`}function O(r=window.location.hash){const e=r.replace(/^#\/?/,""),[t="",i=""]=e.split("?"),s=Object.fromEntries(new URLSearchParams(i));return{..._e(t),query:s,pathname:t}}class ke{constructor(){this.listeners=new Set,this.handleChange=this.handleChange.bind(this)}start(){window.addEventListener("hashchange",this.handleChange),window.location.hash?this.handleChange():window.location.hash="#/"}stop(){window.removeEventListener("hashchange",this.handleChange)}handleChange(){const e=O();this.listeners.forEach(t=>t(e))}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}navigate(e,t={},i={}){window.location.hash=g(e,t,i)}resolve(){return O()}}const K=L("indexed-db");function $e(r,e="cache"){let t;function i(){return t||(t=new Promise((a,n)=>{const o=window.indexedDB.open(r,1);o.onerror=()=>n(o.error),o.onsuccess=()=>a(o.result),o.onupgradeneeded=()=>{o.result.objectStoreNames.contains(e)||o.result.createObjectStore(e)}}).catch(a=>(K.warn("open failed",a),null)),t)}async function s(a,n){const o=await i();return o?new Promise((l,c)=>{const h=o.transaction(e,a),v=h.objectStore(e);h.oncomplete=()=>l(!0),h.onerror=()=>c(h.error),n(v,l,c)}).catch(l=>(K.warn("transaction failed",l),null)):null}return{async get(a){return s("readonly",(n,o)=>{const l=n.get(a);l.onsuccess=()=>o(l.result??null)})},async set(a,n){return s("readwrite",o=>{o.put(n,a)})},async remove(a){return s("readwrite",n=>{n.delete(a)})},async clear(){return s("readwrite",a=>{a.clear()})}}}function Se(r=new Date,e="tr-TR"){return r.toLocaleTimeString(e,{hour:"2-digit",minute:"2-digit"})}function Ce(r=new Date,e="tr-TR"){return r.toLocaleDateString(e,{weekday:"long",day:"2-digit",month:"long"})}function ee(r=0){if(!r)return"Bilinmiyor";const e=Math.floor(r/60),t=r%60;return e?t?`${e} sa ${t} dk`:`${e} sa`:`${t} dk`}function F(r=0){if(!Number.isFinite(r))return"00:00";const e=Math.max(0,Math.floor(r)),t=Math.floor(e/3600),i=Math.floor(e%3600/60),s=e%60;return t>0?[t,i,s].map((a,n)=>n===0?String(a):String(a).padStart(2,"0")).join(":"):`${String(i).padStart(2,"0")}:${String(s).padStart(2,"0")}`}function Ee(r){if(!r)return"Beklenmeyen bir sorun oluştu.";if(typeof r=="string")return r;const e=r.message||r.statusText||"";return/401|unauthorized/i.test(e)?"Kaynak yetki istiyor ya da oturum bilgisi reddedildi.":/403|forbidden/i.test(e)?"Bu kaynak tarayıcıdan erişime izin vermiyor.":/cors/i.test(e)?"Tarayıcı bu kaynağı CORS nedeniyle doğrudan okuyamıyor.":e||"Beklenmeyen bir sorun oluştu."}function te(r=""){return String(r).normalize("NFD").replaceAll(/[\u0300-\u036f]/g,"").toLocaleLowerCase("tr-TR").trim()}function N(r=[],e=t=>t){return r.reduce((t,i)=>{const s=e(i);return t[s]??(t[s]=[]),t[s].push(i),t},{})}function Le(r=[],e=t=>t){const t=new Set;return r.filter(i=>{const s=e(i);return t.has(s)?!1:(t.add(s),!0)})}function H(r,e,t){return{title:r,description:`${r} yayını`,start:e,stop:new Date(e.getTime()+t*60*1e3)}}function Te(r=[]){const e=new Date,t=new Date(e);return t.setMinutes(Math.floor(t.getMinutes()/30)*30,0,0),r.map((i,s)=>{const a=i.scheduleSeed??["Live Flow","Afterglow"],n=H(a[0],new Date(t.getTime()-15*60*1e3),60+s*4),o=H(a[1]??a[0],n.stop,60);return{...i,kind:"live",category:i.group,poster:i.logo,logo:i.logo,nowProgram:n,nextProgram:o,progress:Math.min(96,Math.max(14,(e-n.start)/(n.stop-n.start)*100))}})}function A(r=[],e="category"){return Object.keys(N(r,t=>t[e]||"General")).sort((t,i)=>t.localeCompare(i,"tr")).map(t=>({id:t.toLocaleLowerCase("tr-TR").replaceAll(/\s+/g,"-"),label:t}))}async function Ae(){const r=await fetch("./demo/library.json");if(!r.ok)throw new Error("Demo katalogu yüklenemedi.");const e=await r.json(),t=Te(e.live??[]),i=(e.movies??[]).map(a=>({...a,kind:"movie"})),s=(e.series??[]).map(a=>({...a,kind:"series"}));return{sourceType:"demo",sourceLabel:"FIRATFLIX Demo",hero:e.hero,featured:[...i.slice(0,3),...s.slice(0,2)],categories:{movies:A(i),series:A(s),live:A(t)},movies:i,series:s,live:t}}function j(r=""){const e={},t=/([\w-]+)="([^"]*)"/g;for(const i of r.matchAll(t))e[i[1]]=i[2];return e}function R(r=""){try{const e=new URL(r,window.location.href);if(!e.pathname.endsWith("/get.php"))return null;const t=e.searchParams.get("username"),i=e.searchParams.get("password");return!t||!i?null:{type:"xtream",baseUrl:`${e.protocol}//${e.host}`,username:t,password:i,epgUrl:e.searchParams.get("url-tvg")||""}}catch{return null}}function Pe(r="",e=""){var n;const t=r.split(/\r?\n/).map(o=>o.trim()).filter(Boolean),i=[];let s=null,a="";return t.forEach(o=>{if(o.startsWith("#EXTM3U")){a=j(o)["x-tvg-url"]||"";return}if(o.startsWith("#EXTINF")){const[,l="",c="Unnamed Channel"]=o.match(/^#EXTINF:[^ ]+\s?(.*?),(.*)$/)||[],h=j(l);s={title:c.trim(),group:h["group-title"]||"General",logo:h["tvg-logo"]||"",tvgId:h["tvg-id"]||"",tvgName:h["tvg-name"]||""};return}o.startsWith("#")||(i.push({id:(s==null?void 0:s.tvgId)||`${(s==null?void 0:s.title)||"channel"}-${i.length+1}`,number:String(100+i.length+1),title:(s==null?void 0:s.title)||`Channel ${i.length+1}`,group:(s==null?void 0:s.group)||"General",logo:(s==null?void 0:s.logo)||"",tvgId:(s==null?void 0:s.tvgId)||"",tvgName:(s==null?void 0:s.tvgName)||"",streamUrl:o,detectedXtream:R(e)||R(o)}),s=null)}),{epgUrl:a,xtreamCandidate:((n=i.find(o=>o.detectedXtream))==null?void 0:n.detectedXtream)??null,channels:i}}async function De(r){const e=await fetch(r.playlistUrl);if(!e.ok)throw new Error(`Playlist alınamadı (${e.status})`);const t=Pe(await e.text(),r.playlistUrl),i=N(t.channels,a=>a.group||"General"),s=Object.keys(i).sort((a,n)=>a.localeCompare(n,"tr")).map(a=>({id:a.toLocaleLowerCase("tr-TR").replaceAll(/\s+/g,"-"),label:a}));return{sourceType:"m3u",sourceLabel:r.label,hero:{eyebrow:"Playlist Source",title:r.label,summary:"M3U playlist üzerinden normalize edilen canlı yayın kataloğu.",primaryAction:{label:"Canlı TV",route:"live"}},featured:t.channels.slice(0,5),categories:{movies:[],series:[],live:s},movies:[],series:[],live:t.channels.map(a=>({...a,kind:"live",category:a.group||"General",description:"M3U playlist kanal kaydı",poster:a.logo||"",logo:a.logo||""})),discoveredEpgUrl:r.epgUrl||t.epgUrl||"",discoveredXtream:t.xtreamCandidate||null}}function V(r=""){const e=r.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);if(!e)return null;const[,t,i,s,a,n,o]=e;return new Date(`${t}-${i}-${s}T${a}:${n}:${o}`)}function xe(r=""){const t=new DOMParser().parseFromString(r,"text/xml"),i=Array.from(t.querySelectorAll("channel")).map(a=>({id:a.getAttribute("id")||"",names:Array.from(a.querySelectorAll("display-name")).map(n=>{var o;return(o=n.textContent)==null?void 0:o.trim()})})),s=Array.from(t.querySelectorAll("programme")).map(a=>{var n,o,l,c;return{channel:a.getAttribute("channel")||"",start:V(a.getAttribute("start")||""),stop:V(a.getAttribute("stop")||""),title:((o=(n=a.querySelector("title"))==null?void 0:n.textContent)==null?void 0:o.trim())||"Program",description:((c=(l=a.querySelector("desc"))==null?void 0:l.textContent)==null?void 0:c.trim())||""}});return{channels:i,programmes:s}}function Ie(r,e){const t=[r.id,r.number,r.title,r.tvgId,r.tvgName].filter(Boolean).map(i=>String(i).toLocaleLowerCase("tr-TR"));return e.channels.find(i=>{const s=[i.id,...i.names??[]].filter(Boolean).map(a=>String(a).toLocaleLowerCase("tr-TR"));return t.some(a=>s.includes(a))})}async function Ue(r){const e=await fetch(r);if(!e.ok)throw new Error(`EPG alınamadı (${e.status})`);return xe(await e.text())}function Me(r=[],e,t=new Date){return r.map(i=>{const s=Ie(i,e);if(!s)return{...i,nowProgram:null,nextProgram:null,progress:0};const a=e.programmes.filter(c=>c.channel===s.id).sort((c,h)=>c.start-h.start),n=a.find(c=>c.start<=t&&c.stop>t)??null,o=a.find(c=>c.start>t)??null,l=n?de((t-n.start)/(n.stop-n.start)*100,0,100):0;return{...i,nowProgram:n,nextProgram:o,progress:l}})}function k(r,e,t={}){const i=new URL("/player_api.php",r.baseUrl.endsWith("/")?r.baseUrl:`${r.baseUrl}/`);return i.searchParams.set("username",r.username),i.searchParams.set("password",r.password),i.searchParams.set("action",e),Object.entries(t).forEach(([s,a])=>{a!=null&&a!==""&&i.searchParams.set(s,a)}),i.toString()}async function $(r){const e=await fetch(r);if(!e.ok)throw new Error(`Xtream isteği başarısız (${e.status})`);return e.json()}function Fe(r,e,t){var s;const i=e[r.category_id]||"Unsorted";return{kind:"movie",id:`movie-${r.stream_id}`,streamId:r.stream_id,title:r.name||"Movie",description:r.plot||r.description||"Açıklama bulunamadı.",year:Number(r.year)||null,rating:r.rating||"",durationMinutes:Number(r.duration_secs)?Math.round(r.duration_secs/60):null,genres:r.genre?r.genre.split(",").map(a=>a.trim()):[],category:i,poster:r.stream_icon||"",backdrop:((s=r.backdrop_path)==null?void 0:s[0])||r.stream_icon||"",streamUrl:`${t.baseUrl}/movie/${t.username}/${t.password}/${r.stream_id}.${r.container_extension||"mp4"}`}}function Re(r,e,t,i={}){var n,o,l,c,h,v,m;const s=e[r.category_id]||"Unsorted",a=Object.values(i.episodes??{}).map(u=>{const y=u[0]??{},b=Number(y.season)||1;return{id:`series-${r.series_id}-season-${b}`,number:b,title:`Sezon ${b}`,episodes:u.map(w=>{var C,_;return{id:`series-${r.series_id}-season-${b}-episode-${w.id}`,title:w.title||`Bölüm ${w.episode_num||""}`.trim(),description:((C=w.info)==null?void 0:C.plot)||"Açıklama bulunamadı.",durationMinutes:Number((_=w.info)==null?void 0:_.duration_secs)?Math.round(w.info.duration_secs/60):null,streamUrl:`${t.baseUrl}/series/${t.username}/${t.password}/${w.id}.${w.container_extension||"mp4"}`}})}});return{kind:"series",id:`series-${r.series_id}`,streamId:r.series_id,title:r.name||"Series",description:((n=i.info)==null?void 0:n.plot)||r.plot||"Açıklama bulunamadı.",year:Number(((l=(o=i.info)==null?void 0:o.releaseDate)==null?void 0:l.slice(0,4))||r.year)||null,rating:((c=i.info)==null?void 0:c.rating)||r.rating||"",genres:(h=i.info)!=null&&h.genre?i.info.genre.split(",").map(u=>u.trim()):[],category:s,poster:r.cover||"",backdrop:((m=(v=i.info)==null?void 0:v.backdrop_path)==null?void 0:m[0])||r.cover||"",seasons:a}}function ze(r,e,t){const i=e[r.category_id]||"Unsorted",s=r.container_extension||"m3u8";return{kind:"live",id:`live-${r.stream_id}`,streamId:r.stream_id,number:r.num?String(r.num):"",title:r.name||"Channel",group:i,category:i,logo:r.stream_icon||"",description:i,streamUrl:`${t.baseUrl}/live/${t.username}/${t.password}/${r.stream_id}.${s}`,tvgId:r.epg_channel_id||"",tvgName:r.name||""}}function P(r=[]){return Object.keys(N(r,e=>e.category)).sort((e,t)=>e.localeCompare(t,"tr")).map(e=>({id:e.toLocaleLowerCase("tr-TR").replaceAll(/\s+/g,"-"),label:e}))}async function Be(r){const[e,t,i]=await Promise.all([$(k(r,"get_vod_categories")),$(k(r,"get_series_categories")),$(k(r,"get_live_categories"))]),s=Object.fromEntries(e.map(u=>[u.category_id,u.category_name])),a=Object.fromEntries(t.map(u=>[u.category_id,u.category_name])),n=Object.fromEntries(i.map(u=>[u.category_id,u.category_name])),[o,l,c]=await Promise.all([$(k(r,"get_vod_streams")),$(k(r,"get_series")),$(k(r,"get_live_streams"))]),h=o.slice(0,120).map(u=>Fe(u,s,r)),v=c.slice(0,200).map(u=>ze(u,n,r)),m=[];for(const u of l.slice(0,24)){const y=await $(k(r,"get_series_info",{series_id:u.series_id}));m.push(Re(u,a,r,y))}return{sourceType:"xtream",sourceLabel:r.label,hero:{eyebrow:"Xtream Source",title:r.label,summary:"Xtream panelinden alınan canlı kanal, film ve dizi kataloğu.",primaryAction:{label:"Kaynağı Aç",route:"home"}},featured:[...h.slice(0,3),...m.slice(0,2)],categories:{movies:P(h),series:P(m),live:P(v)},movies:h,series:m,live:v}}const Ne=L("source-manager"),D=$e("firatflix-cache");function Oe(r){return[...r.movies,...r.series,...r.live].map(e=>({id:e.id,kind:e.kind,title:e.title,poster:e.poster||e.logo||"",category:e.category||e.group||"",searchKey:te([e.title,e.category,e.group,e.description].join(" "))}))}function Ke(r){const e={};return r.movies.forEach(t=>{e[t.id]=t}),r.series.forEach(t=>{var i;e[t.id]=t,(i=t.seasons)==null||i.forEach(s=>{var a;(a=s.episodes)==null||a.forEach(n=>{e[n.id]={...n,kind:"episode",seriesId:t.id,seriesTitle:t.title,poster:t.poster,backdrop:t.backdrop,category:t.category}})})}),r.live.forEach(t=>{e[t.id]=t}),e}function He(r,e){const t={loadedAt:new Date().toISOString(),sourceType:e.sourceType||r.type,sourceLabel:e.sourceLabel||r.label,hero:e.hero,featured:e.featured??[],categories:e.categories,movies:e.movies??[],series:e.series??[],live:e.live??[],diagnostics:null};return t.lookup=Ke(t),t.searchIndex=Oe(t),t}function je(){return{id:"source-demo",type:"demo",label:"FIRATFLIX Demo",createdAt:new Date().toISOString(),epgUrl:"./demo/guide.xml"}}class Ve{constructor(e){this.localStore=e}bootstrap(){var i;const e=this.localStore.read("sources",null);if((i=e==null?void 0:e.list)!=null&&i.length)return e;const t={list:[je()],activeSourceId:"source-demo",diagnostics:null,cacheStamp:null};return this.localStore.write("sources",t),t}persist(e){return this.localStore.write("sources",e),e}getActiveSource(e){return e.list.find(t=>t.id===e.activeSourceId)??e.list[0]}async loadLibrary(e,{force:t=!1}={}){const i=this.getActiveSource(e);if(!i)throw new Error("Aktif kaynak bulunamadı.");if(!t){const n=await D.get(`catalog:${i.id}`);if(n)return n}let s;if(i.type==="demo"?s=await Ae():i.type==="xtream"?s=await Be(i):s=await De(i),i.epgUrl)try{const n=await Ue(i.epgUrl);s.live=Me(s.live,n)}catch(n){Ne.warn("epg merge failed",n)}const a=He(i,s);return a.diagnostics=this.runDiagnostics(a),await D.set(`catalog:${i.id}`,a),a}addXtreamSource(e,t){const i={id:`source-${crypto.randomUUID()}`,type:"xtream",label:t.label||`${t.baseUrl} • Xtream`,baseUrl:t.baseUrl.replace(/\/$/,""),username:t.username,password:t.password,epgUrl:t.epgUrl||"",createdAt:new Date().toISOString()};return this.persist({...e,list:[i,...e.list.filter(s=>s.id!==i.id)],activeSourceId:i.id})}addM3USource(e,t){const i=R(t.playlistUrl);if(i)return this.addXtreamSource(e,{baseUrl:i.baseUrl,username:i.username,password:i.password,epgUrl:t.epgUrl||i.epgUrl||"",label:t.label||`${i.baseUrl} • Auto Xtream`});const s={id:`source-${crypto.randomUUID()}`,type:"m3u",label:t.label||"Custom M3U",playlistUrl:t.playlistUrl,epgUrl:t.epgUrl||"",createdAt:new Date().toISOString()};return this.persist({...e,list:[s,...e.list.filter(a=>a.id!==s.id)],activeSourceId:s.id})}setActiveSource(e,t){return this.persist({...e,activeSourceId:t})}updateActiveEpg(e,t){return this.persist({...e,list:e.list.map(i=>i.id===e.activeSourceId?{...i,epgUrl:t}:i)})}async clearCache(e){return await D.clear(),this.persist({...e,cacheStamp:new Date().toISOString()})}search(e,t){const i=te(t);return!i||i.length<2?[]:e.searchIndex.filter(s=>s.searchKey.includes(i)).slice(0,24)}async testSource(e){try{if(e.type==="demo")return{status:"ok",message:"Bundled demo source hazır."};const t=e.type==="xtream"?e.baseUrl:e.playlistUrl;return await fetch(t,{method:"HEAD",mode:"cors"}),{status:"ok",message:"Kaynak tarayıcı tarafından erişilebilir."}}catch{return{status:"warn",message:"Kaynak cevap veriyor olabilir, ancak tarayıcı CORS veya codec sınırları nedeniyle doğrulayamıyor."}}}runDiagnostics(e){const t=e.movies.length+e.series.length+e.live.length,i=e.movies.filter(a=>!a.poster).length+e.series.filter(a=>!a.poster).length+e.live.filter(a=>!a.logo).length,s=e.live.filter(a=>a.nowProgram).length;return{totalItems:t,missingArtwork:i,liveWithEpg:s,liveWithoutEpg:e.live.length-s,sourceType:e.sourceType}}}function qe(r){return`
    <aside class="drawer drawer--left ${r.left?"is-open":""}">
      <div class="drawer__head">
        <div>
          <span>Gezinme</span>
          <h3>Ana Menü</h3>
        </div>
        <button class="selector pill-btn" data-action="toggle-left-drawer">Kapat</button>
      </div>
      <nav class="drawer__stack">
        <a class="selector utility-item" href="#/" data-route-link>Ana Sayfa</a>
        <a class="selector utility-item" href="#/movies" data-route-link>Filmler</a>
        <a class="selector utility-item" href="#/series" data-route-link>Diziler</a>
        <a class="selector utility-item" href="#/live" data-route-link>Canlı TV</a>
      </nav>
    </aside>
  `}function We(r,e,t,i,s){var a;return r==="theme"?`
      <div class="drawer__panel">
        <button class="selector utility-item" data-action="set-theme" data-value="aurora">Aurora Blue</button>
        <button class="selector utility-item" data-action="set-theme" data-value="graphite">Graphite</button>
      </div>
    `:r==="language"?`
      <div class="drawer__panel">
        <button class="selector utility-item" data-action="set-language" data-value="tr">Türkçe</button>
        <button class="selector utility-item" data-action="set-language" data-value="en">English</button>
      </div>
    `:r==="m3u"?`
      <form class="drawer__form" data-form="m3u">
        <input class="selector drawer__input" name="label" placeholder="Etiket (opsiyonel)">
        <input class="selector drawer__input" name="playlistUrl" placeholder="M3U URL" required>
        <input class="selector drawer__input" name="epgUrl" placeholder="EPG URL">
        <button class="selector pill-btn pill-btn--primary" type="submit">M3U Ekle</button>
      </form>
    `:r==="api"?`
      <form class="drawer__form" data-form="xtream">
        <input class="selector drawer__input" name="label" placeholder="Etiket (opsiyonel)">
        <input class="selector drawer__input" name="baseUrl" placeholder="Base URL" required>
        <input class="selector drawer__input" name="username" placeholder="Kullanıcı" required>
        <input class="selector drawer__input" name="password" placeholder="Şifre" required>
        <input class="selector drawer__input" name="epgUrl" placeholder="EPG URL">
        <button class="selector pill-btn pill-btn--primary" type="submit">API Ekle</button>
      </form>
    `:r==="epg"?`
      <form class="drawer__form" data-form="epg">
        <input class="selector drawer__input" name="epgUrl" placeholder="XMLTV / EPG URL" required>
        <button class="selector pill-btn pill-btn--primary" type="submit">EPG Güncelle</button>
      </form>
    `:r==="settings"?`
      <div class="drawer__panel">
        <button class="selector utility-item" data-action="set-live-profile" data-value="stable">Canlı Profil: Stabil</button>
        <button class="selector utility-item" data-action="set-live-profile" data-value="latency">Canlı Profil: Düşük Gecikme</button>
        <button class="selector utility-item" data-action="toggle-compact">Kompakt Kart Görünümü</button>
      </div>
    `:r==="health"?`
      <div class="drawer__panel">
        <button class="selector pill-btn pill-btn--primary" data-action="run-health-check">Bağlantıyı Test Et</button>
        <div class="drawer__note">${d((s==null?void 0:s.message)||"Henüz test yapılmadı.")}</div>
      </div>
    `:r==="cache"?`
      <div class="drawer__panel">
        <button class="selector pill-btn" data-action="clear-cache">Cache Temizle</button>
      </div>
    `:r==="diagnostics"?`
      <div class="drawer__panel drawer__facts">
        <div><small>Toplam içerik</small><strong>${(i==null?void 0:i.totalItems)??0}</strong></div>
        <div><small>Eksik görsel</small><strong>${(i==null?void 0:i.missingArtwork)??0}</strong></div>
        <div><small>EPG eşleşen kanal</small><strong>${(i==null?void 0:i.liveWithEpg)??0}</strong></div>
        <div><small>EPG’siz kanal</small><strong>${(i==null?void 0:i.liveWithoutEpg)??0}</strong></div>
      </div>
    `:`
    <div class="drawer__panel">
      <div class="drawer__note">
        <strong>${d((t==null?void 0:t.label)||"Kaynak seçilmedi")}</strong><br>
        ${d(((a=t==null?void 0:t.type)==null?void 0:a.toUpperCase())||"DEMO")} • ${d((t==null?void 0:t.epgUrl)||"EPG yok")}
      </div>
      <div class="drawer__stack drawer__stack--tight">
        ${((t==null?void 0:t.list)||[]).map(n=>`
              <button class="selector utility-item" data-action="set-active-source" data-value="${d(n.id)}">
                ${d(n.label)} ${n.id===t.activeSourceId?"• aktif":""}
              </button>
            `).join("")}
      </div>
    </div>
  `}function Ge(r,e,t,i){return`
    <aside class="drawer drawer--right ${r.app.drawers.right?"is-open":""}">
      <div class="drawer__head">
        <div>
          <span>Utility</span>
          <h3>Kaynak ve Sistem</h3>
        </div>
        <button class="selector pill-btn" data-action="toggle-right-drawer">Kapat</button>
      </div>
      <div class="drawer__stack drawer__stack--grid">
        <button class="selector utility-item" data-action="toggle-search">Arama</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="settings">Ayarlar</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="theme">Tema</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="language">Dil</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="health">Bağlantı Testi</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="api">API Ekle</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="m3u">M3U Ekle</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="epg">EPG Ekle</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="status">Aktif Kaynak</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="cache">Cache Temizle</button>
        <button class="selector utility-item" data-action="set-utility-panel" data-value="diagnostics">Tanı</button>
      </div>
      ${We(r.app.utilityPanel,r,e,t,i)}
    </aside>
  `}function Xe(r){const e=r.app.searchResults.map(t=>`
        <a class="selector search-result" href="#/${t.kind==="series"?`detail/series/${t.id}`:t.kind==="movie"?`detail/movie/${t.id}`:`player/live/${t.id}`}" data-route-link>
          <img src="${d(t.poster||"./images/poster-fallback.svg")}" alt="${d(t.title)}">
          <div>
            <div class="search-result__title">${d(t.title)}</div>
            <div class="search-result__meta">${d(t.category||t.kind)}</div>
          </div>
        </a>
      `).join("");return`
    <aside class="drawer drawer--search ${r.app.drawers.search?"is-open":""}">
      <div class="drawer__head">
        <div>
          <span>Arama</span>
          <h3>Katalog Tarama</h3>
        </div>
        <button class="selector pill-btn" data-action="toggle-search">Kapat</button>
      </div>
      <div class="drawer__panel">
        <input class="selector drawer__input" id="search-input" placeholder="Film, dizi, kanal..." value="${d(r.app.searchQuery)}">
        <div class="search-drawer__results">
          ${e||'<div class="drawer__note">En az 2 karakter ile arama yapın.</div>'}
        </div>
      </div>
    </aside>
  `}function Je(r){return r?'<span class="media-card__favorite">Favori</span>':""}function z(r,e={}){const t=r.kind==="series"?g("detail",{kind:"series",id:r.id}):g("detail",{kind:"movie",id:r.id}),i=[r.year,r.rating?`${r.rating} IMDb`:"",r.durationMinutes?ee(r.durationMinutes):""].filter(Boolean).join(" • ");return`
    <a class="selector media-card" href="${t}" data-route-link>
      <div class="media-card__poster">
        <img src="${d(r.poster||"./images/poster-fallback.svg")}" alt="${d(r.title)}" loading="lazy">
        ${Je(e.isFavorite)}
      </div>
      <div class="media-card__meta">
        <strong>${d(r.title)}</strong>
        <span>${d(i||r.category||"")}</span>
      </div>
    </a>
  `}function ie(r){return`
    <a class="selector media-card media-card--wide" href="${r.kind==="episode"?g("player",{kind:"series",id:r.id},{parentId:r.seriesId}):g("player",{kind:r.kind==="live"?"live":"movie",id:r.id})}" data-route-link>
      <div class="media-card__poster media-card__poster--wide">
        <img src="${d(r.poster||"./images/poster-fallback.svg")}" alt="${d(r.title)}" loading="lazy">
        <div class="media-card__progress">
          <span style="width:${Math.max(4,Math.min(100,Number(r.progress||0)))}%"></span>
        </div>
      </div>
      <div class="media-card__meta">
        <strong>${d(r.title)}</strong>
        <span>${d(r.subtitle||r.seriesTitle||r.category||"")}</span>
      </div>
    </a>
  `}function Ye(r){var e;return`
    <a class="selector live-mini-item" href="${g("player",{kind:"live",id:r.id})}" data-route-link>
      <div class="live-mini-item__logo">
        <img src="${d(r.logo||"./images/channel-fallback.svg")}" alt="${d(r.title)}" loading="lazy">
      </div>
      <div class="live-mini-item__copy">
        <strong>${d(r.title)}</strong>
        <span>${d(((e=r.nowProgram)==null?void 0:e.title)||r.description||"")}</span>
      </div>
    </a>
  `}function Qe(r,e={}){var t,i;return`
    <button
      class="selector live-tv-item ${e.active?"is-active":""}"
      data-action="select-live-channel"
      data-value="${d(r.id)}"
    >
      <span class="live-tv-item__index">${d(r.number||"--")}</span>
      <span class="live-tv-item__logo">
        <img src="${d(r.logo||"./images/channel-fallback.svg")}" alt="${d(r.title)}" loading="lazy">
      </span>
      <span class="live-tv-item__copy">
        <strong>${d(r.title)}</strong>
        <span>${d(((t=r.nowProgram)==null?void 0:t.title)||r.description||"Canlı yayın")}</span>
        <small>${d(((i=r.nextProgram)==null?void 0:i.title)||r.category||"")}</small>
        <span class="live-tv-item__progress"><span style="width:${Math.max(0,Math.min(100,Number(r.progress||0)))}%"></span></span>
      </span>
      ${e.favorite?'<span class="live-tv-item__flag">★</span>':""}
    </button>
  `}function Ze({state:r,library:e}){var o,l,c,h,v,m,u,y,b,w,C;const t=e.featured[0]||e.movies[0]||e.series[0],i=r.user.continueWatching.slice(0,6),s=e.movies.slice(0,8),a=e.series.slice(0,6),n=e.live.slice(0,4);return`
    <section class="dashboard-stack">
      <section class="hero-stage">
        <article class="hero-stage__feature">
          <div class="hero-stage__backdrop">
            <img src="${(t==null?void 0:t.backdrop)||(t==null?void 0:t.poster)||"./images/poster-fallback.svg"}" alt="${(t==null?void 0:t.title)||"Hero"}">
          </div>
          <div class="hero-stage__overlay"></div>
          <div class="hero-stage__content">
            <span class="hero-stage__eyebrow">${((o=e.hero)==null?void 0:o.eyebrow)||"Launcher Prime"}</span>
            <h1>${((l=e.hero)==null?void 0:l.title)||"FIRATFLIX OMEGA TV"}</h1>
            <p>${((c=e.hero)==null?void 0:c.summary)||""}</p>
            <div class="hero-stage__meta">
              <span>${e.movies.length} film</span>
              <span>${e.series.length} dizi</span>
              <span>${e.live.length} canlı kanal</span>
            </div>
            <div class="hero-stage__actions">
              <a class="selector pill-btn pill-btn--primary" href="${g(((v=(h=e.hero)==null?void 0:h.primaryAction)==null?void 0:v.route)||"live")}" data-route-link>
                ${((u=(m=e.hero)==null?void 0:m.primaryAction)==null?void 0:u.label)||"Canlı TV"}
              </a>
              <a class="selector pill-btn" href="${g(((b=(y=e.hero)==null?void 0:y.secondaryAction)==null?void 0:b.route)||"movies")}" data-route-link>
                ${((C=(w=e.hero)==null?void 0:w.secondaryAction)==null?void 0:C.label)||"Filmler"}
              </a>
            </div>
          </div>
        </article>
        <aside class="hero-stage__rail">
          <div class="hero-stage__stat">
            <small>Aktif Kaynak</small>
            <strong>${e.sourceLabel}</strong>
          </div>
          <div class="hero-stage__stat">
            <small>Live Profile</small>
            <strong>${r.preferences.liveProfile==="latency"?"Düşük gecikme":"Stabil"}</strong>
          </div>
          <div class="hero-stage__live">
            <div class="hero-stage__live-head">
              <div>
                <small>Hızlı Bakış</small>
                <h3>Canlı Durum Kartları</h3>
              </div>
            </div>
            <div class="hero-stage__live-list">
              ${n.map(Ye).join("")}
            </div>
          </div>
        </aside>
      </section>

      ${i.length?`
            <section class="dashboard-panel">
              <div class="section-head">
                <div>
                  <span class="section-head__eyebrow">Devam Et</span>
                  <h2>Continue Watching</h2>
                </div>
              </div>
              <div class="poster-rail">
                ${i.map(ie).join("")}
              </div>
            </section>
          `:""}

      <section class="dashboard-panel">
        <div class="section-head">
          <div>
            <span class="section-head__eyebrow">Filmler</span>
            <h2>Pulse Cinema</h2>
          </div>
        </div>
        <div class="poster-rail">
          ${s.map(_=>z(_,{isFavorite:r.user.favorites.movies.includes(_.id)})).join("")}
        </div>
      </section>

      <section class="dashboard-panel">
        <div class="section-head">
          <div>
            <span class="section-head__eyebrow">Diziler</span>
            <h2>Flagship Series</h2>
          </div>
        </div>
        <div class="poster-rail">
          ${a.map(_=>z(_,{isFavorite:r.user.favorites.series.includes(_.id)})).join("")}
        </div>
      </section>
    </section>
  `}function re({categories:r=[],active:e="all",action:t="filter-category",includeAll:i=!0}={}){const s=[];return i&&s.push(`
      <button class="selector category-chip ${e==="all"?"is-active":""}" data-action="${t}" data-value="all">
        Tümü
      </button>
    `),r.forEach(a=>{s.push(`
      <button
        class="selector category-chip ${e===a.id?"is-active":""}"
        data-action="${t}"
        data-value="${d(a.id)}"
      >
        ${d(a.label)}
      </button>
    `)}),`
    <div class="category-strip">
      <div class="category-strip__rail">
        ${s.join("")}
      </div>
    </div>
  `}function se({eyebrow:r="Durum",title:e="İçerik bulunamadı",description:t="Seçili filtreye uygun veri yok."}={}){return`
    <section class="empty-state">
      <span>${d(r)}</span>
      <h3>${d(e)}</h3>
      <p>${d(t)}</p>
    </section>
  `}function et(r,e,t){if(t==="all")return r;const i=e.find(s=>s.id===t);return i?r.filter(s=>s.category===i.label):r}function q({state:r,library:e,kind:t}){const i=t==="movies"?e.movies:e.series,s=t==="movies"?e.categories.movies:e.categories.series,a=t==="movies"?r.app.filters.moviesCategory:r.app.filters.seriesCategory,n=et(i,s,a),o=r.user.favorites[t],l=r.user.continueWatching.filter(c=>t==="movies"?c.kind==="movie":["series","episode"].includes(c.kind));return`
    <section class="catalog-shell">
      <header class="catalog-shell__header">
        <div class="catalog-shell__meta">
          <div class="catalog-shell__count">${n.length}</div>
          <div>
            <div class="catalog-shell__eyebrow">${t==="movies"?"Movies":"Series"}</div>
            <div class="catalog-shell__title">${t==="movies"?"Film Arşivi":"Dizi Kataloğu"}</div>
          </div>
        </div>
        <div class="catalog-shell__hint">
          TV odaklı grid, güçlü focus halkası ve kategori şeridi ile tasarlandı.
        </div>
      </header>
      ${re({categories:s,active:a,action:t==="movies"?"filter-movies-category":"filter-series-category"})}
      ${l.length?`
            <section class="rail-section">
              <div class="section-head">
                <div>
                  <span class="section-head__eyebrow">Devam Et</span>
                  <h2>Yakın İzleme</h2>
                </div>
              </div>
              <div class="poster-rail">
                ${l.map(ie).join("")}
              </div>
            </section>
          `:""}
      <section class="poster-grid">
        ${n.length?n.map(c=>z(c,{isFavorite:o.includes(c.id)})).join(""):se({eyebrow:"Boş sonuç",title:"Bu kategoride içerik yok",description:"Farklı bir kategori deneyin ya da kaynak değiştirin."})}
      </section>
    </section>
  `}function tt(r,{muted:e=!0,favorite:t=!1}={}){var i,s,a,n;return r?`
    <section class="live-tv-preview">
      <div class="live-tv-preview__frame">
        <div class="live-tv-preview__screen">
          <video id="live-preview-video" class="live-tv-preview__video" playsinline muted="${e?"muted":""}"></video>
        </div>
        <div class="live-tv-preview__meta">
          <div class="live-tv-preview__eyebrow" id="live-preview-eyebrow">${d(r.number||"")} • ${d(r.category||r.group||"Canlı TV")}</div>
          <h2 id="live-preview-title">${d(r.title)}</h2>
          <p id="live-preview-description">${d(r.description||"Kanal bilgisi mevcut değil.")}</p>
          <div class="live-tv-preview__programs">
            <div>
              <small>Şimdi</small>
              <strong id="live-preview-now-title">${d(((i=r.nowProgram)==null?void 0:i.title)||"EPG bekleniyor")}</strong>
              <span id="live-preview-now-description">${d(((s=r.nowProgram)==null?void 0:s.description)||"")}</span>
            </div>
            <div>
              <small>Sıradaki</small>
              <strong id="live-preview-next-title">${d(((a=r.nextProgram)==null?void 0:a.title)||"Plan yok")}</strong>
              <span id="live-preview-next-description">${d(((n=r.nextProgram)==null?void 0:n.description)||"")}</span>
            </div>
          </div>
          <div class="live-tv-preview__actions">
            <button class="selector pill-btn" id="live-preview-audio" data-action="toggle-preview-audio">${e?"Sesi Aç":"Sesi Kapat"}</button>
            <button class="selector pill-btn" id="live-preview-favorite" data-action="toggle-favorite" data-value="${d(r.id)}" data-kind="live">${t?"Favoriden Çıkar":"Favoriye Ekle"}</button>
            <a class="selector pill-btn pill-btn--primary" id="live-preview-play" href="#/player/live/${d(r.id)}" data-route-link>Oynat</a>
          </div>
        </div>
      </div>
    </section>
  `:`
      <section class="live-tv-preview">
        <div class="live-tv-preview__frame">
          <div class="empty-state">
            <span>Preview</span>
            <h3>Kanal seçin</h3>
            <p>Hover, focus veya sayı tuşları ile kanalı değiştirin.</p>
          </div>
        </div>
      </section>
    `}function it(r,e,t){let i=r;if(t.app.filters.liveCategory!=="all"){const s=e.find(a=>a.id===t.app.filters.liveCategory);s&&(i=i.filter(a=>a.category===s.label))}return t.app.filters.liveCollection==="favorites"&&(i=i.filter(s=>t.user.favorites.live.includes(s.id))),t.app.filters.liveCollection==="recent"&&(i=i.filter(s=>t.user.recentChannels.some(a=>a.id===s.id))),i}function rt({state:r,library:e}){const t=it(e.live,e.categories.live,r),i=t.find(s=>s.id===r.app.selectedLiveId)||t[0]||e.live[0]||null;return`
    <section class="catalog-shell live-tv-shell">
      <div class="live-tv-shell__tools">
        <div class="live-tv-shell__filters">
          <button class="selector pill-btn ${r.app.filters.liveCollection==="all"?"pill-btn--primary":""}" data-action="set-live-collection" data-value="all">Tüm Kanallar</button>
          <button class="selector pill-btn ${r.app.filters.liveCollection==="favorites"?"pill-btn--primary":""}" data-action="set-live-collection" data-value="favorites">Favoriler</button>
          <button class="selector pill-btn ${r.app.filters.liveCollection==="recent"?"pill-btn--primary":""}" data-action="set-live-collection" data-value="recent">Son İzlenenler</button>
        </div>
        <div class="live-tv-shell__summary">${t.length} kanal • ${r.preferences.liveProfile==="latency"?"Düşük gecikme":"Stabil profil"}</div>
      </div>
      ${re({categories:e.categories.live,active:r.app.filters.liveCategory,action:"filter-live-category"})}
      <div class="live-tv-shell__content">
        <section class="live-tv-list">
          ${t.length?t.map(s=>Qe(s,{active:(i==null?void 0:i.id)===s.id,favorite:r.user.favorites.live.includes(s.id)})).join(""):se({eyebrow:"Live",title:"Bu filtrede kanal bulunamadı",description:"Favoriler veya kategori seçimi sonuç üretmedi."})}
        </section>
        ${tt(i,{muted:r.preferences.previewMuted,favorite:i?r.user.favorites.live.includes(i.id):!1})}
      </div>
    </section>
  `}function st(r){return`
    <div class="detail-stage__facts">
      <div class="detail-stage__fact"><small>Yıl</small><strong>${r.year||"—"}</strong></div>
      <div class="detail-stage__fact"><small>Rating</small><strong>${r.rating||"—"}</strong></div>
      <div class="detail-stage__fact"><small>Kategori</small><strong>${r.category||"—"}</strong></div>
      <div class="detail-stage__fact"><small>Süre</small><strong>${r.durationMinutes?ee(r.durationMinutes):r.seasons?`${r.seasons.length} sezon`:"—"}</strong></div>
    </div>
  `}function at({state:r,item:e,kind:t,route:i}){var c,h,v,m;if(!e)return'<section class="empty-state"><span>Detay</span><h3>İçerik bulunamadı</h3><p>Kaynak değiştirilmiş olabilir.</p></section>';const s=t==="series",a=i.query.panel||"overview",o=r.user.favorites[s?"series":"movies"].includes(e.id),l=((c=e.seasons)==null?void 0:c.find(u=>`season-${u.number}`===a))||((h=e.seasons)==null?void 0:h[0]);return`
    <section class="detail-stage">
      <div class="detail-stage__frame">
        <aside class="detail-stage__sidebar">
          <div class="detail-stage__poster">
            <img src="${e.poster||"./images/poster-fallback.svg"}" alt="${e.title}">
          </div>
          <div class="detail-stage__copy">
            <div class="detail-stage__eyebrow">${s?"Series Detail":"Movie Detail"}</div>
            <h1>${e.title}</h1>
            <div class="detail-pills">
              ${(e.genres||[]).map(u=>`<span>${u}</span>`).join("")}
            </div>
          </div>
          <div class="detail-stage__actions">
            <a class="selector pill-btn pill-btn--primary" href="${g("player",{kind:s?"series":"movie",id:s&&((m=(v=l==null?void 0:l.episodes)==null?void 0:v[0])==null?void 0:m.id)||e.id})}" data-route-link>İzle</a>
            <button class="selector pill-btn" data-action="toggle-favorite" data-value="${e.id}" data-kind="${s?"series":"movies"}">${o?"Favoriden Çıkar":"Favoriye Ekle"}</button>
            ${s?`<a class="selector pill-btn" href="${g("detail",{kind:"series",id:e.id},{panel:"seasons"})}" data-route-link>Bölümlere Git</a>`:""}
          </div>
        </aside>
        <section class="detail-stage__content">
          ${!s||a==="overview"?`
                <article class="detail-stage__panel is-active">
                  <div class="detail-stage__panel-head">
                    <div>
                      <div class="detail-stage__eyebrow">Overview</div>
                      <h2>${e.title}</h2>
                    </div>
                  </div>
                  <p class="detail-desc">${e.description||"Açıklama bulunamadı."}</p>
                  ${st(e)}
                </article>
              `:""}
          ${s?`
                <article class="detail-stage__panel ${a!=="overview"?"is-active":""}">
                  <div class="detail-stage__panel-head">
                    <div>
                      <div class="detail-stage__eyebrow">Seasons</div>
                      <h2>Bölüm Akışı</h2>
                    </div>
                    <div class="detail-stage__panel-actions">
                      <a class="selector pill-btn" href="${g("detail",{kind:"series",id:e.id},{panel:"overview"})}" data-route-link>Özet</a>
                    </div>
                  </div>
                  <div class="season-grid">
                    ${e.seasons.map(u=>`
                          <a class="selector season-tile ${(l==null?void 0:l.id)===u.id?"is-active":""}" href="${g("detail",{kind:"series",id:e.id},{panel:`season-${u.number}`})}" data-route-link>
                            <small>Sezon</small>
                            <strong>${u.number}</strong>
                            <span>${u.episodes.length} bölüm</span>
                          </a>
                        `).join("")}
                  </div>
                  ${l?`
                        <div class="episode-grid">
                          ${l.episodes.map(u=>`
                                <a class="selector episode-card" href="${g("player",{kind:"series",id:u.id},{parentId:e.id})}" data-route-link>
                                  <div class="episode-card__kicker">Bölüm</div>
                                  <div class="episode-card__title">${u.title}</div>
                                  <div class="episode-card__desc">${u.description||""}</div>
                                </a>
                              `).join("")}
                        </div>
                      `:""}
                </article>
              `:""}
        </section>
      </div>
    </section>
  `}function nt(r,e=[]){return`
    <section class="player-shell">
      <video id="player-video" class="player-video" playsinline></video>
      <header class="player-top" id="player-top">
        <button class="selector pill-btn" data-action="player-back">Geri</button>
        <div class="player-top__copy">
          <span>${d(r.kind==="live"?"Canlı TV":r.kind==="episode"?"Series Episode":"Video on Demand")}</span>
          <h1>${d(r.title)}</h1>
        </div>
      </header>
      <section class="player-overlay" id="player-overlay">
        <div class="player-progress selector" id="player-progress">
          <span class="player-progress__buffer" id="player-buffer"></span>
          <span class="player-progress__bar" id="player-bar"></span>
        </div>
        <div class="player-times">
          <span id="player-current">00:00</span>
          <span id="player-duration">${r.kind==="live"?"LIVE":"00:00"}</span>
        </div>
        <div class="player-actions">
          <div class="player-actions__group">
            <button class="selector pill-btn" data-action="player-toggle-play">Play / Pause</button>
            <button class="selector pill-btn" data-action="player-seek" data-value="-10">-10s</button>
            <button class="selector pill-btn" data-action="player-seek" data-value="10">+10s</button>
            <button class="selector pill-btn" data-action="player-mute">Mute</button>
            <button class="selector pill-btn" data-action="player-open-audio">Audio</button>
          </div>
          <div class="player-actions__group">
            <button class="selector pill-btn" data-action="player-rate" data-value="1">1x</button>
            <button class="selector pill-btn" data-action="player-rate" data-value="1.25">1.25x</button>
            <button class="selector pill-btn" data-action="player-rate" data-value="1.5">1.5x</button>
            <button class="selector pill-btn" data-action="player-open-drawer">${r.kind==="live"?"Kanal Drawer":"İlgili İçerik"}</button>
            <button class="selector pill-btn" data-action="player-fullscreen">Fullscreen</button>
          </div>
        </div>
        <div class="player-status">
          <strong id="player-status-label">Yükleniyor…</strong>
          <span id="player-status-detail">Kaynak hazırlanıyor.</span>
        </div>
      </section>
      <aside class="player-zap" id="player-zap" hidden>
        <span>Channel Jump</span>
        <strong id="player-zap-value"></strong>
      </aside>
      <aside class="player-drawer" id="player-drawer" hidden>
        <div class="player-drawer__head">
          <span>${r.kind==="live"?"Kanal Drawer":"İlgili İçerik"}</span>
          <button class="selector pill-btn" data-action="player-close-drawer">Kapat</button>
        </div>
        <div class="player-drawer__list">
          ${e.map(t=>`
                <a class="selector utility-item" href="#/player/${t.kind==="episode"?"series":t.kind}/${d(t.id)}" data-route-link>
                  ${d(t.number?`${t.number} • ${t.title}`:t.title)}
                </a>
              `).join("")}
        </div>
      </aside>
      <aside class="player-modal" id="player-audio-modal" hidden>
        <div class="player-modal__card">
          <div class="player-modal__head">
            <span>Audio Tracks</span>
            <button class="selector pill-btn" data-action="player-close-audio">Kapat</button>
          </div>
          <div id="player-audio-list" class="player-modal__list"></div>
        </div>
      </aside>
    </section>
  `}function ot({item:r,related:e}){return r?nt(r,e):'<section class="empty-state"><span>Player</span><h3>Kaynak bulunamadı</h3><p>Bu içerik artık katalogda yer almıyor.</p></section>'}const lt="modulepreload",ct=function(r,e){return new URL(r,e).href},W={},dt=function(e,t,i){let s=Promise.resolve();if(t&&t.length>0){const n=document.getElementsByTagName("link"),o=document.querySelector("meta[property=csp-nonce]"),l=(o==null?void 0:o.nonce)||(o==null?void 0:o.getAttribute("nonce"));s=Promise.allSettled(t.map(c=>{if(c=ct(c,i),c in W)return;W[c]=!0;const h=c.endsWith(".css"),v=h?'[rel="stylesheet"]':"";if(!!i)for(let y=n.length-1;y>=0;y--){const b=n[y];if(b.href===c&&(!h||b.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${c}"]${v}`))return;const u=document.createElement("link");if(u.rel=h?"stylesheet":lt,h||(u.as="script"),u.crossOrigin="",u.href=c,l&&u.setAttribute("nonce",l),document.head.appendChild(u),h)return new Promise((y,b)=>{u.addEventListener("load",y),u.addEventListener("error",()=>b(new Error(`Unable to preload CSS for ${c}`)))})}))}function a(n){const o=new Event("vite:preloadError",{cancelable:!0});if(o.payload=n,window.dispatchEvent(o),!o.defaultPrevented)throw n}return s.then(n=>{for(const o of n||[])o.status==="rejected"&&a(o.reason);return e().catch(a)})},x={current:null},I={current:null};function B(r=""){const e=String(r).toLowerCase();return e.includes(".m3u8")?"hls":e.includes(".ts")?"mpegts":"native"}function ut(r){var e;return!!((e=r==null?void 0:r.canPlayType)!=null&&e.call(r,"application/vnd.apple.mpegurl"))}async function ht(){return x.current||(x.current=dt(()=>import("./hls-ywO_6aio.js"),[],import.meta.url).then(r=>r.default??r)),x.current}async function pt(){return I.current||(I.current=new Promise((r,e)=>{if(window.mpegts){r(window.mpegts);return}const t=document.querySelector('script[data-lib="mpegts"]');if(t){t.addEventListener("load",()=>r(window.mpegts)),t.addEventListener("error",()=>e(new Error("mpegts.js yüklenemedi.")));return}const i=document.createElement("script");i.src="https://cdn.jsdelivr.net/npm/mpegts.js@1.8.0/dist/mpegts.min.js",i.async=!0,i.dataset.lib="mpegts",i.onload=()=>r(window.mpegts),i.onerror=()=>e(new Error("mpegts.js CDN yüklemesi başarısız oldu.")),document.head.appendChild(i)})),I.current}function G(r,e){return r.replace(/\.(m3u8|ts|mp4|mkv)(\?.*)?$/i,`.${e}$2`)}function vt(r={}){const e=(r.sourceCandidates??[]).map((s,a)=>({id:s.id??`${r.id??"source"}-${a}`,label:s.label??`Kaynak ${a+1}`,url:s.url,type:s.type??B(s.url)})),t=r.streamUrl||r.previewUrl,i=[];return t&&(i.push({id:`${r.id??"source"}-primary`,label:"Primary",url:t,type:B(t)}),/\.(ts)(\?|$)/i.test(t)&&i.push({id:`${r.id??"source"}-hls`,label:"HLS varyant",url:G(t,"m3u8"),type:"hls"}),/\.(m3u8)(\?|$)/i.test(t)&&i.push({id:`${r.id??"source"}-mpegts`,label:"MPEG-TS varyant",url:G(t,"ts"),type:"mpegts"})),Le([...e,...i].filter(s=>s==null?void 0:s.url),s=>s.url)}class ae extends EventTarget{constructor(e,t={}){super(),this.video=e,this.options={live:!1,profile:"stable",autoplay:!0,...t},this.hls=null,this.mpegts=null,this.candidates=[],this.currentIndex=-1,this.audioProbeTimer=0,this.boundEvents=!1,this.bindVideoEvents()}bindVideoEvents(){this.boundEvents||(this.boundEvents=!0,this.video.addEventListener("play",()=>{this.emit("status",{state:"playing",message:this.options.live?"Canlı yayın oynuyor":"Oynatma sürüyor"})}),this.video.addEventListener("pause",()=>{this.emit("status",{state:"paused",message:"Oynatma duraklatıldı"})}),this.video.addEventListener("timeupdate",()=>{this.emit("progress",{currentTime:this.video.currentTime??0,duration:this.video.duration??0,label:F(this.video.currentTime??0)})}),this.video.addEventListener("error",()=>{this.tryNextCandidate(this.describeVideoError())}),this.video.addEventListener("loadedmetadata",()=>{this.emit("tracks",{audioTracks:this.getAudioTracks()})}),this.video.addEventListener("volumechange",()=>{this.emit("volume",{muted:this.video.muted,volume:this.video.volume})}))}async load(e,t={}){if(this.options={...this.options,...t,live:t.live??e.kind==="live"},this.item=e,this.candidates=vt(e),this.currentIndex=-1,!this.candidates.length){const i=new Error("Bu içerik için kullanılabilir kaynak bulunamadı.");throw this.emit("fatal",{error:i}),i}await this.attachCandidate(0,t.startTime??0)}async attachCandidate(e,t=0){const i=this.candidates[e];if(!i){const a=new Error("Alternatif kaynak kalmadı.");throw this.emit("fatal",{error:a}),a}this.currentIndex=e,await this.reset(),this.emit("candidatechange",{candidate:i,index:e,total:this.candidates.length});const s=i.type??B(i.url);if(this.emit("status",{state:"loading",message:`${i.label} yükleniyor`}),s==="hls"){await this.attachHls(i.url,t);return}if(s==="mpegts"){await this.attachMpegts(i.url,t);return}this.attachNative(i.url,t)}async attachHls(e,t){var s;if(ut(this.video)){this.attachNative(e,t);return}const i=await ht();if(!((s=i==null?void 0:i.isSupported)!=null&&s.call(i))){await this.tryNextCandidate("Tarayıcı HLS akışını desteklemiyor.");return}this.hls=new i({enableWorker:!0,lowLatencyMode:this.options.live&&this.options.profile==="latency",liveSyncDurationCount:this.options.live?this.options.profile==="latency"?2:4:void 0,liveMaxLatencyDurationCount:this.options.live?this.options.profile==="latency"?4:8:void 0}),this.hls.attachMedia(this.video),this.hls.on(i.Events.MEDIA_ATTACHED,()=>this.hls.loadSource(e)),this.hls.on(i.Events.MANIFEST_PARSED,()=>{t>0&&!this.options.live&&(this.video.currentTime=t),this.autoplay(),this.scheduleAudioProbe(),this.emit("tracks",{audioTracks:this.getAudioTracks()})}),this.hls.on(i.Events.AUDIO_TRACKS_UPDATED,()=>{this.emit("tracks",{audioTracks:this.getAudioTracks()})}),this.hls.on(i.Events.ERROR,(a,n)=>{n!=null&&n.fatal&&this.tryNextCandidate(this.describeHlsError(n))})}async attachMpegts(e,t){var s,a;let i;try{i=await pt()}catch{await this.tryNextCandidate("MPEG-TS runtime modülü yüklenemedi.");return}if(!((a=(s=i==null?void 0:i.getFeatureList)==null?void 0:s.call(i))!=null&&a.mseLivePlayback)){await this.tryNextCandidate("Tarayıcı MPEG-TS akışını MSE üzerinden oynatamıyor.");return}this.mpegts=i.createPlayer({type:"mpegts",url:e,isLive:this.options.live},{enableWorker:!1,lazyLoad:!1,enableStashBuffer:!0,stashInitialSize:this.options.profile==="latency"?256*1024:768*1024,autoCleanupSourceBuffer:!0}),this.mpegts.attachMediaElement(this.video),this.mpegts.load(),this.mpegts.on(i.Events.MEDIA_INFO,()=>{t>0&&!this.options.live&&(this.video.currentTime=t),this.autoplay(),this.scheduleAudioProbe()}),this.mpegts.on(i.Events.ERROR,(n,o)=>{this.tryNextCandidate(`MPEG-TS akışı açılamadı: ${o||n||"bilinmeyen hata"}`)})}attachNative(e,t){this.video.src=e,this.video.load(),this.video.onloadeddata=()=>{t>0&&!this.options.live&&(this.video.currentTime=t),this.autoplay(),this.scheduleAudioProbe(),this.video.onloadeddata=null}}autoplay(){this.options.autoplay&&this.video.play().catch(()=>(this.video.muted=!0,this.video.play())).catch(()=>{this.emit("status",{state:"blocked",message:"Tarayıcı otomatik oynatmayı engelledi. Play ile başlatın."})})}describeHlsError(e){var t;return(t=e==null?void 0:e.details)!=null&&t.includes("audio")?"HLS akışındaki ses izi tarayıcı tarafından çözülemedi.":(e==null?void 0:e.details)||(e==null?void 0:e.type)||"HLS akışı açılırken hata oluştu."}describeVideoError(){const e=this.video.error;return e?e.code===MediaError.MEDIA_ERR_DECODE?"Tarayıcı bu kaynağın codec bileşimini çözemedi.":e.code===MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED?"Kaynak formatı bu tarayıcıda desteklenmiyor.":e.message||"Medya oynatılamadı.":"Medya oynatılamadı."}async tryNextCandidate(e){this.clearAudioProbe();const t=this.currentIndex+1;if(t<this.candidates.length){this.emit("fallback",{reason:e,nextCandidate:this.candidates[t]}),await this.attachCandidate(t,this.video.currentTime||0);return}this.emit("fatal",{error:new Error(e)})}getAudioTracks(){var t,i;if((i=(t=this.hls)==null?void 0:t.audioTracks)!=null&&i.length)return this.hls.audioTracks.map((s,a)=>({id:String(a),label:s.name||s.lang||`Track ${a+1}`,selected:this.hls.audioTrack===a}));const e=this.video.audioTracks;return e!=null&&e.length?Array.from(e).map((s,a)=>({id:String(a),label:s.label||s.language||`Track ${a+1}`,selected:s.enabled})):[]}selectAudioTrack(e){const t=Number(e);if(Number.isNaN(t))return;if(this.hls){this.hls.audioTrack=t,this.emit("tracks",{audioTracks:this.getAudioTracks()});return}const i=this.video.audioTracks;i!=null&&i.length&&(Array.from(i).forEach((s,a)=>{s.enabled=a===t}),this.emit("tracks",{audioTracks:this.getAudioTracks()}))}toggleMute(){return this.video.muted=!this.video.muted,this.video.muted}setMuted(e){this.video.muted=!!e}togglePlayback(){return this.video.paused?this.video.play():(this.video.pause(),Promise.resolve())}setPlaybackRate(e){return this.video.playbackRate=e,e}seekBy(e){if(this.options.live)return;const t=this.video.duration||0;this.video.currentTime=Math.max(0,Math.min(t,(this.video.currentTime||0)+e))}seekToRatio(e){if(this.options.live)return;const t=this.video.duration||0;this.video.currentTime=t*e}scheduleAudioProbe(){this.clearAudioProbe(),this.audioProbeTimer=window.setTimeout(()=>{this.audioProbeTimer=0,!(this.video.paused||this.options.live)&&"webkitAudioDecodedByteCount"in this.video&&Number(this.video.webkitAudioDecodedByteCount)===0&&this.tryNextCandidate("Aktif kaynakta çözülebilen bir ses izi bulunamadı.")},3200)}clearAudioProbe(){this.audioProbeTimer&&(window.clearTimeout(this.audioProbeTimer),this.audioProbeTimer=0)}emit(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t}))}async reset(){if(this.clearAudioProbe(),this.hls&&(this.hls.destroy(),this.hls=null),this.mpegts){try{this.mpegts.pause(),this.mpegts.unload(),this.mpegts.detachMediaElement()}catch{}this.mpegts.destroy(),this.mpegts=null}this.video.pause(),this.video.removeAttribute("src"),this.video.load()}async destroy(){await this.reset()}}class ft{constructor(e,t={}){this.engine=new ae(e,{autoplay:!0,live:!0,...t}),this.engine.setMuted(!0)}load(e,t={}){return this.engine.load(e,{live:!0,autoplay:!0,...t})}toggleMute(){return this.engine.toggleMute()}setProfile(e){this.engine.options.profile=e}destroy(){return this.engine.destroy()}}class mt{constructor(e,t){this.root=e,this.options=t,this.engine=null,this.channels=t.channels??[],this.channelMap=Object.fromEntries(this.channels.map(i=>[i.id,i])),this.activeChannel=t.channel||this.channels[0]||null,this.handleHover=this.handleHover.bind(this)}async mount(){const e=p("#live-preview-video",this.root);!e||!this.activeChannel||(this.nodes={eyebrow:p("#live-preview-eyebrow",this.root),title:p("#live-preview-title",this.root),description:p("#live-preview-description",this.root),nowTitle:p("#live-preview-now-title",this.root),nowDescription:p("#live-preview-now-description",this.root),nextTitle:p("#live-preview-next-title",this.root),nextDescription:p("#live-preview-next-description",this.root),favorite:p("#live-preview-favorite",this.root),play:p("#live-preview-play",this.root),audio:p("#live-preview-audio",this.root)},this.engine=new ft(e,{profile:this.options.profile}),this.options.muted||this.engine.toggleMute(),S('[data-action="select-live-channel"]',this.root).forEach(t=>{t.addEventListener("mouseenter",this.handleHover),t.addEventListener("focus",this.handleHover)}),await this.selectChannel(this.activeChannel.id))}async selectChannel(e){var i,s,a,n,o;const t=this.channelMap[e];t&&(this.activeChannel=t,S('[data-action="select-live-channel"]',this.root).forEach(l=>{l.classList.toggle("is-active",l.getAttribute("data-value")===t.id)}),this.nodes.eyebrow.textContent=`${t.number||""} • ${t.category||t.group||"Canlı TV"}`,this.nodes.title.textContent=t.title,this.nodes.description.textContent=t.description||"Kanal bilgisi mevcut değil.",this.nodes.nowTitle.textContent=((i=t.nowProgram)==null?void 0:i.title)||"EPG bekleniyor",this.nodes.nowDescription.textContent=((s=t.nowProgram)==null?void 0:s.description)||"",this.nodes.nextTitle.textContent=((a=t.nextProgram)==null?void 0:a.title)||"Plan yok",this.nodes.nextDescription.textContent=((n=t.nextProgram)==null?void 0:n.description)||"",this.nodes.favorite.dataset.value=t.id,this.nodes.favorite.textContent=(o=this.options.favorites)!=null&&o.includes(t.id)?"Favoriden Çıkar":"Favoriye Ekle",this.nodes.play.setAttribute("href",`#/player/live/${t.id}`),await this.engine.load(t,{live:!0}))}handleHover(e){var i;const t=e.currentTarget.getAttribute("data-value");!t||t===((i=this.activeChannel)==null?void 0:i.id)||this.selectChannel(t)}async destroy(){var e;S('[data-action="select-live-channel"]',this.root).forEach(t=>{t.removeEventListener("mouseenter",this.handleHover),t.removeEventListener("focus",this.handleHover)}),await((e=this.engine)==null?void 0:e.destroy())}}class gt{constructor(e,t){this.root=e,this.options=t,this.engine=null,this.remoteUnsubscribe=null,this.hideTimer=0,this.channelDigits="",this.channelTimer=0,this.boundShowControls=()=>this.showControls()}async mount(){var e,t;this.video=p("#player-video",this.root),this.overlay=p("#player-overlay",this.root),this.top=p("#player-top",this.root),this.progressBar=p("#player-bar",this.root),this.bufferBar=p("#player-buffer",this.root),this.currentLabel=p("#player-current",this.root),this.durationLabel=p("#player-duration",this.root),this.statusLabel=p("#player-status-label",this.root),this.statusDetail=p("#player-status-detail",this.root),this.drawer=p("#player-drawer",this.root),this.audioModal=p("#player-audio-modal",this.root),this.audioList=p("#player-audio-list",this.root),this.zap=p("#player-zap",this.root),this.zapValue=p("#player-zap-value",this.root),this.engine=new ae(this.video,{live:this.options.item.kind==="live",profile:this.options.profile,autoplay:!0}),this.engine.addEventListener("status",i=>{var s;this.statusLabel.textContent=i.detail.message,this.statusDetail.textContent=((s=this.engine.candidates[this.engine.currentIndex])==null?void 0:s.label)||""}),this.engine.addEventListener("progress",i=>{const{currentTime:s,duration:a}=i.detail;this.currentLabel.textContent=this.options.item.kind==="live"?"LIVE":F(s),this.durationLabel.textContent=this.options.item.kind==="live"?"LIVE":F(a),this.options.item.kind!=="live"&&a?this.progressBar.style.width=`${s/a*100}%`:this.progressBar.style.width="0%"}),this.engine.addEventListener("tracks",i=>{this.renderAudioTracks(i.detail.audioTracks)}),this.engine.addEventListener("fallback",i=>{this.statusLabel.textContent=i.detail.reason,this.statusDetail.textContent=`Alternatif kaynak: ${i.detail.nextCandidate.label}`}),this.engine.addEventListener("fatal",i=>{this.statusLabel.textContent="Oynatma durdu",this.statusDetail.textContent=i.detail.error.message}),this.video.addEventListener("progress",()=>{var s;if(!((s=this.video.buffered)!=null&&s.length)||!this.video.duration||this.options.item.kind==="live"){this.bufferBar.style.width="0%";return}const i=this.video.buffered.end(this.video.buffered.length-1);this.bufferBar.style.width=`${i/this.video.duration*100}%`}),S("[data-action]",this.root).forEach(i=>{i.addEventListener("mousemove",this.boundShowControls)}),this.root.addEventListener("mousemove",this.boundShowControls),this.root.addEventListener("click",this.boundShowControls),this.remoteUnsubscribe=this.options.remote.subscribe(i=>this.handleRemote(i)),await this.engine.load(this.options.item,{live:this.options.item.kind==="live",autoplay:!0,profile:this.options.profile}),(t=(e=this.options).onStart)==null||t.call(e,this.options.item),this.showControls()}renderAudioTracks(e=[]){this.audioList.innerHTML=e.length?e.map(t=>`
              <button class="selector utility-item" data-action="player-select-audio" data-value="${t.id}">
                ${t.label}${t.selected?" • aktif":""}
              </button>
            `).join(""):'<div class="drawer__note">Seçilebilir audio track bulunamadı.</div>'}showControls(){this.top.classList.remove("is-hidden"),this.overlay.classList.remove("is-hidden"),this.hideTimer&&window.clearTimeout(this.hideTimer),this.hideTimer=window.setTimeout(()=>{this.top.classList.add("is-hidden"),this.overlay.classList.add("is-hidden"),this.hideTimer=0},5e3)}toggleDrawer(e){const t=e??this.drawer.hidden;this.drawer.hidden=!t,t?this.options.focus.pushScope(this.drawer,p(".selector",this.drawer)):this.options.focus.popScope()}toggleAudio(e){const t=e??this.audioModal.hidden;this.audioModal.hidden=!t,t?this.options.focus.pushScope(this.audioModal,p(".selector",this.audioModal)):this.options.focus.popScope()}handleAction(e,t){var i,s,a;return e==="player-back"?(window.history.back(),!0):e==="player-toggle-play"?(this.engine.togglePlayback(),!0):e==="player-seek"?(this.engine.seekBy(Number(t||0)),!0):e==="player-mute"?(this.engine.toggleMute(),!0):e==="player-open-drawer"?(this.toggleDrawer(!0),!0):e==="player-close-drawer"?(this.toggleDrawer(!1),!0):e==="player-open-audio"?(this.toggleAudio(!0),!0):e==="player-close-audio"?(this.toggleAudio(!1),!0):e==="player-select-audio"?(this.engine.selectAudioTrack(t),this.toggleAudio(!1),!0):e==="player-rate"?(this.engine.setPlaybackRate(Number(t)),!0):e==="player-fullscreen"?(document.fullscreenElement?(a=document.exitFullscreen)==null||a.call(document):(s=(i=document.documentElement).requestFullscreen)==null||s.call(i),!0):!1}handleRemote(e){return this.showControls(),e.startsWith("digit:")&&this.options.item.kind==="live"?(this.queueDigits(e.split(":")[1]),!0):e==="playpause"?(this.engine.togglePlayback(),!0):e==="play"?(this.video.play(),!0):e==="pause"?(this.video.pause(),!0):e==="ff"?(this.engine.seekBy(10),!0):e==="rw"?(this.engine.seekBy(-10),!0):e==="menu"?(this.toggleDrawer(!0),!0):e==="info"?(this.toggleAudio(!0),!0):e==="home"?(window.location.hash="#/",!0):e==="back"?this.drawer.hidden?this.audioModal.hidden?(window.history.back(),!0):(this.toggleAudio(!1),!0):(this.toggleDrawer(!1),!0):e==="channelup"&&this.options.item.kind==="live"?(this.stepLiveChannel(1),!0):e==="channeldown"&&this.options.item.kind==="live"?(this.stepLiveChannel(-1),!0):!1}queueDigits(e){this.channelDigits+=e,this.zap.hidden=!1,this.zapValue.textContent=this.channelDigits,this.channelTimer&&window.clearTimeout(this.channelTimer),this.channelTimer=window.setTimeout(()=>{const t=this.options.related.find(i=>String(i.number||"").startsWith(this.channelDigits));this.channelDigits="",this.zap.hidden=!0,t&&(window.location.hash=`#/player/live/${t.id}`)},900)}stepLiveChannel(e){const t=this.options.related.findIndex(s=>s.id===this.options.item.id);if(t===-1)return;const i=this.options.related[(t+e+this.options.related.length)%this.options.related.length];i&&(window.location.hash=`#/player/live/${i.id}`)}async destroy(){var i,s,a,n,o,l;this.hideTimer&&window.clearTimeout(this.hideTimer),this.channelTimer&&window.clearTimeout(this.channelTimer),(i=this.remoteUnsubscribe)==null||i.call(this),S("[data-action]",this.root).forEach(c=>{c.removeEventListener("mousemove",this.boundShowControls)}),this.root.removeEventListener("mousemove",this.boundShowControls),this.root.removeEventListener("click",this.boundShowControls);const e=((s=this.video)==null?void 0:s.currentTime)||0,t=((a=this.video)==null?void 0:a.duration)||0;this.options.item.kind!=="live"&&e>30&&t>0&&((o=(n=this.options).onProgress)==null||o.call(n,{id:this.options.item.id,kind:this.options.item.kind,title:this.options.item.title,poster:this.options.item.poster,progress:e/t*100})),await((l=this.engine)==null?void 0:l.destroy())}}class yt{constructor({root:e,store:t,router:i,focus:s,remote:a,sourceManager:n,localStore:o,sessionStore:l}){this.root=e,this.store=t,this.router=i,this.focus=s,this.remote=a,this.sourceManager=n,this.localStore=o,this.sessionStore=l,this.pageController=null,this.liveHoverFrame=null,this.channelTimer=0,this.handleClick=this.handleClick.bind(this),this.handleInput=this.handleInput.bind(this),this.handleSubmit=this.handleSubmit.bind(this),this.handlePointerFocus=this.handlePointerFocus.bind(this),this.handleRemote=this.handleRemote.bind(this)}mount(){this.root.addEventListener("click",this.handleClick),this.root.addEventListener("input",this.handleInput),this.root.addEventListener("submit",this.handleSubmit),this.root.addEventListener("mouseover",this.handlePointerFocus),this.root.addEventListener("focusin",this.handlePointerFocus),this.store.subscribe(()=>this.render()),this.remote.subscribe(this.handleRemote),this.render()}async destroyPageController(){var e,t;this.pageController&&(await((t=(e=this.pageController).destroy)==null?void 0:t.call(e)),this.pageController=null)}resolveRouteContext(e){var s;const{route:t}=e.app,{library:i}=e;if(t.name==="detail"){const a=t.params.kind==="series"?"series":"movie",n=i.lookup[t.params.id]||null;return{kind:a,item:n}}if(t.name==="player"){const a=t.params.kind,n=i.lookup[t.params.id]||null;let o=[];if(a==="live")o=i.live;else if(a==="series"){const l=n!=null&&n.seriesId?i.lookup[n.seriesId]:i.lookup[t.query.parentId];o=((s=l==null?void 0:l.seasons)==null?void 0:s.flatMap(c=>c.episodes.map(h=>({...h,kind:"episode"}))))??[]}return{kind:a,item:n,related:o}}return{}}renderTopbar(e){const t=e.app.route.name;return`
      <header class="topbar">
        <div class="topbar__main">
          <button class="selector topbar__menu-btn" data-action="toggle-left-drawer">☰</button>
          <a class="brand brand--top" href="#/" data-route-link>
            <span class="brand__mark"><img src="./brand/firatflix-mark.svg" alt="FIRATFLIX"></span>
            <span class="brand__copy">
              <strong>FIRATFLIX</strong>
              <small>VISUAL ACOUSTIC STREAM</small>
            </span>
          </a>
          <div class="topbar__actions">
            <div class="topbar__status">
              <span>${e.app.clock.dateLabel}</span>
              <strong>${e.app.clock.timeLabel}</strong>
            </div>
            <button class="selector topbar__menu-btn" data-action="toggle-right-drawer">☰</button>
          </div>
        </div>
        <nav class="topbar__nav">
          <a class="selector topbar__nav-item ${t==="home"?"is-active":""}" href="#/" data-route-link>Ana Sayfa</a>
          <a class="selector topbar__nav-item ${t==="movies"?"is-active":""}" href="#/movies" data-route-link>Filmler</a>
          <a class="selector topbar__nav-item ${t==="series"?"is-active":""}" href="#/series" data-route-link>Diziler</a>
          <a class="selector topbar__nav-item ${t==="live"?"is-active":""}" href="#/live" data-route-link>Canlı TV</a>
        </nav>
      </header>
    `}renderPage(e){const t=e.app.route,i=e.library,s=this.resolveRouteContext(e);if(e.app.loading)return'<section class="empty-state"><span>Başlatılıyor</span><h3>Katalog hazırlanıyor</h3><p>Kaynaklar yüklenirken birkaç saniye bekleyin.</p></section>';if(e.app.error)return`<section class="empty-state"><span>Hata</span><h3>Kaynak yüklenemedi</h3><p>${e.app.error}</p></section>`;switch(t.name){case"movies":return q({state:e,library:i,kind:"movies"});case"series":return q({state:e,library:i,kind:"series"});case"live":return rt({state:e,library:i});case"detail":return at({state:e,item:s.item,kind:s.kind,route:t});case"player":return ot({item:s.item,related:s.related});default:return Ze({state:e,library:i})}}renderShell(e){var s,a,n;const t=e.library.diagnostics||e.sources.diagnostics,i={list:e.sources.list,activeSourceId:e.sources.activeSourceId,label:e.library.sourceLabel||((s=e.sources.list.find(o=>o.id===e.sources.activeSourceId))==null?void 0:s.label),type:e.library.sourceType||((a=e.sources.list.find(o=>o.id===e.sources.activeSourceId))==null?void 0:a.type),epgUrl:((n=e.sources.list.find(o=>o.id===e.sources.activeSourceId))==null?void 0:n.epgUrl)||""};return`
      <div class="app-shell-root">
        <div class="tv-shell">
          <div class="app-frame">
            ${this.renderTopbar(e)}
            <main class="page-frame">${this.renderPage(e)}</main>
            ${qe(e.app.drawers)}
            ${Ge(e,i,t,e.app.lastHealthCheck)}
            ${Xe(e)}
            ${e.app.overlays.channelDigitsVisible?`<div class="channel-overlay"><span>Kanal</span><strong>${e.app.overlays.channelDigits}</strong></div>`:""}
            ${e.app.toast?`<div class="toast">${e.app.toast}</div>`:""}
          </div>
        </div>
      </div>
    `}async render(){const e=this.store.getState();document.documentElement.setAttribute("data-theme",e.preferences.theme),document.body.classList.toggle("compact-cards",e.preferences.compactCards),await this.destroyPageController(),e.app.route.name==="player"?this.root.innerHTML=this.renderPage(e):this.root.innerHTML=this.renderShell(e),await this.mountRouteController();const t=p(".drawer--search.is-open",this.root)||p(".drawer--right.is-open",this.root)||p(".drawer--left.is-open",this.root)||this.root;requestAnimationFrame(()=>{var i;this.focus.refresh(t===this.root?document:t),e.app.drawers.search&&((i=p("#search-input",this.root))==null||i.focus())})}async mountRouteController(){const e=this.store.getState(),t=e.app.route;if(t.name==="live"){const i=e.library.live.find(s=>s.id===e.app.selectedLiveId)||e.library.live[0]||null;if(!i)return;this.pageController=new mt(this.root,{channel:i,channels:this.getVisibleLiveChannels(e),profile:e.preferences.liveProfile,muted:e.preferences.previewMuted,favorites:e.user.favorites.live});try{await this.pageController.mount()}catch(s){console.warn(s)}return}if(t.name==="player"){const i=this.resolveRouteContext(e);if(!i.item)return;this.pageController=new gt(this.root,{item:i.item,related:i.related,profile:e.preferences.liveProfile,remote:this.remote,focus:this.focus,onStart:s=>{s.kind==="live"&&this.addRecentChannel(s)},onProgress:s=>{this.pushContinueWatching(s)}});try{await this.pageController.mount()}catch(s){console.warn(s)}}}addRecentChannel(e){this.store.update(t=>{t.user.recentChannels=[{id:e.id,title:e.title,number:e.number,logo:e.logo},...t.user.recentChannels.filter(i=>i.id!==e.id)].slice(0,12)})}pushContinueWatching(e){this.store.update(t=>{t.user.continueWatching=[e,...t.user.continueWatching.filter(i=>i.id!==e.id)].slice(0,24)})}handlePointerFocus(e){const t=e.target.closest('[data-action="select-live-channel"]');t&&(this.liveHoverFrame&&cancelAnimationFrame(this.liveHoverFrame),this.liveHoverFrame=requestAnimationFrame(()=>{var s;const i=t.getAttribute("data-value");i&&this.store.getState().app.route.name==="live"&&(s=this.pageController)!=null&&s.selectChannel&&this.pageController.selectChannel(i)}))}getVisibleLiveChannels(e=this.store.getState()){let t=e.library.live;if(e.app.filters.liveCategory!=="all"){const i=e.library.categories.live.find(s=>s.id===e.app.filters.liveCategory);i&&(t=t.filter(s=>s.category===i.label))}return e.app.filters.liveCollection==="favorites"&&(t=t.filter(i=>e.user.favorites.live.includes(i.id))),e.app.filters.liveCollection==="recent"&&(t=t.filter(i=>e.user.recentChannels.some(s=>s.id===i.id))),t}queueLiveDigits(e){this.store.update(t=>{t.app.overlays.channelDigits+=e,t.app.overlays.channelDigitsVisible=!0}),this.channelTimer&&window.clearTimeout(this.channelTimer),this.channelTimer=window.setTimeout(()=>{const t=this.store.getState(),i=t.app.overlays.channelDigits,s=this.getVisibleLiveChannels(t).find(a=>String(a.number||"").startsWith(i));this.store.update(a=>{a.app.overlays.channelDigits="",a.app.overlays.channelDigitsVisible=!1,s&&(a.app.selectedLiveId=s.id)}),this.channelTimer=0},900)}handleClick(e){var n;const t=e.target.closest("[data-route-link]");if(t){e.preventDefault();const o=t.getAttribute("href");o&&(window.location.hash=o.replace(/^#/,"#"));return}const i=e.target.closest("[data-action]");if(!i)return;e.preventDefault();const s=i.getAttribute("data-action"),a=i.getAttribute("data-value");(n=this.pageController)!=null&&n.handleAction(s,a)||this.handleAction(s,a,i)}handleInput(e){if(e.target.id!=="search-input")return;const t=e.target.value;this.store.update(i=>{i.app.searchQuery=t,i.app.searchResults=this.sourceManager.search(i.library,t)})}async handleSubmit(e){const t=e.target.closest("[data-form]");if(!t)return;e.preventDefault();const i=Object.fromEntries(new FormData(t).entries()),s=this.store.getState();if(t.dataset.form==="xtream"){const a=this.sourceManager.addXtreamSource(s.sources,i);this.store.update(n=>{n.sources=a,n.app.drawers.right=!1}),await this.reloadLibrary(!0);return}if(t.dataset.form==="m3u"){const a=this.sourceManager.addM3USource(s.sources,i);this.store.update(n=>{n.sources=a,n.app.drawers.right=!1}),await this.reloadLibrary(!0);return}if(t.dataset.form==="epg"){const a=this.sourceManager.updateActiveEpg(s.sources,i.epgUrl);this.store.update(n=>{n.sources=a,n.app.drawers.right=!1}),await this.reloadLibrary(!0)}}async handleAction(e,t,i){const s=this.store.getState();if(e==="toggle-left-drawer"){this.store.update(a=>{a.app.drawers.left=!a.app.drawers.left,a.app.drawers.right=!1,a.app.drawers.search=!1});return}if(e==="toggle-right-drawer"){this.store.update(a=>{a.app.drawers.right=!a.app.drawers.right,a.app.drawers.left=!1,a.app.drawers.search=!1});return}if(e==="toggle-search"){this.store.update(a=>{a.app.drawers.search=!a.app.drawers.search,a.app.drawers.left=!1,a.app.drawers.right=!1});return}if(e==="set-utility-panel"){this.store.update(a=>{a.app.utilityPanel=t,a.app.drawers.right=!0});return}if(e==="set-theme"){this.store.update(a=>{a.preferences.theme=t});return}if(e==="set-language"){this.store.update(a=>{a.preferences.language=t});return}if(e==="set-live-profile"){this.store.update(a=>{a.preferences.liveProfile=t}),await this.reloadLibrary(!0);return}if(e==="toggle-compact"){this.store.update(a=>{a.preferences.compactCards=!a.preferences.compactCards});return}if(e==="filter-movies-category"||e==="filter-series-category"||e==="filter-live-category"){this.store.update(a=>{e==="filter-movies-category"&&(a.app.filters.moviesCategory=t),e==="filter-series-category"&&(a.app.filters.seriesCategory=t),e==="filter-live-category"&&(a.app.filters.liveCategory=t)});return}if(e==="set-live-collection"){this.store.update(a=>{a.app.filters.liveCollection=t});return}if(e==="select-live-channel"){this.store.update(a=>{a.app.selectedLiveId=t});return}if(e==="toggle-preview-audio"){this.store.update(a=>{a.preferences.previewMuted=!a.preferences.previewMuted});return}if(e==="toggle-favorite"){const a=i==null?void 0:i.dataset.kind;if(!a)return;this.store.update(n=>{const o=n.user.favorites[a]||[];o.includes(t)?n.user.favorites[a]=o.filter(l=>l!==t):n.user.favorites[a]=[t,...o].slice(0,60)});return}if(e==="set-active-source"){const a=this.sourceManager.setActiveSource(s.sources,t);this.store.update(n=>{n.sources=a,n.app.drawers.right=!1}),await this.reloadLibrary(!0);return}if(e==="run-health-check"){const a=await this.sourceManager.testSource(this.sourceManager.getActiveSource(s.sources));this.store.update(n=>{n.app.lastHealthCheck=a});return}if(e==="clear-cache"){const a=await this.sourceManager.clearCache(s.sources);this.store.update(n=>{n.sources=a}),await this.reloadLibrary(!0)}}handleRemote(e){const t=this.store.getState();if(t.app.route.name==="player")return!1;if(/^digit:\d$/.test(e)&&t.app.route.name==="live")return this.queueLiveDigits(e.split(":")[1]),!0;if(e==="menu")return this.store.update(i=>{i.app.drawers.right=!i.app.drawers.right,i.app.drawers.left=!1,i.app.drawers.search=!1}),!0;if(e==="home")return this.router.navigate("home"),!0;if(e==="search")return this.store.update(i=>{i.app.drawers.search=!i.app.drawers.search,i.app.drawers.left=!1,i.app.drawers.right=!1}),!0;if(e==="info")return this.store.update(i=>{i.app.utilityPanel="health",i.app.drawers.right=!0,i.app.drawers.left=!1,i.app.drawers.search=!1}),!0;if(e==="back"){if(t.app.drawers.search||t.app.drawers.left||t.app.drawers.right)return this.store.update(i=>{i.app.drawers.search=!1,i.app.drawers.left=!1,i.app.drawers.right=!1}),!0;if(t.app.route.name!=="home")return window.history.back(),!0}return!1}async reloadLibrary(e=!1){this.store.update(t=>{t.app.loading=!0,t.app.error=null});try{const t=this.store.getState().sources,i=await this.sourceManager.loadLibrary(t,{force:e});this.store.update(s=>{var a;s.library={...s.library,...i,status:"ready"},s.app.loading=!1,s.app.ready=!0,s.app.selectedLiveId=s.app.selectedLiveId||((a=i.live[0])==null?void 0:a.id)||null})}catch(t){this.store.update(i=>{i.app.loading=!1,i.app.error=Ee(t)})}}updateClock(){this.store.getState().app.route.name!=="player"&&this.store.update(e=>{e.app.clock.dateLabel=Ce(new Date,e.preferences.language==="en"?"en-US":"tr-TR"),e.app.clock.timeLabel=Se(new Date,e.preferences.language==="en"?"en-US":"tr-TR")})}}async function bt(r){const e=oe("ffx"),t=le("ffx"),i=new Ve(e),s=we(be({preferences:e.read("preferences",J),user:e.read("user",Y),sources:e.read("sources",Q),player:t.read("player",Z)})),a=new ke,n=new fe(document),o=new ge,l=new yt({root:r,store:s,router:a,focus:n,remote:o,sourceManager:i,localStore:e,sessionStore:t});n.bindRemote(o),o.start(),l.mount(),s.subscribe(h=>{e.write("preferences",h.preferences),e.write("user",h.user),e.write("sources",h.sources),t.write("player",h.player)});const c=i.bootstrap();s.update(h=>{h.sources=c}),a.subscribe(h=>{s.update(v=>{v.app.route=h,v.app.drawers.left=!1,v.app.drawers.right=!1,v.app.drawers.search=!1})}),a.start(),l.updateClock(),window.setInterval(()=>l.updateClock(),6e4),await l.reloadLibrary(!1)}bt(document.getElementById("app"));

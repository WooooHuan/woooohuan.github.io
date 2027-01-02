'use strict';
const $=(s,el=document)=>el.querySelector(s),all=(s,el=document)=>[...el.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const params=new URLSearchParams(location.search);
let lang=params.get('lang')==='zh'?'zh':'en',paused=reduce.matches;
const tr=c=>typeof c==='string'?c:c[lang];
const escapeText=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const text=(source,zh)=>{
 const c=zh?copy(source,zh):source;
 return typeof c==='string'?escapeText(c):`<span data-en="${escapeText(c.en)}" data-zh="${escapeText(c.zh)}">${escapeText(tr(c))}</span>`
};
const languages=`<div class="langs" role="group" aria-label="Language"><button data-lang="en">EN</button><button data-lang="zh" lang="zh-Hant">繁中</button></div>`;
const role=text('Game Design  /  Technical Art  /  Programming','遊戲設計  /  技術美術  /  程式');
// Keep the device quality tier stable on rotation. Only two openings have alternate edits.
const phone=matchMedia('(max-width:720px), (pointer:coarse) and (max-height:600px)').matches || !!navigator.connection?.saveData;
const tallScreen=matchMedia('(max-aspect-ratio:4/5)');
const hasPortrait=k=>k==='pv-opening'||k==='implosion-home';
const portraitFilm=k=>tallScreen.matches&&hasPortrait(k);
const mediaRoot='assets/media/';
const mediaURL=(key,ext,folder='')=>mediaRoot+(folder?folder+'/':'')+key+'.'+ext+
 (key==='pv-opening'&&ext==='mp4'?'?v=38':
  folder==='portrait'&&ext==='mp4'?'?v=37':
  key==='pv-highlights' && ext==='mp4'?'?v=24':
  key==='pv-red' && ext==='mp4'?'?v=27':
  key==='cj-shot' && ext==='mp4'?'?v=32':
  (!folder||key==='pv-puzzle4') && ext==='mp4' && /^(YT188-all|pv-puzzle[345])$/.test(key)?'?v=18':'');
// Only reuse compact encodes with matching frame counts and timing.
// Size for the largest placement (some trailers also fill the opening).
// Lock a file's choice once requested so prefetch, still and player agree.
const compactSizes=new Map();
function sizeGroup(w,h,keys){
 for(const k of keys.split(' '))compactSizes.set(k,[w,h])
}
sizeGroup(1280,720,'capsule-home treeverse-intro YT324-teaser coring-teaser eden-intro eden-reel implosion-home');
sizeGroup(1024,576,'YT322-teaser implosion-reel');
sizeGroup(896,504,'ch-territory ch-grab-079 ch-survival-080 YT141-reveals YT188-all materials-032 YT168-pong climb');
sizeGroup(976,402,'cj-shot');
sizeGroup(832,440,'YT148-hall YT148-lava');
sizeGroup(832,520,'YT201-proto');
sizeGroup(800,450,'YT067-arena YT068-arena');
sizeGroup(832,468,'YT209-proto');
const compactChoices=new Map();
function compactFor(k){
 if(!compactSizes.has(k))return false;
 if(!compactChoices.has(k)){
  const [w,h]=compactSizes.get(k),dpr=window.devicePixelRatio||1;
  const players=videos.filter(v=>v.dataset.film===k);
  compactChoices.set(k,players.length>0&&players.every(v=>{
   const box=v.getBoundingClientRect();
   return box.width>0&&box.height>0&&box.width*dpr<=w&&box.height*dpr<=h
  }))
 }
 return compactChoices.get(k)
}
const coverURL=(k,entry=k)=>mediaURL(entry,'webp',portraitFilm(k)?'portrait':(phone ? phoneMedia.posters.includes(k) : compactFor(k))?'compact':'')+
 (k==='pv-opening'||portraitFilm(k)?'?v=37':k==='pv-highlights'?'?v=24':'?v=22');
const thumbURL=k=>{
 const strip=!k.startsWith('pv-puzzle');
 const small=strip && Math.min(innerWidth*.868,1650)*.7/6*devicePixelRatio<=240;
 return mediaURL(k,'webp',phone||small?'thumb':'nav')
};
const filmURL=v=>{
 const file=v.dataset.film;
 return mediaURL(file,'mp4',portraitFilm(file)?'portrait':(phone ? phoneMedia.videos.includes(file) : compactFor(file))?'compact':'')
};
function cover(v){
 if(v.hasAttribute('poster'))return;
 v.poster=coverURL(v.dataset.film,v.dataset.entry);
 v.dispatchEvent(new Event('cover-ready'))
}
// A deep link can enter the continuous puzzle reel at another chapter.
function chooseEntry(v,key){
 if((v.dataset.entry||v.dataset.film)===key || v.nextElementSibling.classList.contains('revealed'))return;
 v.dataset.entry=key;
 if(v.hasAttribute('poster'))v.poster=coverURL(v.dataset.film,key);
 v.dispatchEvent(new Event('cover-ready'))
}
const artwork=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  artwork.unobserve(target);
  if(target.tagName==='VIDEO')cover(target);
  else target.src=target.dataset.cover
 }
},{rootMargin:phone?'520px 0px':'1550px 0px'});
const clip=(k,hero=false)=>`<video data-film="${k}" muted ${hero?'':'loop'} playsinline disablepictureinpicture preload="none" aria-hidden="true"></video>`;
const shots=reel.flatMap((key,slot)=>{
 const p=projects[key],sequence=p.opening||[p.feature];
 return sequence.map((file,part)=>({key,slot,file,part,total:sequence.length}))
});
$('#top').innerHTML=`
 <div class="stage">${shots.map(({key,file},n)=>`<div class="slide ${key} ${n?'':'live'}">${clip(file,true)}</div>`).join('')}</div>
 <div class="topline wrap">
  <div class="stamp">${text('Portfolio','作品集')}<i></i><b>2014 — 2026</b></div>
  ${languages}
 </div>
 <div class="identity wrap"><div><div class="tiny">${text('Game developer','遊戲開發者')}</div><h1>Woo</h1><p>${role}</p></div></div>
 <div class="bottom wrap">
  <a class="now" href="#project-v"><strong>Project V</strong></a>
  <div class="strip">${reel.map((key,i)=>{
   const p=projects[key];
   return `<button data-scene="${i}" aria-label="${p.name}" aria-pressed="${i===0}"><img data-cover="${thumbURL(p.opening?.[0]||p.feature)}" fetchpriority="low" alt=""><i></i></button>`
  }).join('')}</div>
 </div>`;
$('#work').innerHTML=`<div class="wrap dock"><a class="brand" href="#top">Woo</a>
 <nav class="links" aria-label="Projects">${order.map(id=>`<a href="#${id}">${text(projects[id].name)}</a>`).join('')}</nav>
 <div class="utils">${languages}</div></div>`;
function projectPage(id){
 const p=projects[id];
 const note=p.footageNote?`<small class="footage-note">${text(p.footageNote)}</small>`:'';
 const credit=`<div class="credit">${p.studio?`<div class="tiny">${text(p.studio)}</div>`:''}
  <h2>${text(p.name)}${note}</h2><div class="role">${text(p.role)}</div></div>`;
 const intro=p.feature?`<div class="lead">${credit}<div class="feature">${clip(p.feature)}</div></div>`:credit;
 const blocks=p.groups.map(({id:key,title,layout,clips})=>`
  <section class="unit ${layout}" id="set-${key}">
   <h3>${text(title)}</h3>
   <div class="films">${clips.map(k=>`<div class="shot">${clip(k)}</div>`).join('')}</div>
  </section>`).join('');
 return `<article class="chapter wrap ${p.feature?'':'compact'}" id="${id}">${intro}${blocks}</article>`
}
$('main').innerHTML=order.map(projectPage).join('');
$('#profile').innerHTML=`<div>
 <div class="tiny">${text('Profile','經歷')}</div>
 <h2>Woo</h2><p>${role}</p>
 </div>
 <div class="history">
  <div><small>2016 — 2026</small><h3>${text('Indie game developer & freelancer','獨立遊戲開發與外包接案')}</h3><p>Project V · Coring · Gravidot</p></div>
  <div><small>2022 — 2026</small><h3>Endless Clouds</h3><p>Capsule Heroes · Treeverse</p></div>
  <div><small>2014 — 2022</small><h3>${text('Rayark','雷亞遊戲')}</h3><p>Implosion · Soul of Eden</p></div>
 </div>
 <div class="endbar"><a href="#top">${text('Back to top','回到頂部')}</a><button id="pause-all"></button></div>`;
// WebKit can clear the native poster as soon as play() starts loading.
// Keep a separate still in front until a frame reaches the compositor.
function guardFirstFrame(v){
 const opening=!!v.closest('.stage');
 const minimumTime=opening ? .01 : phone ? .06 : .008;
 const still=new Image();
 still.className='film-still';
 still.alt='';
 still.setAttribute('aria-hidden','true');
 v.after(still);
 let shown=false,preview;
 const poster=new Image();
 poster.onload=()=>{if(!shown && poster.src===v.poster)still.src=poster.src};
 function updateCover(){
  const key=v.dataset.entry||v.dataset.film;
  const next=phoneMedia.stills[portraitFilm(key)?'portrait/'+key:key];
  if(next && next!==preview){
   preview=next;
   still.src='data:image/webp;base64,'+preview;
  }
  if(v.hasAttribute('poster'))poster.src=v.poster
 }
 v.addEventListener('cover-ready',updateCover);
 updateCover();
 function reveal(){
  if(shown||v.readyState<2||v.seeking||v.error||v._turnTime!=null)return;
  const turn=$('.turn',v.parentElement);
  if(v.paused&&!turn)return;
  // WebKit can notify frame zero on re-entry before painting the video.
  if(v.currentTime<minimumTime&&!turn)return;
  shown=true;
  v.removeEventListener('cover-ready',updateCover);
  // Keep a fallback behind the video if its surface is recycled during a swipe.
  if(preview && !v.closest('.stage')){
   const position=v.closest('.wide')?'left center':'center';
   v.style.background=position+' / cover no-repeat url(data:image/webp;base64,'+preview+')';
  }
  still.classList.add('revealed');
  if(turn){
   turn.classList.add('revealed');
   setTimeout(()=>turn.remove(),150)
  }
  v.removeEventListener('playing',start);
  v.removeEventListener('timeupdate',fallback)
 }
 function start(){
  // Some browsers suppress video frame callbacks. Don't wait for timeupdate
  // (often hundreds of ms) once the next decoder is already running.
  if(opening){
   let painted=!v.requestVideoFrameCallback;
   if(!painted)v.requestVideoFrameCallback(()=>{painted=true});
   const deadline=performance.now()+100;
   requestAnimationFrame(function ready(now){
    if(shown||v.paused||v.error)return;
    if((painted||now>=deadline)&&v.currentTime>=minimumTime&&v.readyState>=2&&!v.seeking&&v._turnTime==null)
     requestAnimationFrame(reveal);
    else requestAnimationFrame(ready)
   });
   return
  }
  if(v.requestVideoFrameCallback){
   v.requestVideoFrameCallback(function next(){
    if(shown||v.paused||v.error)return;
    if(v.currentTime<minimumTime)v.requestVideoFrameCallback(next);
    else requestAnimationFrame(reveal)
   })
  }else requestAnimationFrame(()=>requestAnimationFrame(reveal))
 }
 // Some mobile engines suppress frame callbacks for covered videos.
 function fallback(){
  if(!v.paused&&v.readyState>=2&&v.currentTime>=minimumTime)
   requestAnimationFrame(()=>requestAnimationFrame(reveal))
 }
 // A partially streamed clip may be released after a fast scroll past it.
 function reset(){
  shown=false;
  still.classList.remove('revealed');
  v.addEventListener('cover-ready',updateCover);
  v.addEventListener('playing',start);
  v.addEventListener('timeupdate',fallback);
  updateCover()
 }
 v.addEventListener('emptied',reset);
 v.addEventListener('restart-cover',reset);
 if(v.closest('.stage')){
  v.addEventListener('seeked',()=>{
   if(v.paused&&$('.turn',v.parentElement))requestAnimationFrame(()=>requestAnimationFrame(reveal))
  })
 }
 v.addEventListener('playing',start);
 v.addEventListener('timeupdate',fallback);
}
all('video').forEach(guardFirstFrame);
// Preserve both halves of the original split-screen recordings on narrow displays.
// One video clock drives both the source and the right-hand crop.
const narrow=matchMedia('(max-width:720px)');
for(const block of all('.wide .shot')){
 const video=$('video',block);
 const cut=1138;
 const panel=document.createElement('canvas');
 panel.width=842;panel.height=640;
 panel.setAttribute('aria-hidden','true');block.append(panel);
 const context=panel.getContext('2d',{alpha:false});
 const still=$('.film-still',block);
 let queued=false;
 function paint(){
  queued=false;
  if(!narrow.matches)return;
  const source=video.readyState>=2?video:still;
  const w=source===video?video.videoWidth:still.naturalWidth;
  const h=source===video?video.videoHeight:still.naturalHeight;
  const edge=w*cut/(cut+panel.width);
  if(w&&h)context.drawImage(source,edge,0,w-edge,h,0,0,panel.width,panel.height);
  if(!video.paused&&!queued){
   queued=true;
   if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(paint);
   else requestAnimationFrame(paint)
  }
 }
 function kick(){if(!queued)paint()}
 still.addEventListener('load',kick);
 if(still.complete)kick();
 narrow.addEventListener('change',kick);video.addEventListener('playing',kick);
}


// On tall screens the centre crop otherwise hides two of the three matches.
// The foreground follows the pullback on the same decoder and media clock.
function frameMatches(video){
 const slide=video.parentElement,view=document.createElement('canvas');
 view.className='matches';view.hidden=true;view.setAttribute('aria-hidden','true');
 slide.append(view);
 let queued=false, width=0, height=0, previous=-1;
 const g=view.getContext('2d');
 function paint(t){
  if(width>=height*1.36||!width||!height||t<4.93||t>=9.72||video.readyState<2){
   if(!view.hidden){view.hidden=true;slide.classList.remove('pullback')}
   return
  }
  const f=Math.min(1,(t-4.93)/.74),ease=f*f*(3-2*f);
  const start=height*16/9,goal=Math.min(start,width*1.09);
  const scale=start+(goal-start)*ease;
  const y=height*(.5-ease*Math.min(.18,(1.36-width/height)*.21));
  const h=scale*9/16,dpr=Math.min(2,devicePixelRatio||1);
  const pixels=Math.round(width*dpr),pixelHeight=Math.round(height*dpr);
  if(view.width!==pixels||view.height!==pixelHeight){view.width=pixels;view.height=pixelHeight}
  g.setTransform(dpr,0,0,dpr,0,0);
  g.clearRect(0,0,width,height);
  g.drawImage(video,(width-scale)*.5,y-h*.5,scale,h);
  view.style.setProperty('--a',y-h*.5+'px');
  view.style.setProperty('--b',y+h*.5+'px');
  view.style.setProperty('--feather',h*.13+'px');
  view.hidden=false;slide.classList.add('pullback')
 }
 function request(){
  if(queued||video.paused||width>=height*1.36)return;
  queued=true;
  const advance=(_,meta)=>{
   queued=false;
   const t=meta?.mediaTime??video.currentTime;
   if(t!==previous){paint(t);previous=t}
   request()
  };
  if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(advance);
  else requestAnimationFrame(advance)
 }
 new ResizeObserver(()=>{
  width=slide.clientWidth;height=slide.clientHeight;paint(video.currentTime);request()
 }).observe(slide);
 video.addEventListener('playing',request);
 video.addEventListener('seeked',()=>paint(video.currentTime))
}
frameMatches($('.stage [data-film=eden-reel]'));
const tabs=all('[data-scene]'),slides=all('.slide'),heroMovies=slides.map(el=>$('video',el));
const videos=all('video'),onScreen=new Set();
let current=0,anim=0,mark=0,fallback=0;
const canRun=()=>!document.hidden&&!paused;
// Completed nearby downloads can go straight to the player. Object URLs
// are document-local and the browser frees them when leaving the page.
const readyFiles=new Map();
const resumeAt=new WeakMap();
let saving=null;
function loadFilm(v){
 if(!v.hasAttribute('src')){
  const k=v.dataset.film;
  if(saving?.v===v)saving.controller.abort();
  v.muted=true;
  v.defaultPlaybackRate=speed[k]||1;
  cover(v);
  v.src=readyFiles.get(k)||filmURL(v);
  if(resumeAt.has(v)){
   v.currentTime=resumeAt.get(v);
   resumeAt.delete(v)
  }
  v.playbackRate=v.defaultPlaybackRate
 }
}
// Decode nearby posters and first frames without running the media clock.
function canPrime(){
 const net=navigator.connection;
 return canRun()&&!net?.saveData&&navigator.onLine!==false&&!/^(slow-2g|2g)$/.test(net?.effectiveType)
}
function prepareFrame(v){
 if(v.hasAttribute('src'))return;
 v.preload='auto';
 loadFilm(v)
}
function restartFilm(v){
 resumeAt.delete(v);
 v.dispatchEvent(new Event('restart-cover'));
 if(v.readyState>=1&&v.currentTime>0)v.currentTime=0;
}
function run(v,on){
 if(!on){if(!v.paused)v.pause();return}
 loadFilm(v);
 if(v.paused&&!v.ended)v.play().catch(()=>{})
}
// A trailer opening and its gameplay share one project and one progress bar.
function projectProgress(shot,progress){
 if(shot.total===1)return progress;
 const first=current-shot.part;
 let elapsed=0,total=0;
 for(let i=0;i<shot.total;i++){
  const duration=heroMovies[first+i].duration || phoneMedia.lengths[shots[first+i].file];
  if(!Number.isFinite(duration)||duration<=0)return (shot.part+progress)/shot.total;
  if(i<shot.part)elapsed+=duration;
  if(i===shot.part)elapsed+=duration*progress;
  total+=duration
 }
 return elapsed/total
}
// Only the next film is eligible, including the final-to-first transition.
const advanceSeconds=phone?2:4;
let queuedFilm=null,starting=null,leaving=null,fadeTimer;
function finishFade(){
 clearTimeout(fadeTimer);
 if(leaving&&leaving!==heroMovies[current])run(leaving,false);
 leaving=null
}
// The portrait masters already contain the camera moves. No CSS pan has to
// race the compositor at a hard cut. A rotation is the only source change.
function turnReels(){
 finishFade();
 if(starting)clearWarmup();
 for(const v of heroMovies){
  const key=v.dataset.film;
  if(!hasPortrait(key))continue;
  const active=v===heroMovies[current],showing=active&&onScreen.has(v);
  const loaded=v.hasAttribute('src');
  if(saving?.v===v)saving.controller.abort();
  if(!loaded&&!v.hasAttribute('poster')){
   v.dispatchEvent(new Event('cover-ready'));
   continue
  }
  let t=active?(v._turnTime??resumeAt.get(v)??v.currentTime):0;
  if(key==='implosion-home'){
   // Match the first frame after the avalanche between the two edits.
   if(tallScreen.matches)t=Math.max(0,t-Math.min(44/30,Math.max(0,t-404/30)));
   else if(t>=404/30)t+=44/30
  }
  const slide=v.parentElement;
  if(showing&&v.readyState>=2&&t>0&&!$('.turn',slide)){
   const still=document.createElement('canvas');
   still.className='turn film-still';
   still.width=v.videoWidth;still.height=v.videoHeight;
   still.getContext('2d').drawImage(v,0,0);
   slide.append(still)
  }
  v.oncanplay=v.onseeked=null;
  v.removeAttribute('poster');
  v.dispatchEvent(new Event('restart-cover'));
  cover(v);
  if(!loaded)continue;
  v.removeAttribute('src');v.load();
  if(!showing&&v!==queuedFilm){
   if(t>0)resumeAt.set(v,t);
   continue
  }
  if(t>0){
   v._turnTime=t;
   // Some WebKit builds acknowledge a seek at time zero during decoder startup.
   // Retain the outgoing frame until the new stream reaches the intended time.
   v.oncanplay=()=>{
    v.oncanplay=null;
    const at=Math.min(t,Math.max(0,v.duration-.05));
    let retried=false;
    v.onseeked=()=>{
     if(!retried&&Math.abs(v.currentTime-at)>.4){
      retried=true;
      v.currentTime=at;
      return
     }
     v.onseeked=null;
     delete v._turnTime
    };
    v.currentTime=at
   }
  }
  v.preload='auto';loadFilm(v);
  if(showing&&canRun())run(v,true)
 }
}
tallScreen.addEventListener('change',turnReels);
function rewind(v){
 v.oncanplay=v.onseeked=null;
 delete v._turnTime;
 resumeAt.delete(v);
 $('.turn',v.parentElement)?.remove();
 if(v.readyState>=1&&(v.ended||v.currentTime>0)){
  v.dispatchEvent(new Event('restart-cover'));
  v.currentTime=0
 }
}
function warmNext(){
 const next=heroMovies[(current+1)%heroMovies.length];
 if(next===queuedFilm)return;
 queuedFilm=next;
 next.preload='auto';
 loadFilm(next);
 rewind(next)
}
function clearWarmup(){
 if(starting){
  starting.parentElement.classList.remove('priming');
  run(starting,false)
 }
 starting=null;
 if(queuedFilm)queuedFilm.preload='none';
 queuedFilm=null
}
function tick(now){
 anim=0;
 const film=heroMovies[current];
 if(!canRun()||!onScreen.has(film))return;
 const shot=shots[current];
 let progress=0;
 if(film.ended)progress=1;
 else if(film.error||film.paused){
  fallback+=Math.min(100,now-mark);
  progress=fallback/7000
 }else if(Number.isFinite(film.duration)&&film.duration>0)progress=film.currentTime/film.duration;
 mark=now;
 tabs[shot.slot].style.setProperty('--time',projectProgress(shot,progress));
 if((Number.isFinite(film.duration) && film.duration-film.currentTime<=advanceSeconds) ||
    (fallback>0 && progress>=1-advanceSeconds/7))warmNext();
 // Start just the next decoder before the end. Crossfade moving frames
 // once its cover clears. Keep the normal end/blocked-autoplay fallback.
 const left=(film.duration-film.currentTime)/film.playbackRate;
 const next=shots[(current+1)%shots.length];
 const quick=shot.key===next.key||next.key==='coring';
 if(starting&&(film.seeking||left>.5))clearWarmup();
 if(queuedFilm&&!starting&&!film.paused&&!film.seeking&&left<=(quick ? .15 : .25)){
  starting=queuedFilm;
  // Keep the next surface in the compositor during decoder startup.
  starting.parentElement.classList.add('priming');
  run(starting,true)
 }
 const overlap=starting&&!starting.paused&&!starting.seeking&&starting.readyState>=3&&
    starting.nextElementSibling.classList.contains('revealed')&&
    (left<=(quick ? .08 : .16)||starting.currentTime>=.14);
 if(overlap||progress>=1||film.ended){change(current+1);return}
 anim=requestAnimationFrame(tick)
}
function sync(){
 const ok=canRun();
 const active=heroMovies[current];
 if(!ok||!onScreen.has(active)){clearWarmup();finishFade()}
 if(onScreen.has(active))cover(active);
 for(const v of videos)run(v,ok&&onScreen.has(v)&&!v.hasAttribute('data-hold')&&!v.closest('[hidden]')&&(!v.closest('.puzzle')||v.hasAttribute('data-chosen'))&&(!v.closest('.stage')||v===active||v===starting||v===leaving));
 if(ok&&onScreen.has(active)){
  if(!anim){mark=performance.now();anim=requestAnimationFrame(tick)}
 }
}
// Start nearby videos on the same players used for playback. Chromium may
// discard earlier buffers if too many paused players are opened. Its HTTP
// cache can accept distant clips without opening another player. In WebKit
// a media range request can miss that cache, so keep native preloading there.
{
 const connection=navigator.connection;
 const library=all('main video');
 const useCache=/Chrom(?:ium|e)\//.test(navigator.userAgent) &&
    /^https?:$/.test(location.protocol) && window.fetch && window.AbortController && window.ReadableStream;
 const desktop=useCache&&!phone;
 const attempted=new Set();
 const nearby=new Set();
 let pinnedBytes=0;
 // The rolling queue has no traffic cap. Only pin the first few screens'
 // responses in local blobs. Distant files use the normal HTTP cache.
 const pinBudget=96*1024*1024;
 function prime(v){
  if(!allowed()||!nearby.has(v)||v.hasAttribute('src')||v.closest('[hidden]')||
     v.hasAttribute('data-hold')||!attempted.has(v.dataset.film))return;
  v.preload='auto';
  loadFilm(v)
 }
 // Prime the row ahead of the viewport on the actual player. On jumps,
 // cancel a remote low-priority fetch before requesting the destination.
 let scrollFrame=0,lastY=scrollY,fastUntil=0;
 const visibleSet=new Set();
 const approach=new IntersectionObserver(entries=>{
  for(const {target:v,isIntersecting} of entries){
   if(!isIntersecting){nearby.delete(v);continue}
   nearby.add(v);
   if(desktop)prime(v)
  }
  scheduleNear()
 },{rootMargin:phone?'420px 0px 590px':'1050px 0px 1400px'});
 for(const v of library)approach.observe(v);
 function scheduleNear(){
  if(!scrollFrame&&allowed())scrollFrame=requestAnimationFrame(scanNear)
 }
 function scanNear(){
  scrollFrame=0;
  if(!allowed()||(!started&&!scrollY))return;
  const t=performance.now();
  const quick=t<fastUntil;
  const reach=phone?250:470;
  visibleSet.clear();
  if(quick){
   if(saving&&!nearby.has(saving.v))saving.controller.abort();
   return
  }
  for(const v of nearby){
   if(v.hasAttribute('data-hold')||v.closest('[hidden]')||onScreen.has(v))continue;
   const box=v.getBoundingClientRect();
   if(!box.width||box.bottom<=0&&forward||box.top>=innerHeight&&!forward)continue;
   const distance=forward?box.top-innerHeight:66-box.bottom;
   if(distance>reach)continue;
   if(saving?.v===v&&distance>120)continue;
   visibleSet.add(v)
  }
  for(const v of visibleSet)prepareFrame(v)
 }
 let scrollEnd;
 addEventListener('scroll',()=>{
  const delta=scrollY-lastY;
  if(Math.abs(delta)>innerHeight*.38)fastUntil=performance.now()+115;
  lastY=scrollY;
  if(delta)forward=delta>0;
  scheduleNear();
  clearTimeout(scrollEnd);
  scrollEnd=setTimeout(scheduleNear,135)
 },{passive:true});
 // Prime only the destination for a navigation click, even before the
 // smooth scroll crosses intermediate sections.
 document.addEventListener('click',event=>{
  const hash=event.target.closest('a[href^="#"]')?.hash;
  const target=hash&&document.getElementById(hash.slice(1));
  if(!target||!allowed()||event.ctrlKey||event.metaKey||event.defaultPrevented)return;
  const film=target.id==='top'?heroMovies[current]:$('video:not([data-hold])',target);
  if(!film)return;
  fastUntil=performance.now()+260;
  if(saving&&saving.v!==film)saving.controller.abort();
  prepareFrame(film)
 });
 // Keep the browser cache; drop native video surfaces far from the reader.
 // Only reclaim films that actually played, after a full absence.
 if(phone){
  const lastNear=new WeakMap(),playedHere=new WeakSet();
  document.addEventListener('playing',({target})=>playedHere.add(target),true);
  function trimPlayers(){
   const t=performance.now();
   for(const v of library){
    if(!v.hasAttribute('src')||!playedHere.has(v))continue;
    if(nearby.has(v)||onScreen.has(v)||!v.paused||v.seeking||
       v.hasAttribute('data-hold')||v.closest('.puzzle')&&v.hasAttribute('data-chosen')){
     lastNear.set(v,t);continue
    }
    if(!lastNear.has(v)){lastNear.set(v,t);continue}
    if(t-Math.max(lastNear.get(v),exits.get(v)??t)<waitForReturn||!settled(v))continue;
    attempted.add(v.dataset.film);
    resumeAt.delete(v);
    v.removeAttribute('src');v.preload='none';v.load();
    lastNear.delete(v)
   }
  }
  setInterval(trimPlayers,4000)
 }
 if(desktop){
  // A fast pass can otherwise leave the next trailer competing with the
  // visible section. Only release an incomplete, never-played trailer.
  const banner=new IntersectionObserver(([e])=>{
   if(e.isIntersecting)return;
   const next=heroMovies[(current+1)%heroMovies.length];
   if(next.paused && !next.played.length && next.networkState===next.NETWORK_LOADING &&
      next.hasAttribute('src') && !settled(next)){
    next.removeAttribute('src');next.preload='none';next.load()
   }
  });
  banner.observe($('#top'));
  // After a fast pass, unfinished streams can occupy all connections.
  // Keep finished buffers and never interrupt a visible player or an active seek.
  document.addEventListener('pause',({target:v})=>{
   if(v.tagName!=='VIDEO'||!canRun()||onScreen.has(v)||v.src.startsWith('blob:'))return;
   // Keep the current trailer attached while out of view. Dropping src
   // would reset its first-frame cover when scrolling back to the top.
   if(v.closest('.stage'))return;
   if(v.closest('.puzzle') && v!==$('.puzzle video[data-chosen]'))return;
   if(!v.paused||v.seeking||v.ended||v.hasAttribute('data-hold')||v.networkState!==v.NETWORK_LOADING||settled(v))return;
   if(v.currentTime>0)resumeAt.set(v,v.currentTime);
   v.removeAttribute('src');
   v.preload='none';
   v.load()
  },true)
 }
 async function cacheFilm(v,pin){
  const controller=new AbortController();
  saving={v,controller,last:performance.now()};
  try{
   const key=v.dataset.film;
   if(pin)cover(v);
   const response=await fetch(filmURL(v),{signal:controller.signal,priority:'low'});
   if(response.status!==200||!response.body)return;
   const bytes=Number(response.headers.get('Content-Length'));
   const parts=pin && bytes>0 && bytes+pinnedBytes<=pinBudget?[]:null;
   const reader=response.body.getReader();
   let size=0;
   for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    saving.last=performance.now();
    size+=value.byteLength;
    if(parts && size<=bytes)parts.push(value)
   }
   if(parts && size===bytes && !controller.signal.aborted && !v.hasAttribute('src')){
    pinnedBytes+=bytes;
    readyFiles.set(key,URL.createObjectURL(new Blob(parts,{type:'video/mp4'})))
   }
  }catch{
   // A normal video request is still made when the clip approaches.
  }finally{
   if(!controller.signal.aborted)attempted.add(v.dataset.film);
   saving=null;
   if(desktop)prime(v);
   queue()
  }
 }
 let timer,watchdog,forward=true,y=scrollY,pending=[],started=false,done=false;
 const idle=phone?380:120;
 function allowed(){
  return canPrime()
 }
 function ahead(v){
  const t=v.currentTime,ranges=v.buffered;
  for(let i=0;i<ranges.length;i++)
   if(ranges.start(i)<=t+.05 && ranges.end(i)>=t)return ranges.end(i)-t;
  return 0
 }
 // Some WebKit builds pause a muted loop just after seeking to frame zero.
 // Resume only a visible, previously played loop. Respect explicit pauses.
 document.addEventListener('pause',({target:v})=>{
  if(v.tagName!=='VIDEO'||!v.loop||!v.played.length||v.currentTime>.08)return;
  requestAnimationFrame(()=>{
   if(canRun()&&onScreen.has(v)&&!v.hasAttribute('data-hold')&&!v.closest('[hidden]')&&v.paused&&!v.error)run(v,true)
  })
 },true);
 function foregroundReady(){
  if(queuedFilm && onScreen.has(heroMovies[current]) && (!desktop||queuedFilm.readyState<3))return false;
  for(const v of onScreen){
   if(v.closest('[hidden]') || v.error || v.hasAttribute('data-hold') ||
      (v.closest('.stage') && v!==heroMovies[current]))continue;
   if(v.paused || v.seeking || v.readyState<3 || (!v.played.length&&v.currentTime<(phone ? .65 : .1)))return false;
   // WebKit may report no buffered ranges even at HAVE_ENOUGH_DATA.
   if(v.buffered.length && ahead(v)+.08<Math.min(phone?5:1.5,v.duration-v.currentTime))return false
  }
  return started
 }
 function settled(v){
  if(v.error || v.networkState===v.NETWORK_NO_SOURCE)return true;
  // Respect a browser that suspends a preload after the first few seconds.
  if(v.networkState===v.NETWORK_IDLE && v.readyState>=1)return true;
  if(!v.buffered.length)return v.readyState===4;
  return ahead(v)+.08>=v.duration-v.currentTime
 }
 function chooseNext(){
  const loaded=new Set(videos.filter(v=>v.hasAttribute('src')).map(v=>v.dataset.film));
  const missing=v=>!loaded.has(v.dataset.film)&&!v.hasAttribute('data-hold');
  const atTop=onScreen.has(heroMovies[current]);
  const next=heroMovies[(current+1)%heroMovies.length];
  if(atTop && missing(next)){
   if(!desktop)return [next];
   // Don't make the first project wait behind the next trailer.
   next.preload='auto';loadFilm(next);loaded.add(next.dataset.film)
  }
  const edge=$('#work').offsetHeight,ranked=[],optional=[];
  for(const v of library){
   if(!missing(v))continue;
   if(v.closest('[hidden]')){optional.push(v);continue}
   if(onScreen.has(v))continue;
   const box=v.getBoundingClientRect();
   if(!box.width||!box.height)continue;
   const below=box.top>=innerHeight,above=box.bottom<=edge;
   const distance=below?box.top-innerHeight:above?edge-box.bottom:0;
   // A change of direction or an anchor jump changes the order, not eligibility.
   const reverse=forward?above:below;
   ranked.push({v,score:distance+(reverse?innerHeight*2:0)})
  }
  ranked.sort((a,b)=>a.score-b.score);
  if(!desktop && ranked.length && ranked[0].score<innerHeight*.65){
   const nearest=ranked[0];
   return ranked.filter(row=>row.score<=nearest.score+2).map(row=>row.v)
  }
  // Defer other trailer openings and unselected full runs until the page is ready.
  const unseen=v=>missing(v)&&!attempted.has(v.dataset.film);
  const row=ranked.find(item=>unseen(item.v));
  const extra=row?.v || heroMovies.find(unseen)||optional.find(unseen);
  if(!extra)return [];
  if(!useCache){attempted.add(extra.dataset.film);return [extra]}
  if(!saving)cacheFilm(extra,desktop&&row?.score<4*innerHeight);
  return null
 }
 function prepare(){
  timer=0;
  clearTimeout(watchdog);
  if(done||!allowed()||!started)return;
  // A loop boundary or a short seek may temporarily unset readyState without
  // another progress event. Resume the queue once playback is healthy again.
  watchdog=setTimeout(()=>queue(),850);
  if(saving && performance.now()-saving.last>20000){
   attempted.add(saving.v.dataset.film);
   saving.controller.abort()
  }
  if(!foregroundReady())return;
  pending=pending.filter(v=>v.hasAttribute('src')&&!onScreen.has(v)&&!settled(v));
  if(pending.length)return;
  const next=chooseNext();
  if(next===null)return;
  if(saving && next.length){
   if(next.includes(saving.v))return;
   saving.controller.abort()
  }
  pending=next;
  if(!pending.length){done=true;clearTimeout(watchdog);return}
  for(const v of pending){v.preload='auto';loadFilm(v)}
 }
 function queue(reset=false){
  if(saving && (!allowed()||saving.v.hasAttribute('src')))saving.controller.abort();
  if(done&&reset&&attempted.size)done=false;
  if(done)return;
  if(reset){clearTimeout(timer);timer=0}
  if(!timer && allowed())timer=setTimeout(prepare,reset?idle:100)
 }
 addEventListener('scroll',()=>{
  if(scrollY!==y)forward=scrollY<=0||scrollY>y;
  y=scrollY;queue(true)
 },{passive:true});
 for(const event of ['playing','pause','canplaythrough','progress','suspend','error','stalled'])
  document.addEventListener(event,({target:v})=>{
   if(v.tagName!=='VIDEO')return;
   if(event==='playing')started=true;
   if(event==='stalled'||event==='suspend')pending=pending.filter(item=>item!==v);
   queue(event==='playing')
  },true);
 document.addEventListener('visibilitychange',()=>queue(true));
 addEventListener('resize',()=>queue(true));
 addEventListener('online',()=>queue(true));
 connection?.addEventListener?.('change',()=>queue(true))
}
// Use a shared boundary for the battle comparison and the two-part map.
// A tall stack on a landscape phone is measured against the available screen.
const entrances=new WeakMap(),exits=new WeakMap(),rows=new WeakMap();
const waitForReturn=12000;
let lastScroll=-Infinity;
addEventListener('scroll',()=>{lastScroll=performance.now()},{passive:true});
const presented=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(!e.isIntersecting)continue;
  presented.unobserve(e.target);
  if(canRun())e.target.parentElement.classList.add('entered')
 }
},{rootMargin:'-66px 0px 0px'});
// The sticky project bar never covers the opening reel. Measure its actual
// viewport separately, with one visibility state for all the carousel slides.
const openingView=new IntersectionObserver(([entry])=>{
 const show=entry.isIntersecting && entry.intersectionRatio>=.001;
 if(show===onScreen.has(heroMovies[current]))return;
 for(const v of heroMovies)show?onScreen.add(v):onScreen.delete(v);
 sync()
},{threshold:.001});
const pendingFrame=new WeakMap();
const observer=new IntersectionObserver(entries=>{
 let changed=false;
 for(const e of entries){
  const target=e.target,members=target.tagName==='VIDEO'?[target]:all('video',target);
  const ratio=e.intersectionRect.height/Math.max(1,Math.min(e.boundingClientRect.height,e.rootBounds?.height||innerHeight));
  if(!e.isIntersecting||ratio<=0){
   for(const v of members){
    clearTimeout(entrances.get(v));entrances.delete(v);
    clearTimeout(pendingFrame.get(v));pendingFrame.delete(v);
    if(onScreen.delete(v)){exits.set(v,performance.now());changed=true}
   }
   continue
  }
  for(const v of members){
   if(v.closest('[hidden]')||v.hasAttribute('data-hold'))continue;
   if(!v.closest('.puzzle')&&performance.now()-(exits.get(v)??Infinity)>=waitForReturn){
    restartFilm(v);exits.delete(v)
   }
   if(v.hasAttribute('src')||pendingFrame.has(v)||!canPrime())continue;
   const decode=()=>{
    pendingFrame.delete(v);
    if(canPrime()&&!v.closest('[hidden]')&&!v.hasAttribute('data-hold'))prepareFrame(v)
   };
   if(performance.now()-lastScroll<100)pendingFrame.set(v,setTimeout(decode,40));
   else decode()
  }
  if(ratio<.349){
   for(const v of members){clearTimeout(entrances.get(v));entrances.delete(v)}
   continue
  }
  // Every tile remains at frame zero until its own row comes into view.
  // Keep simultaneous comparisons on the same clock.
  for(const v of members){
   if(onScreen.has(v)||entrances.has(v))continue;
   const start=()=>{
    entrances.delete(v);
    // During a fling WebKit can deliver the next intersection after the
    // delay has elapsed. Recheck the live bounds before starting the clock.
    if(delay){
     const box=target.getBoundingClientRect(),top=phone?78:66;
     const height=Math.min(box.bottom,innerHeight)-Math.max(box.top,top);
     if(!box.height||height<.349*Math.min(box.height,innerHeight-top))return
    }
    exits.delete(v);
    onScreen.add(v);changed=true
   };
   const delay=(rows.get(v)||0)+(performance.now()-lastScroll<100?(phone?75:40):0);
   if(delay)entrances.set(v,setTimeout(()=>{start();sync()},delay));
   else start()
  }
 }
 if(changed)sync()
},{rootMargin:phone?'-78px 0px 0px':'-66px 0px 0px',threshold:[0,.001,.01,.05,.1,.15,.18,.2,.25,.3,.35]});
function watchFilms(){
 for(const credit of all('.lead .credit'))presented.observe(credit);
 openingView.observe($('#top'));
 const groups=new Set();
 for(const v of videos){
  if(v.closest('.stage'))continue;
  groups.add(v.closest('.wide .shot,.puzzle .films,.answers .films')||v);
  artwork.observe(v)
 }
 function stagger(){
  for(const row of all('main .films:not(.puzzle .films,.answers .films)')){
   const count=new Map();
   for(const v of all('video',row)){
    const y=Math.round(v.getBoundingClientRect().top);
    const i=count.get(y)||0;
    rows.set(v,Math.min(i,4)*32);count.set(y,i+1)
   }
  }
 }
 stagger();
 new ResizeObserver(stagger).observe($('main'));
 for(const target of groups)observer.observe(target);
 for(const img of all('img[data-cover]'))artwork.observe(img)
}
function change(i){
 finishFade();
 const previous=shots[current],old=heroMovies[current];
 current=(i+shots.length)%shots.length;fallback=0;
 $('.stage').classList.toggle('cut',previous.file.endsWith('-intro')&&previous.key===shots[current].key);
 const {key,slot}=shots[current];
 $('.now').href='#'+key;
 $('.now strong').textContent=projects[key].name;
 slides.forEach((el,j)=>el.classList.toggle('live',j===current));
 tabs.forEach((tab,j)=>{
  tab.setAttribute('aria-pressed',String(j===slot));
  tab.style.setProperty('--time',slot===j?(paused?1:projectProgress(shots[current],0)):0)
 });
 const v=heroMovies[current];
 if(canRun()&&old!==v&&onScreen.has(old)&&!old.paused){
  leaving=old;
  fadeTimer=setTimeout(finishFade,300)
 }
 if(queuedFilm===v){
  v.parentElement.classList.remove('priming');
  queuedFilm=null;
  starting=null
 }
 else{clearWarmup();rewind(v)}
 sync()
}
function selectProject(slot){
 const chosen=(slot+reel.length)%reel.length;
 change(shots.findIndex(s=>s.slot===chosen))
}
tabs.forEach((b,i)=>{
 let hover;
 function prepare(){
  if(!canRun()||!onScreen.has(heroMovies[current])||i===shots[current].slot||
     navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType))return;
  const v=heroMovies[shots.findIndex(s=>s.slot===i)];
  v.preload='auto';
  loadFilm(v)
 }
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=setTimeout(prepare,90)});
 b.addEventListener('pointerleave',()=>clearTimeout(hover));
 b.addEventListener('focus',prepare);
 b.onclick=()=>{
  if(i===shots[current].slot)location.hash=reel[i];else selectProject(i)
 }
});
document.addEventListener('visibilitychange',sync);
function motionLabel(){
 $('#pause-all').textContent=tr(paused?copy('Resume motion','播放動態'):copy('Pause motion','暫停動態'))
}
function toggle(on=!paused){paused=on;motionLabel();sync()}
$('#pause-all').onclick=()=>toggle();
reduce.onchange=()=>toggle(reduce.matches);
function translate(){
 document.documentElement.lang=lang==='zh'?'zh-Hant':'en';
 for(const el of all('[data-en]'))el.textContent=el.dataset[lang];
 for(const b of all('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===lang));
 $('.links').setAttribute('aria-label',tr(copy('Projects','專案')));
 document.dispatchEvent(new Event('portfolio-language'));
 motionLabel()
}
for(const b of all('[data-lang]'))b.onclick=()=>{
 const ref=all('.lead,.unit,.compact .credit,footer').find(node=>node.getBoundingClientRect().bottom>95);
 const old=ref?.getBoundingClientRect().top;
 lang=b.dataset.lang;translate();
 if(ref&&old<innerHeight)scrollBy({top:ref.getBoundingClientRect().top-old,behavior:'instant'});
 position(true)
};
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing||e.target.matches('input:not([type=range])'))return;
 const k=e.key.toLowerCase();
 if(k==='p')toggle();
 if(e.target.matches('input'))return;
 if(scrollY<innerHeight*.6&&['arrowleft','arrowright'].includes(k)){
  e.preventDefault();selectProject(shots[current].slot+(k==='arrowright'?1:-1))
 }
});
const chapters=all('.chapter'),nav=$('.links');
let active='';
function edges(){
 nav.classList.toggle('more-left',nav.scrollLeft>1);
 nav.classList.toggle('more-right',nav.scrollWidth-nav.clientWidth-nav.scrollLeft>1)
}
nav.addEventListener('scroll',edges,{passive:true});
function position(force=false){
 const section=chapters.filter(x=>x.getBoundingClientRect().top<Math.max(innerHeight*.34,$('#work').offsetHeight+24)).pop()?.id||'';
 if(active===section&&!force)return;active=section;
 for(const a of all('a',nav)){
  if(a.hash==='#'+active){
   a.setAttribute('aria-current','location');
   if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=a.offsetLeft-nav.clientWidth/2+a.clientWidth/2
  }else a.removeAttribute('aria-current')
 }
 if(!section)nav.scrollLeft=0;
 edges()
}
addEventListener('scroll',()=>position(),{passive:true});
new ResizeObserver(()=>position(true)).observe(nav);
translate();selectProject(Math.max(0,reel.indexOf(params.get('project'))));position(true);
// Deep links must settle before observing the top reel or assigning any posters.
if(location.hash){
 addEventListener('DOMContentLoaded',()=>{
  const id=location.hash.slice(1);
  document.getElementById(id)?.scrollIntoView({behavior:'instant'});
  watchFilms()
 },{once:true})
}else{
 watchFilms();
 cover(heroMovies[current])
}

// Blend back to the actual first frame only for measured bright loop cuts.
// Keep every video frame and native loop timing. No second player or timer
// runs when the film is off screen or outside its final fraction of a second.
for(const v of all('main video')){
 const length=({'cj-shot':.13,'implosion-reel':.18,'YT148-lava':.15,'eden-reel':.16,
   'ch-knockback':.14,'YT328':.14,'pv-duels':.12})[v.dataset.film];
 if(!length)continue;
 const still=v.nextElementSibling;
 let scheduled=0;
 function clean(){
  clearTimeout(scheduled);
  cancelAnimationFrame(paint);
  scheduled=paint=0;
  still.style.removeProperty('opacity');
  still.style.removeProperty('transition')
 }
 let paint=0;
 function blend(){
  if(v.paused||!v.loop||v.seeking||!canRun())return clean();
  const left=(v.duration-v.currentTime)/v.playbackRate;
  if(!Number.isFinite(left))return;
  if(left>length+.05){
   clean();
   scheduled=setTimeout(blend,Math.max(10,1000*(left-length-.04)));
   return
  }
  if(still.classList.contains('revealed')&&still.complete&&still.naturalWidth){
   const x=Math.max(0,1-left/length);
   still.style.transition='none';
   still.style.opacity=String(x*x*(3-2*x))
  }
  paint=requestAnimationFrame(blend)
 }
 function plan(){
  clean();
  if(v.poster&&still.src!==v.poster&&still.classList.contains('revealed'))still.src=v.poster;
  blend()
 }
 for(const e of ['playing','seeked','ratechange'])v.addEventListener(e,plan);
 for(const e of ['pause','emptied'])v.addEventListener(e,clean);
 v.addEventListener('seeking',()=>{
  if(v.currentTime>.1)clean()
 })
}

'use strict';
(() => {
 const rate=(v,s)=>{ if(v.playbackRate!==s)v.playbackRate=s };
 const frame=(v,draw)=>{
  let pending=false;
  function loop(){
   pending=false;
   if(v.paused||v.ended)return;
   draw(v.currentTime);
   if(!v.paused&&!v.ended)kick();
  }
  function kick(){if(!pending){pending=true;requestAnimationFrame(loop)}}
  v.addEventListener('playing',kick);
  v.addEventListener('seeked',()=>{if(!v.paused)kick()});
  if(!v.paused)kick()
 };
 // Keep the action clear of the name on tall screens with a single decoder.
 const opener=$('.stage .project-v video');
 const portrait=matchMedia('(max-aspect-ratio:4/5)');
 function compose(t){
  if(!portrait.matches)return;
  const n=t*120;
  // Follow the incoming sword from the right to the middle of the shot.
  const vaultFrame=n-678;
  const meteor=n-1632;
  const ease=x=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)};
  let focus=52;
  if(vaultFrame>=0&&vaultFrame<56){
   focus=phone ? 75-23*ease((vaultFrame-9)/47) : 83-31*vaultFrame/56;
  }
  // Pan with the throw, then show the empty space where the jump attack lands.
  if(meteor>=0 && meteor<518){
   focus=69+4*ease((meteor-24)/65)-43*ease((meteor-155)/60)+22*ease((meteor-232)/120);
  }
  opener.style.setProperty('--focus',focus+'%');
 }
 function refresh(){compose(opener.currentTime)}
 portrait.addEventListener('change',refresh);
 opener.addEventListener('seeked',refresh);
 frame(opener,compose);
 const answers=$('#set-swap .films');
 const pair=all('video',answers);
 const cues=[
  {change:515,start:[75,636],label:copy('Blue','藍光'),move:copy('Parry','彈反'),
   attack:[copy('Close slash','近身斬'),copy('Leaping slash','跳斬')]},
  {change:578,start:[71,654],label:copy('Red','紅光'),move:copy('Exchange','換位'),
   attack:[copy('Thrust','突刺'),copy('Long-range counter','遠距反戳')]}
 ];
 const frames=1120, responses=[138,707];
 const pct=f=>(100*f/frames)+'%';
 const rails=pair.map((v,i)=>{
  const shot=v.parentElement,c=cues[i];
  const tile=document.createElement('div');
  tile.className='response '+(i?'red':'blue');
  shot.before(tile);tile.append(shot);
  const bar=document.createElement('div');
  bar.className='beat';
  bar.innerHTML=c.start.map((a,k)=>'<i style="left:'+pct(a)+';width:'+pct(responses[k]-a)+'"></i>').join('')+
   '<b style="left:'+pct(c.change)+'"></b><span></span>';
  bar.setAttribute('aria-hidden','true');
  const row=document.createElement('div');
  row.className='action';
  row.innerHTML='<div><strong>'+text(c.label)+'</strong>'+text(c.move)+'</div><small>'+text(c.attack[0])+'</small>';
  tile.append(bar,row);
  return {marker:$('span',bar),shot,tile,caption:$('small',row),phase:0}
 });
 function showBeat(i,n){
  const {marker,tile,caption}=rails[i],c=cues[i];
  const phase=Number(n>=c.change);
  if(phase!==rails[i].phase){
   caption.innerHTML=text(c.attack[phase]);
   rails[i].phase=phase
  }
  marker.style.left=pct(n);
  tile.classList.toggle('signal',n>=c.start[phase]&&n<responses[phase]+8)
 }
 function compare(){
  const [blue,red]=pair;
  if(blue.readyState<2||red.readyState<2||blue.paused||red.paused||blue.seeking||red.seeking)return;
  const t=red.currentTime, n=t*120, delta=blue.currentTime-t;
  if(Math.abs(delta)>.068&&Math.abs(delta)<frames/120-.08)blue.currentTime=t;
  // The colored spans show this recording's telegraph-to-response interval.
  const scale=(n>=60&&n<150)||(n>=623&&n<719) ? .55 : 1;
  rate(red,scale);rate(blue,scale);
  showBeat(0,blue.currentTime*120);showBeat(1,n)
 }
 showBeat(0,80);showBeat(1,78);
 frame(pair[1],compare);

 const sceneNames=[
  copy('Sunlit Shrine','晴海神社'),copy('Jade Courtyard','翠池水院'),copy('Maple Bridge','楓橋秋水'),
  copy('Cherry Dusk','櫻映暮湖'),copy('Moonlit Lanterns','月下流燈')
 ];
 const highlights=phoneMedia.highlights;
 const covers=[1365,3484,10837,16572,13407];
 const picks=[1,4,0,3,2];
 const section=$('#set-puzzles'),stage=$('.films',section),movies=all('video',stage);
 const panel=document.createElement('div');
 panel.className='isometric';
 panel.innerHTML='<canvas aria-hidden="true"></canvas>';
 stage.append(panel);
 const map=new RouteMap($('canvas',panel));
 const markup=(name,cls,html)=>{
  const el=document.createElement(name);
  el.className=cls;
  el.innerHTML=html;
  return el
 };
 const mode=markup('div','route-mode','<button>'+text('Highlights','精選')+'</button><button>'+text('Full run','全程')+'</button>');
 const heading=markup('div','route-head','');
 section.prepend(heading);
 heading.append($('h3',section),mode);
 const playhead=markup('div','playhead','<div class="scale"><div class="ticks"></div><input type="range" min="0" step="0.01" value="0"></div>'+
  '<div class="route-status"><b></b><span class="step"></span><time></time></div>');
 const tiles=markup('div','level-picks',movies.map((v,i)=>'<button data-level="'+(i+1)+'" aria-pressed="false">'+
  '<img data-cover="'+thumbURL(v.dataset.film)+'" alt=""><span>'+text(sceneNames[i])+'</span></button>').join(''));
 section.append(playhead,tiles);
 for(const img of all('img',tiles))artwork.observe(img);
 const names=all('button',tiles),buttons=all('button',mode),range=$('input',playhead),ticks=$('.ticks',playhead);
 const status=$('.step',playhead),clock=$('time',playhead),title=$('b',playhead);
 let selected=-1, full=false, currentStep=-1, lastClock='',drag=false;
 const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 const showMode=()=>buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===Number(full))));
 const pending=new Map();
 function paint(t){
  const L=routes[selected];
  t=Math.min(Math.max(0,t),L.T);
  map.draw(t);
  if(!drag)range.value=t;
  playhead.style.setProperty('--at',100*t/L.T+'%');
  const step=Math.max(0,L.steps.findLastIndex(item=>item.t<=t));
  if(currentStep!==step){
   currentStep=step;
   status.innerHTML=text(L.steps[step].name)
  }
  const next=mmss(t)+' / '+mmss(L.T);
  if(next!==lastClock){clock.textContent=lastClock=next}
 }
 // Seek the next clip while it is hidden. Keep the outgoing frame, map and
 // clock together until the destination has decoded the requested shot.
 let waiting=null, prepared=-1;
 const following=()=>full?(selected+1)%movies.length:picks[(picks.indexOf(selected)+1)%picks.length];
 const startAt=i=>full?0:highlights[i][0];
 // Highlight files begin at time zero. The map, cues and slider always use level time.
 const levelTime=v=>v.currentTime+Number(v.dataset.offset||0);
 function selectFile(i){
  const v=movies[i],pick=phone&&!full?String(i+1):'';
  if((v.dataset.pick||'')===pick)return;
  if(v.hasAttribute('src')&&i===selected&&v.readyState>=2&&!v.seeking)
   holdFrame(v,v.parentElement,true);
  v.dataset.pick=pick;
  v.dataset.offset=pick?highlights[i][0]:0;
  pending.delete(v);
  if(v.hasAttribute('src')){
   v.src=filmURL(v);
   v.load()
  }
 }
 function jump(v,t){
  if(v.readyState===0){pending.set(v,t);return}
  pending.delete(v);
  if(Math.abs(levelTime(v)-t)>.003 || v.ended)v.currentTime=Math.max(0,t-Number(v.dataset.offset||0))
 }
 function prepare(i,anchor){
  const v=movies[i];
  v.preload='auto';
  selectFile(i);
  loadFilm(v);jump(v,anchor)
 }
 function holdFrame(source,destination,untilReady=false){
  if(reduce.matches)return;
  const still=document.createElement('canvas');
  still.className='route-fade';still.setAttribute('aria-hidden','true');
  still.width=source.videoWidth||source.width;
  still.height=source.videoHeight||source.height;
  if(!still.width||!still.height)return;
  const ctx=still.getContext('2d');
  if(source===map.canvas){
   ctx.fillStyle='#101a25';ctx.fillRect(0,0,still.width,still.height)
  }
  ctx.drawImage(source,0,0);
  destination.append(still);
  function releaseStill(){
   const fade=still.animate([{opacity:1},{opacity:0}],{delay:42,duration:175,fill:'both',easing:'ease-in-out'});
   fade.onfinish=()=>still.remove()
  }
  if(untilReady)source.addEventListener('loadeddata',releaseStill,{once:true});
  else releaseStill()
 }
 function show(i,anchor){
  const v=movies[i],L=routes[i],previous=movies[selected];
  if(previous&&previous!==v&&previous.readyState>=2&&!previous.seeking){
   holdFrame(previous,v.parentElement);
   holdFrame(map.canvas,panel)
  }
  selected=i;currentStep=-1;prepared=-1;
  names.forEach((button,k)=>{
   button.setAttribute('aria-pressed',String(i===k));
   movies[k].removeAttribute('data-hold');
   movies[k].toggleAttribute('data-chosen',i===k);
   movies[k].parentElement.hidden=i!==k
  });
  title.innerHTML=text(sceneNames[i]);
  map.set(L);
  range.max=L.T;range.setAttribute('aria-label',tr(sceneNames[i]));
  ticks.innerHTML=L.steps.slice(1).map(s=>'<i style="left:'+100*s.t/L.T+'%"></i>').join('');
  showMode();paint(v.readyState===0?covers[i]/120:anchor);sync()
 }
 function present(){
  if(!waiting)return;
  const {i,anchor}=waiting,v=movies[i];
  if(v.seeking||v.readyState<2||pending.has(v)||Math.abs(levelTime(v)-anchor)>.04)return;
  waiting=null;
  show(i,anchor)
 }
 function choose(i){
  const anchor=startAt(i),v=movies[i];
  waiting=null;
  if(i===selected||selected===-1){
   selectFile(i);jump(v,anchor);show(i,anchor);return
  }
  waiting={i,anchor};
  const previous=movies[selected];
  previous.setAttribute('data-hold','');
  previous.pause();
  prepare(i,anchor);present()
 }
 movies.forEach((v,i)=>{
  v.loop=false;
  v.addEventListener('loadedmetadata',()=>{
   if(pending.has(v))jump(v,pending.get(v))
  });
  for(const event of ['seeked','loadeddata','canplay']){
   v.addEventListener(event,()=>{
    if(waiting?.i===i)present();
    if(i===selected&&!v.seeking&&!pending.has(v))paint(levelTime(v))
   })
  }
  v.addEventListener('ended',()=>{
   if(i===selected&&!waiting&&!drag&&canRun())choose(following())
  });
  frame(v,t=>{
   if(i!==selected||v.seeking||drag||waiting||pending.has(v))return;
   t=levelTime(v);
   const end=full?routes[i].T:highlights[i][1];
   if(t>=end-2.5&&prepared===-1){
    prepared=following();
    prepare(prepared,startAt(prepared))
   }
   if(!full&&t>=end)choose(following());else paint(t)
  });
  names[i].onclick=()=>choose(i)
 });
 buttons.forEach((b,i)=>b.onclick=()=>{
  full=Boolean(i);
  choose(selected);
  if(paused)loadFilm(movies[selected])
 });
 range.addEventListener('pointerdown',()=>{drag=true});
 const release=()=>{drag=false};
 for(const e of ['pointerup','pointercancel','blur','change'])range.addEventListener(e,release);
 range.oninput=()=>{
  full=true;prepared=-1;showMode();
  const t=Math.min(+range.value,routes[selected].T-.03),v=movies[selected];
  waiting=null;v.removeAttribute('data-hold');
  selectFile(selected);loadFilm(v);jump(v,t);paint(t);sync()
 };
 document.addEventListener('portfolio-language',()=>{
  if(selected>=0)range.setAttribute('aria-label',tr(sceneNames[selected]))
 });
 const query=Number(params.get('level'))-1;
 full=params.get('run')==='full';
 choose(movies[query]?query:1);
})();

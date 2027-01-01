'use strict';
(() => {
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
 // Source edit points use a 120 Hz clock, including the 60 fps phone cut.
 framePortrait($('.stage .project-v video'),t=>{
  const n=Math.round(t*120);
  if(n<384)return 40;
  if(n<678)return 54-4.5*pan(n,458,616);
  // Vault. Let the incoming sword enter from the right, then follow the dodge.
  if(n<998)return phone?61.6-11.6*pan(n,690,738):71-21*pan(n,686,738);
  if(n<1214)return 58+2*pan(n,1080,1140)-4*pan(n,1140,1204);
  // Grab. Follow the exchange and the charged strike through the boss.
  if(n<1632)return 57.5-4*pan(n,1238,1300)-8*pan(n,1300,1340)
    -4*pan(n,1380,1470)+15*pan(n,1554,1634);
  // Meteor. Catch the throw, the teleport and the missed jump slash.
  if(n<2150)return (phone?61:59.5)+3*pan(n,1668,1730)
    -(phone?24.5:25)*pan(n,1786,1820)+6*pan(n,1870,1952)+4.5*pan(n,2010,2076);
  // The island switch, then the dissolve between the lake and the lanterns.
  if(n<2598)return 41+9*pan(n,2190,2236)+6*pan(n,2430,2510)-6*pan(n,2510,2586);
  return 55-11*pan(n,2754,2826)-7*pan(n,2826,3050)
 });
 const answers=$('#set-swap .films');
 const pair=all('video',answers);
 const cues=[
  {change:515,start:[75,636],response:[138,707],label:copy('Blue','藍光'),move:copy('Parry','彈反'),
   attack:[copy('Close slash','近身斬'),copy('Leaping slash','跳斬')]},
  {change:578,start:[71,672],response:[138,733],label:copy('Red','紅光'),move:copy('Exchange','換位'),
   attack:[copy('Thrust','突刺'),copy('Grab','抓技')]}
 ];
 const frames=1120;
 const pct=f=>(100*f/frames)+'%';
 const rails=pair.map((v,i)=>{
  const shot=v.parentElement,c=cues[i];
  const tile=document.createElement('div');
  tile.className='response '+(i?'red':'blue');
  shot.before(tile);tile.append(shot);
  const bar=document.createElement('div');
  bar.className='beat';
  bar.innerHTML=c.start.map((a,k)=>'<i style="left:'+pct(a)+';width:'+pct(c.response[k]-a)+'"></i>').join('')+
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
  tile.classList.toggle('signal',n>=c.start[phase]&&n<c.response[phase]+8)
 }
 function compare(){
  const [blue,red]=pair;
  if(blue.readyState<2||red.readyState<2||blue.paused||red.paused||blue.seeking||red.seeking)return;
  const t=red.currentTime, n=t*120, delta=blue.currentTime-t;
  if(Math.abs(delta)>.068&&Math.abs(delta)<frames/120-.08)blue.currentTime=t;
  // The colored spans show this recording's telegraph-to-response interval.
  showBeat(0,blue.currentTime*120);showBeat(1,n)
 }
 showBeat(0,0);showBeat(1,0);
 frame(pair[1],compare);

 const sceneNames=[
  copy('Sunlit Shrine','晴海神社'),copy('Jade Courtyard','翠池水院'),copy('Maple Bridge','楓橋秋水'),
  copy('Cherry Dusk','櫻映暮湖'),copy('Moonlit Lanterns','月下流燈')
 ];
 const highlights=phoneMedia.highlights;
 const picks=phoneMedia.highlightOrder.map(n=>n-1);
 const section=$('#set-puzzles'),stage=$('.films',section),movies=all('video',stage);
 const recap=movies.pop();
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
 // One continuous reel with a native loop. No source changes or long-file
 // seeks between shots. Only the map, captions and slider use level time.
 let cursor=0;
 const chapters=picks.map(i=>{
  const [start,end]=highlights[i],at=cursor;
  cursor=Math.round((cursor+end-start)*120)/120;
  return {i,at,offset:start-at}
 });
 let activeFilm=null,prepared=-1;
 function label(i){
  if(i===selected)return;
  selected=i;currentStep=-1;
  names.forEach((button,k)=>button.setAttribute('aria-pressed',String(i===k)));
  title.innerHTML=text(sceneNames[i]);
  map.set(routes[i]);
  range.max=routes[i].T;
  range.setAttribute('aria-label',tr(sceneNames[i]));
  ticks.innerHTML=routes[i].steps.slice(1).map(s=>'<i style="left:'+100*s.t/routes[i].T+'%"></i>').join('');
 }
 function draw(v){
  if(v!==activeFilm||drag||v.seeking||v.readyState<2||pending.has(v))return;
  const t=v.currentTime;
  if(v===recap){
   const shot=chapters.findLast(c=>c.at<=t) || chapters[0];
   label(shot.i);
   paint(t+shot.offset);
   return
  }
  paint(t);
  // Preload a full recording only when the visitor is watching the full run.
  if(!v.paused && prepared<0 && t>=routes[selected].T-3){
   prepared=(selected+1)%movies.length;
   const next=movies[prepared];
   next.preload='auto';loadFilm(next);jump(next,0)
  }
 }
 function jump(v,t){
  if(v.readyState===0){pending.set(v,t);return}
  pending.delete(v);
  if(Math.abs(v.currentTime-t)>.003||v.ended)v.currentTime=t
 }
 function choose(i,at=0){
  const v=full?movies[i]:recap;
  const seek=full?at:chapters.find(c=>c.i===i).at;
  if(v===recap)chooseEntry(v,seek?'pv-highlights-'+(i+1):'pv-highlights');
  prepared=-1;
  if(v!==activeFilm){
   if(activeFilm)activeFilm.pause();
   activeFilm=v;
   for(const m of [...movies,recap]){
    m.toggleAttribute('data-chosen',m===v);
    m.parentElement.hidden=m!==v
   }
  }
  label(i);showMode();
  jump(v,seek);
  paint(full?at:highlights[i][0]);
  if(paused && v.readyState===0 && onScreen.has(v))loadFilm(v);
  sync()
 }
 for(const v of [...movies,recap]){
  v.loop=v===recap;
  v.addEventListener('loadedmetadata',()=>{
   if(pending.has(v))jump(v,pending.get(v))
  });
  for(const event of ['seeked','loadeddata','canplay'])v.addEventListener(event,()=>draw(v));
  v.addEventListener('ended',()=>{
   if(v===activeFilm && full && !drag && canRun())choose((selected+1)%movies.length)
  });
  // Redrawing the route and slider on every display refresh can stall
  // high-frame-rate video. Sample the overlay only, using the media clock.
  // Seek and chapter changes still repaint immediately.
  let lastTick=-1;
  frame(v,t=>{
   const tick=Math.floor(t*30);
   if(lastTick===tick)return;
   lastTick=tick;
   draw(v)
  })
 }
 names.forEach((b,i)=>b.onclick=()=>choose(i));
 buttons.forEach((b,i)=>b.onclick=()=>{full=Boolean(i);choose(selected)});
 range.addEventListener('pointerdown',()=>{drag=true});
 const release=()=>{drag=false};
 for(const e of ['pointerup','pointercancel','blur','change'])range.addEventListener(e,release);
 range.oninput=()=>{
  const t=Math.min(+range.value,routes[selected].T-.03);
  full=true;
  choose(selected,t)
 };
 document.addEventListener('portfolio-language',()=>{
  if(selected>=0)range.setAttribute('aria-label',tr(sceneNames[selected]))
 });
 const query=Number(params.get('level'))-1;
 full=params.get('run')==='full';
 choose(movies[query]?query:picks[0]);
})();

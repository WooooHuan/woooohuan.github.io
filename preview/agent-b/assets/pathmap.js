'use strict';
// Isometric tile projection adapted from tools/website/src/plan.js.
const Iso = {
  x: (x, z) => (x + z) * Math.SQRT1_2, y: (x, z, y = 0) => (x - z) * Math.SQRT1_2 * .72 - y * .8,                        // 公尺 → 畫面單位
  /* 地磚一列一列展開成格子，由遠到近排好。樓梯也算一格，多帶一個往上的方向 */
  cells(floor, stairs = []) {
    const H = new Map(), L = [], k = (x, z) => x + ',' + z; for (const [x, z, y, d, rise=1] of stairs) { H.set(k(x, z), y); L.push([x, z, y, d, rise]) } const up = new Set(H.keys());
    for (const [z, a, b, h = 0] of floor) for (let x = a; x <= b; x++) { if (up.has(k(x, z))) continue; H.set(k(x, z), h); L.push([x, z, h]) } L.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]));
    let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (const [x, z, h] of L) { a = Math.min(a, Iso.x(x, z)); b = Math.max(b, Iso.x(x + 1, z + 1)); c = Math.min(c, Iso.y(x, z + 1, h)); e = Math.max(e, Iso.y(x + 1, z, h)) } return { L, box: [a, b, c, e], lo: Math.min(...H.values()), at: (x, z) => H.get(k(x, z)) };
  },
  /* 畫第 i 到 j 格：先畫看得到的兩面牆，再畫地面和邊線，近的蓋住遠的 */
  paint(g, X, Y, { L, lo, at }, i = 0, j = L.length, fine = true) {
    const quad = (P, c) => { g.beginPath(); P.forEach(([x, z, y], n) => g[n ? 'lineTo' : 'moveTo'](X(x, z), Y(x, z, y))); g.closePath(); g.fillStyle = c; g.fill() }, low = lo - 1.7, line = 'rgba(178,204,224,.5)'; g.lineWidth = fine ? 1 : .8; g.lineCap = 'round';
    for (; i < j; i++) {
      const [x, z, y, d, rise=1] = L[i], q = [0, 1, 2, 3].map(n => d == null ? y : y + rise * [[0, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 0], [1, 0, 0, 1]][d][n]), [a, b, c, e] = q, S = at(x, z - 1), E = at(x + 1, z), h = y - lo, k = fine && (x + z) & 1;   // 四角：西南、東南、東北、西北
      if (S == null || S < Math.max(a, b)) quad([[x, z, a], [x + 1, z, b], [x + 1, z, S ?? low], [x, z, S ?? low]], '#18212a'); if (E == null || E < Math.max(b, c)) quad([[x + 1, z, b], [x + 1, z + 1, c], [x + 1, z + 1, E ?? low], [x + 1, z, E ?? low]], '#131b23');
      const t = d == null ? 0 : 7, C = `rgb(${41 - 3 * k + 9 * h + t},${56 - 4 * k + 10 * h + t},${69 - 4 * k + 11 * h + t})`; quad([[x, z, a], [x + 1, z, b], [x + 1, z + 1, c], [x, z + 1, e]], C); if (!fine) { g.strokeStyle = C; g.stroke() } if (d != null) continue;
      g.strokeStyle = line; g.beginPath(); const N = at(x, z + 1), W = at(x - 1, z), m = (o, x0, z0, x1, z1) => { if (o != null && o >= y) return; g.moveTo(X(x0, z0), Y(x0, z0, y)); g.lineTo(X(x1, z1), Y(x1, z1, y)) }; m(S, x, z, x + 1, z); m(E, x + 1, z, x + 1, z + 1); m(N, x, z + 1, x + 1, z + 1); m(W, x, z, x, z + 1); g.stroke();
    }
  },
};

// Player paths are reconstructed in level coordinates. Gates & plates use capture time.
class RouteMap {
 constructor(canvas){
  this.canvas=canvas;
  this.bg=document.createElement('canvas');
  this.watch=new ResizeObserver(()=>this.fit());
  this.watch.observe(canvas);
 }
 set(level){
  this.level=level;
  this.heights=new Map(level.heights.map(([x,z,h])=>[Math.floor(x)+","+Math.floor(z),h]));
  this.ground=Iso.cells(level.floor,level.stairs);
  this.points=Array.from({length:level.path.length/2},(_,i)=>[level.path[2*i]/100,level.path[2*i+1]/100]);
  this.cuts=new Map(level.cuts.map(x=>[Math.ceil(x/2),x/2]));
  this.t=0;this.fit()
 }
 fit(){
  if(!this.level)return;
  const W=this.canvas.clientWidth,H=this.canvas.clientHeight;
  if(!W||!H)return;
  const [l,r,u,b]=this.ground.box,dpr=Math.min(2,devicePixelRatio||1);
  this.d=dpr;
  this.canvas.width=this.bg.width=Math.round(W*dpr);
  this.canvas.height=this.bg.height=Math.round(H*dpr);
  const s=this.s=Math.min((W-28)/(r-l),(H-36)/(b-u+3));
  this.X=(x,z)=>W/2+(Iso.x(x,z)-(l+r)/2)*s;
  this.Y=(x,z,y=0)=>H/2+(Iso.y(x,z,y)-(u+b)/2)*s;
  const g=this.bg.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  g.lineJoin='round';
  Iso.paint(g,this.X,this.Y,this.ground);
  this.xy=this.points.map(p=>this.screen(...p));
  this.draw(this.t);
 }
 screen(x,z,h=0){
  const ix=Math.floor(x),iz=Math.floor(z),get=this.ground.at;
  const y=this.heights.get(ix+","+iz)??get(ix,iz)??get(ix-1,iz)??get(ix,iz-1)??get(ix+1,iz)??get(ix,iz+1)??0;
  return [this.X(x,z),this.Y(x,z,y+h)]
 }
 player(t){
  const f=Math.min(Math.max(0,t*15),this.points.length-1),i=Math.floor(f),cut=this.cuts.get(i+1);
  const t1=cut==null?f-i:+(f>=cut);
  const a=this.points[i],b=this.points[i+1]||a;
  return [a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1]
 }
 draw(t){
  this.t=t;
  if(!this.xy||!this.canvas.width)return;
  const g=this.canvas.getContext('2d'),L=this.level,s=this.s;
  g.resetTransform();g.clearRect(0,0,this.canvas.width,this.canvas.height);
  g.drawImage(this.bg,0,0);g.setTransform(this.d,0,0,this.d,0,0);
  g.lineJoin=g.lineCap='round';
  const stroke=(pts,c,w=1,fill=null)=>{
   g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   g.strokeStyle=c;g.lineWidth=w;g.stroke()
  };
  const dot=(x,y,rx,ry,c,edge)=>{
   g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);
   if(c){g.fillStyle=c;g.fill()}
   if(edge){g.strokeStyle=edge;g.lineWidth=1;g.stroke()}
  };
  const glow=(x,y,r,color)=>{
   const halo=g.createRadialGradient(x,y,0,x,y,r);
   halo.addColorStop(0,color+'bd');halo.addColorStop(1,color+'00');
   g.fillStyle=halo;g.fillRect(x-r,y-r,r*2,r*2)
  };
  const ring=(x,y,age)=>{
   if(age<0||age>.6)return;
   g.globalAlpha=1-age/.6;
   const radius=6+age*24;
   dot(x,y,radius,radius*.65,null,'#ffdc87');
   g.globalAlpha=1
  };
  const diamond=(p,r,edge,fill)=>{
   const [x,y]=p,a=Math.max(3,r*s*Math.SQRT2),b=a*.72;
   stroke([[x-a,y],[x,y-b],[x+a,y],[x,y+b],[x-a,y]],edge,1,fill)
  };
  for(const [x,z] of L.goal){
   const p=this.screen(x,z);
   diamond(p,1.6,'#c5d8f0','#253547');diamond(p,.8,'#c5d8f0',t>=L.end?'#e8efff':null)
  }
  for(const [x,z,times] of L.plates){
   const live=times.filter(at=>t>=at);
   const down=live.length%2;
   const p=this.screen(x,z);
   diamond(p,1,down?'#ffe5a5':'#abbfd8',down?'#d6a552':'#43576b');
   if(down)ring(...p,t-live.at(-1))
  }
  for(const [i,[x,z,first]] of L.levers.entries()){
   const hits=(L.leverTimes?.[i]||[first]).filter(f=>f<=t),at=hits.at(-1)??-10;
   const [a,b]=this.screen(x,z),k=hits.length%2?1:-1;
   stroke([[a,b],[a+k*3,b-6]],'#e5f2ff',1.7);ring(a,b,t-at)
  }
  for(const [x,z,yaw,events,w] of L.gates){
   const ev=events.findLast(e=>e[0]<=t);
   const f=ev?Math.min(1,(t-ev[0])/.38):1;
   const open=ev?.[1]?f:1-f;
   const [a,b]=this.screen(x,z),h=Math.max(s*2.1,5),q=Math.max(3.5,w*s*.707);
   const p=(n,z)=>[a+q*n,b+(yaw?-.72:.72)*q*n-z];
   for(const k of [-1,1]){
    if(open<1)stroke([p(k,0),p(k*open,0),p(k*open,h),p(k,h)],'#b2cde190',.85,'#acc6db75');
    stroke([p(k,0),p(k,h+1)],'#c0d5e7',1.35)
   }
   stroke([p(-1,h+1),p(1,h+1)],open>.5?'#98b4ce':'#bed6e7',1.15)
  }
  for(const [x,z,on] of L.lanterns){
   const [a,b]=this.screen(x,z);
   if(t>=on)glow(a,b-4,12,'#ffc162');
   stroke([[a,b],[a,b-4]],'#b1c9dd',1.4);
   dot(a,b-5,2,2.5,t>=on?'#fff0bd':'#51657c','#cff0ff')
  }
  const n=Math.min(this.xy.length-1,Math.floor(t*15)),me=this.screen(...this.player(t));
  g.beginPath();
  for(let i=0;i<=n;i++)g[!i||this.cuts.has(i)?'moveTo':'lineTo'](...this.xy[i]);
  if(!this.cuts.has(n+1))g.lineTo(...me);
  g.strokeStyle='#bcddf4be';g.lineWidth=1.55;g.stroke();
  g.setLineDash([2,4]);
  for(const [i,f] of this.cuts){
   if(f>t*15||!this.xy[i]||!this.xy[i-1])continue;
   stroke([this.xy[i-1],this.xy[i]],'#ffd47dc9',1.5)
  }
  g.setLineDash([]);
  for(const stone of L.stones){
   let [x,z]=stone,age=1;
   for(let i=2;i<stone.length&&t>=stone[i];i+=3){
    x=stone[i+1];z=stone[i+2];age=t-stone[i]
   }
   const [a,b]=this.screen(x,z);
   dot(a,b,5,2.8,'#09121b99');dot(a,b-4,4.4,5.5,'#859fb3','#d7e5f6');ring(a,b,age)
  }
  const [x,y]=me;
  dot(x,y,5.5,3,'#090f19a0');stroke([[x,y-3],[x,y-10]],'#0a1421',8.5);
  stroke([[x,y-3],[x,y-10]],'#fff',5.7);
  const j=L.ball.findLastIndex(b=>b[0]<=t),e=L.ball[j];
  let fx=x+7,fy=y-12;
  if(e){
   const age=t-e[0],kind=e[1],throwing=kind==='throw',target=throwing?e:L.ball[j-1];
   if(target?.[1]==='throw'&&(throwing||kind==='back')){
    const [a,b]=this.screen(target[2],target[3],1);
    const u=throwing?Math.min(1,age/.235):Math.max(0,1-age/.19);
    fx+=(a-fx)*u;fy+=(b-fy)*u;
    if(u>.05){g.setLineDash([1,3]);stroke([me,[fx,fy]],'#ffdf93b3');g.setLineDash([])}
   }
   if(kind==='swap'||kind==='go')ring(x,y,age)
  }
  glow(fx,fy,10,'#ffbd38');dot(fx,fy,2.9,2.9,'#ffe08b')
 }
}

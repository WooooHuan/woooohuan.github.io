'use strict';
const copy=(en,zh)=>({en,zh});
const group=(id,en,zh,layout,...clips)=>({id,title:copy(en,zh),layout,clips});
const developmentFootage=copy('Development footage','開發中畫面');
const projects={
 'project-v':{
  name:'Project V',footageNote:developmentFootage,studio:copy('Solo development','獨立開發'),
  role:copy('Direction, programming & technical art','遊戲統籌、程式、技術美術'),
  feature:'pv-duels',opening:['pv-opening'],
  groups:[
   group('swap','Reading the boss','首領破招','answers','pv-blue','pv-red'),
   group('puzzles','Puzzle routes','解謎路線','puzzle','pv-puzzle1','pv-puzzle2','pv-puzzle3','pv-puzzle4','pv-puzzle5','pv-highlights')
  ]
 },
 capsule:{
  name:'Capsule Heroes',studio:'Endless Clouds',
  role:copy('Game direction, programming & technical art','遊戲總監、程式、技術美術'),
  feature:'YT322-teaser',opening:['capsule-home'],
  groups:[
   group('modes','Territory, Grab & Survival','搶地、爭奪與生存戰','three','ch-territory','ch-grab-079','ch-survival-080'),
   group('counters','Special Mechanics','遊戲特殊機制','pair','ch-reflect','ch-knockback'),
   group('bots','Bot movement & combat','AI Bot 走位與交鋒','wide bot','ch-bot-skill','ch-bot-flank')
  ]
 },
 treeverse:{
  name:'Treeverse',studio:'Endless Clouds',
  role:copy('Combat design, programming & technical art','戰鬥設計、程式、技術美術'),
  feature:'YT324-teaser',opening:['treeverse-intro','YT324-teaser'],
  groups:[
   group('weapons','Greatsword slams, shield rushes & retreating shots','大劍震地、劍盾突進與後躍射擊','three weapons','tv-greatsword','tv-shield','tv-bow'),
   group('encounters','Boss encounter tests','首領戰測試','three','tv-solon','tv-wolf','tv-field'),
   group('timing','From timeline to impact','從技能時間軸到命中判定','timing','editor','boss-warning')
  ]
 },
 coring:{
  name:'Coring',footageNote:developmentFootage,studio:'Kindcore Games',
  role:copy('Technical Artist','技術美術'),
  feature:'coring-teaser',
  groups:[
   group('effects','Lens effects & area reveals','鏡頭特效與範圍顯示','pair','lens-172','YT141-reveals'),
   group('traces','Screen glitch, afterimages & material transitions','全螢幕故障、殘影與材質轉換','three','YT188-all','afterimage','materials-032')
  ]
 },
 eden:{
  name:'Soul of Eden',studio:'Rayark',
  role:copy('UI animation programming & technical art','介面動態程式、技術美術'),
  feature:'eden-reel',opening:['eden-intro','eden-reel'],
  groups:[group('cards','Interface motion','介面動態','handheld screens','YT330-lobby','YT328','YT329-deck','YT333-up','YT336-flip')]
 },
 implosion:{
  name:'Implosion',studio:'Rayark',
  role:copy('Combat\u00a0design, level\u00a0design, technical\u00a0art & VFX','戰鬥設計、關卡設計、技術美術、視覺特效'),
  feature:'implosion-reel',opening:['implosion-home'],
  groups:[
   group('cinema','Cinematics & boss entrances','過場與首領登場','cinema','cj-shot','G520','G517'),
   group('destruction','Destruction & lighting','場景物理破壞與燈光','breaks','G513','G518','G519','G507'),
   group('levels','Planning the encounter','關卡動線與敵人配置','pair','YT148-hall','YT148-lava')
  ]
 },
 gravidot:{
  name:'Gravidot',studio:copy('One-button gravity puzzle game','一鍵操作，重力變化解謎遊戲'),
  role:copy('Solo development · Design, programming & art','獨立製作 · 設計、程式、美術'),
  groups:[group('gravity','The level explains its own rule.','規則由關卡自己說明。','gravity','gd-jump','gd-route','gd-reverse','gd-portal')]
 },
 prototypes:{
  name:'Prototype',
  role:copy('Game design & programming','遊戲設計、程式'),
  groups:[
   group('arcade','Brick breaker variant','打磚塊變體','solo','YT168-pong'),
   group('project-t','Project T · Boss battle','Project T · 首領戰','solo','YT201-proto'),
   group('portrait-games','Vertical shooters, Pong & idle combat','直式射擊、球拍對戰與放置戰鬥','handheld','G528','G537','G540','G535','G531'),
   group('arena-modes','Capsule Heroes · Occupy & Raid','Capsule Heroes · 佔領與討伐','pair','YT067-arena','YT068-arena'),
   group('climb','Tower climb','攀塔','solo','climb'),
   group('tower','Tower defense','塔防路線','solo','G527'),
   group('shooter','Shooter Game · Stages & boss patterns','Shooter Game · 關卡與首領招式','shooter','YT209-proto','G541','G532','G545','G536')
  ]
 }
};
const order=Object.keys(projects);
const reel=order.filter(key=>projects[key].feature);
const speed={'materials-032':1.2,'YT188-all':1.9,'G519':1.18,'YT148-hall':1.1,'YT148-lava':1.1};

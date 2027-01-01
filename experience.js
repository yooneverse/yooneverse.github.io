/* Aggregate reads affect order only; project scenes follow native scrolling. */
(()=>{
 'use strict';
 const q=s=>document.querySelector(s),clamp=n=>Math.min(1,Math.max(0,n));
 const readJSON=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
 const saveJSON=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
 try{localStorage.removeItem('portfolio:last-read');localStorage.removeItem('portfolio:sort');localStorage.removeItem('portfolio:sort:v22')}catch{}
 const API='https://countapi.mileshilliard.com/api/v1/',prefix='yooneverse_portfolio_read_v1_';
 let counts=null,pending=null,loading=false,engaged=false,lastAttempt=0;
 for(const event of ['pointerdown','pointermove','focusin'])tiles.addEventListener(event,()=>{engaged=true},{passive:true});
 const sorted=list=>counts?[...list].sort((a,b)=>counts[projects[b].key]-counts[projects[a].key]||order.indexOf(a)-order.indexOf(b)):[...list];
 window.portfolioReads={rank:sorted};
 async function request(action,key){
  const control=new AbortController(),timeout=setTimeout(()=>control.abort(),4500);
  try{
   const res=await fetch(API+action+'/'+prefix+key,{signal:control.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
   if(action==='get'&&res.status===404)return 0;
   if(!res.ok)throw Error('Unavailable');
   const n=Number((await res.json()).value);
   if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid aggregate');
   return n;
  }finally{clearTimeout(timeout)}
 }
 function apply(force=false){
  if(document.body.classList.contains('in-case')||!pending)return;
  const r=q('#work').getBoundingClientRect();
  if(!force&&r.top<innerHeight&&r.bottom>0&&engaged)return;
  counts=pending;pending=null;
  const focused=document.activeElement;
  for(const i of sorted(order)){
   const tile=tiles.querySelector('[data-index="'+i+'"]');if(tile)tiles.append(tile);
  }
  filter(category);
  if(focused?.classList.contains('tile'))focused.focus({preventScroll:true});
 }
 async function loadCounts(){
  if(loading)return;
  loading=true;lastAttempt=Date.now();
  try{
   const values=await Promise.all(projects.map(p=>request('get',p.key)));
   pending=Object.fromEntries(projects.map((p,i)=>[p.key,values[i]]));apply();
  }catch{}finally{loading=false}
 }
 loadCounts();
 window.addEventListener('online',()=>{if(Date.now()-lastAttempt>60000)loadCounts()});
 const DAY=86400000,accumulated=new Map(),retryAt=new Map(),inflight=new Set();
 let current=projects[selected]?.key||null,clock=performance.now(),running=false;
 const mayRecord=()=>navigator.doNotTrack!=='1'&&window.doNotTrack!=='1'&&!navigator.globalPrivacyControl;
 async function record(key){
  if(!mayRecord()||inflight.has(key)||Date.now()<(retryAt.get(key)||0))return;
  inflight.add(key);
  const work=async()=>{
   const stampKey='portfolio:read:'+key,now=Date.now(),last=readJSON(stampKey,0);
   if(Number.isFinite(last)&&now-last<DAY&&now>=last)return;
   if(!saveJSON(stampKey,now))return;
   try{
    const value=await request('hit',key);
    if(counts||pending)pending={...(pending||counts),[key]:value};
   }catch{
    if(readJSON(stampKey,0)===now)saveJSON(stampKey,last);
    retryAt.set(key,Date.now()+60000);
   }
  };
  try{
   if(navigator.locks)await navigator.locks.request('portfolio-read-'+key,work);
   else await work();
  }catch{retryAt.set(key,Date.now()+60000)}finally{inflight.delete(key)}
 }
 function tick(){
  const now=performance.now();
  if(running&&current){
   accumulated.set(current,(accumulated.get(current)||0)+Math.min(1000,Math.max(0,now-clock)));
   if(accumulated.get(current)>=8000){record(current);accumulated.set(current,0)}
  }
  clock=now;running=!!current&&!document.hidden&&!q('dialog[open]');
 }
 document.addEventListener('visibilitychange',tick);
 new MutationObserver(tick).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 setInterval(tick,500);tick();

 const field=document.createElement('div');field.className='field-world';field.setAttribute('aria-hidden','true');
 field.innerHTML='<div class="ops-floor"></div><svg class="field-route" viewBox="0 0 600 600"><path d="M99 190Q20 340 180 440T500 380T410 90"/><path class="drawn" pathLength="1" d="M99 190Q20 340 180 440T500 380T410 90"/></svg><div class="staff-pass">'+q('#intro .staff-pass').innerHTML+'</div><span class="field-step s1"><i>01</i> 출발 전 안내</span><span class="field-step s2"><i>02</i> 현장 참여 확인</span><span class="field-step s3"><i>03</i> 활동 후 정산</span>';
 q('.documents').append(field);
 function city(){
  let blocks='';
  for(let y=0;y<4;y++)for(let x=0;x<5;x++){
   const px=45+x*122+y*24,py=210+y*73-x*11,h=10+(x+y)%3*18;
   blocks+='<path class="building" d="M'+px+' '+py+'l63-30 70 28-65 33Z m0 0v'+h+'l68 32v-'+h+' m68 32 65-33v'+h+'l-65 33Z"/>';
  }
  return '<svg class="scene-city" viewBox="0 0 800 600" aria-hidden="true"><path class="street" d="M-30 420 430 190 855 350M-10 274 490 515M240 80 715 320M112 570 740 260"/>'+blocks+'<path d="M10 494 230 389 410 475 610 365 562 223" stroke="#fff" stroke-width="9"/><path class="blue-route" pathLength="1" d="M10 494 230 389 410 475 610 365 562 223"/><circle class="route-dot" cx="562" cy="223" r="9"/><circle class="route-dot" cx="10" cy="494" r="9"/></svg>';
 }
 q('.access').insertAdjacentHTML('afterbegin',city());
 q('#busan .visual').insertAdjacentHTML('afterbegin',city());
 const motionButton=q('#motion'),sceneMotion=q('#scene-motion');
 let paintPending=false;
 function paint(){
  paintPending=false;
  const off=paused||reduced.matches||document.hidden;
  document.body.classList.toggle('scene-paused',off);
  sceneMotion.setAttribute('aria-pressed',String(off));sceneMotion.textContent=off?'움직임 켜기':'움직임 끄기';
  if(!document.body.classList.contains('in-case')){
   const center=(innerHeight+q('header').offsetHeight)/2;
   const rectangles=chapters.map(chapter=>chapter.getBoundingClientRect()),bar=q('header').offsetHeight;
   chapters.forEach((chapter,i)=>{
    chapter.inert=!!rectangles[i+1]&&rectangles[i+1].top<=bar+1&&getComputedStyle(chapter).position==='sticky';
    const r=chapter.getBoundingClientRect(),depth=clamp((center-r.top)/Math.max(1,r.height));
    illustrations[i].style.setProperty('--camera',off?'0':((depth-.5)*2).toFixed(4));
    illustrations[i].style.setProperty('--depth',off?'1':clamp(depth*1.5).toFixed(4));
   });
  }else{
   const card=document.getElementById(projects[selected].key),poster=card.querySelector('.poster'),r=poster.getBoundingClientRect();
   poster.style.setProperty('--scene-scroll',off?'0':clamp(-r.top/Math.max(1,innerHeight*.4)).toFixed(4));
  }
 }
 function schedule(){if(!paintPending){paintPending=true;requestAnimationFrame(paint)}}
 sceneMotion.addEventListener('click',()=>motionButton.click());
 motionButton.addEventListener('click',schedule);reduced.addEventListener('change',schedule);
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
 window.addEventListener('portfolio:navigate',e=>{
  tick();current=e.detail.project;clock=performance.now();running=!!current&&!document.hidden&&!q('dialog[open]');
  if(!current&&!e.detail.restoring){engaged=false;apply(e.detail.target==='work')}
  schedule();
 });
 schedule();
})();

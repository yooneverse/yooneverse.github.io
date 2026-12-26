/* Small scenes, native scrolling, and aggregate project reads. No visitor IDs. */
(()=>{
 'use strict';
 const q=s=>document.querySelector(s);
 const panel=q('#choice-panel'),tabs=[...document.querySelectorAll('.choice-tabs button')];
 const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>';
 const scenes=[
  {key:'map',label:'카카오 지도 · 장소 검수',title:'주소에 가게가 없으면,<br>폐업일까요, 이전일까요?',reason:'빈 주소만으로 폐업을 판단할 수는 없었습니다. 공공데이터와 사업자 정보를 교차 확인하고, 영업 중이라면 바뀐 주소를 찾는 순서로 검수 기준을 정리했습니다.',link:'#map-2',cta:'판단을 가이드에 남긴 과정',art:'<svg viewBox="0 0 430 270" aria-hidden="true"><path class="city-block" d="M12 178 183 88 414 170 242 260ZM16 104 146 35 252 74 124 145Z"/><path class="city-road" d="m12 220 203-109 198 71M62 58l279 104"/><path class="draw-trail" pathLength="1" d="M106 159V110Q106 93 123 93H254Q274 93 274 111V169"/><g class="scene-building"><path d="m72 128 34-17 35 17v47l-34 18-35-18Z"/><path d="m72 128 35 17 34-17M107 145v48"/><path d="M89 151v14m36-14v14"/></g><g class="scene-pin"><path d="M274 91c-19 0-32 14-32 30 0 21 32 48 32 48s32-27 32-48c0-16-13-30-32-30Z"/><circle cx="274" cy="121" r="10"/></g><circle class="scene-signal" cx="274" cy="170" r="9"/><path d="m245 214 28 10 57-29" class="city-road"/></svg><span class="clue-label">주소는 단서, 결론은 확인 후에.</span>'},
  {key:'press',label:'문화체육관광부 울림 17기 · 기자단 운영',title:'23명을 한날에 모아야<br>함께 취재할 수 있을까요?',reason:'취재 가능한 날짜부터 모았습니다. 일정이 겹치는 2~3명이 함께 취재하고 공동 기사를 쓰도록 조정해, 한 사람의 사정 때문에 모두의 일정이 멈추지 않게 했습니다.',link:'#press-1',cta:'취재 조합을 바꾼 과정',art:'<div class="scene-calendar" aria-hidden="true"><span>각자의 가능한 날</span><div>'+Array.from({length:28},(_,i)=>'<i class="'+([2,3,7,10,11,15,16,18,22,23,25].includes(i)?'available':'')+'">'+(i+1)+'</i>').join('')+'</div><b><i></i><i></i><i></i> 같은 날, 작은 취재팀</b></div>'},
  {key:'sub',label:'애낌 → 부산이음길 · 팀 운영',title:'자동화할 일과,<br>직접 살필 일을 나눴습니다.',reason:'프로젝트에 필요한 공지는 직접 골랐습니다. 일정과 결석 여부는 팀 채널에서 확인하도록 구성하고, 팀원과 함께 Notion 회고를 Mattermost로 전하는 자동 업로드를 만들었습니다.',link:'#sub-5',cta:'팀에 남은 자동화의 흐름',art:'<div class="scene-messages" aria-hidden="true"><span class="incoming-note">공지 채널</span><span class="incoming-note">일정 · 결석</span><span class="incoming-note">Notion 회고</span><div class="message-route"><i></i><b>필요한 정보는 한곳으로</b><i></i></div><div class="team-message"><span></span><div><b>팀 채널</b><i></i><i></i></div></div></div><img class="scene-detective" src="assets/detective.png" alt="" width="480" height="480">'}
 ];
 let choice=0;
 function choose(n,focus=false){
  choice=(n+scenes.length)%scenes.length;
  const s=scenes[choice];
  tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===choice));t.tabIndex=i===choice?0:-1});
  panel.setAttribute('aria-labelledby',tabs[choice].id);
  panel.dataset.scene=s.key;
  panel.innerHTML='<div class="choice-art">'+s.art+'</div><div class="choice-story"><span class="scene-label">'+s.label+'</span><h3>'+s.title+'</h3><p>'+s.reason+'</p><a href="'+s.link+'">'+s.cta+arrow+'</a></div>';
  if(focus)tabs[choice].focus();
 }
 tabs.forEach((t,i)=>{
  t.addEventListener('click',()=>choose(i));
  t.addEventListener('keydown',e=>{
   const n=e.key==='ArrowRight'?choice+1:e.key==='ArrowLeft'?choice-1:e.key==='Home'?0:e.key==='End'?scenes.length-1:null;
   if(n!==null){e.preventDefault();e.stopPropagation();choose(n,true)}
  });
 });
 choose(0);

 const readJSON=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
 const saveJSON=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
 const recent=q('#resume-story');
 function resume(){
  const saved=readJSON('portfolio:last-read',null),p=projects.find(p=>p.key===saved?.key);
  if(!p)return;
  const hash=typeof saved.hash==='string'&&saved.hash.startsWith('#'+p.key)&&document.getElementById(saved.hash.slice(1))?saved.hash:'#'+p.key;
  recent.href=hash;recent.textContent=names[projects.indexOf(p)]+' · 읽던 이야기 이어 보기';recent.hidden=false;
 }
 resume();

 // Freeze ranking while someone is choosing or reading. Apply fresh totals on entry.
 const API='https://countapi.mileshilliard.com/api/v1/';
 const prefix='yooneverse_portfolio_read_v1_';
 const status=q('#read-status'),retry=q('#retry-reads'),sortButtons=[...document.querySelectorAll('[data-sort]')];
 let mode=readJSON('portfolio:sort:v22','curated')==='popular'?'popular':'curated';
 let counts=null,pending=null,loading=false,loadFailed=false,engaged=false;
 for(const event of ['pointerdown','pointermove','focusin'])tiles.addEventListener(event,()=>{engaged=true},{passive:true});
 const sorted=list=>mode==='popular'&&counts?[...list].sort((a,b)=>counts[projects[b].key]-counts[projects[a].key]||order.indexOf(a)-order.indexOf(b)):[...list];
 window.portfolioReads={rank:sorted};
 async function request(action,key){
  const control=new AbortController(),timeout=setTimeout(()=>control.abort(),4500);
  try{
   const res=await fetch(API+action+'/'+prefix+key,{signal:control.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
   if(action==='get'&&res.status===404)return 0;
   if(!res.ok)throw Error('Counter unavailable');
   const data=await res.json(),n=Number(data.value);
   if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid counter');
   return n;
  }finally{clearTimeout(timeout)}
 }
 function refreshStatus(){
  status.textContent=mode==='curated'?'대표 프로젝트 순':loading?'열람 기록 확인 중':loadFailed?(counts?'최근 확인한 열람 기준':'집계 연결 대기 · 대표 프로젝트 순'):pending?'열람 기록 준비됨':counts?'누적 열람 기준':'대표 프로젝트 순';
  retry.hidden=mode==='curated'||!loadFailed;
  sortButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sort===mode)));
 }
 function apply(force=false){
  if(document.body.classList.contains('in-case'))return refreshStatus();
  const r=q('#work').getBoundingClientRect(),onScreen=r.top<innerHeight&&r.bottom>0;
  if(!force&&onScreen&&engaged)return refreshStatus();
  if(pending){counts=pending;pending=null}
  const focused=document.activeElement;
  for(const i of sorted(order))tiles.append(tiles.querySelector('[data-index="'+i+'"]'));
  filter(category);
  // DOM moves preserve click handlers; explicitly preserve keyboard focus too.
  if(focused?.classList.contains('tile'))focused.focus({preventScroll:true});
  refreshStatus();
 }
 async function loadCounts(){
  if(loading)return;
  loading=true;refreshStatus();
  try{
   const values=await Promise.all(projects.map(p=>request('get',p.key)));
   pending=Object.fromEntries(projects.map((p,i)=>[p.key,values[i]]));loadFailed=false;
  }catch{loadFailed=true;pending=null}
  finally{loading=false;apply()}
 }
 sortButtons.forEach(b=>b.addEventListener('click',()=>{
  mode=b.dataset.sort;saveJSON('portfolio:sort:v22',mode);apply(true);
 }));
 retry.addEventListener('click',()=>{loadCounts()});
 refreshStatus();loadCounts();

 const DAY=86400000,accumulated=new Map(),retryAt=new Map(),inflight=new Set();
 let current=projects[selected]?.key||null,clock=performance.now(),running=false;
 const mayRecord=()=>navigator.doNotTrack!=='1'&&window.doNotTrack!=='1'&&!navigator.globalPrivacyControl;
 async function record(key){
  if(!mayRecord()||inflight.has(key)||Date.now()<(retryAt.get(key)||0))return;
  inflight.add(key);
  const work=async()=>{
   const stampKey='portfolio:read:'+key,now=Date.now(),last=readJSON(stampKey,0);
   if(Number.isFinite(last)&&now-last<DAY&&now>=last)return;
   // If local storage is disabled, skip counting instead of losing daily deduplication.
   if(!saveJSON(stampKey,now))return;
   try{
    const value=await request('hit',key);
    if(counts||pending){pending={...(pending||counts),[key]:value};refreshStatus()}
   }catch{
    if(readJSON(stampKey,0)===now)saveJSON(stampKey,last);
    retryAt.set(key,Date.now()+60000);
   }
  };
  try{
   if(navigator.locks)await navigator.locks.request('portfolio-read-'+key,work);
   else await work();
  }catch{retryAt.set(key,Date.now()+60000)}
  finally{inflight.delete(key)}
 }
 function tick(){
  const now=performance.now();
  if(running&&current){
   accumulated.set(current,(accumulated.get(current)||0)+Math.min(1000,Math.max(0,now-clock)));
   if(accumulated.get(current)>=8000){
    if(mayRecord())record(current);
    const hash=location.hash;
    saveJSON('portfolio:last-read',{key:current,hash});resume();
    accumulated.set(current,0);
   }
  }
  clock=now;running=!!current&&!document.hidden&&!q('#zoom').open;
 }
 document.addEventListener('visibilitychange',tick);
 new MutationObserver(tick).observe(q('#zoom'),{attributes:true,attributeFilter:['open']});
 setInterval(tick,500);tick();

 // Scroll is never intercepted. Only illustration layers move; text stays put.
 const sceneMotion=q('#scene-motion'),motionButton=q('#motion');
 const companionHTML={
  sub:'<svg viewBox="0 0 180 70"><path d="M8 57Q52 65 90 42T172 30"/><circle cx="42" cy="58" r="7"/><circle cx="105" cy="39" r="7"/><circle cx="161" cy="30" r="7"/></svg><img src="assets/detective.png" alt="" width="480" height="480">',
  busan:'<svg viewBox="0 0 180 100"><path class="route-track" d="M14 80H65Q82 80 82 63V37Q82 20 99 20H163"/><path class="route-drawn" pathLength="1" d="M14 80H65Q82 80 82 63V37Q82 20 99 20H163"/><circle cx="14" cy="80" r="5"/><circle cx="163" cy="20" r="5"/><circle class="route-walker" cx="0" cy="0" r="5"/></svg>'
 };
 for(const key of Object.keys(companionHTML)){
  const companion=document.createElement('div');companion.className='chapter-companion';companion.setAttribute('aria-hidden','true');companion.innerHTML=companionHTML[key];q('#'+key+' .story-nav').append(companion);
 }
 let paintPending=false,observer;
 const clamp=n=>Math.min(1,Math.max(0,n));
 function paint(){
  paintPending=false;
  const off=paused||reduced.matches||document.hidden;
  document.body.classList.toggle('scene-paused',off);
  sceneMotion.setAttribute('aria-pressed',String(off));
  sceneMotion.textContent=off?'움직임 켜기':'움직임 끄기';
  const card=projects[selected]&&document.getElementById(projects[selected].key);
  if(card){
   const poster=card.querySelector('.poster'),r=poster.getBoundingClientRect();
   poster.style.setProperty('--scene-scroll',off?'0':clamp(-r.top/Math.max(r.height,1)).toFixed(4));
   const story=card.querySelector('.story-body').getBoundingClientRect();
   card.style.setProperty('--chapter-progress',off?'0':clamp((innerHeight*.35-story.top)/Math.max(1,story.height-innerHeight*.45)).toFixed(4));
  }
  const box=q('#choices').getBoundingClientRect();
  q('#choices').style.setProperty('--scene-scroll',off?'0':clamp((innerHeight-box.top)/(innerHeight+box.height)).toFixed(4));
 }
 const schedule=()=>{if(!paintPending){paintPending=true;requestAnimationFrame(paint)}};
 sceneMotion.addEventListener('click',()=>motionButton.click());
 motionButton.addEventListener('click',schedule);
 reduced.addEventListener('change',schedule);
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 if('IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting)e.target.classList.add('scene-in');
  }),{threshold:.12});
  document.querySelectorAll('#choices,.story-body .note').forEach(el=>observer.observe(el));
 }
 window.addEventListener('portfolio:navigate',e=>{
  tick();current=e.detail.project;clock=performance.now();running=!!current&&!document.hidden&&!q('#zoom').open;
  if(!current&&!e.detail.restoring){engaged=false;apply(e.detail.target==='work')}
  schedule();
 });
 schedule();
})();

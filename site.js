const $ = selector => document.querySelector(selector);
const icon = (id, cls='') => '<svg class="'+cls+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const menu = $('#menu'), nav = $('#nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
$('#save').onclick = () => window.print();
const cards=$('#cards'), zoom=$('#zoom');
let active,photoIndex;
const source = (p,i) => 'assets/'+p.key+(p.key==='sub'?[2,5][i]:i+1)+'.webp';
function story(p) {
  return p.story.map(([label,text]) => '<section class="paragraph"><h4>'+label+'</h4><p>'+text+'</p></section>').join('');
}
function photos(p,print=false) {
  if (!p.photos) return '';
  return '<div class="gallery '+p.key+'">'+p.photos.map((alt,i) => {
    const image = '<img src="'+source(p,i)+'" alt="'+alt+'">';
    const caption = '<figcaption>'+alt+'</figcaption>';
    return '<figure>'+(print ? image : '<button data-index="'+i+'" aria-label="'+alt+' 확대">'+image+icon('expand')+'</button>')+caption+'</figure>';
  }).join('')+'</div>';
}
const cases = [
  ['SSAFY 필드트립', '전국 5개 캠퍼스 필드트립', '각 캠퍼스의 방문지와 일정은 달랐습니다. 담당자들과 공통 가이드를 만들고 출발 전부터 활동비 정산까지 단계별로 확인할 항목을 정했습니다.',
    ['캠퍼스별 일정과 공통 안내 시점 조율','포토스탬프를 활용한 참여 확인','결과보고서와 영수증 대조'],
    [['공통 가이드','방문지와 일정은 캠퍼스별로 구분하고, 모든 교육생이 지켜야 하는 활동 기준을 한 문서에 담았습니다.'],['포토스탬프','현장에서 교육생이 참여했다는 기록을 확인하는 데 사용했습니다.']]],
  ['카카오 지도','장소 데이터 검수 가이드','월평균 250건 이상의 장소 정보를 검수했습니다. 담당자가 바뀌어도 폐업과 이전을 구분할 수 있도록 실제 오류 사례에서 확인 순서를 뽑아냈습니다.',
    ['폐업과 이전을 구분하는 근거','반복 오류 11종과 자료별 확인 순서','개발 서버 확인과 가이드 활용'],
    [['공공데이터·사업자 정보','한 곳의 자료만으로 판단하기 어려울 때 두 자료를 대조해 장소의 상태를 확인했습니다.']]],
  ['부산이음길','부산이음길','저시력자는 목적지를 말한 뒤 인식 결과를 확인하고, 보행약자는 출발 전에 경사로를 살필 수 있는 안드로이드 길찾기 앱입니다.',
    ['음성 인식 결과와 경사 구간을 각각 보여준 이유','팀원이 6명에서 7명으로 늘어난 뒤 바꾼 개발 순서','음성 안내와 실제 이동 경로 점검'],
    [['TalkBack','화면을 보지 않아도 목적지를 확인할 수 있도록 화면 읽기 순서와 앱의 음성 안내를 함께 점검했습니다.'],['경로 탐색','팀은 경로 탐색에 GraphHopper와 공간 데이터를 다루는 PostGIS를 사용했습니다. 저는 사용자별 경로 확인 화면 설계와 안드로이드 개발을 맡았습니다.']]],
  ['애낌','애낌','구독 내역을 바탕으로 사용자가 매달 내는 요금과 혜택 적용 후 요금을 비교하고, 조건을 확인한 뒤 신청할 수 있는 서비스입니다.',
    ['혜택을 보고도 다시 검색하는 이유','멘토 피드백을 반영한 결합 서비스 소개 화면','약관 동의와 구독 이용 확인이 반복되는 문제','일정은 Jira로, 반복 공지는 웹훅으로 관리'],
    [['Jira','팀원이 각자 다음에 처리할 일을 알 수 있도록 우선순위와 일정, 업무량을 함께 관리했습니다.'],['GitHub Actions · Mattermost','정해진 시간에 같은 내용을 알리는 작업을 GitHub Actions로 예약하고 웹훅으로 팀 채널에 전달했습니다.']]],
  ['서울숲','더 똑똑한 공원 길찾기','서울숲 방문객 220명에게 공원에서 어떤 안내가 필요한지 물었습니다. 기존 시설물의 QR 코드를 통해 방문 목적에 맞는 코스를 고르는 웹 안내를 제안했습니다.',
    ['방문 목적과 동행에 따라 달라진 안내 수요','기존 시설물에서 여는 웹 안내','시민 설명회와 참여예산 반영'],[]],
  ['울림 기자단','대학생 기자단 울림 17기','감염병 확산으로 취재 일정이 자주 바뀌었습니다. 23명 단원의 참여 가능일을 맞춰 2~3명이 공동으로 기사를 작성하는 방식을 제안했습니다.',
    ['같은 날 참여할 수 있는 단원끼리 취재','공유 일정표와 일대일 조율','정기 회의부터 차기 기수 면접까지'],
    [['공유 시트','기자단 전체가 취재 일정과 제출 상황을 함께 확인하고, 변경 요청은 개별적으로 상의했습니다.']]],
  ['Ops-Monitor','Ops-Monitor','서비스 상태를 점검한 결과가 웹훅 리포트로 전달되도록 구성한 개인 개발 프로젝트입니다.',
    ['실행 환경 구성부터 웹훅 리포트까지','단위 테스트 48개와 지속적 통합'],
    [['Docker Compose','서비스 실행 환경을 구성하고 Health Check로 동작 상태를 확인했습니다.'],['GitHub Actions','코드 변경을 검증하도록 지속적 통합 환경을 구성했습니다.']]],
  ['ARNNECT','ARNNECT','신진 예술인의 작품을 소개하는 전시 서비스입니다. 작품과 이미지를 다루는 과정에서 확인해야 할 권리 문제를 화면 설계와 함께 검토했습니다.',
    ['작품과 이미지를 다룰 때 확인할 권리','발표 자료 제작과 팀 결과물 소개'],[]]
];
const order=[0,3,1,2,4,5,6,7];
const names=['SSAFY 필드트립','카카오 지도','부산이음길','애낌','서울숲 길찾기','울림 17기','Ops-Monitor','ARNNECT'];
const captions=[
 '다섯 캠퍼스가 함께 쓰는 필드트립 가이드',
 '장소 정보 오류 11가지와 인수인계 기간 단축',
 '보행약자와 저시력자를 위한 길찾기 앱',
 '구독료 비교부터 혜택 신청까지 이어지는 화면',
 '방문객 220명의 인터뷰에서 시작한 공원 안내',
 '기자단 23명의 일정 조율과 공동 취재',
 '서비스 상태 점검과 웹훅 리포트 자동화',
 '신진 예술인 전시 서비스의 화면과 이용정책'
];
const num=n=>String(n).padStart(2,'0');
const filters=[...document.querySelectorAll('.filters button')];
const main=$('#main'), reader=$('#reader'), tiles=$('#tiles');
const pages=[...main.children].filter(el=>el!==reader);
const appTitle=document.title;
let category=0,selected=-1;
const shot=(p,i)=>'<img src="'+source(p,i)+'" alt="">';
function artwork(p){
  switch(p.key){
    case 'trip':return '<div class="trip-type">Field <em>Trip</em></div><div class="orbit"></div><div class="stamp">SSAFY　/　포트폴리오용 재구성</div>';
    case 'sub':return shot(p,0)+shot(p,1);
    case 'busan':return shot(p,0)+shot(p,1);
    case 'map':return '<svg viewBox="0 0 600 350" aria-hidden="true"><defs><pattern id="town" width="146" height="156" patternUnits="userSpaceOnUse" patternTransform="rotate(26)"><path d="M0 0h146v156H0zM0 67h146M38 0v156M95 67v89" stroke="white" stroke-width="5"/></pattern></defs><rect width="600" height="350" fill="url(#town)"/><path d="M-50 35C173 167 194 50 350 224S496 287 640 375" stroke="#97c6d1" stroke-width="45"/><path d="M-20 303 581-15M229 384 397-10" stroke="white" stroke-width="13"/><path d="m6 290 130-69 69 33 92-47" stroke="#183c2e" stroke-dasharray="8 8" stroke-width="5"/><path d="M300 217c-36-38-56-68-56-94a56 56 0 0 1 112 0q0 40-56 94" fill="#152f26"/><circle cx="300" cy="122" r="21" fill="#ffe251"/></svg><span class="mapnum">1주 → 3일</span>';
    case 'park':return shot(p,0);
    case 'press':return '<b>울림<sup>17</sup></b><span>문화체육관광부 대학생 기자단</span>';
    case 'ops':return '<svg viewBox="0 0 500 160"><path d="M-2 86h139l18-29 21 29h32l22-73 38 130 27-57h32l12-21 13 21h150"/></svg><b>Ops-Monitor</b>';
    case 'art':return '<b>ARNNECT</b>';
  }
}
function cover(p){return '<div class="artwork art-'+p.key+'" aria-hidden="true">'+artwork(p)+'</div>'}
function processArt(p){
 if(p.photos)return photos(p);
 const steps={
 trip:[['출발 전','캠퍼스별 일정과 방문지 취합'],['현장','포토스탬프로 참여 인증'],['정산','결과보고서와 영수증 대조']],
 map:[['250건 이상','월평균 장소 검수량'],['11가지','반복 오류 유형'],['1주 → 3일','인수인계 기간']],
 press:[['23명','기자단 일정 관리'],['2~3명','연합 기사 취재 단위'],['다음 기수','선발 면접관 참여']],
 ops:[['Docker Compose','실행 환경 구성'],['Health Check','서비스 상태 확인'],['Webhook','리포트 전송']],
 art:[['UX/UI','전시 서비스 화면 설계'],['이용정책','초상권과 저작권 검토'],['발표','발표 자료 제작과 발표']]
 };
 return '<div class="sequence">'+steps[p.key].map(([v,l])=>'<div><b>'+v+'</b><span>'+l+'</span></div>').join('')+'</div>';
}
order.forEach((i,pos)=>{
 const p=projects[i];
 const tile=document.createElement('a');tile.className='tile';tile.href='#'+p.key;
 tile.dataset.index=i;
 tile.innerHTML=cover(p)+'<div class="caption"><h3>'+names[i]+'</h3>'+icon('arrow','out')+'</div><p>'+captions[i]+'</p>';
 tiles.append(tile);
});
projects.forEach((p,i)=>{
 const [,name,overview,prompts,tools]=cases[i];
 const card=document.createElement('article');
 card.id=p.key;card.className='case';card.hidden=true;
 const rows=p.story.map(([label,body],j)=>'<section tabindex="-1" class="note" id="'+p.key+'-'+(j+1)+'"><div><span>'+num(j+1)+'</span><h4>'+label+'</h4></div><p>'+body+'</p></section>').join('');
 const choices=tools.length?'<div class="choices"><h4>도구와 활용 이유</h4>'+tools.map(([t,why])=>'<details><summary>'+t+'</summary><p>'+why+'</p></details>').join('')+'</div>':'';
 card.innerHTML='<div class="reading"><small>'+p.name+'</small><h2 tabindex="-1">'+name+'</h2><div class="context"><p>'+overview+'</p><dl>'+(p.when.includes('프로젝트')?'':'<dt>'+(p.key==='trip'?'재직':'기간')+'</dt><dd>'+(p.key==='trip'?'2026.09 입사 · 재직 중':p.when)+'</dd>')+'<dt>역할</dt><dd>'+p.role+'</dd><dt>결과</dt><dd>'+p.result+'</dd></dl></div>'+processArt(p)+rows+choices+'</div>'+
 '<div class="paper"><small>'+p.name+'</small><h3>'+p.title+'</h3><p>'+p.when+' · '+p.role+'</p><strong>'+p.result+'</strong>'+story(p)+photos(p,true)+'</div>';
 cards.append(card);
 card.querySelectorAll('.gallery button').forEach(btn=>btn.onclick=()=>{active=p;showPhoto(Number(btn.dataset.index))});
});
function subset(){
 return order.filter(i=>!category||projects[i].category===filters[category].textContent);
}
function filter(i){
 category=i;
 const allowed=subset();
 filters.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 for(const el of tiles.children)el.hidden=!allowed.includes(+el.dataset.index);
 $('#count').textContent=num(allowed.length);
 $('#total').textContent=filters[i].textContent+' 프로젝트 '+allowed.length+'개';
}
filters.forEach((btn,i)=>btn.onclick=()=>filter(i));
const scope=document.querySelectorAll('.scope button');
scope.forEach((btn,i)=>btn.onclick=()=>{
 scope.forEach(b=>b.setAttribute('aria-pressed',b===btn));
 document.querySelectorAll('.history li:not([data-job])').forEach(el=>el.hidden=i===1);
});
function route(hash,restore){
 const dest=document.getElementById(hash.slice(1))||$('#intro');
 const key=dest.closest('.case')?.id;
 selected=projects.findIndex(p=>p.key===key);
 const inner=selected!==-1;
 document.body.classList.toggle('in-case',inner);
 reader.hidden=!inner;
 pages.forEach(page=>page.hidden=inner);
 for(const item of cards.children)item.hidden=item.id!==key;
 let target=dest;
 if(inner){
  if(!subset().includes(selected))filter(0);
  const list=subset(),n=list.indexOf(selected);
  $('#position').textContent=num(n+1)+' / '+num(list.length);
  for (const step of [-1,1]){
   const a=$(step===1?'#nextCase':'#prevCase'),j=list[(n+step+list.length)%list.length];
   a.href='#'+projects[j].key;
   a.innerHTML=step===1?names[j]+icon('arrow'):icon('arrow','left')+names[j];
  }
  document.title=names[selected]+' — 김지윤';
  if(dest.id===key)target=reader;
  (target===reader?dest.querySelector('h2'):dest).focus({preventScroll:true});
 }else{
  document.title=appTitle;
 }
 toggleMenu(false);
 if(restore?.scroll!=null){
  window.scrollTo(0,restore.scroll);
  if(restore.tile)tiles.querySelector('[href="'+restore.tile+'"]')?.focus({preventScroll:true});
 }else if(target===reader||target.id==='intro'||target===main)window.scrollTo(0,0);
 else target.scrollIntoView({block:'start'});
}
history.scrollRestoration='manual';
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.defaultPrevented)return;
 e.preventDefault();
 const hash=link.hash;
 if(hash!==location.hash){
  history.replaceState({scroll:scrollY,category,tile:link.classList.contains('tile')?hash:null},'',location.href);
  history.pushState({category},'',hash);
 }
 route(hash);
});
window.addEventListener('popstate',e=>{if(zoom.open)zoom.close();filter(e.state?.category||0);route(location.hash,e.state)});
if(location.hash)route(location.hash);
let startX;
zoom.addEventListener('touchstart',e=>{startX=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
zoom.addEventListener('touchend',e=>{
 if(startX==null)return;
 const dx=e.changedTouches[0].clientX-startX;
 if(Math.abs(dx)>50)showPhoto(photoIndex+(dx<0?1:-1));
 startX=null;
},{passive:true});
const bar=$('header');
function onScroll(){bar.classList.toggle('stuck',scrollY>15)}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

function showPhoto(i) {
  const count=active.photos.length;
  photoIndex=(i+count)%count;
  const alt=active.photos[photoIndex];
  $('#zoom img').src = source(active,photoIndex);
  $('#zoom img').alt = alt;
  $('#caption').textContent = alt+'　'+(photoIndex+1)+' / '+count;
  zoom.querySelectorAll('.prev,.next').forEach(el=>el.hidden=count<2);
  if(!zoom.open) zoom.showModal();
}
$('#zoom .prev').onclick = () => showPhoto(photoIndex-1);
$('#zoom .next').onclick = () => showPhoto(photoIndex+1);
zoom.onkeydown = e=>{
  if (e.key==='ArrowRight') showPhoto(photoIndex+1);
  if (e.key==='ArrowLeft') showPhoto(photoIndex-1);
};
[zoom].forEach(d=>{
  d.querySelector('.round').onclick = ()=>d.close();
  d.addEventListener('click',e=>{
    if (e.target !== d) return;
    const r=d.getBoundingClientRect();
    if (d===zoom || e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) d.close();
  });
});


const intro=$('#intro'),stage=$('.stage-art'),pitch=$('#pitch'),jump=$('#explore');
const slides=[
 ['김지윤　/　교육 운영 · 서비스 기획','<em>Flow</em><span>maker<i>.</i></span>','다섯 캠퍼스의 필드트립을 조율하고<br>구독 관리와 길찾기 앱을 팀과 함께 만들었습니다.','프로젝트 보기','work'],
 ['SSAFY　/　교육 운영','다섯 곳의 일정,<br><em>하나의 기준.</em>','캠퍼스마다 다른 방문 일정을 모아<br>출발 전 안내부터 현장 인증, 정산까지 조율했습니다.','필드트립 보기','trip'],
 ['애낌　/　기획 · 프론트엔드','구독료, 얼마나<br><em>아낄 수 있을까?</em>','기존 요금과 혜택을 적용한 요금을 나란히 놓고<br>조건을 확인한 자리에서 바로 신청할 수 있게 했습니다.','애낌 보기','sub'],
 ['서울숲　/　프로젝트 리더','오늘은 어떤 길로<br><em>걸어 볼까요?</em>','팀원들과 서울숲 방문객 220명을 만났습니다.<br>방문 목적에 따라 직접 코스를 고르는 안내를 제안했습니다.','서울숲 보기','park']
];
let scene=0,elapsed=0;
const sceneButtons=[...document.querySelectorAll('.tracks-nav button')];
const still=$('.still'), props=[...still.children];
function present(s){
 scene=(s+slides.length)%slides.length;
 elapsed=0;
 const [tag,title,text,cta,key]=slides[scene];
 intro.dataset.scene=scene;
 $('#tag').textContent=tag;
 pitch.innerHTML='<h1>'+title+'</h1><p>'+text+'</p>';
 jump.href='#'+key;jump.firstChild.textContent=cta+' ';
 sceneButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===scene));
 props.forEach((prop,i)=>{prop.inert=scene!==0&&scene!==i+1});
}
present(0);
sceneButtons.forEach((btn,i)=>btn.onclick=()=>present(i));
$('#prev').onclick=()=>present(scene-1);
$('#next').onclick=()=>present(scene+1);
document.addEventListener('keydown',event=>{
 if(zoom.open||intro.hidden||intro.getBoundingClientRect().bottom<innerHeight*.4||event.altKey||event.ctrlKey||event.metaKey)return;
 if(event.key==='ArrowRight')present(scene+1);
 if(event.key==='ArrowLeft')present(scene-1);
});
let swipe;
intro.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true});
intro.addEventListener('touchend',e=>{
 if(!swipe)return;
 const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)present(scene+(dx<0?1:-1));
 swipe=null;
},{passive:true});
const motion=$('#motion'),canvas=$('#dust'),ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let paused=reduced.matches,inView=true,frame=0,lastTime=0,t=0,tx=0,ty=0,x=0,y=0;
let points=Array.from({length:95},(_,i)=>[Math.random(),Math.random(),.35+Math.random()*1.1,Math.random()*6.28]);
function size(){
 const {width,height}=intro.getBoundingClientRect();
 if(!width)return;
 const d=Math.min(2,window.devicePixelRatio||1);
 canvas.width=width*d;canvas.height=height*d;
 ctx.setTransform(d,0,0,d,0,0);
 draw(width,height);
}
function draw(w,h){
 ctx.clearRect(0,0,w,h);
 ctx.fillStyle='#f3ffcb';
 for(const [a,b,r,phase] of points){
  const u=a*w+Math.sin(phase+t*.24)*15+x*r*12,v=((b+1-t*r*.008)%1+1)%1*h;
  ctx.globalAlpha=.35+.31*Math.sin(phase+t*.75);
  ctx.beginPath();ctx.arc(u,v,r,0,Math.PI*2);ctx.fill();
 }
}
function animate(now){
 if(paused||!inView||document.hidden)return;
 frame=requestAnimationFrame(animate);
 if(now-lastTime<23)return;
 const delta=Math.min(55,now-lastTime);
 t+=delta*.001;lastTime=now;
 if(!intro.matches(':focus-within')&&!intro.querySelector('.still a:hover,.play:hover')&&window.scrollY<80){
   elapsed+=delta;
   if(elapsed>=11000)present(scene+1);
   intro.style.setProperty('--progress',(elapsed/11000*100)+'%');
 }
 x+=(tx-x)*.11;y+=(ty-y)*.11;
 stage.style.transform='perspective(1200px) rotateY('+x*8+'deg) rotateX('+(-y*7)+'deg) translate3d('+x*10+'px,'+y*8+'px,0)';
 draw(canvas.clientWidth,canvas.clientHeight);
}
function run(){
 cancelAnimationFrame(frame);
 if(!paused&&inView&&!document.hidden)frame=requestAnimationFrame(animate);
 intro.classList.toggle('paused',paused);
 if(paused)stage.style.transform='';
 motion.setAttribute('aria-label',paused?'움직임 재생':'움직임 일시 정지');
 motion.innerHTML=paused?'<svg viewBox="0 0 20 20"><path d="M5 3L16 10 5 17Z"/></svg>':'<svg viewBox="0 0 20 20"><path d="M7 4v12M13 4v12"/></svg>';
}
motion.onclick=()=>{paused=!paused;run()};
intro.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 const box=intro.getBoundingClientRect();tx=e.clientX/box.width*2-1;ty=(e.clientY-box.top)/box.height*2-1;
});
intro.addEventListener('pointerleave',()=>{tx=ty=0});
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;run()}).observe(intro);
new ResizeObserver(size).observe(intro);
document.addEventListener('visibilitychange',run);
reduced.addEventListener('change',()=>{paused=reduced.matches;run()});
size();run();

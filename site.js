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
const cards=$('#cards'), zoom=$('#zoom');
let active,photoIndex,activeScreens=null;
const files={sub:['sub2.webp','sub5.webp','detective.png'],art:['art1.png'],park:['park1.png','park2.png','park3.png','park4.png'],busan:['ieumgil-type.webp','ieumgil-voice.webp']};
const source=(p,i)=>'assets/'+files[p.key][i];
// Original example triptychs demonstrate the selection flow, separate from the actual service image.
const studies=[
 {file:'tide',name:'물결이 머문 시간',titles:['새벽의 만','빛이 지나는 바다','푸른 밤의 해안'],alts:['젖은 모래와 잔잔한 만에 새벽빛이 비치는 유화','남빛 파도와 구름 사이로 긴 빛이 드리운 바다 유화','바위 해안과 달빛이 어우러진 푸른 밤의 유화']},
 {file:'city',name:'빛이 머무는 방',titles:['오후의 계단','비가 그친 회랑','저녁의 안뜰'],alts:['햇빛이 들어오는 높은 계단과 청회색 그림자의 회화','비가 그친 회랑의 기둥과 젖은 바닥을 그린 회화','작은 나무가 있는 안뜰과 따뜻한 창빛의 회화']},
 {file:'layers',name:'조용한 겹',titles:['기울어진 균형','틈 사이의 파랑','남겨 둔 여백'],alts:['청색과 황토색 종이 층, 가느다란 선이 겹친 추상 회화','불규칙한 조각과 작은 푸른 틈이 있는 추상 회화','넓은 밝은 바탕 위 따뜻한 색의 층과 검은 띠가 흐르는 추상 회화']}
];
function galleryRoom(){
 return '<section class="room" id="art-room" tabindex="-1" aria-label="작품에서 시작하는 관람 흐름 체험"><div class="room-label"><small>작품에서 시작하는 관람</small><button type="button" hidden>메인 홀로</button></div><div class="pictures"></div><p class="room-instruction" aria-live="polite"></p><small class="room-credit">관람 흐름을 위한 오리지널 예시 연작</small></section>';
}
function studyImage(s,panel){
 const art=studies[s];
 return '<span class="art-study" style="--panel:'+panel+'"><img src="assets/gallery-'+art.file+'.webp" alt="'+art.alts[panel]+'" width="1881" height="836" decoding="async"></span>';
}
let galleryDialog,galleryTrigger,gallerySelection;
function enlargeStudy(series,panel,trigger){
 if(!galleryDialog){
  galleryDialog=document.createElement('dialog');galleryDialog.id='art-study-view';galleryDialog.setAttribute('aria-labelledby','study-caption');
  galleryDialog.innerHTML='<button class="study-close" aria-label="작품 확대 닫기" autofocus>닫기 <span aria-hidden="true">×</span></button><button class="study-prev" aria-label="이전 작품">←</button><figure><div class="study-large"></div><figcaption id="study-caption"></figcaption></figure><button class="study-next" aria-label="다음 작품">→</button>';
  document.body.append(galleryDialog);
  const close=()=>galleryDialog.close();
  galleryDialog.querySelector('.study-close').onclick=close;
  galleryDialog.addEventListener('click',e=>{if(e.target===galleryDialog)close()});
  galleryDialog.addEventListener('close',()=>{galleryTrigger?.focus({preventScroll:true})});
  galleryDialog.querySelector('.study-prev').onclick=()=>turnStudy(-1);
  galleryDialog.querySelector('.study-next').onclick=()=>turnStudy(1);
  galleryDialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turnStudy(e.key==='ArrowLeft'?-1:1)}});
 }
 gallerySelection={series,panel};galleryTrigger=trigger;paintStudy();galleryDialog.showModal();
}
function turnStudy(delta){gallerySelection.panel=(gallerySelection.panel+delta+3)%3;paintStudy()}
function paintStudy(){
 const {series,panel}=gallerySelection,art=studies[series];
 galleryDialog.querySelector('.study-large').innerHTML=studyImage(series,panel);
 galleryDialog.querySelector('figcaption').textContent='〈'+art.titles[panel]+'〉 · '+art.name+' / '+(panel+1)+' of 3';
}
function displayStudies(selected=-1){
 const room=$('#art-room'),wall=room.querySelector('.pictures'),back=room.querySelector('.room-label button'),inside=selected!==-1,last=Number(room.dataset.series??-1);
 room.dataset.series=selected;back.hidden=!inside;wall.replaceChildren();
 for(let i=0;i<3;i++){
  const s=inside?selected:i,panel=inside?i:1,art=studies[s];
  const frame=document.createElement('figure'),button=document.createElement('button');button.type='button';
  button.setAttribute('aria-label',art.alts[panel]+(inside?' 확대':' 선택'));
  button.innerHTML=studyImage(s,panel);
  button.onclick=()=>inside?enlargeStudy(s,panel,button):displayStudies(i);
  const caption=document.createElement('figcaption');caption.textContent=inside?art.titles[panel]:String(i+1).padStart(2,'0');
  frame.append(button,caption);wall.append(frame);
 }
 room.querySelector('.room-instruction').textContent=inside?'〈'+studies[selected].name+'〉 · 한 점을 고르니, 같은 연작의 다른 그림이 보입니다.':'이름이나 설명보다 먼저, 마음이 가는 그림을 골라 보세요.';
 back.onclick=()=>displayStudies();
 if(inside)back.focus({preventScroll:true});else if(last>=0)wall.children[last].querySelector('button').focus({preventScroll:true});
}

function detectiveDesk(p){
 const answers=['잘 쓰고 있어요','거의 안 썼어요','잘 모르겠어요'];
 return '<aside class="desk" aria-label="애낌 알림 체험"><div class="desk-title">'+shot(p,2,'')+'<div><small>햄스터 탐정 · 알림 체험 예시</small><strong>결제일이 다가와요. 이번 달 얼마나 보셨나요?</strong></div></div><div class="replies">'+answers.map(a=>'<button type="button" aria-pressed="false">'+a+'</button>').join('')+'</div><output aria-live="polite">답을 고르면 탐정이 다음 단서를 알려 드려요.</output></aside>';
}
function initDesk(){
 const desk=$('.desk'),buttons=desk.querySelectorAll('button');
 const clues=['자주 본다면 지금 내는 요금과 할인 혜택을 비교해 봐요.','마지막으로 본 날이 언제였죠? 다음 달에도 이용할지 살펴봐요.','시청 기록을 열어 볼까요? 이번 달에 본 작품이 첫 단서예요.'];
 buttons.forEach((button,i)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
  desk.querySelector('output').textContent=clues[i];
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)desk.querySelector('img').animate([{transform:'none'},{transform:'translateY(-6px) rotate(-6deg)'},{transform:'none'}],{duration:370});
 });
}
function whaleSketch(){
 return '<svg class="sky-whale" viewBox="0 0 220 146" aria-hidden="true"><circle cx="133" cy="69" r="54" fill="#fff6c7"/><path d="M48 83Q45 63 18 57Q19 78 36 87Q21 91 20 111Q39 109 52 94C73 127 171 124 192 73C207 35 168 25 133 45C99 65 77 95 48 83Z" fill="#186875"/><path d="M54 95Q122 122 190 77C172 116 88 133 54 95" fill="#85ccbc"/><path d="M114 95Q99 111 95 130Q122 127 135 97" fill="#207889"/><circle cx="164" cy="68" r="3.3" fill="#fcffdf"/><path d="M144 31Q135 14 124 17M150 29Q148 13 157 9" stroke="#359a9c" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
}

function example(p,j,print=false){
 if(!print && p.key==='sub' && j===0)return detectiveDesk(p);
 return p.message && j===2?'<aside class="whale-note"><small>고래 AR 필터 · 메시지 예시</small><blockquote>“'+p.message+'”</blockquote>'+(!print && p.key==='park'?whaleSketch():'')+'</aside>':'';
}
function story(p) {
  return (p.order||p.story.map((_,n)=>n+1)).map(n=>n-1).map(j=>[...p.story[j],j]).map(([label,text,j]) => '<section class="paragraph"><h4>'+label+'</h4>'+(p.key==='park'&&j===3?diagram('park-4'):'<p>'+text+'</p>')+example(p,j,true)+'</section>').join('');
}
function screenShot(p,i,alt=''){
 const img='<img src="'+source(p,i)+'" alt="'+alt+'">';
 return p.key==='busan'?'<span class="device'+(i===1?' voice':'')+'">'+img+'</span>':img;
}
function photos(p,print=false) {
  if (!p.photos) return '';
  return '<div class="gallery '+p.key+'">'+p.photos.map((alt,i) => {
    if (!print && ((p.key==='sub' && i===2)||(p.key==='park' && (i===0||i===3))))return '';
    const image = screenShot(p,i,alt);
    const caption = '<figcaption>'+alt+'</figcaption>';
    return '<figure>'+(print ? image : '<button data-index="'+i+'" aria-label="'+alt+' 확대">'+image+icon('expand')+'</button>')+caption+'</figure>';
  }).join('')+'</div>';
}
const glyphs={
 people:'M14 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8M16 4a4 4 0 0 1 0 7m1 4q5 0 5 6',
 guide:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h4',
 sound:'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
 tasks:'M4 3h16v18H4zM8 9l1 1 2-3m3 2h3M8 15l1 1 2-3m3 2h3',
 route:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zM9 3v15m6-12v15',
 talk:'M3 3h18v14h-9l-6 4v-4H3zM8 9h.1m4 0h.1m4 0h.1',
 send:'M2 11 22 3l-6 18-5-7-9-3zm9 3L22 3',
 lookup:'M10 3a7 7 0 1 1 0 14 7 7 0 1 1 0-14M15 15l6 6M7 10l2 2 4-4',
 camera:'M2 7h5l2-3h6l2 3h5v13H2zM12 9a4 4 0 1 1 0 8 4 4 0 1 1 0-8',
 server:'M3 4h18v6H3zM3 14h18v6H3zM7 7h1m-1 10h1',
 museum:'M2 9l10-6 10 6H2zM5 11v7m5-7v7m4-7v7M3 21h18',
 award:'M12 2a7 7 0 1 1 0 14 7 7 0 1 1 0-14M7 14l-2 8 5-2 2-4 2 4 5 2-2-8M9 9l2 2 4-4',
 budget:'M3 6h18v13H3zM4 6l13-4v4M21 10h-6a2 2 0 0 0 0 5h6m-5-2.5h.1',
 vote:'M6 10 3 14v7h18v-7l-3-4M3 14h18M7 11V2h10v9M10 6l1 1 3-2',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4',
 display:'M2 4h20v13H2zM12 17v4m-4 0h8M10 8l5 3-5 3z'
};
function pict(name){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[name]+'"/></svg>'}
// Original vector illustrations. Different IDs keep the cover and the article independent.
function framing(id,art){
 return ('<svg class="feature-drawing" aria-hidden="true" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice"><g stroke="none">'+art+'</g></svg>').replaceAll('REF',id+'-');
}
function reporter(id){
 const signal=Array.from({length:87},(_,i)=>{
  const x=i*10-30, y=6+Math.pow(Math.abs(Math.cos(i*1.31)*Math.sin(.17*i)),1.45)*(45+59*Math.sin(i*.08)**2);
  return '<path d="M'+x+' '+(242-y)+'v'+(2*y)+'"/>';
 }).join('');
 return framing(id,`
 <defs>
 <linearGradient id="REFsilver"><stop stop-color="#292929"/><stop offset=".09" stop-color="#aaa"/><stop offset=".18" stop-color="white"/><stop offset=".26" stop-color="#aaa"/><stop offset=".53" stop-color="#444"/><stop offset=".82" stop-color="#191919"/><stop offset="1" stop-color="#888"/></linearGradient>
 <linearGradient id="REFgrip"><stop stop-color="#0a0a0a"/><stop offset=".2" stop-color="#484848"/><stop offset=".43" stop-color="#232323"/><stop offset=".83" stop-color="#050505"/><stop offset="1" stop-color="#242424"/></linearGradient>
 <linearGradient id="REFflag" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".65" stop-color="#f4f4f4"/><stop offset="1" stop-color="#c7c7c7"/></linearGradient>
 <radialGradient id="REFmic" cx=".26" cy=".18" r=".85"><stop stop-color="#848484"/><stop offset=".35" stop-color="#444"/><stop offset=".7" stop-color="#1b1b1b"/><stop offset="1" stop-color="#060606"/></radialGradient>
 <pattern id="REFmesh" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2.5" cy="2.5" r="1.7" fill="black"/><path d="M0 0H5V5" stroke="#fff" opacity=".25" stroke-width=".65"/></pattern>
 <path id="REFhead" d="M-97 -5C-97-74-60-101 0-101S97-74 97-5V63Q97 120 45 126H-45Q-97 120-97 63Z"/>
 </defs>
 <g fill="none" stroke="#8b8b8b" stroke-width="3.3" opacity=".33">${signal}</g>
 <g transform="translate(467 123) rotate(29)">
 <path d="M-46 82H46L36 490H-36Z" fill="url(#REFgrip)"/>
 <path d="M-40 271H40V284H-40Z" fill="url(#REFsilver)"/>
 <use href="#REFhead" fill="url(#REFmic)"/><use href="#REFhead" fill="url(#REFmesh)" opacity=".68"/>
 <path d="M-95 55Q0 74 95 55" stroke="#040404" stroke-width="6" fill="none"/>
 <path d="M-95 53Q0 72 95 53" stroke="url(#REFsilver)" stroke-width="4" fill="none"/>
 <g transform="translate(-7 136)">
 <path d="M-119 0L74 3 119-12-61-18Z" fill="#ddd"/>
 <path d="M74 3l45-15v106l-45 22Z" fill="#a6a6a6"/>
 <path d="M-119 0L74 3V116L-119 112Z" fill="url(#REFflag)"/>
 <text transform="rotate(1)" x="-21" y="75" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="49" letter-spacing="-3" fill="#131313">PRESS</text>
 <path d="M87 26l19-7m-19 12 19-7M87 83l19-8" stroke="#262626" stroke-width="2"/>
 </g></g>`);
}
function places(id){
 const cells=[];
 for(let iy=-5;iy<=5;iy++)for(let ix=-5;ix<=5;ix++){
  const x=405+92*(ix-iy),y=330+45*(ix+iy);
  if(x< -110||x>910||y>570||y<130)continue;
  const h=ix===0||iy===0?6:8+(Math.abs(23*ix-13*iy)%5)*9;
  const shade=['#252528','#323235','#393939','#29292a'][Math.abs(ix*5+iy*7)%4];
  cells.push([y,'<g transform="translate('+x+' '+(y-h)+')"><path d="M-79 0L0 38V'+(38+h)+'L-79 '+h+'Z" fill="#181818"/><path d="M79 0L0 38V'+(38+h)+'L79 '+h+'Z" fill="#090909"/><path d="M-79 0L0-38 79 0 0 38Z" fill="'+shade+'" stroke="#454545" stroke-width="1.4"/></g>']);
 }
 const blocks=cells.sort((a,b)=>a[0]-b[0]).map(c=>c[1]).join('');
 return framing(id,`<defs>
 <linearGradient id="REFfog" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#101011"/><stop offset=".59" stop-color="#101011" stop-opacity="0"/></linearGradient>
 <linearGradient id="REFsun" x1="0" y1="0" x2=".73" y2="1"><stop stop-color="#fff383"/><stop offset=".45" stop-color="#ffde15"/><stop offset="1" stop-color="#ffb900"/></linearGradient>
 <path id="REFpin" d="M400 311C385 286 287 198 287 147a113 113 0 1 1 226 0C513 208 418 286 400 311Z"/>
 </defs>
 <rect width="800" height="480" fill="#101011"/>${blocks}
 <rect width="800" height="480" fill="url(#REFfog)"/>
 <path d="M-18 436L130 363 240 414 401 334 571 415 901 249" stroke="#080808" stroke-width="18" fill="none"/>
 <path d="M-18 436L130 363 240 414 401 334 571 415 901 249" stroke="#ffdb12" stroke-width="7.5" fill="none"/>
 <g fill="#101010" stroke="#ffdc1d" stroke-width="6"><circle cx="130" cy="363" r="10"/><circle cx="571" cy="415" r="10"/></g>
 <ellipse cx="401" cy="332" rx="82" ry="33" fill="#f5d000" opacity=".18"/>
 <ellipse cx="401" cy="332" rx="54" ry="21" fill="#101010" stroke="#ffdc19" stroke-width="5"/>
 <ellipse cx="401" cy="331" rx="23" ry="9" fill="#ffdc19"/>
 <use href="#REFpin" x="8" y="6" fill="#b17b00"/><use href="#REFpin" fill="url(#REFsun)"/>
 <circle cx="400" cy="144" r="68" fill="#121213"/><path d="M367 144l23 23 44-46" fill="none" stroke="#ffda12" stroke-width="16" stroke-linecap="round"/>
 </g><g stroke="none">`);
}
function forest(){
 const signFace=`<g transform="translate(532 0) scale(.94)">
 <path d="M-26 -4H26V440H-26Z" fill="#61746c"/><path d="M5 -4h21v444H5Z" fill="#91a49a"/>
 <path d="M-58 137a72 72 0 1 1 116 0q27 44 0 85q27 42 0 85a72 72 0 1 1-116 0q-27-43 0-85-27-42 0-85Z" fill="#032f30" transform="translate(4 5)"/>
 <path d="M-58 137a72 72 0 1 1 116 0q27 44 0 85q27 42 0 85a72 72 0 1 1-116 0q-27-43 0-85-27-42 0-85Z" fill="#12576a" stroke="#5f9d9c" stroke-width="3"/>
 <g transform="translate(-39 54)" fill="none" stroke="#f4ffff" stroke-width="4" stroke-linecap="square">
 <path d="M0 0h24v24H0zM54 0h24v24H54zM54 54h24v24H54zM0 34h19v8M33 1v12h10m0 11h-9v11H23m20 9V33h14v9h20m0-10h-8M38 57v15"/>
 <path d="M9 9h6v6H9zM63 9h6v6h-6zM63 63h6v6h-6z" fill="white"/>
 </g>
 <g transform="translate(-22 122) rotate(-10)">
 <path d="M-17-2c-2-11-10-14-22-15q1 16 14 19c4 17 23 28 43 19C35 14 31-14 13-13 3-13-3 1-14 1q9-6 8-15-12 1-11 12M-6 15q2 7-10 15 13 0 20-10" fill="#fff"/>
 <circle cx="17" cy="1" r="2" fill="#12576a"/></g>
 <g text-anchor="middle" fill="#fff" font-family="Noto,sans-serif" font-weight="700" font-size="20">
 <text y="194">하늘을 나는</text><text y="224"><tspan fill="#feec89">고래</tspan> 봤어?</text>
 <text y="254" font-size="18">QR을 찍어봐</text>
 <text y="326" font-size="15">더 똑똑한</text><text y="354" font-size="20">공원 길찾기</text>
 </g></g>`;
 const trees=Array.from({length:21},(_,i)=>{
  const x=i*43-20,y=305-40*Math.sin(i*.48),s=.6+Math.sin(i*3.77)*.25;
  return '<use href="#wood" transform="translate('+x+' '+y+') scale('+s+')" fill="'+(i%2?'#79c897':'#99d8a1')+'"/>';
 }).join('');
 const bloom=Array.from({length:6},(_,j)=>'<ellipse rx="5" ry="9" cy="-8" fill="#fffdf0" transform="rotate('+j*60+')"/>').join('');
 const flowers=[[493,429,.8],[527,397,1.2],[560,409,.65],[600,359,.8],[642,401,1],[706,340,.65],[721,460,1.35],[292,416,.65],[200,385,.55],[150,431,.9],[107,380,.75],[63,443,1.3]].map(([x,y,s])=>'<use href="#bloom" transform="translate('+x+' '+y+') scale('+s+')"/>').join('');
 return framing('park',`<defs>
 <linearGradient id="REFsky" x2="0" y2="1"><stop stop-color="#9fe5c1"/><stop offset=".55" stop-color="#f6ffd9"/></linearGradient>
 <linearGradient id="REFground" x2=".8" y2=".8"><stop stop-color="#98e26d"/><stop offset="1" stop-color="#2aab72"/></linearGradient>
 <g id="wood"><path d="M-7 0l4-103h5L8 0Z" fill="#12684b"/><path d="M-56-112C-57-184-23-245 4-245c31 0 60 87 56 142S-58-45-56-112Z"/><path d="M0-12v-185m-29 58 29 32 28-36M0-157l17-19" fill="none" stroke="#105138" opacity=".48" stroke-width="4"/></g>
 <g id="bloom"><path d="M0 0v42" stroke="#9ee475" stroke-width="3"/><path d="M0 32Q-22 28-21 12Q-2 14 0 32Q4 14 19 15Q17 31 0 32" fill="#8ae272"/>${bloom}<circle r="5" fill="#ffbe18"/></g>
 </defs>
 <rect width="800" height="480" fill="url(#REFsky)"/>
 <circle cx="282" cy="130" r="78" fill="#fffaad"/>
 <path d="M0 209Q178 151 317 217T800 142V390H0Z" fill="#b9ebac"/>${trees}
 <path d="M0 276Q161 218 386 272T800 239V480H0Z" fill="url(#REFground)"/>
 <path d="M302 255C619 296 130 323 373 371Q513 392 604 480H284C246 406 139 386 253 336S457 283 302 255" fill="#edf4b1"/>
 <use href="#wood" transform="translate(128 311) scale(1.02)" fill="#30ab6c"/><use href="#wood" transform="translate(212 285) scale(.71)" fill="#60c262"/>
 <use href="#wood" transform="translate(751 284) scale(1.24)" fill="#087354"/><use href="#wood" transform="translate(687 318) scale(.82)" fill="#229f69"/>
 <path d="M0 283Q147 290 227 360Q52 326 0 378M800 262Q692 261 562 330T322 353Q395 420 800 450Z" fill="#07835a"/>
 <path d="M23-18L75-3l-6 267 88-103-73 134-4 62H22L49 167Z" fill="#094a37"/>
 <g fill="#07583c"><circle r="134" cx="18" cy="47"/><circle r="95" cx="117" cy="-1"/><circle r="63" cx="196" cy="-19"/><circle r="112" cx="705" cy="-38"/><circle r="137" cx="799" cy="58"/></g>
 <g fill="none" stroke="#066343" stroke-width="4"><path d="M345 96q13-2 21 8 3-12 17-15M395 65q8-1 15 7 1-9 13-12"/></g>
 ${signFace}
 <path d="M0 325Q174 324 341 480H0M800 271Q731 325 637 367T394 416L532 480H800Z" fill="#096242"/>
 <path d="M0 386Q132 365 271 480H0M800 337Q605 376 457 480H800Z" fill="#004333"/>
 ${flowers}`);
}
$('.handover .guide').insertAdjacentHTML('afterbegin',places('placesStory'));
const diagrams={
 'busan-4':[['display','프론트엔드','화면 개발 담당'],['route','시연 준비','장소 섭외 참여'],['people','시연','서비스 시연 담당']],
 'sub-3':[['talk','멘토 피드백','우려 사항 확인'],['display','시안 비교','기존 안과 대안 검토'],['people','팀 의견 조율','멘토 재검토 후 구현']],
 'park-1':[['people','12명','프로젝트 팀'],['talk','7명','현장 조사 참여'],['lookup','220명','서울숲 방문객 인터뷰']],
 'park-4':[['vote','1위','서울시 엠보팅'],['budget','6억 5천만 원','시민참여예산 반영'],['award','창의상','서울특별시장상']],
 'press-3':[['guide','회의록 정리','논의 내용과 관련 서류'],['send','자료 전달','Word 문서 · PDF'],['display','추가 화상 회의','필요할 때 함께 확인']],
 'art-3':[['museum','전시 작품','저작권 검토'],['people','이미지 속 인물','초상권 검토'],['guide','이용정책','검토 사항 반영']]
};
function diagram(id){
 const steps=diagrams[id];
 if(!steps)return '';
 const outcome=id==='park-4';
 return '<ol class="diagram'+(outcome?' outcomes':'')+'">'+steps.map(([pic,a,b])=>'<li>'+pict(pic)+'<b>'+a+'</b><small>'+b+'</small></li>').join('')+'</ol>';
}
function toolPanel(p){
 if(!p.decisions?.length)return '<span class="legacy-anchor" id="'+p.key+'-tools" tabindex="-1"></span>';
 return '<section tabindex="-1" class="choice-records" id="'+p.key+'-tools"><h4>선택에 영향을 준 조건</h4>'+p.decisions.map(d=>'<article><h5>'+d.title+'</h5><p>'+d.context+'</p><p>'+d.decision+'</p></article>').join('')+'</section>';
}
function guidepost(p){
 const [quote,description]=p.story[1][1].split('” ');
 return '<section class="guidepost" aria-label="서울숲 현장 기록"><figure>'+previewButton(p,3,shot(p,3,p.photos[3]))+'<figcaption>'+p.photos[3]+'</figcaption></figure><div><blockquote>'+quote+'”</blockquote><p>'+description+'</p></div></section>';
}
function detailsList([title,...rows]){
 return '<figure class="criteria"><figcaption>'+title+'</figcaption><dl>'+rows.map(([label,detail])=>'<dt>'+label.replace(' · ','<br class="criterion-break"><i class="criterion-sep"> · </i>')+'</dt><dd>'+detail+'</dd>').join('')+'</dl></figure>';
}
function channelRecord(rows){
 return '<figure class="team-log"><figcaption>'+pict('talk')+'<b>애낌 팀 채널</b><small>운영 방식 예시</small></figcaption><ol>'+
  rows.map(([pic,title,who,detail])=>'<li>'+pict(pic)+'<div><h5>'+title+'</h5><em>'+who+'</em><p>'+detail+'</p></div></li>').join('')+
  '</ol><div class="transfer">Notion 회고 작성 '+icon('arrow')+' Mattermost 팀 채널에 자동 공유</div></figure>';
}
function timedComparison(){
 return '<figure class="timing"><figcaption>첫 추천까지 걸린 시간 <small>팀 측정 결과</small></figcaption><dl><dt>외부 서버</dt><dd><i></i><b>약 60초</b></dd><dt>기기 내 분석</dt><dd><i></i><b>약 24초</b></dd></dl><small>분석 모델과 처리 시간은 팀 성과입니다. 기획과 프론트엔드에서는 분석 결과를 어떤 순서로 보여 줄지 정하고 화면에 구현했습니다.</small></figure>';
}
function caseSteps(flow){
 if(!flow)return '';
 return '<figure class="case-flow"><figcaption>'+flow.title+'</figcaption><ol>'+flow.items.map(([title,detail],i)=>'<li><span>'+String(i+1).padStart(2,'0')+'</span><b>'+title+'</b><p>'+detail+'</p></li>').join('')+'</ol></figure>';
}
function clipView(file,width,height,rect,cls,alt='',loading='lazy'){
 const [x,y,w,h]=rect||[0,0,width,height];
 const style='aspect-ratio:'+w+'/'+h+';--ui-left:'+(-x/w*100)+'%;--ui-top:'+(-y/h*100)+'%;--ui-width:'+(width/w*100)+'%;--ui-height:'+(height/h*100)+'%';
 return '<span class="ui-viewport '+cls+'" style="'+style+'"><img src="assets/'+file+'" width="'+width+'" height="'+height+'" alt="'+alt+'" loading="'+loading+'" decoding="async"></span>';
}
function mobileView(file,width,height,alt='',loading='lazy',marks=[]){
 // Existing composited pictures are clipped to the app content before receiving one native frame.
 const crop=file==='sub2.webp'?[22,76,392,769]:file==='sub5.webp'?[16,26,316,671]:[0,0,width,height];
 const [x,y,w,h]=crop;
 let view=clipView(file,width,height,crop,'phone-display',alt,loading);

 return '<span class="phone-unit">'+view+'<i class="phone-camera" aria-hidden="true"></i></span>';
}
function screenEvidence(e){
 if(!e)return '';
 const mobile=['phones','single-phone','paired-phones'].includes(e.layout);
 const preview=s=>'<figure class="screen-context"><button type="button" class="screen-preview '+(mobile?'mobile-preview':'')+'" data-file="'+s.file+'" data-alt="'+s.alt+'" data-width="'+s.width+'" data-height="'+s.height+'" data-mobile="'+mobile+'" aria-label="'+s.alt+'">'+(mobile?mobileView(s.file,s.width,s.height,s.alt):'<img src="assets/'+s.file+'" width="'+s.width+'" height="'+s.height+'" alt="'+s.alt+'" loading="lazy" decoding="async">')+'</button><figcaption>'+s.label+'</figcaption></figure>';
 const note=(n,anchor)=>'<section class="decision-note"'+(anchor==null?'':' data-anchor="'+anchor+'"')+'><h6>'+n[0]+'</h6><p>'+n[1]+'</p></section>';
 let content;
 if(e.layout==='paired-phones')content='<div class="paired-studies">'+e.shots.map((s,i)=>'<div class="paired-study">'+preview(s)+note(e.notes[i],null)+'</div>').join('')+'</div>';
 else if(mobile){content='<div class="mobile-studies">'+e.shots.map((s,i)=>{
  const indices=e.shots.length===1?e.notes.map((_,n)=>n):[i];
  const crop=s.file==='sub2.webp'?[22,76,392,769]:[0,0,s.width,s.height];
  const points=indices.map(n=>{const r=s.focus?.find(f=>f.note===n)?.rects[0];return {n,anchor:r?Math.max(.04,Math.min(.96,(r[1]+r[3]/2-crop[1])/crop[3])):.5}}).sort((a,b)=>a.anchor-b.anchor);
  return '<div class="mobile-study">'+preview(s)+'<div class="screen-insight">'+points.map(({n,anchor})=>note(e.notes[n],anchor)).join('')+'</div><svg class="study-connectors" aria-hidden="true"></svg></div>';
 }).join('')+'</div>';
 }else content='<div class="screen-shots">'+e.shots.map(preview).join('')+'</div>'+(e.notes.length?'<div class="web-insights">'+e.notes.map(n=>note(n,null)).join('')+'</div>':'');
 return '<section class="screen-evidence evidence-'+e.layout+'" aria-label="실제 화면과 설계 판단"><div class="screen-heading"><h5>'+e.title+'</h5></div>'+content+'</section>';
}
function contributionFocus(focus){
 if(!focus)return '';
 return '<aside class="contribution-focus" aria-label="직접 맡은 기여"><small>'+focus.eyebrow+'</small><dl>'+focus.items.map(([label,text])=>'<div><dt>'+label+'</dt><dd>'+text+'</dd></div>').join('')+'</dl><p>'+focus.foot+'</p></aside>';
}

function mapBuildRecord(){
 const drawings=[
  '<circle cx="31" cy="35" r="5"/><circle cx="103" cy="22" r="5"/><circle cx="160" cy="55" r="5"/><circle cx="68" cy="76" r="5"/><circle cx="179" cy="17" r="5"/>',
  '<path class="map-grid" d="M12 25h179M12 68h179M42 8v78M126 8v78"/><path class="map-old" d="M42 68l84-43h54"/><path class="map-edit" d="M42 68V25h138"/><circle cx="42" cy="68" r="4"/><circle cx="180" cy="25" r="4"/>',
  '<path class="map-grid" d="M12 26h179M12 64h179"/><path class="map-walk" d="M12 15h179"/><path class="map-crossing" d="M72 31v28M82 31v28M92 31v28M102 31v28"/><path class="map-width" d="M155 28v34m-4-30 4-4 4 4m-8 26 4 4 4-4"/>'
 ];
 const steps=[['POI 구축','배리어프리 지도에 필요한 POI를 하나씩 구축했습니다.'],['오류 대조·수정','기존 지도의 잘못된 정보를 확인하고 바로잡았습니다.'],['보행 정보 정제','로드뷰로 횡단보도·노란색 보도 위치를 대조하고 도로 폭을 정제했습니다.']];
 return '<figure class="map-build-record"><figcaption>지도 데이터를 만든 순서</figcaption><ol>'+steps.map(([title,text],i)=>'<li><svg viewBox="0 0 205 92" aria-hidden="true">'+drawings[i]+'</svg><h5>'+title+'</h5><p>'+text+'</p></li>').join('')+'</ol></figure>';
}
function mobilityRouteRecord(){
 return '<figure class="mobility-route-record"><figcaption>이용 유형을 경로의 조건으로</figcaption><div class="mobility-layout"><div class="mobility-source">'+mobileView('ieumgil-type.webp',720,1560,'저시력자와 보행약자로 구분하는 실제 이용 유형 선택 화면')+'</div><div class="mobility-branches"><p>휠체어도 하나로 묶지 않고</p><ul><li>전동휠체어</li><li>수동휠체어</li><li>일반 보행약자</li></ul><p>정제한 지도 정보와 각 이동 조건을<br>경로 설계에 반영</p></div></div></figure>';
}
function evidenceLedger(){
 return '<figure class="evidence-ledger"><figcaption>참여와 지출, 확인할 근거를 따로</figcaption><dl><div><dt>'+pict('camera')+'현장 참여</dt><dd><b>포토스탬프</b><p>실제로 활동에 참여했는지 확인</p></dd></div><div><dt>'+pict('budget')+'지출 내역</dt><dd><b>영수증 ↔ 결과보고서</b><p>활동 내용과 지출 항목을 대조</p></dd></div></dl></figure>';
}
function errorQuestions(){
 return '<figure class="error-questions"><figcaption>11가지 오류 중, 확인 기준을 나눈 예시</figcaption><dl><div><dt>중복 등록</dt><dd>두 정보가 같은 장소를 가리키는가?</dd></div><div><dt>카테고리 오분류</dt><dd>등록한 분류가 실제 업종과 맞는가?</dd></div><div><dt>매칭 오류</dt><dd>연결한 정보가 해당 장소의 정보인가?</dd></div></dl></figure>';
}
function consentFlow(){
 return '<figure class="consent-flow"><figcaption>약관·초기 분석으로 보내는 조건</figcaption><div class="consent-question"><span>서버의 신규 가입 여부</span><b>＋</b><span>기기의 필수 동의 이력</span></div><dl><div><dt>신규 가입 · 동의 이력 없음</dt><dd>약관 → 초기 분석</dd></div><div><dt>기존 회원 또는 동의 완료</dt><dd>대시보드로</dd></div></dl></figure>';
}
function usageCost(){
 return '<figure class="usage-cost"><figcaption>사용시간을 비용 판단의 기준으로</figcaption><p><b>구독료</b><i>÷</i><b>사용시간</b><i>＝</i><b>시간당 비용</b></p><small>화면의 요금·사용량은 프로젝트 예시 데이터입니다.</small></figure>';
}

function caseContent(p,j,id){
 if(id==='park-2')return guidepost(p);
 const item=p.sections[j];
 const evidencePhrases={map:['월평균 250건 이상','11가지','1주에서 3일'],press:['23명의 활동'],busan:['13일간','200회 이상'],park:['방문객 220명'],trip:['5개 캠퍼스'],sub:[],ops:[],art:[]};
 const emphasize=t=>evidencePhrases[p.key].reduce((html,term)=>html.replace(term,'<strong>'+term+'</strong>'),t);
 const body=item.body.map(t=>'<p>'+emphasize(t)+'</p>').join('');
 const table=item.rows?detailsList(item.rows):item.channel?channelRecord(item.channel):'';
 const next=item.next?'<a class="related-record" href="#'+item.next[0]+'"><div><small>'+item.next[1]+'</small><b>'+item.next[2]+'</b></div>'+icon('arrow')+'</a>':'';
 const note=item.aside?'<aside class="takeaway"><b>'+item.aside[0]+'</b><p>'+item.aside[1]+'</p></aside>':'';
 const media=screenEvidence(item.evidence);
 const demo=id==='art-2'?'<details class="room-demo" id="art-explore"><summary>작품을 고르는 흐름 체험</summary>'+galleryRoom()+'</details>':'';
 return body+(item.mapBuild?mapBuildRecord():'')+(item.mobilityRoutes?mobilityRouteRecord():'')+(item.evidenceLedger?evidenceLedger():'')+(item.errorQuestions?errorQuestions():'')+(item.consentFlow?consentFlow():'')+(item.usageCost?usageCost():'')+contributionFocus(item.focus)+media+table+caseSteps(item.steps)+(item.after?'<p>'+item.after+'</p>':'')+(item.measure?timedComparison():'')+note+example(p,j-1)+demo+next;
}
function narrative(p){
 const order=p.order||p.story.map((_,n)=>n+1);
 const link=(id,n,label)=>'<a href="#'+id+'"><span>'+num(n)+'</span>'+label+'</a>';
 const index='<aside class="story-nav"><h3>프로젝트 기록</h3>'+order.map((j,n)=>link(p.key+'-'+j,n+1,p.story[j-1][0])).join('')+(p.decisions?.length?link(p.key+'-tools',order.length+1,'선택과 근거'):'')+'</aside>';
 const rows=order.map((j,n)=>{
   const id=p.key+'-'+j;
   return '<section tabindex="-1" class="note" id="'+id+'"><div><span>'+num(n+1)+'</span><h4>'+p.headings[j-1]+'</h4></div>'+(id==='park-4'?caseContent(p,j,id)+diagram(id):(p.sections[j]?.steps||p.sections[j]?.focus?'':diagram(id))+caseContent(p,j,id))+'</section>';
 }).join('');
 return {index,rows};
}

const checks=[
 ['정상','연결됨','가능','변화 없음','앱과 데이터베이스가 모두 정상입니다. 이 시점의 상태를 다음 점검과 비교합니다.'],
 ['연결 중단','연결 끊김','불가','장애 발생 알림','앱은 실행 중이지만 데이터베이스 연결이 끊겨 요청을 처리할 수 없습니다. 이때 장애 알림을 보냅니다.'],
 ['장애 지속','연결 끊김','불가','추가 알림 없음','직전 점검과 같은 상태입니다. 이번 점검도 기록하되 같은 장애에 대한 알림을 반복하지 않습니다.'],
 ['복구','연결됨','가능','복구 알림','연결이 돌아와 요청을 다시 받을 수 있습니다. 장애 발생과 별개로 복구 시점을 알립니다.']
];
function simulation(){
 return '<section class="sim" id="ops-demo" tabindex="-1"><h4>데이터베이스 연결이 끊긴다면?</h4><small>점검 시점별 상태와 알림 예시</small><div role="group" aria-label="점검 단계">'+checks.map(([s],i)=>'<button type="button" aria-pressed="'+(i===1)+'">'+num(i+1)+' '+s+'</button>').join('')+'</div><div class="sim-live" aria-live="polite" aria-atomic="true"></div></section>';
}
function setCheck(i){
 const [,db,ready,event,reason]=checks[i];
 document.querySelectorAll('.sim button').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
 $('.sim-live').innerHTML='<dl>'+[['앱','실행 중'],['DB',db],['요청 처리',ready],['알림',event]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><p>'+reason+'</p>';
}
const order=[0,1,5,3,2,4,6,7];
const names=['SSAFY 필드트립','카카오 지도','부산이음길','애낌','서울숲 길찾기','울림 17기','Ops-Monitor','ARNNECT'];
const captions=[
 "정산 자료를 다시 받기 어려워 <strong>안내를 출발 전으로</strong> 옮겼습니다. 캠퍼스별 일정을 모아 안내 시점을 맞췄습니다.",
 "빈 주소만으로 폐업과 이전을 구분할 수 없어, <strong>판단에 필요한 확인 순서</strong>를 가이드로 남겼습니다.",
 "<strong>POI부터 배리어프리 지도를 구축</strong>하고, 이동 유형과 손 사용 조건에 맞춰 경로·기능을 설계했습니다.",
 "요금 화면을 보고도 다시 검색하는 질문이 남아, <strong>비교한 자리에서 조건 확인과 신청까지</strong> 이어지게 했습니다.",
 "발밑의 꽃을 돌아보게 하고 싶어, <strong>고래를 따라 사진을 찍는 경험 안에 공원 예절</strong>을 담았습니다.",
 "모두 같은 날 모이기 어려워, <strong>일정이 겹치는 2~3명이 함께 취재</strong>하고 공동 기사를 쓰도록 조정했습니다.",
 "앱이 켜져 있어도 DB 연결이 끊기면 요청은 실패합니다. <strong>앱과 DB를 나눠 점검</strong>하고 같은 장애의 반복 알림을 줄였습니다.",
 "관람객과 작가의 행동이 달라 <strong>작품 상세 API·상태 UI와 팬레터 진입을 구분</strong>했습니다."
];
const contributions=[
 ['교육 운영 · 필드트립 주 담당자','5개 캠퍼스 공통 가이드 배포'],
 ['장소 데이터 운영 지원','신규 담당자 인수인계 1주 → 3일'],
 ['팀장 · PM · 안드로이드 개발','일정 내 완료 · 13일간 팀 테스트 200회 이상'],
 ['서비스 기획 · 프론트엔드 개발','SSAFY Best Member · 팀 우수상(캠퍼스 3위)'],
 ['제안자 · 프로젝트 리더','엠보팅 1위, 시민참여예산 6억 5천만 원 반영'],
 ['기자단 기장 · 공동 취재','23명 일정 조율 · 차기 기수 선발 면접관'],
 ['개인 개발 · 운영 자동화','테스트 함수 48개 · 자동 빌드 검증'],
 ['작품 상세 개발 · 발표·미디어','작품 상세 API와 상태별 UI 구현']
];
const num=n=>String(n).padStart(2,'0');
const filters=[...document.querySelectorAll('.filters button')];
const main=$('#main'), reader=$('#reader'), tiles=$('#tiles');
const pages=[...main.children].filter(el=>el!==reader);
const appTitle=document.title;
let category=0,selected=-1;
const shot=screenShot;
function artwork(p){
  switch(p.key){
    case 'trip':return '<div class="trip-type">Field <em>Trip</em></div><div class="orbit"></div><div class="stamp">SSAFY</div>';
    case 'sub':return detective(p);
    case 'busan':return shot(p,0)+shot(p,1);
    case 'map':return places('placesTile');
    case 'park':return forest();
  case 'press':return reporter('reportTile');
    case 'ops':return '<svg viewBox="0 0 500 160"><path d="M-2 86h139l18-29 21 29h32l22-73 38 130 27-57h32l12-21 13 21h150"/></svg><b>Ops-Monitor</b>';
    case 'art':return shot(p,0);
  }
}
function cover(p){return '<div class="artwork art-'+p.key+'" aria-hidden="true">'+artwork(p)+'</div>'}
function processLine(key){
 const paths={
  gallery:'M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 5M17 9a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  cursor:'M8 7l3 14 3-5 5 4 2-2-5-5 5-2zM4 3l1 2M2 9h2m6-7v2',
  museum:'M2 9l10-6 10 6H2zM5 11v7m5-7v7m4-7v7m5-7v7M3 21h18',
  date:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4',
  photo:'M3 7h5l2-3h4l2 3h5v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  receipt:'M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 7h6M9 11h6M9 15h3',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6',
  doc:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h6',
  check:'M3 5h18v12H3zM8 21h8m-4 0v-4M9 11l2 2 4-4',
  chat:'M3 4h18v13H11l-5 4v-4H3zM7 9h10M7 12h6',
  pen:'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4M13 20h8',
  server:'M3 4h18v6H3zM3 14h18v6H3zM7 7h1m-1 10h1',
  pulse:'M2 12h5l3-8 4 16 3-8h5',
  send:'m3 10 18-7-7 18-3-8zM11 13 21 3',
  layout:'M3 4h18v16H3zM3 9h18M10 9v11',
  policy:'M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8 12l3 3 5-6',
  show:'M2 4h20M4 4v12h16V4M12 16v5m-4 0 4-3 4 3M8 12l3-3 2 2 3-3'
 };
 const series={
  trip:[['date','출발 전','일정과 방문지 취합'],['photo','현장 활동','포토스탬프 인증'],['receipt','활동비 정산','보고서와 영수증 대조']],
  map:[['search','월 250건 이상','장소 정보 검수'],['doc','오류 11가지','유형별 확인 순서'],['check','개발 서버','수정 결과 확인']],
  press:[['chat','참여 가능일','개별 요청 확인'],['date','23명 일정표','취재와 제출일 조율'],['pen','공동 기사','2~3인 단위 취재']],
  ops:[['server','실행 환경','Docker Compose'],['pulse','상태 점검','Health Check'],['send','결과 전송','Webhook']],
  art:[['gallery','전시장 걷기','그림으로 취향 찾기'],['cursor','작품 선택','마음에 드는 한 점'],['museum','작가의 미술관','3D 포트폴리오 감상']]
 };
 return '<ol class="process-line">'+series[key].map(([pic,title,desc])=>'<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[pic]+'"/></svg><b>'+title+'</b><span>'+desc+'</span></li>').join('')+'</ol>';
}// Project introductions, artwork and in-page navigation.
const editions={
 trip:['SSAFY 필드트립','정산이 끝나려면, 안내는 출발 전에.','교육 운영','전국 5개 캠퍼스','공통 가이드 작성 · 현장 운영 · 정산 확인'],
 map:['카카오 지도','폐업과 이전을 가르는, 확인 순서를 남기다.','데이터 운영','1주 → 3일','신규 담당자 인수인계 기간 단축'],
 busan:['부산이음길','갈 수 있는 길을 위해, 지도부터 다시 만들었습니다.','자율 프로젝트','SSAFY Best Member','자율 프로젝트 개인 수상 · 역할 재조정 후 일정 내 완료'],
 sub:['애낌','쓴 시간과 새는 돈을 보고, 구독을 다시 판단하도록.','특화프로젝트','SSAFY Best Member','특화프로젝트 개인 수상 · 팀 우수상(캠퍼스 3위)'],
 park:['서울숲 길찾기','고래를 따라간 포토존에서, 발밑의 꽃을 돌아보게.','공공 서비스 디자인','서울특별시장상 창의상','서울시 엠보팅 1위 · 시민참여예산 6억 5천만 원 반영'],
 press:['울림 17기','모두 모이기 어려워, 같은 날 가능한 2~3명을 묶었습니다.','기자단 운영','공동 기사 마감 준수','2~3인 공동 취재 · 차기 기수 선발 면접관'],
 ops:['Ops-Monitor','켜진 앱도 요청은 실패할 수 있어, 앱과 DB를 나눠 점검했습니다.','운영 자동화','테스트 함수 48개','장애 감지 · 복구 · 리포트 저장 등 검증 항목 작성'],
 art:['ARNNECT','그림에서 취향을 찾고, 작가의 세계로 걸어 들어가도록.','프론트엔드 · 발표','작가별 3D 미술관','신진 예술인의 작품을 모은 포트폴리오']
};
function handset(p){
 return '<span class="shell" aria-hidden="true"><span class="glass">'+screenShot(p,0)+screenShot(p,1)+'</span></span>';
}
function detective(p){
 return '<span class="detective"><span>'+shot(p,2)+'</span><i class="token" aria-hidden="true">₩</i><i class="token" aria-hidden="true">₩</i></span>';
}
function previewButton(p,i,body){
 return '<button class="asset-preview" data-index="'+i+'" aria-label="'+p.photos[i]+' 확대">'+body+'<span class="asset-zoom">'+icon('expand')+'</span></button>';
}
function illustration(p){
 switch(p.key){
  case 'trip':return '<div class="file-art">'+$('.documents .bundle').outerHTML+'</div>';
  case 'map':return places('placesHero');
  case 'busan':return '<span class="route-line" aria-hidden="true"></span>'+
  '<button type="button" class="second-phone" aria-label="부산이음길 화면 전환"><span class="shell"><span class="glass">'+shot(p,1)+shot(p,0)+'</span></span></button>'+
  '<button type="button" class="switch-screen" aria-label="다음 부산이음길 화면 보기">'+handset(p)+'</button>'+
  '<div class="demo-bar" role="group" aria-label="부산이음길 화면 미리보기"><button class="demo-step" aria-pressed="true">이용 유형</button><button class="demo-step" aria-pressed="false">음성 입력</button><button class="demo-play" aria-label="화면 전환 일시 정지"></button><button class="demo-zoom" aria-label="현재 화면 확대">'+icon('expand')+'</button></div>';
  case 'sub':return previewButton(p,2,detective(p));
  case 'park':return previewButton(p,0,'<div class="park-print"><b>Seoul Forest</b>'+shot(p,0)+'<span>서울디자인거버넌스 <i>2022</i></span></div>');
  case 'press':return reporter('reportHero');
  case 'ops':return '<div class="monitor"><div><i></i><i></i><i></i>Ops-Monitor</div><svg viewBox="0 0 440 124"><path d="M0 58h83l16-21 19 21h47l15-43 30 96 19-53h32l17-12 7 12h52l14-36 17 58 13-22h59"/></svg><span>Health Check　→　Webhook</span></div><div class="tests"><b>48</b> Tests</div>';
  case 'art':return previewButton(p,0,shot(p,0))+'<a class="enter-room" href="#art-room" aria-label="아넥트 작품 선택 체험으로 이동">Enter</a>';
 }
}
// Compact reading cues: use only results and evidence already documented in the cases.
const scanHighlights={
 trip:{keywords:['운영 기준 표준화','일정 조율','정산 검증'],value:'5개 캠퍼스',label:'전국 공통 운영 가이드 배포',detail:'현장 운영 · 참여 확인 · 정산 검토',cardEm:'5개 캠퍼스'},
 map:{keywords:['데이터 검수','업무 표준화','온보딩 개선'],value:'1주 → 3일',label:'신규 담당자 인수인계 기간 단축',detail:'',support:[['250건+','월평균 장소 검수'],['11가지','반복 오류 유형']],cardEm:'1주 → 3일'},
 press:{keywords:['일정 조율','공동 취재','커뮤니케이션'],value:'23명',label:'기자단 일정 조율',detail:'공동 기사 마감 준수 · 2~3인 공동 취재 · 차기 기수 선발 면접관',cardEm:'23명'},
 sub:{keywords:['서비스 기획','프론트엔드','업무 자동화'],value:'캠퍼스 3위',label:'팀 우수상',detail:'SSAFY Best Member · 특화프로젝트 개인 수상',cardEm:'캠퍼스 3위'},
 busan:{keywords:['프로젝트 관리','접근성 설계','현장 검증'],value:'200회 이상',label:'13일간 팀 A/B·기능 테스트',detail:'SSAFY Best Member · 자율 프로젝트 개인 수상 · 역할 재조정 후 일정 내 완료',cardEm:'200회 이상'},
 park:{keywords:['공공 서비스 기획','사용자 조사','프로젝트 리딩'],value:'6억 5천만 원',label:'시민참여예산 반영',detail:'서울시 엠보팅 1위 · 서울특별시장상 창의상',support:[['220명','팀의 방문객 인터뷰']],cardEm:'6억 5천만 원'},
 ops:{keywords:['운영 자동화','장애 대응','테스트 설계'],value:'48개',label:'테스트 함수 작성',detail:'장애 감지 · 복구 · 리포트 저장 등 검증 항목 작성',cardEm:'48개'},
 art:{keywords:['작품 상세 API','상태별 UI','발표·미디어'],value:'작품 상세 API 연동',label:'관람에서 다음 행동까지',detail:'React 상태별 UI · 약관·지침 · 발표·미디어 제작',cardEm:'API'}
};
function skillCues(p){
 return '<ul class="case-keywords" aria-label="핵심 역량">'+scanHighlights[p.key].keywords.map(k=>'<li>'+k+'</li>').join('')+'</ul>';
}
function resultCues(p){
 const h=scanHighlights[p.key];
 return '<strong class="case-result-value">'+h.value+'</strong><span class="case-result-label">'+h.label+'</span>'+(h.detail?'<span class="case-result-detail">'+h.detail+'</span>':'')+(h.support?'<ul class="case-result-evidence" aria-label="관련 지표">'+h.support.map(([v,l])=>'<li><b>'+v+'</b><small>'+l+'</small></li>').join('')+'</ul>':'');
}
function tileResult(p,i){
 const text=contributions[i][1], value=scanHighlights[p.key].cardEm;
 return text.replace(value,'<strong>'+value+'</strong>');
}
function detailView(p,i){
 const [name,tagline,kind,outcome,caption]=editions[p.key];
 const lead=p.lead;
 const period=p.when.includes('프로젝트')?p.when:p.key==='trip'?'2026.09 – 재직 중':p.when;
 const poster='<div class="poster"><div class="wrap poster-inner"><div class="poster-text"><div class="pretitle">'+kind+'<i></i>'+p.name.split(' · ')[0]+'</div><h2 tabindex="-1">'+name+'</h2><h3>'+tagline+'</h3><p>'+lead+'</p></div>'+
 '<div class="visual" '+(p.key==='busan'?'data-view="0"':['sub','art','park'].includes(p.key)?'':'aria-hidden="true"')+'>'+illustration(p)+'</div></div></div>';
 const facts='<dl class="facts"><div><dt>'+(p.when.includes('프로젝트')?'구성':'기간')+'</dt><dd>'+period.replace(' / ','<br>')+'</dd></div><div><dt>맡은 일</dt><dd>'+p.role.replace(' · ','<br class="fact-break"><i class="fact-sep"> · </i>')+'</dd></div><div class="case-result"><dt>결과</dt><dd>'+resultCues(p)+'</dd></div></dl>';
 const {index,rows}=narrative(p);
 const choices=toolPanel(p)+(p.repository?'<a class="repository-link" href="'+p.repository+'" target="_blank" rel="noopener noreferrer" aria-label="'+names[i]+' GitHub 저장소 보기 · 새 창"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/></svg><span><b>GitHub에서 프로젝트 보기</b><small>README · 구현 코드</small></span>'+icon('arrow')+'</a>':'');
 const media=p.key==='sub'?'':p.key==='art'?'':p.key==='ops'?simulation():p.key==='busan'?'<div class="trial"><strong>13일간 <em>200회 이상</em></strong><p>7인 팀의 A/B 테스트와 기능 테스트를 합한 횟수입니다. 음성으로 입력한 목적지와 실제 이동 경로를 함께 확인했습니다.</p></div>':p.photos&&p.key!=='art'?photos(p):processLine(p.key);
 return '<div class="reading">'+poster+'<div class="wrap article-wrap">'+facts+'<div class="story-grid">'+index+'<div class="story-body">'+media+rows+choices+'</div></div></div></div>';
}
order.forEach((i,pos)=>{
 const p=projects[i];
 if(['trip','map','busan','sub'].includes(p.key))return;
 const tile=document.createElement('a');tile.className='tile';tile.href='#'+p.key;
 tile.dataset.index=i;
 tile.innerHTML=cover(p)+'<span class="work-meta">'+contributions[i][0]+'</span><div class="caption"><h3>'+names[i]+'</h3>'+icon('arrow','out')+'</div><p>'+captions[i]+'</p><div class="summary-line">'+tileResult(p,i)+'</div>';
 tiles.append(tile);
});
projects.forEach((p,i)=>{

 const card=document.createElement('article');
 card.id=p.key;card.className='case';card.hidden=true;
 card.innerHTML=detailView(p,i)+
 '<div class="paper"><small>'+p.name+'</small><h3>'+p.title+'</h3><p>'+p.when+' · '+p.role+'</p><strong>'+p.result+'</strong>'+story(p)+photos(p,true)+'</div>';
 cards.append(card);
 card.querySelectorAll('.gallery button,.asset-preview').forEach(btn=>btn.onclick=()=>{active=p;activeScreens=null;showPhoto(Number(btn.dataset.index))});
 const screenButtons=[...card.querySelectorAll('.screen-preview')];
 screenButtons.forEach((btn,n)=>btn.onclick=()=>{active=p;activeScreens=screenButtons.map(b=>({src:'assets/'+b.dataset.file,file:b.dataset.file,alt:b.dataset.alt,width:+b.dataset.width,height:+b.dataset.height,mobile:b.dataset.mobile==='true'}));showPhoto(n)});
});
$('#intro .phone').innerHTML=mobileView('sub2.webp',436,867,'애낌 구독료 비교 화면','eager');
$('#intro .hero-busan').innerHTML=mobileView('ieumgil-voice.webp',720,1560,'부산이음길 음성 입력 화면','eager');
const appPicture=$('.sub-app'),appBody=document.createElement('span');appBody.className='sub-app';appBody.innerHTML=mobileView('sub2.webp',436,867,'애낌 실제 추천 화면');appPicture.replaceWith(appBody);
$('#art-explore').addEventListener('toggle',()=>{if($('#art-explore').open&&!$('#art-room .art-study'))displayStudies()});
zoom.addEventListener('close',()=>{activeScreens=null});
document.querySelectorAll('.sim button').forEach((b,i)=>b.onclick=()=>setCheck(i));
setCheck(1);
initDesk();
$('#paper-index').innerHTML='<h2>프로젝트</h2><ol>'+projects.map((p,i)=>'<li><b>'+num(i+1)+'</b><a href="#'+p.key+'">'+names[i]+'</a><div>'+p.title+'</div></li>').join('')+'</ol>';
$('#decisions').innerHTML=projects.filter(p=>p.decisions?.length).map(p=>'<section><h3>'+p.name+'</h3>'+p.decisions.map(d=>'<h4>'+d.title+'</h4><p>'+d.context+' '+d.decision+'</p>').join('')+'</section>').join('');

function subset(){
 return (window.portfolioReads?.rank(order)||order).filter(i=>!category||projects[i].category===filters[category].textContent);
}
function filter(i){
 category=filters.length?i:0;
 tiles.classList.toggle('filtered',i!==0);tiles.classList.toggle('pair',i===3);
 const allowed=subset();
 filters.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 for(const el of tiles.children)el.hidden=!allowed.includes(+el.dataset.index);
 const visible=[...tiles.children].filter(el=>!el.hidden).length;
 $('#count').textContent=num(visible);
 $('#total').textContent='다른 프로젝트 '+visible+'개';
}
filters.forEach((btn,i)=>btn.onclick=()=>filter(i));
const scope=document.querySelectorAll('.scope button');
scope.forEach((btn,i)=>btn.onclick=()=>{
 scope.forEach(b=>b.setAttribute('aria-pressed',b===btn));
 document.querySelectorAll('.history li:not([data-job])').forEach(el=>el.hidden=i===1);
});
function route(hash,restore){
 const dest=document.getElementById(hash.slice(1))||$('#intro');
 if(dest.closest('details'))dest.closest('details').open=true;
 const key=dest.closest('.case')?.id;
 selected=projects.findIndex(p=>p.key===key);
 const inner=selected!==-1;
 document.body.classList.toggle('in-case',inner);
 reader.hidden=!inner;
 pages.forEach(page=>page.hidden=inner);
 for(const item of cards.children)item.hidden=item.id!==key;
 let target=dest;
 if(inner){
  reader.dataset.key=key;
  if(key==='art'&&$('#art-explore').open&&!$('#art-room .art-study'))displayStudies();
  if(!subset().includes(selected))filter(0);
  const list=subset(),n=list.indexOf(selected);
  $('#position').textContent=num(n+1)+' / '+num(list.length);
  for (const step of [-1,1]){
   const a=$(step===1?'#nextCase':'#prevCase'),j=list[(n+step+list.length)%list.length];
   a.href='#'+projects[j].key;
   a.dataset.project=projects[j].key;
   const title='<span><small>'+(step===1?'다음 프로젝트':'이전 프로젝트')+'</small>'+names[j]+'<em>'+editions[projects[j].key][1]+'</em></span>';
   a.innerHTML=step===1?title+icon('arrow'):icon('arrow','left')+title;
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
 else if(target.matches('.chapters article')){
  const n=chapters.indexOf(target),before=chapters.slice(0,n).reduce((sum,item)=>sum+item.offsetHeight,0);
  window.scrollTo(0,scrollY+feature.getBoundingClientRect().top+before-headerHeight());
 }else target.scrollIntoView({block:'start'});
 window.dispatchEvent(new CustomEvent('portfolio:navigate',{detail:{project:key||null,target:dest.id,restoring:restore?.scroll!=null}}));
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
window.addEventListener('popstate',e=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());filter(e.state?.category||0);route(location.hash,e.state)});

let startX;
zoom.addEventListener('touchstart',e=>{startX=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
zoom.addEventListener('touchend',e=>{
 if(startX==null)return;
 const dx=e.changedTouches[0].clientX-startX;
 if(Math.abs(dx)>50)showPhoto(photoIndex+(dx<0?1:-1));
 startX=null;
},{passive:true});
const bar=$('header');


function showPhoto(i) {
 const count=activeScreens?activeScreens.length:active.photos.length;photoIndex=(i+count)%count;
 const entry=activeScreens?activeScreens[photoIndex]:null,alt=entry?entry.alt:active.photos[photoIndex];
 const mobile=entry?entry.mobile:active.key==='busan'||(active.key==='sub'&&photoIndex<2);
 const file=entry?entry.file:files[active.key][photoIndex],holder=$('#enlarged');
 if(mobile){
  const w=entry?.width||(active.key==='busan'?720:photoIndex===0?436:349),h=entry?.height||(active.key==='busan'?1560:photoIndex===0?867:720);
  holder.className='evidence-image mobile-modal';holder.innerHTML=mobileView(file,w,h,alt,'eager');
 }else{
  holder.className=entry?'evidence-image':active.key==='sub'&&photoIndex===2?'hamster-photo':'';
  holder.innerHTML='<img src="assets/'+file+'" alt="'+alt+'">';
 }
 $('#caption').textContent=alt+'　'+(photoIndex+1)+' / '+count;
 zoom.querySelectorAll('.prev,.next').forEach(el=>el.hidden=count<2);if(!zoom.open)zoom.showModal();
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
 ['김지윤　/　운영 · 기획','<em>Flow</em><span>maker<i>.</i></span>','사람마다 다른 상황을 듣고,<br>함께 일할 수 있는 기준과 흐름을 만듭니다.','대표 프로젝트 보기','planning'],
 ['SSAFY 필드트립　/　교육 운영','다섯 곳의 일정,<br><em>하나의 기준.</em>','현장을 떠난 뒤 다시 모으기 어려운 자료.<br>필요한 증빙과 참여 기준을 출발 전에 안내했습니다.','필드트립 보기','trip'],
 ['부산이음길　/　지도 구축 · 기능 설계','갈 수 있는 길의 출발점,<br><em>지도부터 다시.</em>','POI·도로 폭·보도 위치를 정제하고,<br>이동 조건과 손 사용 상황에 맞춰 경로와 기능을 설계했습니다.','부산이음길 보기','busan'],
 ['애낌　/　기획 · 프론트엔드','구독료의 행방,<br><em>탐정과 함께 찾다.</em>','잊은 결제와 놓친 혜택을 사건과 단서로 풀어<br>발표의 탐정 사무소를 실제 앱의 애니메이션으로 이었습니다.','애낌 보기','sub']
];
const heroFacts=[null,['5개 캠퍼스','공통 가이드 · 현장 확인 · 정산'],['13일 · 200회+','7인 팀 A/B·기능 테스트'],['캠퍼스 3위','특화프로젝트 팀 우수상']];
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
 props.forEach(prop=>{const visible=scene===0?prop.dataset.heroKey!=='busan':prop.dataset.heroKey===key;prop.inert=!visible;prop.hidden=!visible});
 const fact=heroFacts[scene],results=$('.hero-results');results.hidden=!fact;
 results.innerHTML=fact?'<a href="#'+key+'"><strong>'+fact[0]+'</strong><span>'+fact[1]+'</span></a>':'';
 intro.setAttribute('aria-label',scene===0?'김지윤 포트폴리오 소개':projects.find(p=>p.key===key)?.name+' 하이라이트');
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
 ctx.fillStyle='#dce5f2';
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
 intro.classList.toggle('paused',paused);scheduleScroll();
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
// Match each story to its artwork without intercepting wheel or touch input.
const feature=$('.feature'), spread=$('.spread'), chapters=[...document.querySelectorAll('.chapters article')];
const illustrations=[...spread.children],chapterButtons=[...document.querySelectorAll('.chapter-nav button')];
const compact=matchMedia('(max-width:800px),(max-height:570px)');
const sectionLinks=[...nav.querySelectorAll('a[href^="#"]')];
const roots=sectionLinks.map(a=>$(a.hash));
const lead=$('.lead'),headerHeight=()=>bar.offsetHeight;
let pendingFrame=0;
function alignStories(){
 illustrations.forEach((plate,i)=>{
  chapters[i].prepend(plate);
 });
 scheduleScroll();
}
const clamp=value=>Math.min(1,Math.max(0,value));
function renderScroll(){
 pendingFrame=0;
 const h=innerHeight,y=scrollY,top=headerHeight(),center=(h+top)/2;
 const reading=selected!==-1;
 const extent=document.documentElement.scrollHeight-h;

 const move=!paused&&!reduced.matches;
 const travel=reading||!move?0:clamp(y/(intro.offsetHeight*.75));
 const rects=reading?[]:chapters.map(el=>el.getBoundingClientRect());
 let current=0,section=reading?sectionLinks.findIndex(a=>a.hash==='#approach'):-1,ink=1;
 if(!reading){
  rects.forEach((box,i)=>{if(box.top<=center)current=i});
  roots.forEach((root,i)=>{if(root.getBoundingClientRect().top<=top+72)section=i});
  if(y>extent-4)section=roots.length-1;
  if(move)ink=clamp((h-lead.getBoundingClientRect().top)/(h*.42));
 }
 bar.classList.toggle('stuck',y>15);
 const workBounds=reading?null:tiles.closest('#work').getBoundingClientRect();
 bar.classList.toggle('over-work',!!workBounds&&workBounds.top<=top+1&&workBounds.bottom>top+1);
 bar.style.setProperty('--read',clamp(y/Math.max(1,extent)).toFixed(4));
 sectionLinks.forEach((a,i)=>{
  if(i===section){if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')}
  else a.removeAttribute('aria-current');
 });
 const progress=travel.toFixed(4);
 if(intro.style.getPropertyValue('--travel')!==progress)intro.style.setProperty('--travel',progress);
 if(reading){
  const currentCase=cards.children[selected];
  const links=currentCase.querySelectorAll('.story-nav a');
  let currentNote=-1;
  links.forEach((link,i)=>{if($(link.hash).getBoundingClientRect().top<=top+110)currentNote=i});
  if(y>=extent-5)currentNote=links.length-1;
  links.forEach((link,i)=>{
   if(currentNote===i)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  });
  return;
 }
 lead.style.setProperty('--inked',ink.toFixed(3));
 if(feature.dataset.current!==String(current)){
  feature.dataset.current=current;
  chapterButtons.forEach((b,i)=>b.setAttribute('aria-pressed',i===current));
 }
 illustrations.forEach((el,i)=>{
   const box=rects[i];
   const drift=move?clamp((center-box.top)/box.height)*2-1:0;
   el.style.setProperty('--drift',drift.toFixed(3));
 });
}
function scheduleScroll(){if(!pendingFrame)pendingFrame=requestAnimationFrame(renderScroll)}
chapterButtons.forEach((btn,i)=>btn.addEventListener('click',()=>{
 const box=chapters[i].getBoundingClientRect();
 window.scrollTo({top:scrollY+box.top+box.height/2-(innerHeight+headerHeight())/2,behavior:reduced.matches||paused?'instant':'smooth'});
}));
compact.addEventListener('change',alignStories);
addEventListener('scroll',scheduleScroll,{passive:true});
addEventListener('resize',scheduleScroll);
addEventListener('pageshow',scheduleScroll);
new ResizeObserver(scheduleScroll).observe(main);
alignStories();
if(location.hash){
 const entryHash=location.hash;
 route(entryHash);
 // The Korean webfont can change line breaks above a deep link.
 const input=new AbortController();
 for(const name of ['wheel','touchstart','pointerdown','keydown','popstate']){
  window.addEventListener(name,()=>input.abort(),{once:true,passive:true,signal:input.signal});
 }
 document.fonts.ready.then(()=>{
  if(!input.signal.aborted&&location.hash===entryHash)route(entryHash);
  input.abort();
 });
}
renderScroll();

const share=$('#share'),urlField=$('#copy-url');
let copiedTimer;
share.onclick=async()=>{
 const url=(location.protocol==='file:'?'https://yooneverse.github.io/':location.origin+location.pathname)+(selected<0?'':location.hash);
 try{
  await navigator.clipboard.writeText(url);
  $('#share span').textContent='링크를 복사했어요';
  clearTimeout(copiedTimer);
  copiedTimer=setTimeout(()=>$('#share span').textContent='링크 복사',2300);
 }catch{
  urlField.value=url;urlField.hidden=false;urlField.focus();urlField.select();
 }
};
// The preview uses the two approved screenshots, never the microphone.
const demo=$('#busan .visual');
const playPreview=demo.querySelector('.demo-play');
const steps=[...demo.querySelectorAll('.demo-step')];
const busan=projects.find(p=>p.key==='busan');
const cameo=$('.access');
const demoButton=demo.querySelector('.switch-screen');
const teaser=document.createElement('button');
teaser.className='switch-screen';
teaser.innerHTML=handset(busan);
cameo.querySelector('.device').replaceWith(teaser);
cameo.removeAttribute('aria-hidden');
$('.spread').removeAttribute('aria-hidden');
let screenNo=0,clockId,previewPaused=reduced.matches,shown=false,teaserShown=false;
function chooseScreen(index){
 screenNo=index;
 demo.dataset.view=cameo.dataset.view=String(index);
 steps.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 const text=busan.photos[index]+' 화면 · '+busan.photos[1-index]+' 화면 보기';
 demo.querySelector('.second-phone').setAttribute('aria-label',busan.photos[1-index]+' 화면 · '+busan.photos[index]+' 화면 보기');
 demoButton.setAttribute('aria-label',text);
 teaser.setAttribute('aria-label',text);
 cameo.querySelector('.sound').lastChild.textContent=index?'음성 입력':'이용 유형';
 demo.querySelector('.demo-zoom').setAttribute('aria-label',busan.photos[index]+' 확대');
}
function scheduleDemo(){
 clearTimeout(clockId);
 const onPage=shown&&selected===projects.indexOf(busan);
 const onHome=teaserShown&&selected<0&&!paused&&feature.dataset.current===String(chapters.findIndex(ch=>ch.id==='fieldtest'));
 if(!document.hidden&&!zoom.open&&!previewPaused&&(onPage||onHome)){
  clockId=setTimeout(()=>{chooseScreen(1-screenNo);scheduleDemo()},4200);
 }
}
function updatePlayback(stop){
 previewPaused=stop;
 playPreview.setAttribute('aria-label',stop?'화면 전환 재생':'화면 전환 일시 정지');
 playPreview.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(stop?'M5 3L16 10 5 17Z':'M7 4v12M13 4v12')+'"/></svg>';
 scheduleDemo();
}
function selectStep(i){
 chooseScreen(i);
 updatePlayback(true);
}
function toggleStep(){selectStep(1-screenNo)}
steps.forEach((btn,i)=>btn.onclick=()=>selectStep(i));
playPreview.onclick=()=>updatePlayback(!previewPaused);
for(const button of [teaser,demoButton,demo.querySelector('.second-phone')]){
 let touch=null,swiped=false;
 button.addEventListener('touchstart',e=>{touch=e.touches[0];swiped=false},{passive:true});
 button.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  if(Math.abs(dx)>34&&Math.abs(dx)>1.4*Math.abs(e.changedTouches[0].clientY-touch.clientY)){
   swiped=true;toggleStep();
  }
  touch=null;
 },{passive:true});
 button.onclick=e=>{if(!swiped||e.detail===0)toggleStep();swiped=false};
 button.onpointerdown=e=>{if(e.pointerType!=='touch')swiped=false};
 button.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();toggleStep()}};
}
demo.querySelector('.demo-zoom').onclick=()=>{active=busan;showPhoto(screenNo);scheduleDemo()};
zoom.addEventListener('close',()=>{if(active===busan)chooseScreen(photoIndex);scheduleDemo()});
const demoObserver=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(e.target===demo)shown=e.isIntersecting;
  if(e.target===cameo)teaserShown=e.isIntersecting;
 }
 scheduleDemo();
},{threshold:.2});
demoObserver.observe(cameo);
demoObserver.observe(demo);
new MutationObserver(scheduleDemo).observe(feature,{attributes:true,attributeFilter:['data-current']});
motion.addEventListener('click',scheduleDemo);
document.addEventListener('visibilitychange',scheduleDemo);
reduced.addEventListener('change',()=>updatePlayback(reduced.matches));
chooseScreen(0);
updatePlayback(previewPaused);
size();run();

// Connect source-screen coordinates to the actual caption headings after layout.
(()=>{
 let pending=false;
 const fit=(n,a,b)=>Math.min(Math.max(n,a),Math.max(a,b));
 function draw(){
  pending=false;
  document.querySelectorAll('.mobile-study').forEach(row=>{
   const screen=row.querySelector('.phone-display'),aside=row.querySelector('.screen-insight'),notes=[...aside.children],svg=row.querySelector('.study-connectors');
   let r=row.getBoundingClientRect();if(!r.width||!screen)return;
   let sr=screen.getBoundingClientRect(),frame=row.querySelector('.phone-unit').getBoundingClientRect();const heights=notes.map(n=>n.getBoundingClientRect().height);
   const gap=20,h=Math.ceil(Math.max(row.querySelector('.screen-context').getBoundingClientRect().height,heights.reduce((a,b)=>a+b,0)+gap*Math.max(0,notes.length-1)));
   if(aside.style.height!==h+'px')aside.style.height=h+'px';
   r=row.getBoundingClientRect();sr=screen.getBoundingClientRect();frame=row.querySelector('.phone-unit').getBoundingClientRect();
   const desired=notes.map((n,i)=>fit(sr.top-r.top+Number(n.dataset.anchor)*sr.height-12,0,h-heights[i]));
   for(let i=1;i<desired.length;i++)desired[i]=Math.max(desired[i],desired[i-1]+heights[i-1]+gap);
   for(let i=desired.length-1;i>=0;i--){desired[i]=Math.min(desired[i],h-heights[i]);if(i<desired.length-1)desired[i]=Math.min(desired[i],desired[i+1]-heights[i]-gap);desired[i]=Math.max(0,desired[i]);}
   notes.forEach((n,i)=>{const top=Math.round(desired[i]);if(n.style.top!==top+'px')n.style.top=top+'px'});
   const ar=aside.getBoundingClientRect(),rowHeight=Math.max(h,row.getBoundingClientRect().height);
   svg.setAttribute('viewBox','0 0 '+r.width+' '+rowHeight);
   svg.innerHTML=notes.map(n=>{
    const head=n.querySelector('h6').getBoundingClientRect(),x0=frame.right-r.left+3,x1=ar.left-r.left-7,y0=sr.top-r.top+Number(n.dataset.anchor)*sr.height,y1=head.top-r.top+head.height/2,mid=(x0+x1)/2;
    return '<path d="M'+x0+' '+(y0-5)+'v10m0-5H'+(x0+5)+'C'+mid+' '+y0+' '+mid+' '+y1+' '+x1+' '+y1+'"/>';
   }).join('');
  });
 }
 const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(draw)}};
 const observer=new ResizeObserver(schedule);document.querySelectorAll('.mobile-study .screen-context,.mobile-study .decision-note').forEach(n=>observer.observe(n));
 window.addEventListener('resize',schedule);window.addEventListener('portfolio:navigate',schedule);document.fonts.ready.then(schedule);schedule();
})();

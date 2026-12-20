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
const files={sub:['sub2.webp','sub5.webp','detective.png'],art:['art1.png'],park:['park1.png','park2.png','park3.png'],busan:['busan1.webp','busan2.webp']};
const source=(p,i)=>'assets/'+files[p.key][i];
function example(p,j){
 return p.message && j===2?'<aside class="whale-note"><small>고래 AR 필터 · 공원 에티켓 문구 예시</small><blockquote>“'+p.message+'”</blockquote></aside>':'';
}
function story(p) {
  return p.story.map(([label,text],j) => '<section class="paragraph"><h4>'+label+'</h4>'+(p.key==='park'&&j===3?diagram('park-4'):'<p>'+text+'</p>')+example(p,j)+'</section>').join('');
}
function screenShot(p,i,alt=''){
 const img='<img src="'+source(p,i)+'" alt="'+alt+'">';
 return p.key==='busan'?'<span class="device'+(i===1?' voice':'')+'">'+img+'</span>':img;
}
function photos(p,print=false) {
  if (!p.photos) return '';
  return '<div class="gallery '+p.key+'">'+p.photos.map((alt,i) => {
    if (!print && ((p.key==='sub' && i===2)||(p.key==='park' && !i)))return '';
    const image = screenShot(p,i,alt);
    const caption = '<figcaption>'+alt+'</figcaption>';
    return '<figure>'+(print ? image : '<button data-index="'+i+'" aria-label="'+alt+' 확대">'+image+icon('expand')+'</button>')+caption+'</figure>';
  }).join('')+'</div>';
}
const glyphs={
 people:'M14 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M8 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8M16 4a4 4 0 0 1 0 7m1 4q5 0 5 6',
 guide:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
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
function masthead(){
 return '<div class="edition" aria-hidden="true"><div class="issue"><small>문화체육관광부 대학생 기자단</small><i>2022</i></div><strong>울림</strong><div class="ripples">'+Array.from({length:13},(_,i)=>'<i style="--n:'+i+'"></i>').join('')+'</div><div class="issue-end"><b>17</b><small>기장 · 공동 취재<br>포트폴리오용 재구성</small></div></div>';
}
const diagrams={
 'trip-1':[['calendar','캠퍼스별','방문지 · 일정'],['people','운영 담당자','기준 · 안내 시점'],['guide','교육생','참여 기록 · 증빙']],
 'map-3':[['lookup','실제 사례','판단 근거 파악'],['guide','검수 가이드','11개 유형별 확인'],['tasks','인수인계','1주 → 3일']],
 'busan-2':[['tasks','진행 파악','Jira · 스크럼 · 회고'],['people','파트 리더 회의','인력이 필요한 업무'],['talk','일대일 면담','기여할 수 있는 역할']],
 'busan-4':[['display','프론트엔드','화면 개발 담당'],['route','시연 준비','장소 섭외 참여'],['people','시연','서비스 시연 담당']],
 'sub-3':[['talk','멘토 피드백','우려 사항 확인'],['display','시안 비교','기존 안과 대안 검토'],['people','팀 의견 조율','멘토 재검토 후 구현']],
 'sub-5':[['tasks','업무 배분','5인 팀 담당 업무'],['calendar','일정 공유','우선순위와 마감일'],['send','공지 자동화','팀 채널로 전달']],
 'park-1':[['people','12명','프로젝트 팀'],['talk','7명','현장 조사 참여'],['lookup','220명','서울숲 방문객 인터뷰']],
 'park-4':[['vote','1위','서울시 엠보팅'],['budget','6억 5천만 원','시민참여예산 반영'],['award','창의상','서울특별시장상']],
 'press-2':[['calendar','23명 전체','취재일 · 제출 현황 공유'],['talk','일대일','변경 가능 일정 확인'],['people','2~3명씩','공동 취재 · 집필']],
 'art-3':[['museum','전시 작품','저작권 검토'],['people','이미지 속 인물','초상권 검토'],['guide','이용정책','검토 사항 반영']]
};
function diagram(id){
 const steps=diagrams[id];
 if(!steps)return '';
 const outcome=id==='park-4';
 return '<ol class="diagram'+(outcome?' outcomes':'')+'">'+steps.map(([pic,a,b])=>'<li>'+pict(pic)+'<b>'+a+'</b><small>'+b+'</small></li>').join('')+'</ol>';
}
function toolPanel(p){
 return '<section tabindex="-1" class="tool-panel" id="'+p.key+'-tools"><h4>도구와 방식을 고른 이유</h4>'+p.tools.map(([pic,title,why,use])=>'<article><h5>'+pict(pic)+title+'</h5><dl><dt>선택 이유</dt><dd>'+why+'</dd><dt>실제 활용</dt><dd>'+use+'</dd></dl></article>').join('')+'</section>';
}
function narrative(p){
 const order={busan:[2,4,1,3],sub:[5,3,1,2,4]}[p.key]||p.story.map((_,n)=>n+1);
 const link=(id,n,label)=>'<a href="#'+id+'"><span>'+num(n)+'</span>'+label+'</a>';
 const index='<aside class="story-nav"><h3>프로젝트 기록</h3>'+order.map((j,n)=>link(p.key+'-'+j,n+1,p.story[j-1][0])).join('')+link(p.key+'-tools',order.length+1,'도구와 선택 이유')+'</aside>';
 const rows=order.map((j,n)=>{
   const id=p.key+'-'+j;
   const content=id==='park-4'?'':'<p>'+p.story[j-1][1]+'</p>';
   return '<section tabindex="-1" class="note" id="'+id+'"><div><span>'+num(n+1)+'</span><h4>'+p.headings[j-1]+'</h4></div>'+diagram(id)+content+example(p,j-1)+'</section>';
 }).join('');
 return {index,rows};
}
const checks=[
 ['정상','연결됨','가능','변화 없음','앱과 데이터베이스가 모두 정상입니다. 이 시점의 상태를 다음 점검과 비교합니다.'],
 ['연결 중단','연결 끊김','불가','장애 발생 알림','앱이 실행 중이어도 데이터베이스에 연결되지 않아 요청을 처리할 수 없습니다. 처음 바뀐 시점에 장애를 알립니다.'],
 ['장애 지속','연결 끊김','불가','추가 알림 없음','직전 점검과 같은 상태입니다. 이번 점검도 기록하되 같은 장애에 대한 알림을 반복하지 않습니다.'],
 ['복구','연결됨','가능','복구 알림','연결이 돌아와 요청을 다시 받을 수 있습니다. 장애 발생과 별개로 복구 시점을 알립니다.']
];
function simulation(){
 return '<section class="sim" id="ops-demo" tabindex="-1"><h4>데이터베이스 연결이 끊긴다면?</h4><small>상태 변화 예시 · 단계를 선택해 확인하세요</small><div role="group" aria-label="점검 단계">'+checks.map(([s],i)=>'<button type="button" aria-pressed="'+(i===1)+'">'+num(i+1)+' '+s+'</button>').join('')+'</div><div class="sim-live" aria-live="polite" aria-atomic="true"></div></section>';
}
function setCheck(i){
 const [,db,ready,event,reason]=checks[i];
 document.querySelectorAll('.sim button').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
 $('.sim-live').innerHTML='<dl>'+[['앱','실행 중'],['DB',db],['요청 처리',ready],['알림',event]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><p>'+reason+'</p>';
}
const order=[0,2,5,1,4,3,6,7];
const names=['SSAFY 필드트립','카카오 지도','부산이음길','애낌','서울숲 길찾기','울림 17기','Ops-Monitor','ARNNECT'];
const captions=[
 '다섯 캠퍼스의 일정을 모아 출발 전 안내부터 현장 참여 확인, 활동비 정산까지 조율했습니다.',
 '월평균 250건 이상을 검수하며 반복 오류를 11가지로 나눠 확인 순서를 문서로 남겼습니다.',
 '7인 팀의 PM으로 새 팀원의 역할을 조율하고, 팀원들과 직접 길을 걸으며 음성 안내와 이동 경로를 확인했습니다.',
 '매달 빠져나가는 구독료 속에 숨은 돈을 찾아 나선 햄스터 탐정. 발표에서는 탐정 사무소 이야기로, 앱에서는 움직이는 캐릭터로 구독 관리를 풀어냈습니다.',
 '서울숲에 기둥형 안내 시설물을 새로 설치했습니다. 발밑의 꽃을 가리키는 노란 화살표와 AR 포토존으로 공원 이용 예절을 전했습니다.',
 '취재가 어려워진 시기에 같은 날 참여할 수 있는 단원 2~3명이 함께 쓰는 공동 기사를 제안했습니다.',
 '앱의 실행 여부와 요청을 받을 수 있는 상태를 구분했습니다. 장애와 복구를 감지하고 점검 결과와 운영 조치를 기록합니다.',
 '3D 전시장을 걷다가 그림 한 점을 선택하면 그 작가의 미술관이 열립니다. 관람객에게는 취향을 찾는 공간이자 예술인에게는 3D 포트폴리오입니다.'
];
const contributions=[
 ['교육 운영 · 필드트립 주 담당자','5개 캠퍼스 공통 가이드 배포'],
 ['장소 데이터 운영 지원','신규 담당자 인수인계 1주 → 3일'],
 ['팀장 · PM · 안드로이드 개발','SSAFY 자율 프로젝트 Best Member 선정'],
 ['서비스 기획 · 프론트엔드 개발','SSAFY Best Member · 팀 우수상(캠퍼스 3위)'],
 ['제안자 · 프로젝트 리더','서울시 엠보팅 1위 · 시민참여예산 6억 5천만 원 반영'],
 ['기자단 기장 · 공동 취재','23명 일정 조율 · 차기 기수 선발 면접관'],
 ['개인 개발 · 운영 자동화','테스트 함수 48개 · 자동 빌드 검증'],
 ['UX/UI 설계 · 팀 발표','초상권과 저작권을 고려한 이용정책']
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
    case 'trip':return '<div class="trip-type">Field <em>Trip</em></div><div class="orbit"></div><div class="stamp">SSAFY　/　포트폴리오용 재구성</div>';
    case 'sub':return detective(p);
    case 'busan':return shot(p,0)+shot(p,1);
    case 'map':return '<svg viewBox="0 0 600 350" aria-hidden="true"><defs><pattern id="town" width="146" height="156" patternUnits="userSpaceOnUse" patternTransform="rotate(26)"><path d="M0 0h146v156H0zM0 67h146M38 0v156M95 67v89" stroke="white" stroke-width="5"/></pattern></defs><rect width="600" height="350" fill="url(#town)"/><path d="M-50 35C173 167 194 50 350 224S496 287 640 375" stroke="#97c6d1" stroke-width="45"/><path d="M-20 303 581-15M229 384 397-10" stroke="white" stroke-width="13"/><path d="m6 290 130-69 69 33 92-47" stroke="#183c2e" stroke-dasharray="8 8" stroke-width="5"/><path d="M300 217c-36-38-56-68-56-94a56 56 0 0 1 112 0q0 40-56 94" fill="#152f26"/><circle cx="300" cy="122" r="21" fill="#ffe251"/></svg><span class="mapnum">1주 → 3일</span>';
    case 'park':return shot(p,0);
  case 'press':return masthead();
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
 trip:['SSAFY 필드트립','다섯 캠퍼스의 일정을 하나의 가이드로','교육 운영','전국 5개 캠퍼스','공통 가이드 작성 · 현장 운영 · 정산 확인'],
 map:['카카오 지도','새 담당자를 위한 장소 검수 가이드','데이터 운영','1주 → 3일','신규 담당자 인수인계 기간 단축'],
 busan:['부산이음길','출발 전에 확인하는 길의 경사와 목적지','자율 프로젝트','SSAFY Best Member','자율 프로젝트 개인 수상'],
 sub:['애낌','매달 사라지는 구독료의 행방을 찾아서','특화프로젝트','SSAFY Best Member','특화프로젝트 개인 수상 · 팀 우수상(캠퍼스 3위)'],
 park:['서울숲 길찾기','노란 화살표 끝에 작은 꽃이 있습니다','공공 서비스 디자인','서울특별시장상 창의상','서울시 엠보팅 1위 · 시민참여예산 6억 5천만 원 반영'],
 press:['울림 17기','23명의 일정에서 함께 취재할 날을 찾다','기자단 운영','2~3인 공동 취재','연합 기사 작성 · 차기 기수 선발 면접관 참여'],
 ops:['Ops-Monitor','장애가 시작된 순간부터 복구까지','운영 자동화','테스트 함수 48개','장애 감지 · 복구 · 리포트 저장 등 검증 항목 작성'],
 art:['ARNNECT','누가 그렸는지 몰라도 마음이 가는 그림','UX/UI 설계','작가별 3D 미술관','신진 예술인의 작품을 모은 포트폴리오']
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
  case 'map':return '<div class="street-sheet"><div>'+artwork(p).replaceAll('town','district')+'</div></div><div class="map-ticket"><b>11<small>가지</small></b><span>반복 오류 유형</span></div>';
  case 'busan':return '<span class="route-line" aria-hidden="true"></span>'+
  '<button type="button" class="second-phone" aria-label="부산이음길 화면 전환"><span class="shell"><span class="glass">'+shot(p,1)+shot(p,0)+'</span></span></button>'+
  '<button type="button" class="switch-screen" aria-label="다음 부산이음길 화면 보기">'+handset(p)+'</button>'+
  '<div class="demo-bar" role="group" aria-label="부산이음길 화면 미리보기"><button class="demo-step" aria-pressed="true">이용 유형</button><button class="demo-step" aria-pressed="false">음성 입력</button><button class="demo-play" aria-label="화면 전환 일시 정지"></button><button class="demo-zoom" aria-label="현재 화면 확대">'+icon('expand')+'</button></div>';
  case 'sub':return previewButton(p,2,detective(p));
  case 'park':return previewButton(p,0,'<div class="park-print"><b>Seoul Forest</b>'+shot(p,0)+'<span>서울디자인거버넌스 <i>2022</i></span></div>');
  case 'press':return masthead();
  case 'ops':return '<div class="monitor"><div><i></i><i></i><i></i>Ops-Monitor</div><svg viewBox="0 0 440 124"><path d="M0 58h83l16-21 19 21h47l15-43 30 96 19-53h32l17-12 7 12h52l14-36 17 58 13-22h59"/></svg><span>Health Check　→　Webhook</span></div><div class="tests"><b>48</b> Tests</div>';
  case 'art':return previewButton(p,0,shot(p,0));
 }
}
function detailView(p,i){
 const [name,tagline,kind,outcome,caption]=editions[p.key];
 const lead=p.lead;
 const period=p.when.includes('프로젝트')?p.when:p.key==='trip'?'2026.09 – 재직 중':p.when;
 const poster='<div class="poster"><div class="wrap poster-inner"><div class="poster-text"><div class="pretitle">'+kind+'<i></i>'+p.name.split(' · ')[0]+'</div><h2 tabindex="-1">'+name+'</h2><h3>'+tagline+'</h3><p>'+lead+'</p></div>'+
 '<div class="visual" '+(p.key==='busan'?'data-view="0"':['sub','art','park'].includes(p.key)?'':'aria-hidden="true"')+'>'+illustration(p)+'</div></div></div>';
 const facts='<dl class="facts"><div><dt>'+(p.when.includes('프로젝트')?'구성':'기간')+'</dt><dd>'+period.replace(' / ','<br>')+'</dd></div><div><dt>맡은 일</dt><dd>'+p.role+'</dd></div><div><dt>결과</dt><dd><strong>'+outcome+'</strong><span>'+caption+'</span></dd></div></dl>';
 const {index,rows}=narrative(p);
 const choices=toolPanel(p);
 const media=p.key==='ops'?simulation():p.key==='busan'?'<div class="trial"><strong>13일간 <em>200회 이상</em></strong><p>7인 팀의 A/B 테스트와 기능 테스트를 합한 횟수입니다. 음성으로 입력한 목적지와 실제 이동 경로를 함께 확인했습니다.</p></div>':p.photos&&p.key!=='art'?photos(p):processLine(p.key);
 return '<div class="reading">'+poster+'<div class="wrap article-wrap">'+facts+'<div class="story-grid">'+index+'<div class="story-body">'+media+rows+choices+'</div></div></div></div>';
}
order.forEach((i,pos)=>{
 const p=projects[i];
 const tile=document.createElement('a');tile.className='tile';tile.href='#'+p.key;
 tile.dataset.index=i;
 tile.innerHTML=cover(p)+'<span class="work-meta">'+contributions[i][0]+'</span><div class="caption"><h3>'+names[i]+'</h3>'+icon('arrow','out')+'</div><p>'+captions[i]+'</p><div class="summary-line">'+contributions[i][1]+'</div>';
 tiles.append(tile);
});
projects.forEach((p,i)=>{

 const card=document.createElement('article');
 card.id=p.key;card.className='case';card.hidden=true;
 card.innerHTML=detailView(p,i)+
 '<div class="paper"><small>'+p.name+'</small><h3>'+p.title+'</h3><p>'+p.when+' · '+p.role+'</p><strong>'+p.result+'</strong>'+story(p)+photos(p,true)+'</div>';
 cards.append(card);
 card.querySelectorAll('.gallery button,.asset-preview').forEach(btn=>btn.onclick=()=>{active=p;showPhoto(Number(btn.dataset.index))});
});
document.querySelectorAll('.sim button').forEach((b,i)=>b.onclick=()=>setCheck(i));
setCheck(1);
$('#decisions').innerHTML='<h2>업무별 도구 선택과 활용</h2>'+projects.map((p,i)=>'<section><h3>'+names[i]+'</h3><h4>'+p.tools[0][1]+'</h4><p>'+p.tools[0][2]+' '+p.tools[0][3]+'</p></section>').join('');
function subset(){
 return order.filter(i=>!category||projects[i].category===filters[category].textContent);
}
function filter(i){
 category=i;
 tiles.classList.toggle('filtered',i!==0);tiles.classList.toggle('pair',i===3);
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
  reader.dataset.key=key;
  if(!subset().includes(selected))filter(0);
  const list=subset(),n=list.indexOf(selected);
  $('#position').textContent=num(n+1)+' / '+num(list.length);
  for (const step of [-1,1]){
   const a=$(step===1?'#nextCase':'#prevCase'),j=list[(n+step+list.length)%list.length];
   a.href='#'+projects[j].key;
   const title='<span><small>'+(step===1?'다음 프로젝트':'이전 프로젝트')+'</small>'+names[j]+'</span>';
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
  const count=active.photos.length;
  photoIndex=(i+count)%count;
  const alt=active.photos[photoIndex];
  $('#enlarged').className=active.key==='busan'?'device'+(photoIndex?' voice':''):'';
  $('#enlarged').classList.toggle('hamster-photo',active.key==='sub' && photoIndex===2);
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
 ['김지윤　/　교육 운영 · 팀 운영','<em>Flow</em><span>maker<i>.</i></span>','다섯 캠퍼스의 필드트립 일정을 조율하고<br>새로 합류한 팀원이 맡을 일을 함께 정했습니다.','프로젝트 보기','work'],
 ['SSAFY　/　교육 운영','다섯 곳의 일정,<br><em>하나의 기준.</em>','캠퍼스마다 다른 방문 일정을 모아<br>출발 전 안내부터 현장 인증, 정산까지 조율했습니다.','필드트립 보기','trip'],
 ['애낌　/　기획 · 프론트엔드','구독료는 어디로<br><em>사라졌을까?</em>','기존 요금과 혜택을 적용한 요금을 나란히 놓고<br>조건을 확인한 자리에서 바로 신청할 수 있게 했습니다.','애낌 보기','sub'],
 ['서울숲　/　프로젝트 리더','발밑의 꽃을<br><em>보셨나요?</em>','서울숲에 초록색 기둥형 안내 시설물을 새로 설치했습니다.<br>노란 화살표는 풀 아래에서 자라는 꽃을 가리킵니다.','서울숲 보기','park']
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
const sectionLinks=[...nav.querySelectorAll('a')];
const roots=sectionLinks.map(a=>$(a.hash));
const lead=$('.lead'),headerHeight=()=>bar.offsetHeight;
let pendingFrame=0;
function alignStories(){
 illustrations.forEach((plate,i)=>{
  if(compact.matches)chapters[i].prepend(plate);
  else spread.append(plate);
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
 let current=0,section=reading?1:-1,ink=1;
 if(!reading){
  rects.forEach((box,i)=>{if(box.top<=center)current=i});
  roots.forEach((root,i)=>{if(root.getBoundingClientRect().top<=top+72)section=i});
  if(y>extent-4)section=roots.length-1;
  if(move)ink=clamp((h-lead.getBoundingClientRect().top)/(h*.42));
 }
 bar.classList.toggle('stuck',y>15);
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
 const onHome=teaserShown&&selected<0&&!paused&&(compact.matches||feature.dataset.current==='2');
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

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
function screenShot(p,i,alt=''){
 const img='<img src="'+source(p,i)+'" alt="'+alt+'">';
 return p.key==='busan'?'<span class="device'+(i===1?' voice':'')+'">'+img+'</span>':img;
}
function photos(p,print=false) {
  if (!p.photos) return '';
  return '<div class="gallery '+p.key+'">'+p.photos.map((alt,i) => {
    const image = screenShot(p,i,alt);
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
  ['서울숲','더 똑똑한 공원 길찾기','서울숲에 초록색 기둥형 안내 시설물을 새로 설치하고 AR 필터로 포토존을 만들었습니다. 길을 찾고 사진을 찍는 순간에 공원을 아끼는 방법을 전하는 서비스 디자인입니다.',
    ['누구와 왜 왔는지에 따라 달라지는 산책 코스','발밑의 꽃을 가리키는 노란 화살표','사진을 찍으며 만나는 공원문화 메시지','시민 설명회에서 참여예산 반영까지'],[]],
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
 '다섯 캠퍼스의 일정을 모아 출발 전 안내부터 현장 참여 확인, 활동비 정산까지 조율했습니다.',
 '월평균 250건 이상을 검수하며 반복 오류를 11가지로 나눠 확인 순서를 문서로 남겼습니다.',
 '음성으로 입력한 목적지와 경사로 등 주의 구간을 출발 전에 확인할 수 있게 설계했습니다.',
 '구독료와 혜택 적용 후 요금을 한 화면에서 비교하고, 같은 달에 중복으로 묻던 이용 확인 절차를 정리했습니다.',
 '서울숲에 기둥형 안내 시설물을 새로 설치했습니다. 발밑의 꽃을 가리키는 노란 화살표와 AR 포토존으로 공원 이용 예절을 전했습니다.',
 '취재가 어려워진 시기에 같은 날 참여할 수 있는 단원 2~3명이 함께 쓰는 공동 기사를 제안했습니다.',
 '서비스 상태를 점검하고 결과를 웹훅으로 알리는 과정을 자동화했습니다.',
 '신진 예술인의 작품을 전시하는 화면을 설계하고, 이미지 사용에 필요한 권리 검토 내용을 이용정책에 반영했습니다.'
];
const contributions=[
 ['교육 운영 · 필드트립 주 담당자','5개 캠퍼스 공통 가이드 배포'],
 ['장소 데이터 운영 지원','신규 담당자 인수인계 1주 → 3일'],
 ['팀장 · PM · 안드로이드 개발','SSAFY 자율 프로젝트 Best Member 선정'],
 ['서비스 기획 · 프론트엔드 개발','SSAFY Best Member · 팀 우수상(캠퍼스 3위)'],
 ['제안자 · 프로젝트 리더','서울시 엠보팅 1위 · 시민참여예산 6억 5천만 원 반영'],
 ['기자단 기장 · 공동 취재','23명 일정 조율 · 차기 기수 선발 면접관'],
 ['개인 개발 · 운영 자동화','단위 테스트 48개 · GitHub Actions 연동'],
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
function processLine(key){
 const paths={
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
  art:[['layout','화면 설계','UX/UI'],['policy','이용정책','초상권과 저작권 검토'],['show','팀 발표','자료 제작과 발표']]
 };
 return '<ol class="process-line">'+series[key].map(([pic,title,desc])=>'<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[pic]+'"/></svg><b>'+title+'</b><span>'+desc+'</span></li>').join('')+'</ol>';
}// Project introductions, artwork and in-page navigation.
const editions={
 trip:['SSAFY 필드트립','다섯 캠퍼스의 일정을 하나의 가이드로','교육 운영','전국 5개 캠퍼스','공통 가이드 작성 · 현장 운영 · 정산 확인'],
 map:['카카오 지도','새 담당자를 위한 장소 검수 가이드','데이터 운영','1주 → 3일','신규 담당자 인수인계 기간 단축'],
 busan:['부산이음길','출발 전에 내게 맞는 길을 고르도록','자율 프로젝트','SSAFY Best Member','자율 프로젝트 개인 수상'],
 sub:['애낌','구독료를 비교하고 혜택을 신청하는 곳','특화프로젝트','SSAFY Best Member','특화프로젝트 개인 수상 · 팀 우수상(캠퍼스 3위)'],
 park:['서울숲 길찾기','노란 화살표 끝에 작은 꽃이 있습니다','공공 서비스 디자인','서울특별시장상 창의상','서울시 엠보팅 1위 · 시민참여예산 6억 5천만 원 반영'],
 press:['울림 17기','23명의 취재 일정을 연결한 공동 기사','기자단 운영','2~3인 공동 취재','연합 기사 작성 · 차기 기수 선발 면접관 참여'],
 ops:['Ops-Monitor','서비스 점검부터 결과 알림까지','운영 자동화','단위 테스트 48개','GitHub Actions로 지속적 통합 구성'],
 art:['ARNNECT','신진 예술가를 위한 온라인 전시 공간','UX/UI 설계','이용정책 정리','초상권 및 저작권 검토 내용 반영']
};
function handset(p){
 return '<span class="shell" aria-hidden="true"><span class="glass">'+screenShot(p,0)+screenShot(p,1)+'</span></span>';
}
function illustration(p){
 switch(p.key){
  case 'trip':return '<div class="file-art">'+$('.documents .bundle').outerHTML+'</div>';
  case 'map':return '<div class="street-sheet"><div>'+artwork(p).replaceAll('town','district')+'</div></div><div class="map-ticket"><b>11<small>가지</small></b><span>반복 오류 유형</span></div>';
  case 'busan':return '<svg class="wayfinding" viewBox="0 0 600 500"><path d="M-50 385 148 80 495 285 620 135M70 70l530 326M15 365 347 33M460 485l187-302M22 140l384 315"/><path class="footpath" d="M71 340C50 183 150 169 214 252S470 441 523 140"/><circle cx="71" cy="340" r="11"/><path class="destination" d="M523 140c-8-9-33-32-33-55a33 33 0 1 1 66 0c0 23-25 46-33 55Z"/><circle cx="523" cy="84" r="10"/></svg>'+
  '<button type="button" class="switch-screen" aria-label="다음 부산이음길 화면 보기">'+handset(p)+'</button>'+
  '<div class="demo-bar" role="group" aria-label="부산이음길 화면 미리보기"><button class="demo-step" aria-pressed="true">이용 유형</button><button class="demo-step" aria-pressed="false">음성 입력</button><button class="demo-play" aria-label="화면 전환 일시 정지"></button><button class="demo-zoom" aria-label="현재 화면 확대">'+icon('expand')+'</button></div>';
  case 'sub':return '<div class="comparison">'+shot(p,1)+shot(p,0)+'</div>';
  case 'park':return '<div class="park-print"><b>Seoul Forest</b>'+shot(p,0)+'<span>서울디자인거버넌스 <i>2022</i></span></div>';
  case 'press':return '<div class="press-sheet"><small>문화체육관광부　/　대학생 기자단</small><b>울림 <i>17</i></b><div></div><span>포트폴리오용 재구성</span></div><div class="press-id"><i></i>PRESS<b>기자단 기장</b><span>2022</span></div>';
  case 'ops':return '<div class="monitor"><div><i></i><i></i><i></i>Ops-Monitor</div><svg viewBox="0 0 440 124"><path d="M0 58h83l16-21 19 21h47l15-43 30 96 19-53h32l17-12 7 12h52l14-36 17 58 13-22h59"/></svg><span>Health Check　→　Webhook</span></div><div class="tests"><b>48</b> Unit tests</div>';
  case 'art':return '<div class="exhibit"><div></div><div></div><div></div><b>Arnnect</b></div>';
 }
}
function detailView(p,i){
 const [name,tagline,kind,outcome,caption]=editions[p.key];
 const [,,introText,headings,tools]=cases[i];
 const lead=p.key==='busan'?'저시력자는 음성으로 목적지를 입력하고, 보행약자는 경로를 고르기 전에 경사로를 확인할 수 있는 길찾기 앱입니다.':introText;
 const period=p.when.includes('프로젝트')?p.when:p.key==='trip'?'2026.09 – 재직 중':p.when;
 const poster='<div class="poster"><div class="wrap poster-inner"><div class="poster-text"><div class="pretitle">'+kind+'<i></i>'+p.name.split(' · ')[0]+'</div><h2 tabindex="-1">'+name+'</h2><h3>'+tagline+'</h3><p>'+lead+'</p></div>'+
 '<div class="visual" '+(p.key==='busan'?'data-view="0"':'aria-hidden="true"')+'>'+illustration(p)+'</div></div></div>';
 const facts='<dl class="facts"><div><dt>'+(p.when.includes('프로젝트')?'구성':'기간')+'</dt><dd>'+period.replace(' / ','<br>')+'</dd></div><div><dt>맡은 일</dt><dd>'+p.role+'</dd></div><div><dt>결과</dt><dd><strong>'+outcome+'</strong><span>'+caption+'</span></dd></div></dl>';
 const index='<aside class="story-nav"><h3>프로젝트 기록</h3>'+p.story.map(([label],j)=>'<a href="#'+p.key+'-'+(j+1)+'"><span>'+num(j+1)+'</span>'+label+'</a>').join('')+'</aside>';
 const rows=p.story.map(([,body],j)=>'<section tabindex="-1" class="note" id="'+p.key+'-'+(j+1)+'"><div><span>'+num(j+1)+'</span><h4>'+headings[j]+'</h4></div><p>'+body+'</p></section>').join('');
 const choices=tools.length?'<div class="choices"><h4>도구와 활용 이유</h4>'+tools.map(([t,why])=>'<details><summary>'+t+'</summary><p>'+why+'</p></details>').join('')+'</div>':'';
 const media=p.key==='busan'?'<div class="trial"><strong>13일간 <em>200회 이상</em></strong><p>7인 팀의 A/B 테스트와 기능 테스트를 합한 횟수입니다. 음성으로 입력한 목적지와 실제 이동 경로를 함께 확인했습니다.</p></div>':p.photos?photos(p):processLine(p.key);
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
 card.querySelectorAll('.gallery button').forEach(btn=>btn.onclick=()=>{active=p;showPhoto(Number(btn.dataset.index))});
});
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
for(const button of [teaser,demoButton]){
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

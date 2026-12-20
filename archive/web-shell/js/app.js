// 웹 단서 셸: 해시 라우팅 (제작지침 3.2, 정본 9.2.7·8.1·8.2·8.5.2 기준, v5.8.0).
// 값이 정해지지 않은 항목은 null로 두고 화면에 [값: 미정]으로 표시합니다 (지침 1장 9번).
// 사용자가 값을 주면 아래 CONFIG에만 넣습니다.
const CONFIG = {
  portalId: null,     // 포털 로그인 ID (명함 주소와의 연결 9.3-23) — 미정
  portalPw: null,     // 명함 뒷면 PW (9.2.7: 포털 로그인에 사용) — 미정
  lotusNumber: null,  // 신도 로그인 lotus + 명부 번호 (CORE-48) — 미정
  vaultCode: null,    // 후반 보관함 인증 코드 (N-01, u04 C) — 미정
  diaryPw: null,      // 기도일지 비밀번호 (8.2) — 미정
};

const MISSING = '[값: 미정]';
const view = document.getElementById('view');

function panel(html) { return `<section class="panel">${html}</section>`; }
function placeholder(text) { return `<div class="placeholder">${text}</div>`; }

// --- 사이문 최상위: 서고 (사건 파일이 책장에 꽂혀 있는 화면) ---
// 연성회 사건만 열 수 있습니다. 나머지 책등은 내용이 정해지지 않아 잠가 둡니다.
const SHELF = [
  { title: '《연성회 기자 실종사건》', href: '#/case/yeonseong', tone: 'main', h: 'tall' },
  { title: MISSING, href: null, tone: 'a', h: 'mid' },
  { title: MISSING, href: null, tone: 'b', h: 'short' },
  { title: MISSING, href: null, tone: 'c', h: 'tall' },
  { title: MISSING, href: null, tone: 'd', h: 'mid' },
  { title: MISSING, href: null, tone: 'e', h: 'short' },
];

function pageTop() {
  const spines = SHELF.map((s) => {
    const cls = `spine spine-${s.tone} spine-${s.h}${s.href ? '' : ' locked'}`;
    const idx = SHELF.indexOf(s);
    return s.href
      ? `<a class="${cls}" style="--i:${idx}" href="${s.href}"><span>${s.title}</span></a>`
      : `<span class="${cls}" style="--i:${idx}" aria-disabled="true"><span>${s.title}</span></span>`;
  }).join('');
  return `
    <section class="shelf-wrap" aria-label="서고">
      <div class="shelf">${spines}</div>
      <div class="shelf-board"></div>
    </section>`;
}

// --- 사건 파일: 포털과 홈페이지를 각각 새 브라우저 창에서 엽니다 ---
function pageCase() {
  return `
    <section class="case">
      <div class="case-tab">사건 파일</div>
      <div class="case-body">
        <h1>《연성회 기자 실종사건》</h1>
        <p class="sub">사건 번호 ${MISSING}</p>
        <div class="case-actions">
          <a class="case-btn" href="index.html#/portal" target="_blank" rel="noopener">포털 「사이문」 열기</a>
          <a class="case-btn" href="index.html#/home" target="_blank" rel="noopener">연성회 홈페이지 열기</a>
        </div>
      </div>
      <p class="case-back"><a href="#/">서고로 돌아가기</a></p>
    </section>`;
}

// --- 포털 「사이문」 (네이버형 레이아웃을 벤치마킹. 로고·브랜드 색은 사용하지 않음) ---
function portalHeader(active) {
  return `
    <header class="pheader">
      <a href="#/portal" class="plogo">사이문 SAIMUN</a>
      <form class="psearch" onsubmit="return false;">
        <input type="text" placeholder="검색어를 입력하세요" aria-label="검색" />
        <button type="submit" class="ghost">검색</button>
      </form>
      <a href="#/portal" class="plogout">${active === 'login' ? '' : '로그아웃'}</a>
    </header>`;
}

function pagePortal() {
  if (!CONFIG.portalPw) {
    return `
      ${portalHeader('login')}
      <section class="plogin">
        <h1>사이문 로그인</h1>
        <p class="sub">명함 뒷면의 PW로 로그인합니다.</p>
        <form class="pform" id="portal-form">
          <label class="fieldlabel">ID</label>
          <input type="text" value="" placeholder="${MISSING}" disabled />
          <label class="fieldlabel">PW</label>
          <input type="password" id="portal-pw" placeholder="명함 뒷면 PW" autocomplete="off" />
          <button type="submit" class="wide">로그인</button>
        </form>
        <div class="msg" id="portal-msg">포털 ID·PW ${MISSING}</div>
      </section>`;
  }
  return pagePortalHome();
}

function bindPortal() {
  const form = document.getElementById('portal-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = document.getElementById('portal-pw').value;
    if (v === CONFIG.portalPw) location.hash = '#/portal/home';
    else document.getElementById('portal-msg').textContent = '비밀번호가 맞지 않습니다.';
  });
}

// 포털 홈: 왼쪽 메뉴 · 가운데 메일 · 오른쪽 뉴스(제작 대기)
function pagePortalHome() {
  return `
    ${portalHeader('in')}
    <div class="pbody">
      <nav class="pmenu">
        <a href="#/portal/home" class="on">받은메일함</a>
        <a href="#/portal/home">보낸메일함</a>
        <a href="#/portal/home">알림</a>
      </nav>
      <main class="pmain">
        <h2>받은메일함</h2>
        <ul class="mail-list">
          <li><a href="#/portal/mail/w01">${MISSING} 제목 · 발신 ${MISSING}</a>
            <div class="mail-meta">발신 ${MISSING} · 수신 clapsteel@[포털 도메인 미정] · 발신일 ${MISSING}</div></li>
        </ul>
      </main>
      <aside class="paside">
        <h2>뉴스</h2>
        ${placeholder('뉴스 영역 · 제작 대기')}
      </aside>
    </div>`;
}

function pagePortalMail() { return pagePortalHome(); }

// W01: 윤선희 첫 안내 (7.2.1 원문 그대로, 주소·제목·발신일만 미정 표시)
const MAIL_W01 = `발신: [개인 메일 주소 미정]
수신: clapsteel@[포털 도메인 미정]

박수철 기자님.
서지혜 씨를 찾고 계신가요?
연성회 홈페이지를 한번 살펴보세요.
그곳에 지혜 씨가 무엇을 보았는지 알아낼 단서가 있을 겁니다.
그리고… 연성회에서 사라진 두 사람을 먼저 찾아주세요.
[연성회 홈페이지 주소 미정]

회신: clapsteel@[포털 도메인 미정]
누구십니까? 왜 저를 도와주시는 건가요?

회신: [같은 개인 메일 주소]
지혜 씨가 동생 같아서요.`;

// --- 연성회 홈페이지 (W10 재연락 기록 포함, 정본 9.2.7·8.5.2) ---
function pageHome() {
  return `
    <section class="home">
      <header class="home-nav">
        <span class="home-brand">${LOTUS_MARK}<span class="home-name">연성회 <small>蓮聖會</small></span></span>
        <span class="home-menu" aria-hidden="true">교리 · 운영진 · 봉사 · 교육 · 여명의식 · 연화고백</span>
      </header>
      <div class="home-hero">
        <p class="home-quote">우리는 긴 밤을 함께 견디며 다가올 새벽을 준비한다.<br>밤의 끝에서 선지자는 세상에 태양을 띄우리라.</p>
        <div class="home-eyebrow">공개 안내</div>
      </div>
      <div class="home-cards">
        <a class="home-card" href="#/home/info"><strong>공개 안내</strong><span>교리 · 운영진 · 봉사 · 교육 · 여명의식</span></a>
        <a class="home-card" href="#/home/members"><strong>신도 로그인</strong><span>lotus + 신도명부 번호 · 값 ${MISSING}</span></a>
        <a class="home-card" href="#/home/confession"><strong>연화고백 신청</strong><span>일정 안내 · 대기</span></a>
        <a class="home-card" href="#/clues/w10"><strong>재연락 기록</strong><span>홈페이지 내부 기록 · 대기</span></a>
      </div>
      <div class="home-note">본문과 이미지는 승인 후 배치합니다.</div>
    </section>`;
}

// 연꽃 위로 반쯤 떠오르는 태양 (6.2 로고 방향)
const LOTUS_MARK = `<svg class="home-mark" viewBox="0 0 40 28" aria-hidden="true" focusable="false">
  <path d="M13 13 A7 7 0 0 1 27 13 Z" fill="#d9822b"/>
  <path d="M5 22 C10 14 15 16 20 22 C25 16 30 14 35 22 C28 25 12 25 5 22 Z" fill="#c9949c"/>
</svg>`;

function pageHomeInfo() {
  return panel(`<h1>공개 안내</h1>${placeholder('W02 본문 제작 대기 — 6장 교리·평시 일정 기준으로 작성합니다.')}`);
}

function pageMembers() {
  if (!CONFIG.lotusNumber) {
    return panel(`
      <h1>신도 로그인</h1>
      <p class="sub">아이디 형식: lotus + 신도명부 번호</p>
      <form class="inline" id="lotus-form">
        <input type="text" id="lotus-id" placeholder="lotus" autocomplete="off" />
        <button type="submit">로그인</button>
      </form>
      <div class="msg">신도 아이디 값 ${MISSING}</div>`);
  }
  return panel(`<h1>신도명부</h1>${placeholder('W03 본문 제작 대기 — 접근 권한 설계 후 작성합니다.')}`);
}

function bindMembers() {
  const form = document.getElementById('lotus-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = document.getElementById('lotus-id').value.trim();
    if (CONFIG.lotusNumber && v === 'lotus' + CONFIG.lotusNumber) location.hash = '#/home/members/ok';
  });
}

function pageConfession() {
  return panel(`<h1>연화고백 신청</h1>${placeholder('W04 본문 제작 대기 — 6.6, 6.11 서식 기준. 상담 본문과 구별합니다.')}`);
}

// --- 단서 상세 (본문 미작성 슬롯) ---
const CLUE_SLOTS = {
  w05: ['문재성 관련 메시지', 'CL-12 · 공개 문구와 열람 경로 제작 필요'],
  w06: ['녹음 재생', 'CORE-62 · 입수·열람 경로 미정'],
  w08: ['2008년 메시지', 'CL-24 · 문구 재설계'],
  w09: ['2013년 사후 메시지', '3.3.3 확정 원문 보존 · 후반 보관함'],
  w10: ['재연락 기록', 'o06 · 원문 사본과 시각 · 매체 미정 (홈페이지 내부 기록)'],
  w12: ['결말', '7.7 · 제작 단계'],
};

function pageClue(id) {
  if (id === 'w01') return panel(`<h1>메일</h1><pre class="mail">${MAIL_W01}</pre>`);
  const s = CLUE_SLOTS[id];
  if (!s) return panel('<p>찾을 수 없는 항목입니다.</p>');
  return panel(`<h1>${s[0]}</h1><p class="sub">${s[1]}</p>${placeholder('본문 제작 대기 — 단서별 승인 후 작성합니다.')}`);
}

// --- 후반 보관함 (W07·W08·W09, 인증 코드 필요) ---
function pageVault() {
  if (!CONFIG.vaultCode) {
    return panel(`
      <h1>보관함</h1>
      <p class="sub">인증 코드를 입력합니다.</p>
      <form class="inline" id="vault-form">
        <input type="text" id="vault-code" placeholder="인증 코드" autocomplete="off" />
        <button type="submit">확인</button>
      </form>
      <div class="msg">인증 코드 ${MISSING}</div>`);
  }
  return panel(`<h1>보관함</h1><p class="lock">열람 목록은 진행 조건을 모두 만족하면 열립니다.</p>`);
}

function bindVault() {
  const form = document.getElementById('vault-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = document.getElementById('vault-code').value.trim();
    if (CONFIG.vaultCode && v === CONFIG.vaultCode) location.hash = '#/vault/list';
  });
}

// 본인 계정 전용 (CORE-46). 계정값이 정해질 때까지 잠금.
function pageDiary() {
  return panel(`
    <h1>기도일지</h1>
    <p class="lock">본인 계정으로만 열람할 수 있습니다.</p>
    ${placeholder(`계정 ${MISSING} · 비밀번호 ${MISSING}`)}`);
}

// --- 도움말 (3단계, 정답 자동 제공 없음 — 8.6, f04 B) ---
function pageHelp() {
  return panel(`
    <h1>도움말</h1>
    <p class="sub">막혔을 때 단계를 고르세요. 정답은 알려 주지 않습니다.</p>
    <div class="hint-steps">
      <button class="ghost" disabled>1단계 · 어느 자료를 볼지</button>
      <button class="ghost" disabled>2단계 · 무엇을 대조할지</button>
      <button class="ghost" disabled>3단계 · 해석의 방향</button>
    </div>`);
}

// --- 라우팅 ---
// W11(이정호 약제 요구 메시지)은 현재 제외 (작가용 미채택 초안, 추후 제작). 라우트 없음.
const ROUTES = [
  [/^#?\/?$/, pageTop],
  [/^#\/case\/yeonseong$/, pageCase],
  [/^#\/theme\/yeonseong$/, pageCase],
  [/^#\/portal$/, pagePortal, bindPortal],
  [/^#\/portal\/home$/, pagePortalHome],
  [/^#\/portal\/mail\/(w01)$/, (m) => pageClue(m[1])],
  [/^#\/home$/, pageHome],
  [/^#\/home\/info$/, pageHomeInfo],
  [/^#\/home\/members$/, pageMembers, bindMembers],
  [/^#\/home\/confession$/, pageConfession],
  [/^#\/vault$/, pageVault, bindVault],
  [/^#\/vault\/diary$/, pageDiary],
  [/^#\/vault\/(w08|w09)$/, (m) => pageClue(m[1])],
  [/^#\/clues\/(w05|w06|w08|w09|w10|w12)$/, (m) => pageClue(m[1])],
  [/^#\/help$/, pageHelp],
];

function render() {
  const hash = location.hash || '#/';
  view.classList.toggle('wide', hash.startsWith('#/portal'));
  view.classList.toggle('home', hash.startsWith('#/home'));
  for (const [re, fn, after] of ROUTES) {
    const m = hash.match(re);
    if (m) {
      view.innerHTML = fn.length === 1 && m.length > 1 ? fn(m) : fn(hash);
      if (after) after();
      window.scrollTo(0, 0);
      return;
    }
  }
  view.innerHTML = panel('<p>페이지를 찾을 수 없습니다.</p>');
}

window.addEventListener('hashchange', render);
render();

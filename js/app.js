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
const nav = document.getElementById('nav');

// 최상위 사이트 nav (포털 내부 메뉴와 분리)
const NAV = [
  ['#/', '사이문'],
  ['#/portal', '포털 「사이문」'],
  ['#/home', '연성회 홈페이지'],
  ['#/vault', '후반 보관함'],
  ['#/help', '도움말'],
];

function setNav(hash) {
  nav.innerHTML = NAV.map(([h, label]) => {
    const on = hash === h || (h !== '#/' && hash.startsWith(h)) ? ' class="on"' : '';
    return `<a href="${h}"${on}>${label}</a>`;
  }).join('');
}

function panel(html) { return `<section class="panel">${html}</section>`; }
function placeholder(text) { return `<div class="placeholder">${text}</div>`; }

// --- 사이문 최상위 (디자인 캔버스 「사이문 SAIMUN 최상위 사이트 기획·디자인」 기준) ---
function pageTop() {
  return `
    <section class="hero">
      <div class="eyebrow">사이문 SAIMUN</div>
      <div class="title">아직 풀리지 않은 사건의 기록을 엽니다.</div>
      <div class="theme-card">
        <div class="theme-name">《연성회 기자 실종사건》</div>
        <div class="sub">플레이 테마 · 첫 작품</div>
        <a class="theme-go" href="#/theme/yeonseong">테마 열기</a>
      </div>
      <p class="sub" style="margin-top:20px;">첫 화면 문구의 위치와 테마 선택 구성은 제작 단계에서 정합니다 (9.3-23).</p>
    </section>`;
}

function pageTheme() {
  return panel(`
    <h1>《연성회 기자 실종사건》</h1>
    <p class="sub">해당 하위 페이지에서 포털 「사이문」을 엽니다.</p>
    <p><a href="#/portal">포털 「사이문」 열기</a></p>
    <p class="sub">명함에 적힌 주소가 가리키는 곳과 포털을 여는 방식은 미정입니다 (9.3-23).</p>`);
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
        <div class="msg" id="portal-msg">포털 ID·PW ${MISSING} — 명함 주소와의 연결은 9.3-23에서 정합니다.</div>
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
  return panel(`
    <h1>연성회</h1>
    <p class="sub">공개 안내 (W02)</p>
    <div class="cards">
      <a href="#/home/info">교리 · 운영진 · 봉사 · 교육 · 여명의식<span class="sub">공개 안내</span></a>
      <a href="#/home/members">신도 로그인<span class="sub">신도명부 (W03)</span></a>
      <a href="#/home/confession">연화고백 신청<span class="sub">일정 안내 (W04)</span></a>
      <a href="#/clues/w10">재연락 기록<span class="sub">W10 · 홈페이지 내부 기록</span></a>
    </div>`);
}

function pageHomeInfo() {
  return panel(`<h1>공개 안내</h1>${placeholder('W02 본문 제작 대기 — 6장 교리·평시 일정 기준으로 작성합니다.')}`);
}

function pageMembers() {
  if (!CONFIG.lotusNumber) {
    return panel(`
      <h1>신도 로그인</h1>
      <p class="sub">아이디 형식: lotus + 신도명부 번호 (CORE-48)</p>
      <form class="inline" id="lotus-form">
        <input type="text" id="lotus-id" placeholder="lotus" autocomplete="off" />
        <button type="submit">로그인</button>
      </form>
      <div class="msg">신도 아이디 값 ${MISSING} — 명부 번호 자릿수 미정 (o09).</div>`);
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
      <p class="sub">인증 코드를 입력합니다. 코드는 미분류자료 조각에 있습니다.</p>
      <form class="inline" id="vault-form">
        <input type="text" id="vault-code" placeholder="인증 코드" autocomplete="off" />
        <button type="submit">확인</button>
      </form>
      <div class="msg">인증 코드 ${MISSING} — u04 C, N-01.</div>`);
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
    ${placeholder(`계정 ${MISSING} · 비밀번호 ${MISSING} · W07 본문 제작 대기`)}`);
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
    </div>
    <p class="sub" style="margin-top:12px;">보조 장치 문구는 제작 단계에서 작성합니다 (8.6).</p>`);
}

// --- 라우팅 ---
// W11(이정호 약제 요구 메시지)은 현재 제외 (작가용 미채택 초안, 추후 제작). 라우트 없음.
const ROUTES = [
  [/^#?\/?$/, pageTop],
  [/^#\/theme\/yeonseong$/, pageTheme],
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
  setNav(hash);
  view.classList.toggle('wide', hash.startsWith('#/portal'));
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

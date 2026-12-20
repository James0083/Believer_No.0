(function () {
  "use strict";
  var C = window.SAIMUN_CONFIG, X = window.SAIMUN_TEXT;
  var app = document.getElementById("app");
  var stage = document.getElementById("stage");
  var helpDlg = document.getElementById("help");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var TBD = '<span class="tbd">[값: 미정]</span>';
  var PEND = '<em class="pending">본문 제작 대기</em>';

  function val(v) { return v == null || v === "" ? TBD : esc(v); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ext() { return '<span class="ext">새 창</span><span class="sr-only">(새 창으로 열림)</span>'; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} }
  function preview() { return !!C.previewWhenUnset; }

  /* 값 검사. 기준 값이 미정이면 미리보기 설정일 때만 통과 */
  function check(expected, given) {
    if (expected == null || expected === "") return preview();
    return String(given).trim() === String(expected);
  }

  /* ---------- 공통 조각 ---------- */
  function brand(label, href) {
    return '<a class="brand" href="' + (href || "#/") + '"><img src="assets/mark-saimun.svg" alt="" width="24" height="29"><span>' + (label || "사이문 SAIMUN") + "</span></a>";
  }
  function helpFab() { return '<button class="help-fab" type="button" data-help>도움말</button>'; }

  function authForm(id, title, note, pwLabel) {
    return '<form class="y-box" data-auth="' + id + '" novalidate><h2>' + title + "</h2>" + (note ? "<p>" + note + "</p>" : "") +
      '<div class="field"><label for="a-id-' + id + '">열람 계정</label><input id="a-id-' + id + '" autocomplete="off" placeholder="lotus + 번호"></div>' +
      '<div class="field"><label for="a-pw-' + id + '">' + (pwLabel || "비밀번호") + '</label><input id="a-pw-' + id + '" type="password" autocomplete="off"></div>' +
      '<button class="btn" type="submit">열기</button> <span class="msg" role="status"></span>' +
      (C.member.password == null || C.journal.password == null ? '<p style="margin-top:.6rem;font-size:.85rem">계정·비밀번호 ' + TBD + "</p>" : "") + "</form>";
  }

  /* ---------- 사이트 셸 ---------- */
  function portalShell(inner, cur) {
    var nav = [["#/portal/home", "홈", "home"], ["#/portal/mail", "메일", "mail"], ["#/portal/news", "뉴스", "news"]];
    var authed = ss("saimun.portal") === "1";
    var who = authed ? esc(ss("saimun.portal.id") || "") + ' <button type="button" data-logout="portal">로그아웃</button>' : '<a href="#/portal/mail">메일 로그인</a>';
    return '<header class="p-top">' + brand("사이문 SAIMUN", "#/portal/home") + '<nav aria-label="포털 메뉴">' + nav.map(function (n) {
      return '<a href="' + n[0] + '"' + (cur === n[2] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>";
    }).join("") + '</nav><div class="who">' + who + '</div></header><main class="p-wrap">' + inner + "</main>" + helpFab();
  }
  function yShell(inner, cur) {
    var nav = [["about", "교리"], ["people", "운영진"], ["service", "봉사"], ["education", "교육"], ["dawn", "여명의식"], ["confession", "연화고백"]];
    return '<header class="y-head"><div class="y-head-in"><a class="y-logo" href="#/yeonseong"><img src="assets/logo-yeonseong.svg" alt=""><span><b>연성회</b><small>蓮聖會</small></span></a><nav class="y-nav" aria-label="연성회 메뉴">' +
      nav.map(function (n) { return '<a href="#/yeonseong/' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("") +
      '<a class="member" href="#/yeonseong/member"' + (cur === "member" ? ' aria-current="page"' : "") + ">신도 전용</a></nav></div></header>" + inner +
      '<footer class="y-foot">긴 밤을 함께 견디는 사람들 · 연성회<br>문의: 본문 제작 대기</footer>' + helpFab();
  }
  function yPage(title, body, cur) { return yShell('<main class="y-main"><h1>' + title + "</h1>" + body + "</main>", cur); }
  function pending() { return '<div class="y-box">' + PEND + "</div>"; }

  /* ---------- 화면 ---------- */
  var views = {};

  /* ---------- 표지 · 책장 · 사건책 ---------- */
  var MARK = '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M3 30V7.2L12 4.6V7L5.2 9V30Z"/><path d="M12 3.8L21 1V31L12 28.2V25.8L18.2 27.6V4.3L12 6.2Z"/></svg>';
  var ARROW = '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 10h15M12 5l5 5-5 5"/></svg>';
  function eBrand() { return '<a class="e-brand" href="#/shelf">' + MARK + "<span>사이문</span><small>SAIMUN</small></a>"; }
  function sndBtn() {
    var on = Sound.on();
    return '<button class="snd" type="button" data-sound aria-pressed="' + on + '" aria-label="배경 소리"><span class="snd-label" aria-hidden="true">소리 ' + (on ? "켜짐" : "꺼짐") + '</span>' +
      '<span class="snd-ring" aria-hidden="true"><svg viewBox="0 0 22 22"><line x1="3" y1="7" x2="3" y2="15"/><line x1="7" y1="4" x2="7" y2="18"/><line x1="11" y1="2" x2="11" y2="20"/><line x1="15" y1="4" x2="15" y2="18"/><line x1="19" y1="7" x2="19" y2="15"/><path class="slash" d="M3 19L19 3"/></svg></span></button>';
  }
  function book() {
    return '<span class="book"><b>연성회 기자<br>실종사건</b><img src="assets/case-01-photo.webp" alt="" width="756" height="654"><em>01</em></span>';
  }
  /* 마지막 방문 시각. 1시간 안에 다시 오면 표지를 건너뛴다 */
  function visited() { ls("saimun.visit", String(Date.now())); }
  function recentVisit() {
    var gap = Date.now() - Number(ls("saimun.visit") || 0);
    return gap >= 0 && gap < C.caseBook.coverSkipMinutes * 60000;
  }
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function enterFs() {
    var el = document.documentElement, fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!fn || fsOn()) return;
    try { var r = fn.call(el); if (r && r.catch) r.catch(function () {}); } catch (err) {}
  }

  views.cover = function () {
    return { site: "saimun", html:
      '<main class="cover"><div class="cover-top"><span class="e-brand">' + MARK + "<span>사이문</span></span>" + sndBtn() + "</div>" +
      '<h1 class="cover-title">SAIMUN</h1>' +
      '<div class="cover-foot"><p class="cover-fs"><strong>이 사건은 전체 화면으로 진행됩니다.</strong><span>사건을 열면 자동으로 바뀌고, Esc를 누르면 돌아옵니다.</span></p>' +
      '<div class="cover-act"><button class="e-link" type="button" data-cover="window">창 모드로 열기</button>' +
      '<button class="cover-open" type="button" data-cover="full">사건 열기<i><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 15L15 3M6 3h9v9"/></svg></i></button></div></div></main>' };
  };
  views.shelf = function () {
    return { site: "saimun", html:
      '<div class="shelf"><header class="e-top">' + eBrand() + '<div class="e-ctl">' + sndBtn() + "</div></header>" +
      "<h1>아직 풀리지 않은 사건의 기록을 엽니다.</h1>" +
      '<main class="shelf-scene"><div class="shelf-wall"></div><button class="shelf-book" type="button" data-take aria-label="《연성회 기자 실종사건》 사건책 꺼내기">' + book() + "</button></main>" +
      '<footer class="e-foot">제작 | 사이문</footer></div>' };
  };
  views.caseYs = function () {
    var open = ss("saimun.case") === "1";
    var eye = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M1.5 11S5 4.500 11 4.500 20.500 11 20.500 11 17 17.500 11 17.500 1.500 11 1.500 11Z"/><circle cx="11" cy="11" r="2.800"/><path class="off" d="M3 19L19 3"/></svg>';
    var form = open
      ? '<p class="say">열어 둔 기록이 있습니다.</p><p class="code-msg"></p><button class="go-btn" type="button" data-enter-case><span>이어서 보기</span>' + ARROW + "</button>"
      : '<form id="case-code" novalidate><label for="cc">사건책의 암호를 입력하세요.</label><div class="code-box"><input id="cc" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="암호 입력" aria-describedby="cc-msg"><button class="eye" type="button" data-eye aria-label="암호 보기" aria-pressed="false">' + eye + '</button></div><p class="code-msg" id="cc-msg" role="alert"></p><button class="go-btn" type="submit"><span>기록 열기</span>' + ARROW + "</button></form>";
    return { site: "saimun", html:
      '<div class="opened"><header class="e-top">' + eBrand() + '<div class="e-ctl">' + sndBtn() + '<a class="e-link" href="#/shelf">← 책장으로</a></div></header>' +
      '<main class="spread">' + book() + '<section class="leaf-page">' + MARK + "<h1>《연성회 기자 실종사건》</h1>" + form +
      (ss("saimun.window") === "1" || fsOn() ? "" : '<p class="fs-line">기록을 열면 전체 화면으로 바뀝니다.</p>') + "</section></main></div>" };
  };
  function enterCase() {
    ss("saimun.case", "1");
    if (ss("saimun.window") !== "1") enterFs();
    location.hash = "#/desktop";
  }

  /* 배경 소리: 파일 없이 낮은 방 소리를 만든다. 표지·책장·사건책에서만 난다 */
  var Sound = (function () {
    var ctx, gain, want = false;
    function build() {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
      ctx = new A(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
      var buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = buf.getChannelData(0), v = 0;
      for (var i = 0; i < d.length; i++) { v = (v + (Math.random() * 2 - 1) * .02) / 1.02; d[i] = v * 3.5; }
      for (var k = 0, m = 2000; k < m; k++) d[d.length - m + k] = d[d.length - m + k] * (1 - k / m) + d[k] * (k / m);
      var n = ctx.createBufferSource(); n.buffer = buf; n.loop = true;
      var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420; n.connect(lp); lp.connect(gain); n.start();
      [55, 82.4, 110.3].forEach(function (f, i) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = .12 / (i + 1); o.connect(g); g.connect(gain); o.start(); });
      return true;
    }
    function apply() {
      var play = want && app.getAttribute("data-site") === "saimun";
      if (play && !ctx && !build()) return;
      if (!ctx) return;
      if (play && ctx.state === "suspended") ctx.resume();
      gain.gain.setTargetAtTime(play ? .22 : 0, ctx.currentTime, .4);
    }
    return { on: function () { return want; }, toggle: function () { want = !want; apply(); }, sync: apply };
  })();

  views.portalLogin = function () {
    return { site: "portal", html:
      '<header class="p-top">' + brand("사이문 SAIMUN", "#/portal/home") + '<nav aria-label="포털 메뉴"><a href="#/portal/home">홈</a><a href="#/portal/news">뉴스</a></nav></header>' +
      '<main><form class="login-card" id="portal-login" novalidate><h1>메일 로그인</h1><p class="sub">메일함은 로그인 후에 열 수 있습니다.</p>' +
      '<div class="field"><label for="pl-id">아이디</label><input id="pl-id" autocomplete="username"></div>' +
      '<div class="field"><label for="pl-pw">비밀번호</label><input id="pl-pw" type="password" autocomplete="current-password"></div>' +
      '<button class="btn" type="submit">로그인</button><p class="msg" role="status"></p>' +
      '<p class="note">명함 뒷면의 비밀번호를 입력하세요.' + (C.portal.password == null ? " " + TBD : "") + "</p></form></main>" + helpFab() };
  };

  function dummyTag() { return '<span class="dummy" title="임시로 채운 자리입니다">더미</span>'; }
  function newsCard(n) {
    return '<article class="news-card"><div class="news-thumb" aria-hidden="true">' + esc(n.cat) + '</div><div class="news-txt"><p class="news-cat">' + esc(n.cat) + " " + dummyTag() + "</p><h3>" + esc(n.title) + "</h3><p>" + esc(n.summary) + "</p></div></article>";
  }
  function searchBox(val0) {
    return '<form class="p-search" role="search" id="p-search"><label class="sr-only" for="q">검색어</label><input id="q" placeholder="검색어를 입력하세요" value="' + esc(val0 || "") + '" autocomplete="off"><button type="submit">검색</button></form>';
  }

  views.portalHome = function () {
    return { site: "portal", html: portalShell(
      '<div class="p-hero"><h1 class="p-logo">사이문 SAIMUN</h1>' + searchBox("") + "</div>" +
      '<div class="p-grid"><section class="card"><h2><a href="#/portal/news">뉴스</a></h2><div class="news-grid">' + X.newsDummy.slice(0, 3).map(newsCard).join("") + "</div></section>" +
      '<section class="card"><h2><a href="#/portal/mail">메일</a></h2><p><a href="#/portal/mail"><strong>받은메일함</strong> <span class="badge">1</span></a></p>' +
      '<div class="svc"><a href="#/portal/mail"><i></i>메일</a><a href="#/portal/news"><i></i>뉴스</a><span><i></i>지도</span><span><i></i>카페</span></div></section></div>', "home") };
  };

  function normQ(q) { return String(q).toLowerCase().replace(/\s+/g, ""); }
  views.portalSearch = function (q) {
    var n = normQ(q), hit = n.indexOf("연성회") >= 0 || n.indexOf("蓮聖會") >= 0;
    var res = "";
    if (hit) {
      res += '<li class="res res-top"><a class="res-link" href="#/yeonseong"><span class="res-title">연성회 蓮聖會</span><span class="res-url">주소 미정</span><span class="res-desc">긴 밤을 함께 견디며 다가올 새벽을 준비합니다. 연성회 공식 홈페이지.</span></a></li>';
    }
    X.searchDummy.forEach(function (r) {
      res += '<li class="res"><p class="res-title">' + esc(r.title.replace("{q}", q)) + " " + dummyTag() + '</p><p class="res-url">' + esc(r.url) + '</p><p class="res-desc">' + esc(r.desc.replace("{q}", q)) + "</p></li>";
    });
    return { site: "portal", html: portalShell(searchBox(q) + '<div class="search-res"><p class="res-count">「' + esc(q) + "」 검색 결과</p><ul>" + res + "</ul></div>", "home") };
  };

  views.portalNews = function () {
    return { site: "portal", html: portalShell('<section class="card"><h2>뉴스</h2><div class="news-grid news-wide">' + X.newsDummy.map(newsCard).join("") + "</div></section>", "news") };
  };

  function mailGuard(fn) { return function () { if (ss("saimun.portal") !== "1") return views.portalLogin(); return fn(); }; }
  views.portalMail = mailGuard(function () {
    return { site: "portal", html: portalShell('<div class="mail-box"><nav class="mail-side card" aria-label="메일함"><a href="#/portal/mail" aria-current="page">받은메일함 <span class="badge">1</span></a><span style="display:block;padding:.55rem .8rem;color:#8a90b0">보낸메일함</span></nav>' +
      '<section class="card"><h2>받은메일함</h2><ul class="mail-list"><li><a href="#/portal/mail/first"><span class="unread">' + val(C.mail.from) + '</span><span class="unread">' + val(C.mail.subject) + "</span><span>" + val(C.mail.date) + "</span></a></li></ul></section></div>", "mail") };
  });

  views.portalMailFirst = mailGuard(function () {
    var m = X.firstMail, hp = C.mail.homepageAddress;
    var homepage = hp ? esc(hp) : esc(m.homepageLine);
    return { site: "portal", html: portalShell('<p><a href="#/portal/mail">← 받은메일함</a></p><article class="card mail-body"><div class="mail-head"><dl>' +
      "<dt>제목</dt><dd>" + val(C.mail.subject) + "</dd><dt>발신</dt><dd>" + (C.mail.from ? esc(C.mail.from) : esc(m.senderLine)) + "</dd><dt>수신</dt><dd>" + (C.mail.to ? esc(C.mail.to) : esc(m.toLocal + m.toDomainTbd)) + "</dd><dt>날짜</dt><dd>" + val(C.mail.date) + "</dd></dl></div>" +
      m.lines.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") +
      '<p class="addr">' + homepage + "</p>" +
      '<div class="reply"><p class="lbl">회신: ' + esc(m.toLocal + m.toDomainTbd) + "</p>" + m.replyLines.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "</div></article>", "mail") };
  });

  /* 연성회 공개 */
  views.yHome = function () {
    return { site: "yeonseong", html: yShell(
      '<section class="y-hero"><img src="assets/logo-yeonseong.svg" alt="연꽃 위로 떠오르는 태양"><h1>긴 밤을 함께 견디며<br>다가올 새벽을 준비합니다</h1><p>연성회는 봉사동아리에서 시작했습니다. 누구나 드나들 수 있고, 언제든 떠날 수 있습니다.</p></section>' +
      '<main class="y-main"><blockquote class="y-quote">' + esc(X.doctrine) + '</blockquote><div class="y-tiles">' +
      '<a class="y-tile" href="#/yeonseong/service"><b>대외 봉사</b><span>매주 일요일 오전. 외부인도 신청할 수 있습니다.</span></a>' +
      '<a class="y-tile" href="#/yeonseong/dawn"><b>여명의식</b><span>매주 토요일 해 질 무렵</span></a>' +
      '<a class="y-tile" href="#/yeonseong/education"><b>교리 교육</b><span>매월 첫째 토요일 10:30</span></a>' +
      '<a class="y-tile" href="#/yeonseong/confession"><b>연화고백</b><span>일대일, 비공개</span></a></div></main>') };
  };
  views.yAbout = function () {
    return { site: "yeonseong", html: yPage("교리",
      '<blockquote class="y-quote">' + esc(X.doctrine) + "</blockquote><h2>상징</h2><ul class=\"y-list\"><li><b>긴 밤</b>삶의 어려움 속에 있는 시간</li><li><b>태양</b>아직 떠오르지 않은 구원과 진실</li><li><b>연꽃</b>긴 밤에도 희망을 잃지 않는 사람</li><li><b>새벽</b>구원이 다가오는 전환점</li></ul>" +
      "<h2>부르는 말</h2><p>신도는 이름 뒤에 님을 붙입니다. 이정호 님은 인도자님, 원로회는 이름 뒤에 원로님을 붙여 부릅니다.</p>", "about") };
  };
  views.yPeople = function () {
    return { site: "yeonseong", html: yPage("운영진",
      '<ul class="y-list"><li><b>이정호 인도자님</b>여명의식 진행, 가르침</li><li><b>고예진 원로님</b>모집, 입교 안내</li><li><b>문재성 원로님</b>관리, 인사</li><li><b>김병철 원로님</b>봉사, 약제 재고</li><li><b>한미정 원로님</b>재정</li><li><b>[값: 미정]</b>교육</li></ul>', "people") };
  };
  views.yService = function () {
    return { site: "yeonseong", html: yPage("대외 봉사", "<p>매주 일요일 오전. 김병철 원로님이 맡고 있습니다.</p><p>자율 참여이며 외부인도 신청할 수 있습니다.</p>" + pending(), "service") };
  };
  views.yEducation = function () {
    return { site: "yeonseong", html: yPage("교육",
      '<table class="y-table"><thead><tr><th>과정</th><th>일정</th><th>담당</th></tr></thead><tbody><tr><td>정기 교리 교육</td><td>매월 첫째 토요일 10:30–11:30</td><td>[값: 미정]</td></tr><tr><td>신규 신도 교육</td><td>가입 후 별도 안내</td><td>[값: 미정]</td></tr></tbody></table>', "education") };
  };
  views.yDawn = function () {
    return { site: "yeonseong", html: yPage("여명의식", "<p>매주 토요일 해 질 무렵, 60분. 신도를 위한 시간입니다.</p><p>인도자님이 이끌고 원로님이 돕습니다. 차를 준비하며, 드시는 것은 자유입니다.</p>" + pending(), "dawn") };
  };
  views.yConfession = function () {
    return { site: "yeonseong", html: yPage("연화고백",
      "<p>마음에 품은 이야기를 나누는 일대일 시간입니다. 하루 한 건, 한 분당 60분. 비공개로 진행합니다.</p><p>담당자는 신청하시는 분이 고릅니다.</p>" +
      '<div class="y-box"><a class="btn" href="#/yeonseong/member">신청하기 (신도 전용)</a></div>', "confession") };
  };

  /* 신도 전용 */
  function memberGuard(fn) { return function (a, b) { if (ss("saimun.member") !== "1") return views.yLogin(); return fn(a, b); }; }
  views.yLogin = function () {
    return { site: "yeonseong", html: yShell('<main class="y-main"><h1>신도 전용</h1><form class="y-box" id="member-login" novalidate><div class="field"><label for="ml-id">신도 ID</label><input id="ml-id" placeholder="lotus + 번호" autocomplete="off"></div><div class="field"><label for="ml-pw">비밀번호</label><input id="ml-pw" type="password" autocomplete="off"></div><button class="btn" type="submit">로그인</button> <span class="msg" role="status"></span><p style="margin-top:.6rem;font-size:.85rem">' + (C.member.password == null ? "ID 번호 자릿수·비밀번호 " + TBD : "") + "</p></form></main>", "member") };
  };
  views.yMember = memberGuard(function () {
    var items = [["roster", "신도명부 · 탈퇴 기록"], ["confession", "연화고백 신청 · 일정 안내"], ["messages", "문재성 관련 메시지"], ["recording", "녹음 재생"], ["recontact", "재연락 기록"]];
    return { site: "yeonseong", html: yShell('<main class="y-main"><h1>신도 전용</h1><div class="y-tiles">' + items.map(function (i) { return '<a class="y-tile" href="#/yeonseong/member/' + i[0] + '"><b>' + i[1] + "</b></a>"; }).join("") +
      '</div><h2>후반 보관함</h2><a class="y-tile" href="#/yeonseong/vault"><b>보관함 열기</b><span>인증 코드와 확인한 자료가 필요합니다.</span></a></main>', "member") };
  });
  function mPage(key, title, body) {
    return memberGuard(function () {
      markSeen(key);
      return { site: "yeonseong", html: yShell('<main class="y-main"><p><a href="#/yeonseong/member">← 신도 전용</a></p><h1>' + title + "</h1>" + body + "</main>", "member") };
    });
  }
  views.mRoster = mPage("roster", "신도명부 · 탈퇴 기록",
    '<table class="y-table"><thead><tr><th>번호</th><th>이름</th><th>상태</th></tr></thead><tbody><tr><td>' + TBD + "</td><td>" + PEND + "</td><td>" + PEND + "</td></tr></tbody></table><h2>탈퇴 기록</h2>" + pending());
  views.mConfession = mPage("confession", "연화고백 신청 · 일정 안내",
    '<h2>일정 안내</h2><pre class="sched">' + esc(X.confessionForm) + "</pre><h2>신청 기록</h2>" + pending());
  views.mMessages = mPage("messages", "문재성 관련 메시지", pending());
  views.mRecording = mPage("recording", "녹음 재생",
    '<div class="player"><button type="button" disabled aria-label="재생 (음성 제작 대기)">▶</button><div class="bar" aria-hidden="true"></div><span>00:00</span></div><p style="margin-top:.8rem">' + PEND + "</p>");
  views.mRecontact = mPage("recontact", "재연락 기록",
    '<div class="msg-card"><p class="meta">시각 ' + val(C.recontact.time) + " · 매체 " + val(C.recontact.medium) + '</p><blockquote>' + val(C.recontact.body) + "</blockquote></div>");

  /* 후반 보관함 */
  function seenKeys() { try { return JSON.parse(ls("saimun.seen") || "[]"); } catch (e) { return []; } }
  function markSeen(k) { var s = seenKeys(); if (s.indexOf(k) < 0) { s.push(k); ls("saimun.seen", JSON.stringify(s)); } }
  function materialsOk() {
    var req = C.vault.requiredMaterialKeys || [];
    if (!req.length) return preview();
    var s = seenKeys();
    return req.every(function (k) { return s.indexOf(k) >= 0; });
  }
  views.yVault = memberGuard(function () {
    var open = ls("saimun.vault") === "1";
    var req = C.vault.requiredMaterialKeys || [], s = seenKeys();
    var n = req.filter(function (k) { return s.indexOf(k) >= 0; }).length;
    var body;
    if (!open) {
      body = '<form class="vault" id="vault-gate" novalidate><h2 style="color:#ffd9a0;margin-top:0">잠긴 보관함</h2>' +
        '<ul class="checklist"><li>인증 코드 입력</li><li>확인한 자료 ' + (req.length ? n + " / " + req.length : "3건 필요 " + TBD) + "</li></ul>" +
        '<div class="field"><label for="vc">인증 코드</label><input id="vc" autocomplete="off"></div><button class="btn" type="submit">열기</button> <span class="msg" role="status"></span>' +
        '<p style="margin-top:.6rem;font-size:.85rem">인증 코드 ' + TBD + "</p></form>";
    } else {
      body = '<div class="y-tiles"><a class="y-tile" href="#/yeonseong/vault/journal"><b>기도일지</b><span>본인 계정 전용</span></a><a class="y-tile" href="#/yeonseong/vault/siblings"><b>2008년 메시지</b><span>해당 계정 전용</span></a><a class="y-tile" href="#/yeonseong/vault/aftermath"><b>2013년 메시지</b><span>수신자별 계정</span></a><a class="y-tile" href="#/yeonseong/vault/records"><b>관련 기록</b><span>일지와 함께 남은 기록</span></a><a class="y-tile" href="#/yeonseong/vault/photos"><b>증거물 사진</b><span>현장과 물건의 사진</span></a></div>';
    }
    return { site: "yeonseong", html: yShell('<main class="y-main"><p><a href="#/yeonseong/member">← 신도 전용</a></p><h1>후반 보관함</h1>' + body + "</main>", "member") };
  });
  function vaultGuard(fn) { return memberGuard(function (a) { if (ls("saimun.vault") !== "1") return views.yVault(); return fn(a); }); }
  function vWrap(title, body) { return { site: "yeonseong", html: yShell('<main class="y-main"><p><a href="#/yeonseong/vault">← 후반 보관함</a></p><h1>' + title + "</h1>" + body + "</main>", "member") }; }
  function gated(id, title, note, body) {
    var ok = ss("saimun.auth." + id) === "1";
    return ok ? body : authForm(id, title, note);
  }
  views.vJournal = vaultGuard(function () {
    return vWrap("기도일지", gated("journal", "본인 계정으로 열기", "이 기록은 작성한 본인의 계정으로만 열립니다. 관리자 계정으로도 열리지 않습니다.", pending()));
  });
  views.vRecords = vaultGuard(function () {
    return vWrap("관련 기록", pending());
  });
  views.vPhotos = vaultGuard(function () {
    var ph = ["사진 1", "사진 2", "사진 3"].map(function (t) { return '<figure class="photo-slot"><div class="photo-box" role="img" aria-label="' + t + ' 자리, 이미지 미정">[이미지 미정]</div><figcaption>' + t + " " + PEND + "</figcaption></figure>"; }).join("");
    return vWrap("증거물 사진", '<div class="photo-grid">' + ph + "</div>");
  });
  views.vSiblings = vaultGuard(function () {
    return vWrap("2008년 메시지", gated("siblings", "계정 확인", "해당 계정으로만 열립니다.", pending()));
  });
  views.vAftermath = vaultGuard(function (tab) {
    tab = tab === "jaeseong" ? "jaeseong" : "mijeong";
    var m = X.aftermath[tab];
    var tabs = '<div class="tabs" role="tablist"><a role="tab" class="btn" style="background:' + (tab === "mijeong" ? "#e8873a" : "#fff;color:#3d2e26;border-color:#cdb08d") + '" aria-selected="' + (tab === "mijeong") + '" href="#/yeonseong/vault/aftermath/mijeong">한미정 수신본</a><a role="tab" class="btn" style="background:' + (tab === "jaeseong" ? "#e8873a" : "#fff;color:#3d2e26;border-color:#cdb08d") + '" aria-selected="' + (tab === "jaeseong") + '" href="#/yeonseong/vault/aftermath/jaeseong">문재성 수신본</a></div>';
    var msg = '<div class="msg-card"><p class="meta">' + esc("수신 " + m.to) + "</p><blockquote>" + esc(m.body) + "</blockquote></div>";
    return vWrap("2013년 메시지", tabs + gated("after-" + tab, "수신자 계정으로 열기", esc(m.to) + " 수신본은 수신자 계정으로만 열립니다.", msg));
  });

  /* 결말: 모든 사건을 추리하고 납치된 곳을 찾은 뒤 */
  function endingOk() {
    var E = C.ending, req = E.requiredClueKeys || [];
    if (!req.length || E.abductionPlace == null || E.abductionPlace === "") return preview();
    var s = seenKeys();
    return req.every(function (k) { return s.indexOf(k) >= 0; });
  }
  views.ending = function () {
    var E = C.ending;
    if (!endingOk()) {
      return { site: "ending", html: '<main class="end-wrap"><h1>아직 열 수 없습니다</h1><p>모든 사건을 추리하고 납치된 곳을 찾으면 이 장면이 열립니다.</p><p><a class="btn btn-ghost" href="#/desktop">데스크탑으로</a></p></main>' };
    }
    var chosen = ss("saimun.end.choice");
    var result = "";
    if (chosen === "news") result = '<div class="end-result" role="status"><h2>뉴스로 내보냈습니다</h2><p>[결과 장면 · ' + PEND + "]</p></div>";
    else if (chosen === "police") result = '<div class="end-result" role="status"><h2>경찰에 신고했습니다</h2><p>[결과 장면 · ' + PEND + "]</p></div>";
    var choices = chosen ? "" :
      '<section class="end-choice" aria-labelledby="ec"><h2 id="ec">어떻게 하시겠습니까</h2><div class="end-btns">' +
      '<button class="btn end-btn" type="button" data-choice="news"><strong>뉴스로 내보내기</strong></button>' +
      '<button class="btn end-btn" type="button" data-choice="police"><strong>경찰에 신고하기</strong></button></div></section>';
    return { site: "ending", html: '<main class="end-wrap"><p class="crumb">《연성회 기자 실종사건》</p><h1>사건의 전말</h1>' +
      '<section class="end-scene" aria-labelledby="es"><h2 id="es">박수철의 이야기</h2><p>[전말 확인 장면 · 본문 제작 대기]</p></section>' +
      '<p class="end-cond">조건 · 확인해야 할 단서 ' + ((E.requiredClueKeys || []).length ? esc(String(E.requiredClueKeys.length)) + "건" : TBD) + " · 납치 장소 " + val(E.abductionPlace) + "</p>" +
      choices + result + "</main>" };
  };

  /* ---------- 데스크탑과 브라우저 ---------- */
  var B = { open: false, min: false, pos: null, stack: [], path: "#/portal/home" };
  function clockText() { var d = new Date(); function z(n) { return n < 10 ? "0" + n : n; } return z(d.getHours()) + ":" + z(d.getMinutes()); }
  /* 주소가 정해지기 전에는 중립 표시만 보인다 */
  function addrOf() { return "주소 미정"; }
  views.desktop = function () {
    var icons = '<ul class="d-icons"><li><button class="d-icon" type="button" data-open-browser><span class="d-glyph g-browser" aria-hidden="true"></span><span>브라우저</span></button></li>' +
      '<li><button class="d-icon" type="button" disabled><span class="d-glyph g-doc" aria-hidden="true"></span><span>문서</span></button></li>' +
      '<li><button class="d-icon" type="button" disabled><span class="d-glyph g-pic" aria-hidden="true"></span><span>사진</span></button></li>' +
      '<li><button class="d-icon" type="button" disabled><span class="d-glyph g-bin" aria-hidden="true"></span><span>휴지통</span></button></li></ul>';
    return { site: "desktop", cls: "desk-enter", html:
      '<div class="desk"><h1 class="sr-only">데스크탑</h1>' + icons +
      '<div class="bw-slot"></div>' +
      '<div class="taskbar"><div class="tb-left"><span class="tb-start">사이문</span><button class="tb-task" type="button" data-tb-browser aria-pressed="false" hidden>브라우저</button></div>' +
      '<div class="tb-right"><button class="tb-btn" type="button" data-fs-toggle>전체 화면</button><button class="tb-btn" type="button" data-help>도움말</button><button class="tb-btn" type="button" data-leave-desktop>사건 화면으로</button><span class="tb-clock" aria-label="현재 시각">' + clockText() + "</span></div></div></div>" };
  };
  function bwHtml() {
    var v = resolve(B.path);
    return '<section class="bw bw-open" role="dialog" aria-label="브라우저 창" aria-modal="false"><div class="bw-bar"><span class="bw-title">브라우저</span><span class="bw-ctl"><button class="bw-m" type="button" data-bw-min aria-label="브라우저 최소화">&#8211;</button><button class="bw-x" type="button" data-bw-close aria-label="브라우저 닫기">×</button></span></div>' +
      '<div class="bw-tool"><button class="bw-back" type="button" data-bw-back aria-label="뒤로 가기"' + (B.stack.length ? "" : " disabled") + '>←</button>' +
      '<div class="bw-addr" role="textbox" aria-readonly="true" aria-label="주소">' + esc(addrOf(B.path)) + '</div></div>' +
      '<div class="bw-view" data-site="' + v.site + '"><div class="bw-page ' + (v.cls || "") + '">' + v.html + "</div></div></section>";
  }
  function bwRender(focus) {
    var slot = stage.querySelector(".bw-slot");
    if (!slot) return;
    var old = slot.querySelector(".bw");
    var wasOpen = old && !old.classList.contains("bw-open-anim");
    slot.innerHTML = bwHtml();
    var bw = slot.querySelector(".bw");
    if (old) bw.classList.remove("bw-open");
    applyPos(bw);
    bw.hidden = B.min;
    var t = stage.querySelector(".tb-task"); if (t) { t.hidden = false; t.setAttribute("aria-pressed", B.min ? "false" : "true"); }
    if (focus && !B.min) { var pg = bw.querySelector(".bw-page"); pg.setAttribute("tabindex", "-1"); pg.focus({ preventScroll: true }); }
  }
  function bwGo(path, push) {
    path = path === "#/" || path === "" ? "#/portal/home" : path;
    if (push !== false && B.open && path !== B.path) B.stack.push(B.path);
    B.path = path; B.open = true; bwRender(true);
  }
  function bwOpen() { if (!B.open) { B.stack = []; B.path = "#/portal/home"; } B.open = true; B.min = false; bwRender(true); }
  /* 창 위치: 제목줄이 항상 데스크탑 안에 남도록 제한 */
  function clampPos(p, slot) {
    var sw = slot.clientWidth, sh = slot.clientHeight, keep = 96;
    p.w = Math.min(p.w, sw); p.h = Math.min(p.h, sh);
    p.x = Math.max(keep - p.w, Math.min(p.x, sw - keep));
    p.y = Math.max(0, Math.min(p.y, sh - 36));
    return p;
  }
  function applyPos(bw) {
    var slot = bw.parentNode;
    if (!B.pos || !slot) return;
    var p = clampPos(B.pos, slot);
    bw.style.left = p.x + "px"; bw.style.top = p.y + "px"; bw.style.width = p.w + "px"; bw.style.height = p.h + "px"; bw.style.right = "auto"; bw.style.bottom = "auto";
  }
  function bwMin(on) {
    B.min = on;
    var bw = stage.querySelector(".bw"); if (bw) bw.hidden = on;
    var t = stage.querySelector(".tb-task"); if (t) t.setAttribute("aria-pressed", on ? "false" : "true");
    if (on) { if (t) t.focus(); } else if (bw) { var pg = bw.querySelector(".bw-page"); if (pg) pg.focus({ preventScroll: true }); }
  }
  var drag = null;
  document.addEventListener("pointerdown", function (e) {
    var bar = e.target.closest && e.target.closest(".bw-bar");
    if (!bar || e.target.closest("button") || (e.button != null && e.button > 0)) return;
    var bw = bar.closest(".bw"), slot = bw.parentNode;
    if (window.matchMedia("(max-width:760px)").matches) return;
    var r = bw.getBoundingClientRect(), s = slot.getBoundingClientRect();
    B.pos = { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
    applyPos(bw);
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: B.pos.x, oy: B.pos.y, bw: bw, slot: slot };
    try { bar.setPointerCapture(e.pointerId); } catch (err) {}
    bar.classList.add("dragging");
    e.preventDefault();
  });
  document.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    B.pos.x = drag.ox + e.clientX - drag.sx; B.pos.y = drag.oy + e.clientY - drag.sy;
    applyPos(drag.bw);
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var b = drag.bw.querySelector(".bw-bar"); if (b) b.classList.remove("dragging");
    drag = null;
  }
  document.addEventListener("pointerup", endDrag);
  document.addEventListener("pointercancel", endDrag);
  window.addEventListener("resize", function () { var bw = stage.querySelector(".bw"); if (bw) applyPos(bw); });
  function bwClose() {
    var slot = stage.querySelector(".bw-slot"); B.open = false; B.min = false;
    var finish = function () { if (slot) slot.innerHTML = ""; var t = stage.querySelector(".tb-task"); if (t) { t.hidden = true; } var ic = stage.querySelector("[data-open-browser]"); if (ic) ic.focus(); };
    var bw = slot && slot.querySelector(".bw");
    if (bw && !reduce.matches) { bw.classList.add("bw-closing"); setTimeout(finish, 160); } else finish();
  }
  function inBrowser(el) { return !!(el && el.closest && el.closest(".bw-view")); }
  function nav(inB, h) {
    if (inB) bwGo(h);
    else if (location.hash === h) route();
    else location.hash = h;
  }
  function refresh(inB) { if (inB) bwRender(false); else route(); }

  /* ---------- 라우터 ---------- */
  function resolve(hash) {
    var p = hash.replace(/^#\/?/, "").replace(/\/+$/, "").split("/").map(decodeURIComponent);
    var a = p[0] || "";
    if (a === "") return recentVisit() ? views.shelf() : views.cover();
    if (a === "cover") return views.cover();
    if (a === "shelf") return views.shelf();
    if (a === "case") return views.caseYs();
    if (a === "ending") return views.ending();
    if (a === "desktop") return views.desktop();
    if (a === "portal") {
      if (!p[1] || p[1] === "home") return views.portalHome();
      if (p[1] === "search") return views.portalSearch(p.slice(2).join("/"));
      if (p[1] === "news") return views.portalNews();
      if (p[1] === "mail") return p[2] === "first" ? views.portalMailFirst() : views.portalMail();
      if (p[1] === "login") return views.portalLogin();
      return views.portalHome();
    }
    if (a === "yeonseong") {
      var b = p[1] || "";
      var map = { "": "yHome", about: "yAbout", people: "yPeople", service: "yService", education: "yEducation", dawn: "yDawn", confession: "yConfession", member: "yMember", vault: "yVault" };
      if (b === "member" && p[2]) {
        var mm = { roster: "mRoster", confession: "mConfession", messages: "mMessages", recording: "mRecording", recontact: "mRecontact" };
        return (views[mm[p[2]]] || views.yMember)();
      }
      if (b === "vault" && p[2]) {
        var vv = { journal: "vJournal", siblings: "vSiblings", aftermath: "vAftermath", records: "vRecords", photos: "vPhotos" };
        return (views[vv[p[2]]] || views.yVault)(p[3]);
      }
      return (views[map[b]] || views.yHome)();
    }
    return views.shelf();
  }

  function paint(v) {
    app.setAttribute("data-site", v.site);
    stage.innerHTML = '<div class="' + (v.cls || "") + '">' + v.html + "</div>";
    document.title = (v.site === "yeonseong" ? "연성회 蓮聖會" : "사이문 SAIMUN");
    if (v.site === "desktop" && B.open) bwRender(false);
    if (!stage.querySelector(".cover")) visited();
    Sound.sync();
    stage.classList.remove("is-leaving");
    stage.classList.remove("is-entering"); void stage.offsetWidth;
    if (!reduce.matches) stage.classList.add("is-entering");
    window.scrollTo(0, 0);
    stage.focus({ preventScroll: true });
  }
  var first = true;
  function route() {
    var h = location.hash, v;
    if (/^#\/(portal|yeonseong)/.test(h)) { B.path = h; B.stack = []; B.open = true; B.min = false; v = views.desktop(); }
    else v = resolve(h);
    if (first || reduce.matches) { first = false; paint(v); return; }
    stage.classList.add("is-leaving");
    setTimeout(function () { paint(v); }, 150);
  }
  window.addEventListener("hashchange", route);

  /* ---------- 이벤트 ---------- */
  function msgOf(f) { return f.querySelector(".msg"); }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, a");
    if (!t) return;
    var inB = inBrowser(t);
    if (t.hasAttribute("data-help")) { openHelp(); return; }
    if (t.hasAttribute("data-sound")) {
      Sound.toggle(); var son = Sound.on();
      t.setAttribute("aria-pressed", String(son)); t.querySelector(".snd-label").textContent = "소리 " + (son ? "켜짐" : "꺼짐"); return;
    }
    if (t.hasAttribute("data-cover")) {
      var win = t.getAttribute("data-cover") === "window";
      ss("saimun.window", win ? "1" : "0"); if (!win) enterFs();
      var cv = stage.querySelector(".cover"); if (cv) cv.classList.add("leaving");
      setTimeout(function () { location.hash = "#/shelf"; }, reduce.matches ? 0 : 500); return;
    }
    if (t.hasAttribute("data-take")) { t.classList.add("taking"); setTimeout(function () { location.hash = "#/case"; }, reduce.matches ? 0 : 420); return; }
    if (t.hasAttribute("data-enter-case")) { enterCase(); return; }
    if (t.hasAttribute("data-eye")) {
      var ci = document.getElementById("cc"), show = ci.type === "password";
      ci.type = show ? "text" : "password"; t.setAttribute("aria-pressed", String(show)); t.setAttribute("aria-label", show ? "암호 숨기기" : "암호 보기"); ci.focus(); return;
    }
    if (t.hasAttribute("data-fs-toggle")) { toggleFs(); return; }
    if (t.hasAttribute("data-leave-desktop")) { location.hash = "#/case"; return; }
    if (t.hasAttribute("data-tb-browser")) { if (B.open && !B.min) bwMin(true); else bwOpen(); return; }
    if (t.hasAttribute("data-open-browser")) { bwOpen(); return; }
    if (t.hasAttribute("data-bw-min")) { bwMin(true); return; }
    if (t.hasAttribute("data-bw-close")) { bwClose(); return; }
    if (t.hasAttribute("data-bw-back")) { var prev = B.stack.pop(); if (prev) { B.path = prev; bwRender(true); } return; }
    if (t.hasAttribute("data-choice")) { ss("saimun.end.choice", t.getAttribute("data-choice")); route(); return; }
    if (inB && t.tagName === "A") {
      var hh = t.getAttribute("href") || "";
      if (hh.indexOf("#/") === 0) { e.preventDefault(); bwGo(hh); }
      return;
    }
    if (t.hasAttribute("data-logout")) { ss("saimun.portal", "0"); nav(inB, "#/portal/home"); refresh(inB); return; }
  });
  function toggleFs() {
    if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); }
    else if (document.documentElement.requestFullscreen) { try { var r = document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(function () {}); } catch (err) {} }
  }
  setInterval(function () { var c = stage.querySelector(".tb-clock"); if (c) c.textContent = clockText(); }, 20000);
  document.addEventListener("submit", function (e) {
    var f = e.target, m = msgOf(f), inB = inBrowser(f);
    e.preventDefault();
    if (f.id === "case-code") {
      var ci = f.querySelector("#cc"), cm = f.querySelector(".code-msg"), given = ci.value.trim();
      if (given && check(C.caseBook.code, given)) { enterCase(); return; }
      cm.textContent = given ? "암호가 맞지 않습니다." : "암호를 입력하세요.";
      f.querySelector(".code-box").classList.add("bad"); ci.setAttribute("aria-invalid", "true"); ci.focus(); ci.select();
    } else if (f.id === "portal-login") {
      var id = f.querySelector("#pl-id").value, pw = f.querySelector("#pl-pw").value;
      var idOk = C.portal.id == null || id.trim() === C.portal.id;
      if (idOk && check(C.portal.password, pw)) { ss("saimun.portal", "1"); ss("saimun.portal.id", id.trim()); nav(inB, "#/portal/mail"); }
      else m.textContent = C.portal.password == null ? "비밀번호 값이 정해지지 않았습니다." : "아이디 또는 비밀번호가 맞지 않습니다.";
    } else if (f.id === "p-search") {
      var q = f.querySelector("#q").value.trim();
      if (q) nav(inB, "#/portal/search/" + encodeURIComponent(q));
    } else if (f.id === "member-login") {
      if (check(C.member.password, f.querySelector("#ml-pw").value)) { ss("saimun.member", "1"); nav(inB, "#/yeonseong/member"); }
      else m.textContent = C.member.password == null ? "비밀번호 값이 정해지지 않았습니다." : "계정 정보가 맞지 않습니다.";
    } else if (f.id === "vault-gate") {
      if (!materialsOk()) { m.textContent = "아직 확인하지 못한 자료가 있습니다."; return; }
      if (check(C.vault.authCode, f.querySelector("#vc").value)) { ls("saimun.vault", "1"); refresh(inB); }
      else m.textContent = C.vault.authCode == null ? "인증 코드 값이 정해지지 않았습니다." : "코드가 맞지 않습니다.";
    } else if (f.hasAttribute("data-auth")) {
      var key = f.getAttribute("data-auth");
      var pwv = key === "journal" ? C.journal.password : C.member.password;
      if (check(pwv, f.querySelector('input[type="password"]').value)) { ss("saimun.auth." + key, "1"); refresh(inB); }
      else m.textContent = pwv == null ? "비밀번호 값이 정해지지 않았습니다." : "계정 정보가 맞지 않습니다.";
    }
  });

  /* ---------- 도움말 3단계 ---------- */
  var helpStep = 0;
  function openHelp() {
    helpStep = 0;
    var inVault = /vault/.test(location.hash);
    helpDlg.innerHTML = '<div class="help-in"><h2 id="help-title">도움말</h2><p>필요한 만큼만 펼쳐 보세요.</p><div class="help-steps">' +
      X.help.map(function (h, i) { return '<button type="button" data-step="' + i + '" aria-disabled="' + (i > 0) + '">' + h.label + "</button>"; }).join("") +
      '</div><div class="help-out" role="status" aria-live="polite"></div>' + (inVault ? '<p style="font-size:.9rem;margin-top:.6rem">' + esc(X.helpVault) + "</p>" : "") +
      '<p style="margin-top:1rem;text-align:right"><button type="button" class="btn" data-close>닫기</button></p></div>';
    helpDlg.showModal();
  }
  helpDlg.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-close") || e.target === helpDlg) { helpDlg.close(); return; }
    var s = b.getAttribute("data-step"); if (s == null) return;
    s = +s; if (s > helpStep) return;
    helpDlg.querySelector(".help-out").textContent = X.help[s].text;
    if (s === helpStep && helpStep < 2) { helpStep++; helpDlg.querySelector('[data-step="' + helpStep + '"]').setAttribute("aria-disabled", "false"); }
  });

  route();
})();

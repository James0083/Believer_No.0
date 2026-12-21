(function () {
  "use strict";
  var C = window.SAIMUN_CONFIG, X = window.SAIMUN_TEXT;
  var app = document.getElementById("app");
  var stage = document.getElementById("stage");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var TBD = '<span class="tbd">[값: 미정]</span>';
  var PEND = '<em class="pending">본문 제작 대기</em>';
  /* 취재 수첩 아이콘: 스프링 수첩과 연필 */
  var NOTE_ICON = '<svg class="note-ic" viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="7" width="24" height="29" rx="3" fill="#8a2f2a"/><rect x="8.500" y="11" width="19" height="22.500" rx="1" fill="#fff8e6"/><path d="M11.500 17.500h13M11.500 22h13M11.500 26.500h6" stroke="#b08d62" stroke-width="1.700"/><path d="M11.500 4.500v6M18 4.500v6M24.500 4.500v6" stroke="#f0e4cd" stroke-width="2.400" stroke-linecap="round"/><path d="M33.600 13.800l3.600 2.700L26.400 31l-4.600 2.400 1-5.100z" fill="#f2b457" stroke="#5a2a16" stroke-linejoin="round"/></svg>';
  /* 값이 아직 없는 입력칸: 아무 값이나 넣으면 열린다는 것을 알려 준다 */
  function mailFrom() { return esc(C.mail.fromId + "@") + (C.mail.fromDomain ? esc(C.mail.fromDomain) : TBD); }
  function idIn(v, ids) { return ids.indexOf(v.trim().toLowerCase()) >= 0; }
  function plain(v) { return v.toUpperCase().replace(/[^0-9A-Z]/g, ""); }   /* 인증 코드는 줄표와 대소문자를 따지지 않는다 */
  function draftNote(v) { return v == null && preview() ? '<p class="draft-note"><b>제작 중</b> 값이 정해지지 않아 지금은 아무 글자나 입력하면 열립니다.</p>' : ""; }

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

  function authForm(id, title, note, pwLabel) {
    return '<form class="y-box" data-auth="' + id + '" novalidate><h2>' + title + "</h2>" + (note ? "<p>" + note + "</p>" : "") +
      '<div class="field"><label for="a-id-' + id + '">열람 계정</label><input id="a-id-' + id + '" autocomplete="off" placeholder="lotus + 번호" aria-describedby="a-msg-' + id + '"></div>' +
      '<div class="field"><label for="a-pw-' + id + '">' + (pwLabel || "비밀번호") + '</label><input id="a-pw-' + id + '" type="password" autocomplete="off" aria-describedby="a-msg-' + id + '"></div>' +
      '<button class="btn" type="submit">열기</button> <span class="msg" id="a-msg-' + id + '" role="status"></span>' +
      draftNote(id === "journal" ? C.journal.password : C.member.password) + "</form>";
  }

  /* ---------- 사이트 셸 ---------- */
  function portalLogo(cls) { return '<a class="p-logo' + (cls ? " " + cls : "") + '" href="#/portal/home"><img src="assets/logo-portal.svg" alt="사이문 SAIMUN 홈" width="178" height="28"></a>'; }
  function portalShell(inner, cur, q) {
    var nav = [["#/portal/home", "홈", "home"], ["#/portal/mail", "메일", "mail"], ["#/portal/news", "뉴스", "news"]];
    var off = ["블로그", "커뮤니티", "지식", "쇼핑"];   /* 포털처럼 보이게 하는 이름. 열리는 화면은 없다 */
    var authed = ss("saimun.portal") === "1";
    var who = authed ? "<span>" + esc(ss("saimun.portal.id") || "") + '</span> <button type="button" data-logout="portal">로그아웃</button>' : '<a href="#/portal/mail">로그인</a>';
    return '<header class="p-top"><div class="p-in p-head">' + portalLogo() + searchBox(q) + '</div><div class="p-menu"><div class="p-in"><nav aria-label="포털 메뉴">' + nav.map(function (n) {
      return '<a href="' + n[0] + '"' + (cur === n[2] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>";
    }).join("") + off.map(function (n) { return '<span class="off" aria-disabled="true" title="지금은 이용할 수 없습니다">' + n + "</span>"; }).join("") +
      '</nav><div class="who">' + who + '</div></div></div></header><main class="p-wrap">' + inner + '</main><footer class="p-foot">© SAIMUN</footer>';
  }
  function yShell(inner, cur) {
    var nav = [["about", "교리"], ["people", "운영진"], ["service", "봉사"], ["education", "교육"], ["dawn", "여명의식"], ["confession", "연화고백"], ["notice", "소식"]];
    var util = ss("saimun.member") === "1"
      ? "<span><b>" + esc(ss("saimun.member.id") || "신도") + '</b>님</span><button type="button" data-logout="member">로그아웃</button>'
      : '<a href="#/yeonseong/member">로그인</a>';
    return '<div class="y-util"><div class="y-in">' + util + '</div></div><header class="y-head"><div class="y-in y-head-in"><a class="y-logo" href="#/yeonseong"><img src="assets/logo-yeonseong.svg" alt=""><span><b>연성회</b><small>蓮聖會</small></span></a><nav class="y-nav" aria-label="연성회 메뉴">' +
      nav.map(function (n) { return '<a href="#/yeonseong/' + n[0] + '"' + (cur === n[0] ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("") +
      '<a class="member" href="#/yeonseong/member"' + (cur === "member" ? ' aria-current="page"' : "") + ">신도 전용</a></nav></div></header>" + inner +
      '<footer class="y-foot"><div class="y-in"><b>연성회 蓮聖會</b><p>긴 밤을 함께 견디는 사람들</p><p>경기도 가온시 서림구 해오름길 42 (서림동 127-4)</p></div></footer>';
  }
  function yCrumb(list) { return '<nav class="y-crumb" aria-label="현재 위치"><a href="#/yeonseong">홈</a>' + list.map(function (x) { return '<span aria-hidden="true">›</span>' + (x[1] ? '<a href="' + x[1] + '">' + x[0] + "</a>" : "<span>" + x[0] + "</span>"); }).join("") + "</nav>"; }
  function yPage(title, body, cur) { return yShell('<main class="y-in y-main">' + yCrumb([[title]]) + "<h1>" + title + "</h1>" + body + "</main>", cur); }
  function tmpTag() { return '<span class="y-tmp" title="임시로 채운 내용입니다">임시</span>'; }
  function seenMark(on) { return on ? '<i class="seen">열람함</i>' : ""; }
  function pending(what) { return '<div class="y-box draft-box"><p><b>제작 중</b></p><p>' + what + " 들어갈 자리입니다. 이 화면은 확인한 것으로 기록되니 다음으로 넘어가셔도 됩니다.</p></div>"; }

  function msgCard(meta, body) { return '<div class="msg-card"><p class="meta">' + meta + "</p><blockquote>" + esc(body).replace(/\n/g, "<br>") + "</blockquote></div>"; }
  function table(heads, rows) {
    return '<table class="y-table"><thead><tr>' + heads.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (w) { return "<tr>" + w.map(function (c) { return "<td>" + val(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
  }

  /* ---------- 화면 ---------- */
  var views = {};

  /* ---------- 표지 · 책장 · 사건책 ---------- */
  var MARK = '<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M.5 7L8.5.5V21L.5 27ZM12.5 10L19.5 3V21L12.5 27.5Z"/></svg>';
  var ARROW = '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 10h15M12 5l5 5-5 5"/></svg>';
  var BACK = ARROW.replace("<svg ", '<svg class="back" ');
  function eBrand() { return '<a class="e-brand" href="#/cover" aria-label="사이문, 시작 화면으로">' + MARK + "<span>사이문</span><small>SAIMUN</small></a>"; }
  function sndBtn() {
    var on = Sound.on(), pos = Math.round(Sound.level() * 100);
    return '<div class="snd-box"><button class="snd" type="button" data-sound aria-pressed="' + on + '" aria-label="배경음악"><span class="snd-label" aria-hidden="true">소리 ' + (on ? "켜짐" : "꺼짐") + '</span>' +
      '<span class="snd-ring" aria-hidden="true"><svg viewBox="0 0 22 22"><line x1="3" y1="7" x2="3" y2="15"/><line x1="7" y1="4" x2="7" y2="18"/><line x1="11" y1="2" x2="11" y2="20"/><line x1="15" y1="4" x2="15" y2="18"/><line x1="19" y1="7" x2="19" y2="15"/><path class="slash" d="M3 19L19 3"/></svg></span></button>' +
      '<input class="snd-vol" type="range" min="0" max="100" step="1" value="' + pos + '" data-vol aria-label="배경음악 크기" style="--v:' + pos + '%"></div>';
  }
  function showSound() {
    var on = Sound.on(), pos = Math.round(Sound.level() * 100);
    app.querySelectorAll(".snd-box").forEach(function (b) {
      b.querySelector(".snd").setAttribute("aria-pressed", String(on));
      b.querySelector(".snd-label").textContent = "소리 " + (on ? "켜짐" : "꺼짐");
      var v = b.querySelector(".snd-vol"); if (Number(v.value) !== pos) v.value = pos; v.style.setProperty("--v", pos + "%");
    });
  }
  /* 마지막 방문 시각. 1시간 안에 다시 오면 표지를 건너뛴다 */
  function visited() { ls("saimun.visit", String(Date.now())); }
  function recentVisit() {
    var gap = Date.now() - Number(ls("saimun.visit") || 0);
    return gap >= 0 && gap < C.caseBook.coverSkipMinutes * 60000;
  }
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  /* denied: 브라우저가 전체 화면을 허락하지 않았을 때 부른다 */
  function enterFs(denied) {
    denied = denied || function () {};
    var el = document.documentElement, fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!fn || fsOn()) return;
    try { var r = fn.call(el); if (r && r.catch) r.catch(denied); } catch (err) { denied(); }
  }

  function preload() { ["cover-door", "shelf-wall", "case-01-book", "case-01-cover", "case-01-photo", "linen", "ribbon", "case-desk"].forEach(function (n) { new Image().src = "assets/" + n + ".webp" + ({ "shelf-wall": "?v=2", "case-01-book": "?v=3", ribbon: "?v=3" }[n] || ""); }); }
  views.cover = function () {
    preload();
    /* 한 장의 그림을 두 문짝이 반씩 보여 준다. 세로 화면은 같은 그림을 부위별로 잘라 다시 배치한다 */
    function cut(name, box) { return '<svg class="' + name + '" viewBox="' + box + '" preserveAspectRatio="none"><image href="assets/cover-door.webp" width="1672" height="941"/></svg>'; }
    var art = '<div class="pane"><img class="wide" src="assets/cover-door.webp" alt="" draggable="false"><div class="tall">' +
      cut("ground", "195 552 1282 388") + cut("upper", "54 1 1564 43") + cut("figure", "54 0 1564 301") + cut("letters", "178 283 1316 283") + "</div></div>";
    return { site: "saimun", name: "cover", title: "사이문 SAIMUN", html:
      '<main class="cover"><div class="door l" aria-hidden="true">' + art + '</div><div class="door r" aria-hidden="true">' + art + "</div>" +
      '<div class="cover-top"><span class="e-brand">' + MARK + "<span>사이문</span></span>" + sndBtn() + "</div>" +
      '<h1>SAIMUN</h1>' +
      '<div class="cover-foot"><p class="cover-fs"><strong>이 사건은 전체 화면으로 진행됩니다.</strong><span>사건을 열면 자동으로 바뀌고, Esc를 누르면 돌아옵니다.</span></p>' +
      '<div class="cover-act"><button class="e-link" type="button" data-cover="window">창 모드로 열기</button>' +
      '<button class="cover-open" type="button" data-cover="full">사건 열기<i><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 15L15 3M6 3h9v9"/></svg></i></button></div></div></main>' };
  };
  /* 전체 화면으로 바뀌는 동안은 모션이 가려지므로, 다 바뀐 뒤에(거부되면 바로) next를 부른다 */
  var waiting = false;
  function withFs(next) {
    if (waiting) return;
    if (ss("saimun.window") === "1" || fsOn() || !(document.fullscreenEnabled || document.webkitFullscreenEnabled)) { next(); return; }
    var ev = ["fullscreenchange", "webkitfullscreenchange"], timer, at = location.hash;
    waiting = true;
    function go() {
      if (!waiting) return; waiting = false; clearTimeout(timer);
      ev.forEach(function (n) { document.removeEventListener(n, settled); });
      if (location.hash === at) next();
    }
    function settled() { setTimeout(go, 250); }
    ev.forEach(function (n) { document.addEventListener(n, settled); });
    timer = setTimeout(go, 1500);
    enterFs(go);
  }
  function openDoors(win) {
    if (waiting) return;
    ss("saimun.window", win ? "1" : "0");
    var cv = stage.querySelector(".cover"); if (cv) cv.classList.add("opening");
    withFs(function () { location.hash = "#/shelf"; });
  }
  views.shelf = function () {
    preload();
    return { site: "saimun", name: "shelf", title: "책장", html:
      '<div class="shelf"><header class="e-top">' + eBrand() + '<div class="e-ctl">' + sndBtn() + '<a class="e-link" href="#/cover">' + BACK + "시작 화면</a></div></header>" +
      "<main><h1>아직 풀리지 않은 사건의 기록을 엽니다.</h1>" +
      '<button class="shelf-book" type="button" data-take aria-label="《연성회 기자 실종사건》 사건책 꺼내기"><img src="assets/case-01-book.webp?v=3" alt="" width="672" height="1020"></button></main>' +
      '<footer class="e-foot">제작 | 사이문</footer></div>' };
  };
  views.caseYs = function () {
    var open = ss("saimun.case") === "1";
    var eye = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M1.5 11S5 4.500 11 4.500 20.500 11 20.500 11 17 17.500 11 17.500 1.500 11 1.500 11Z"/><circle cx="11" cy="11" r="2.800"/><path class="off" d="M3 19L19 3"/></svg>';
    var form = open
      ? '<p class="say">열어 둔 기록이 있습니다.</p><p class="code-msg"></p><button class="go-btn" type="button" data-enter-case><span>이어서 보기</span>' + ARROW + "</button>"
      : '<form id="case-code" novalidate><label for="cc">박수철의 명함 뒷면에 적힌 암호를 입력하세요.</label><div class="code-box"><input id="cc" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="암호 입력" aria-describedby="cc-msg"><button class="eye" type="button" data-eye aria-label="암호 보기" aria-pressed="false">' + eye + '</button></div><p class="code-msg" id="cc-msg" role="alert"></p><button class="go-btn" type="submit"><span>기록 열기</span>' + ARROW + "</button></form>";
    return { site: "saimun", name: "case", html:
      '<div class="opened"><header class="e-top">' + eBrand() + '<div class="e-ctl">' + sndBtn() + '<a class="e-link" href="#/shelf">' + BACK + '책장으로</a></div></header>' +
      '<main class="spread-wrap"><div class="spread"><i class="spread-sh"></i><img class="ribbon" src="assets/ribbon.webp?v=3" alt="" width="170" height="111">' +
      '<div class="leaf-cover"><div class="in"><div class="leaf-left"><img src="assets/case-01-photo.webp" alt="블라인드 사이로 빛이 드는 빈 사무실 책상" width="677" height="584"><span>01</span></div></div><img class="out" src="assets/case-01-cover.webp" alt=""></div><div class="leaf-right"><section class="leaf-page"><p class="no">CASE 01</p>' + "<h1>《연성회 기자 실종사건》</h1>" + form + "</section></div></div>" +
      (ss("saimun.window") === "1" || fsOn() ? "" : '<p class="fs-line">기록을 열면 전체 화면으로 바뀝니다.</p>') + "</main></div>" };
  };
  function enterCase() {
    ss("saimun.case", "1");
    withFs(function () { location.hash = "#/desktop"; });
  }

  /* 테스트용 오르골 소리. 직접 만든 짧은 단조 멜로디를 한 바퀴 길이로 계산해 되풀이한다 */
  function musicBox(rate) {
    var step = .42, len = Math.round(48 * step * rate), out = new Float32Array(len);
    /* [8분음표 위치, MIDI 음높이, 세기] */
    var notes = [[0,76,1],[2,81,.8],[4,84,.9],[5,83,.7],[6,80,1],[8,83,.8],[10,76,.7],[12,77,1],[14,81,.8],[16,86,.9],[17,84,.7],[18,83,1],[21,80,.7],[22,76,.7],
      [24,76,1],[26,81,.8],[28,84,.8],[29,88,.9],[30,87,1],[32,83,.8],[34,77,.7],[36,76,1],[38,80,.7],[39,83,.7],[40,86,.8],[41,84,.7],[42,81,1],
      [0,57,.5],[6,64,.45],[12,62,.5],[18,64,.45],[24,57,.5],[30,59,.45],[36,64,.45],[42,57,.5],[44,64,.35]];
    var partials = [[1, 1, 1.1], [2, .22, .6], [5.4, .1, .12]];   /* [배음, 크기, 울림 길이(초)] */
    notes.forEach(function (n) {
      var f = 440 * Math.pow(2, (n[1] - 69) / 12), at = Math.round(n[0] * step * rate), dur = Math.round(4 * rate);
      partials.forEach(function (q) {
        var w = 2 * Math.PI * f * q[0] / rate, d = Math.exp(-1 / (q[2] * rate)), e = n[2] * q[1];
        if (f * q[0] > rate * .45) return;
        for (var i = 0; i < dur && e > 1e-4; i++) { out[(at + i) % len] += Math.sin(w * i) * e * Math.min(1, i / (rate * .003)); e *= d; }
      });
    });
    var peak = 0, i;
    for (i = 0; i < len; i++) peak = Math.max(peak, Math.abs(out[i]));
    for (i = 0; i < len; i++) out[i] /= peak;
    return out;
  }
  /* 배경 소리. 표지·책장·사건책에서만 난다. config의 sound.src에 음악 파일을 넣으면 오르골 대신 그 파일을 쓴다 */
  var Sound = (function () {
    var ctx, gain, file, want = false, saved = parseFloat(ls("saimun.volume"));
    var pos = saved >= 0 && saved <= 1 ? saved : C.sound.volume;
    function vol() { return pos * pos * C.sound.maxVolume; }   /* 귀에 고르게 들리도록 제곱으로 키운다 */
    function build() {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
      ctx = new A(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
      var rate = 22050, data = musicBox(rate), buf = ctx.createBuffer(1, data.length, rate), n = ctx.createBufferSource();
      buf.getChannelData(0).set(data); n.buffer = buf; n.loop = true; n.connect(gain); n.start();
      return true;
    }
    function apply() {
      var play = want && app.getAttribute("data-site") === "saimun";
      if (C.sound.src) {
        if (!file && play) { file = new Audio(C.sound.src); file.loop = true; }
        if (file) file.volume = vol();
        if (file) { if (play) file.play().catch(function () {}); else file.pause(); }
        return;
      }
      if (play && !ctx && !build()) return;
      if (!ctx) return;
      if (play && ctx.state === "suspended") ctx.resume();
      gain.gain.setTargetAtTime(play ? vol() : 0, ctx.currentTime, .08);
    }
    return { on: function () { return want; }, sync: apply, level: function () { return pos; },
      toggle: function () { want = !want; if (want && pos === 0) pos = C.sound.volume; apply(); },
      /* 막대를 움직이면 바로 들리고, 0까지 내리면 꺼진다 */
      set: function (p) { pos = p; want = p > 0; ls("saimun.volume", String(p)); apply(); } };
  })();

  views.portalLogin = function () {
    return { site: "portal", html:
      '<main class="login-page">' + portalLogo("big") + '<form class="login-card" id="portal-login" novalidate><h1>메일 로그인</h1><p class="sub">메일함은 로그인 후에 열 수 있습니다.</p>' +
      '<div class="field"><label for="pl-id">아이디</label><input id="pl-id" autocomplete="username" aria-describedby="pl-msg"></div>' +
      '<div class="field"><label for="pl-pw">비밀번호</label><input id="pl-pw" type="password" autocomplete="current-password" aria-describedby="pl-msg"></div>' +
      '<button class="btn" type="submit">로그인</button><p class="msg" id="pl-msg" role="status"></p>' +
      draftNote(C.portal.password) + '</form><p class="login-links"><a href="#/portal/home">사이문 홈</a><a href="#/portal/news">뉴스</a></p></main>' };
  };

  function dummyTag() { return '<span class="dummy" title="임시로 채운 자리입니다">더미</span>'; }
  /* 뉴스 그림: 사진 대신 분야별 선 그림을 쓴다 */
  var NEWS_ICON = {
    "사회": "M8 24L24 11L40 24M13 21V38H35V21M21 38V28H27V38",
    "생활": "M13 10H35V33H13ZM13 24H35M18 29H18.1M30 29H30.1M17 33L13 39M31 33L35 39",
    "문화": "M9 11H39V37H9ZM14 32L21 23L26 29L30 25L35 32M31 17H31.1",
    "경제": "M9 38H40M13 33V26M21 33V20M29 33V23M37 33V13",
    "지역": "M16 39V15Q16 10 22 10H30M30 10V15M25 19L22 25M30 19V26M35 19L38 25M11 39H24",
    "과학": "M33 12L35 17L40 19L35 21L33 26L31 21L26 19L31 17ZM25 25L10 38M20 22L12 29"
  };
  function newsCard(n, lead) {
    return '<article class="news-card' + (lead === true ? " lead" : "") + '"><div class="news-thumb" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="' + (NEWS_ICON[n.cat] || NEWS_ICON["사회"]) + '"/></svg></div><div class="news-txt"><p class="news-cat">' + esc(n.cat) + "</p><h3>" + esc(n.title) + "</h3><p>" + esc(n.summary) + "</p></div></article>";
  }
  function newsRow(n) { return newsCard(n); }
  function newsRank() {
    return '<section class="card"><h2><span>많이 본 뉴스 ' + dummyTag() + '</span></h2><ol class="rank">' + [5, 2, 0, 4, 1].map(function (i, k) { return "<li><b>" + (k + 1) + "</b><span>" + esc(X.newsDummy[i].title) + "</span></li>"; }).join("") + "</ol></section>";
  }
  /* 첫 메일을 읽으면 안 읽음 표시가 사라진다 */
  function unread() { return (readList("saimun.progress").indexOf("mail") < 0 ? 1 : 0) + (allSeen() && !ls("saimun.final.read") ? 1 : 0); }
  function unreadBadge() { var n = unread(); return n ? ' <span class="badge"><span class="sr-only">안 읽은 메일 </span>' + n + "</span>" : ""; }
  function mailSide() { return '<nav class="mail-side card" aria-label="메일함"><a href="#/portal/mail" aria-current="page">받은메일함' + unreadBadge() + '</a><span class="off">보낸메일함</span></nav>'; }
  function searchBox(val0) {
    return '<form class="p-search" role="search" id="p-search"><label class="sr-only" for="q">검색어</label><input id="q" placeholder="검색어를 입력하세요" value="' + esc(val0 || "") + '" autocomplete="off"><button type="submit">검색</button></form>';
  }

  views.portalHome = function () {
    return { site: "portal", html: portalShell(
      '<h1 class="sr-only">사이문 홈</h1><div class="p-grid"><section class="card"><h2><span><a href="#/portal/news">뉴스</a> ' + dummyTag() + '</span><a class="more" href="#/portal/news">더보기</a></h2><div class="news-grid">' + newsCard(X.newsDummy[0], true) + X.newsDummy.slice(1, 4).map(newsRow).join("") + "</div></section>" +
      '<aside class="p-side"><section class="card side-login">' + (ss("saimun.portal") === "1"
        ? '<p class="hi"><b>' + esc(ss("saimun.portal.id") || "") + '</b>님</p><a class="side-mail" href="#/portal/mail">받은메일함' + unreadBadge() + "</a>"
        : '<p class="hi">메일을 보려면 로그인하세요.</p><a class="btn" href="#/portal/mail">사이문 로그인</a>') + "</section>" + newsRank() + "</aside></div>", "home") };
  };

  function normQ(q) { return String(q).toLowerCase().replace(/\s+/g, ""); }
  views.portalSearch = function (q) {
    var n = normQ(q), hit = /연성|蓮聖|yeonseong/.test(n);
    var news = X.newsDummy.filter(function (x) { return normQ(x.title + x.summary).indexOf(n) >= 0; }), site = "";
    if (hit) {
      site = '<section class="card res-site"><h2>사이트</h2><a class="res-link" href="#/yeonseong"><span class="res-title">연성회 蓮聖會</span><span class="res-desc">긴 밤을 함께 견디며 다가올 새벽을 준비합니다. 연성회 공식 홈페이지.</span></a></section>';
    }
    if (news.length) site += '<section class="card res-docs"><h2>뉴스 ' + dummyTag() + "</h2><ul>" + news.map(function (x) { return '<li class="res"><p class="res-title">' + esc(x.title) + '</p><p class="res-desc">' + esc(x.summary) + "</p></li>"; }).join("") + "</ul></section>";
    /* 없는 결과를 지어내면 단서로 오해하므로, 없으면 없다고 알린다 */
    if (!site) site = '<section class="card res-none"><p><b>' + esc(q) + '</b>에 대한 검색 결과가 없습니다.</p><p>단어의 철자를 확인하거나, 단체나 장소의 이름처럼 다른 단어로 검색해 보세요.</p></section>';
    return { site: "portal", html: portalShell('<h1 class="res-count"><b>' + esc(q) + '</b> 검색 결과</h1><div class="p-grid"><div class="search-res">' + site + '</div><aside class="p-side">' + newsRank() + "</aside></div>", "", q) };
  };

  views.portalNews = function () {
    var L = X.newsDummy, n = L.length - 1;
    return { site: "portal", html: portalShell('<section class="card news-page"><h1>뉴스 ' + dummyTag() + '</h1>' + newsCard(L[n], true) + '<div class="news-wide">' + L.slice(0, n).map(newsRow).join("") + "</div></section>", "news") };
  };

  function mailGuard(fn) { return function () { if (ss("saimun.portal") !== "1") return views.portalLogin(); return fn(); }; }
  views.portalMail = mailGuard(function () {
    function row(path, u, lines, date) {
      return '<li><a href="#/portal/mail/' + path + '"' + (u ? ' class="unread"' : "") + '><span class="dot">' + (u ? '<span class="sr-only">안 읽음</span>' : "") + '</span><span><span class="sr-only">보낸 사람 </span>' + mailFrom() + '</span><span><span class="sr-only">제목 </span>' + (path === "first" ? "" : "Re: ") + val(C.mail.subject) +
        ' <span class="mail-pre">' + esc(lines.slice(0, 2).join(" ")) + '</span></span><span class="date"><span class="sr-only">날짜 </span>' + date + "</span></a></li>";
    }
    return { site: "portal", html: portalShell('<div class="mail-box">' + mailSide() + '<section class="card"><h1 class="mail-h">받은메일함 <small>안 읽은 메일 ' + unread() + '</small></h1><div class="mail-cols" aria-hidden="true"><span></span><span>보낸 사람</span><span>제목</span><span>날짜</span></div>' +
      '<ul class="mail-list">' + (allSeen() ? row("last", !ls("saimun.final.read"), X.lastMail, esc(C.today)) : "") + row("first", readList("saimun.progress").indexOf("mail") < 0, X.firstMail.lines, val(C.mail.date)) + "</ul></section></div>", "mail") };
  });

  views.portalMailFirst = mailGuard(function () {
    reach("mail");
    var m = X.firstMail, hp = C.mail.homepageAddress;
    var from = mailFrom(), to = esc(C.mail.to || C.portal.id + "@" + C.portal.mailDomain);
    function reply(who, text) { return '<section class="reply"><h2>회신 · ' + who + "</h2><p>" + esc(text) + "</p></section>"; }
    return { site: "portal", title: "메일 읽기", html: portalShell('<div class="mail-box">' + mailSide() + '<article class="card mail-body"><a class="mail-back" href="#/portal/mail">← 받은메일함</a><h1>' + (C.mail.subject ? esc(C.mail.subject) : "제목 " + TBD) + '</h1><dl class="mail-head">' +
      "<dt>발신</dt><dd>" + from + "</dd><dt>수신</dt><dd>" + to + "</dd><dt>날짜</dt><dd>" + val(C.mail.date) + "</dd></dl>" +
      m.lines.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") +
      /* 홈페이지는 포털에서 검색해 찾는다(정본 9.2.8 x2). 주소가 정해지면 그때 보여 준다 */
      (hp ? '<p class="addr">' + esc(hp) + "</p>" : "") + reply(to, m.reply) + reply(from, m.reply2) + "</article></div>", "mail") };
  });

  /* 모든 기록을 열어 본 뒤에 오는 메일. 여기서 결말로 넘어간다 */
  views.portalMailLast = mailGuard(function () {
    if (!allSeen()) return views.portalMail();
    ls("saimun.final.read", "1"); toast();
    var m = X.firstMail;
    return { site: "portal", title: "메일 읽기", html: portalShell('<div class="mail-box">' + mailSide() + '<article class="card mail-body"><a class="mail-back" href="#/portal/mail">← 받은메일함</a><h1>Re: ' + val(C.mail.subject) + '</h1><dl class="mail-head"><dt>발신</dt><dd>' + (mailFrom()) + "</dd><dt>수신</dt><dd>" + (esc(C.mail.to || C.portal.id + "@" + C.portal.mailDomain)) + "</dd><dt>날짜</dt><dd>' + esc(C.today) + '</dd></dl>" +
      X.lastMail.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + '<p class="mail-go"><button class="btn" type="button" data-ending>사건의 전말 확인하기</button></p></article></div>', "mail") };
  });

  /* 연성회 공개 */
  /* 사진 자리에 쓰는 임시 그림 */
  var Y_ART = {
    coal: '<rect width="320" height="190" fill="#f7e2c4"/><rect y="146" width="320" height="44" fill="#c99a6b"/><g stroke="#2f2622" stroke-width="3" fill="#574a44"><rect x="48" y="104" width="60" height="42" rx="5"/><rect x="114" y="104" width="60" height="42" rx="5"/><rect x="81" y="60" width="60" height="42" rx="5"/></g><circle cx="234" cy="98" r="48" fill="#574a44" stroke="#2f2622" stroke-width="3"/><g fill="#f7e2c4"><circle cx="234" cy="98" r="6"/><circle cx="234" cy="74" r="6"/><circle cx="234" cy="122" r="6"/><circle cx="213" cy="86" r="6"/><circle cx="255" cy="86" r="6"/><circle cx="213" cy="110" r="6"/><circle cx="255" cy="110" r="6"/></g>',
    lunch: '<rect width="320" height="190" fill="#fbe3d0"/><rect y="128" width="320" height="62" fill="#d9a571"/><g stroke="#8a4a22" stroke-width="3"><rect x="52" y="84" width="92" height="56" rx="8" fill="#fffaf0"/><path d="M98 84V140M52 112H98" fill="none"/><rect x="176" y="84" width="92" height="56" rx="8" fill="#fffaf0"/><path d="M222 84V140M222 112H268" fill="none"/></g><g fill="#e58aa5"><circle cx="75" cy="98" r="6"/><circle cx="246" cy="98" r="6"/></g><g fill="#8fa878"><circle cx="75" cy="126" r="6"/><circle cx="246" cy="126" r="6"/></g><path d="M112 66Q106 56 112 46M128 66Q122 56 128 46M196 66Q190 56 196 46M212 66Q206 56 212 46" stroke="#d8a67f" stroke-width="4" fill="none" stroke-linecap="round"/>',
    box: '<rect width="320" height="190" fill="#f3e3c6"/><rect y="140" width="320" height="50" fill="#cfa77c"/><g stroke="#8a4a22" stroke-width="3" stroke-linejoin="round"><rect x="62" y="92" width="96" height="62" fill="#e7b877"/><path d="M62 92L78 72H142L158 92" fill="#f3cf9a"/><path d="M110 92V116" fill="none"/></g><g><rect x="184" y="126" width="88" height="24" rx="12" fill="#e58aa5"/><rect x="188" y="104" width="80" height="24" rx="12" fill="#f6c177"/><rect x="192" y="82" width="72" height="24" rx="12" fill="#a9bb8c"/></g>'
  };
  var Y_ICON = {   /* 안내 네 칸의 선 그림 */
    service: "M8 26C8 20 14 18 18 22L24 28L30 22C34 18 40 20 40 26C40 34 24 42 24 42S8 34 8 26M24 6V14M14 9L17 15M34 9L31 15",
    dawn: "M12 32A12 12 0 0 1 36 32M6 32H42M24 10V15M9 17L13 20M39 17L35 20M14 39H34",
    education: "M24 14C19 10 12 10 7 12V37C12 35 19 35 24 39C29 35 36 35 41 37V12C36 10 29 10 24 14V39",
    confession: "M24 40C16 34 15 25 24 16C33 25 32 34 24 40M22 39C12 38 7 31 8 23C13 23 16 25 18 28M26 39C36 38 41 31 40 23C35 23 32 25 30 28"
  };
  function yGallery() {
    return '<ul class="y-photos">' + X.yPhotos.map(function (f) { return '<li><svg viewBox="0 0 320 190" aria-hidden="true">' + Y_ART[f.art] + "</svg><b>" + esc(f.title) + '</b><span class="date">' + f.date + "</span></li>"; }).join("") + "</ul>";
  }
  function yNoticeList(n) {
    return '<ul class="y-board">' + X.yNotices.slice(0, n).map(function (x, i) { return '<li><a href="#/yeonseong/notice/' + (i + 1) + '"><span>' + esc(x.title) + '</span><span class="date">' + x.date + "</span></a></li>"; }).join("") + "</ul>";
  }
  /* 실제 종교 단체 홈페이지의 구성을 따른다: 대표 문구 → 소식과 로그인 → 안내 → 활동 사진 */
  views.yHome = function () {
    var quick = [["service", "대외 봉사", "매주 일요일 오전"], ["dawn", "여명의식", "매주 토요일 오후 7시 30분"], ["education", "교리 교육", "매주 수요일 오후 7시"], ["confession", "연화고백", "일대일, 비공개"]];
    var login = ss("saimun.member") === "1"
      ? "<p><b>" + esc(ss("saimun.member.id") || "신도") + '</b>님, 평안한 하루 보내세요.</p><a class="btn" href="#/yeonseong/member">신도 전용 화면</a>'
      : '<p>신도이신가요? 로그인하고 일정과 안내를 확인하세요.</p><a class="btn" href="#/yeonseong/member">신도 로그인</a>';
    return { site: "yeonseong", title: "연성회 蓮聖會", html: yShell(
      '<section class="y-hero"><div class="y-in"><img src="assets/logo-yeonseong.svg" alt="연꽃 위로 떠오르는 태양"><h1>긴 밤을 함께 견디며<br>다가올 새벽을 준비합니다</h1><p><span>연성회는 봉사동아리에서 시작했습니다.</span> <span>누구나 드나들 수 있고, 언제든 떠날 수 있습니다.</span></p></div></section>' +
      '<main class="y-in y-main y-home"><section class="y-card"><h2><span>소식 ' + tmpTag() + '</span><a href="#/yeonseong/notice">더보기</a></h2>' + yNoticeList(5) + "</section>" +
      '<section class="y-card y-login" aria-label="신도 로그인">' + login + '<blockquote>' + esc(X.doctrine.split(". ")[1]) + "</blockquote></section>" +
      '<nav class="y-quick" aria-label="활동 안내">' + quick.map(function (q) { return '<a href="#/yeonseong/' + q[0] + '"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="' + Y_ICON[q[0]] + '"/></svg><span><b>' + q[1] + "</b>" + q[2] + "</span></a>"; }).join("") + "</nav>" +
      '<section class="y-card y-wide"><h2><span>봉사 활동 ' + tmpTag() + '</span><a href="#/yeonseong/service">더보기</a></h2>' + yGallery() + "</section></main>") };
  };
  views.yNotice = function (no) {
    var n = X.yNotices[Number(no) - 1];
    if (!n) return { site: "yeonseong", html: yPage("소식", "<p>" + tmpTag() + "</p>" + yNoticeList(X.yNotices.length), "notice") };
    return { site: "yeonseong", html: yShell('<main class="y-in y-main">' + yCrumb([["소식", "#/yeonseong/notice"], [esc(n.title)]]) + '<article class="y-card y-post"><h1>' + esc(n.title) + '</h1><p class="date">' + n.date + " " + tmpTag() + "</p>" + n.body.map(function (b) { return "<p>" + esc(b) + "</p>"; }).join("") + '</article><p><a class="btn y-list-btn" href="#/yeonseong/notice">목록</a></p></main>', "notice") };
  };
  views.yAbout = function () {
    return { site: "yeonseong", html: yPage("교리",
      '<blockquote class="y-quote">' + esc(X.doctrine) + "</blockquote><h2>상징</h2><ul class=\"y-list\"><li><b>긴 밤</b>삶의 어려움 속에 있는 시간</li><li><b>태양</b>아직 떠오르지 않은 구원과 진실</li><li><b>연꽃</b>긴 밤에도 희망을 잃지 않는 사람</li><li><b>새벽</b>구원이 다가오는 전환점</li></ul>" +
      "<h2>부르는 말</h2><p>신도는 이름 뒤에 님을 붙입니다. 이정호 님은 인도자님, 원로회는 이름 뒤에 원로님을 붙여 부릅니다.</p>", "about") };
  };
  views.yPeople = function () {
    return { site: "yeonseong", html: yPage("운영진",
      '<ul class="y-list"><li><b>이정호 인도자님</b>여명의식 진행, 가르침</li><li><b>고예진 원로님</b>모집, 입교 안내</li><li><b>문재성 원로님</b>관리, 인사</li><li><b>김병철 원로님</b>봉사, 물품관리</li><li><b>한미정 원로님</b>재정</li><li><b>한상훈 원로님</b>교육</li></ul>', "people") };
  };
  views.yService = function () {
    return { site: "yeonseong", html: yPage("대외 봉사", "<p>매주 일요일 오전. 김병철 원로님이 맡고 있습니다.</p><p>자율 참여이며 외부인도 신청할 수 있습니다.</p><h2>참여 방법 " + tmpTag() + "</h2><p>일요일 오전, 본관 안내실에 오셔서 참여하고 싶다고 말씀해 주세요. 편한 옷과 운동화면 충분합니다.</p><p>봉사를 마치면 신도와 원로님, 처음 오신 분들이 함께 본관으로 돌아옵니다.</p><h2>지난 활동 " + tmpTag() + "</h2>" + yGallery(), "service") };
  };
  views.yEducation = function () {
    return { site: "yeonseong", html: yPage("교육",
      '<table class="y-table"><thead><tr><th>과정</th><th>일정</th><th>담당</th></tr></thead><tbody><tr><td>정기 교리 교육</td><td>매주 수요일 오후 7시 (2층 교육실)</td><td>한상훈 원로님</td></tr><tr><td>신규 신도 교육</td><td>가입 후 별도 안내</td><td>한상훈 원로님</td></tr></tbody></table>', "education") };
  };
  views.yDawn = function () {
    return { site: "yeonseong", html: yPage("여명의식", "<p>매주 토요일 오후 7시 30분, 60분. 신도를 위한 시간입니다.</p><p>인도자님이 이끌고 원로님이 돕습니다. 차를 준비하며, 드시는 것은 자유입니다.</p><p><a href=\"#/yeonseong/notice/1\">11월 여명의식 안내 보기</a></p>", "dawn") };
  };
  views.yConfession = function () {
    return { site: "yeonseong", html: yPage("연화고백",
      "<p>마음에 품은 이야기를 나누는 일대일 시간입니다. 하루 한 건, 한 분당 60분. 비공개로 진행합니다.</p><p>담당자는 신청하시는 분이 고릅니다. 일정은 홈페이지 관리자 메시지로 안내드립니다.</p><p>문의 · 윤선희 선생님</p>" +
      '<div class="y-box"><a class="btn" href="#/yeonseong/member/confession">신청하기 (신도 전용)</a></div>', "confession") };
  };

  /* 신도 전용 */
  function memberGuard(fn) { return function (a, b) { if (ss("saimun.member") !== "1") return views.yLogin(); return fn(a, b); }; }
  views.yLogin = function () {
    return { site: "yeonseong", html: yShell('<main class="y-in y-main"><h1>신도 전용</h1><form class="y-box" id="member-login" novalidate><div class="field"><label for="ml-id">신도 ID</label><input id="ml-id" placeholder="lotus + 번호" autocomplete="off" aria-describedby="ml-msg"></div><div class="field"><label for="ml-pw">비밀번호</label><input id="ml-pw" type="password" autocomplete="off" aria-describedby="ml-msg"></div><button class="btn" type="submit">로그인</button> <span class="msg" id="ml-msg" role="status"></span>' + draftNote(C.member.password) + "</form></main>", "member") };
  };
  views.yMember = memberGuard(function () {
    var items = [["roster", "신도명부 · 탈퇴 기록"], ["confession", "연화고백 신청 · 일정 안내"], ["messages", "문재성 관련 메시지"], ["recording", "녹음 재생"], ["recontact", "재연락 기록"]];
    return { site: "yeonseong", html: yShell('<main class="y-in y-main"><h1>신도 전용</h1><div class="y-tiles">' + items.map(function (i) { return '<a class="y-tile" href="#/yeonseong/member/' + i[0] + '"><b>' + i[1] + "</b>" + seenMark(seenKeys().indexOf(i[0]) >= 0) + "</a>"; }).join("") +
      '</div><h2>후반 보관함</h2><a class="y-tile" href="#/yeonseong/vault"><b>보관함 열기</b><span>인증 코드와 확인한 자료가 필요합니다.</span></a></main>', "member") };
  });
  function mPage(key, title, body) {
    return memberGuard(function () {
      markSeen(key); if (MEMBER_KEYS.every(function (k) { return seenKeys().indexOf(k) >= 0; })) reach("records");
      return { site: "yeonseong", html: yShell('<main class="y-in y-main"><p><a class="y-back" href="#/yeonseong/member">← 신도 전용</a></p><h1>' + title + "</h1>" + (typeof body === "function" ? body() : body) + "</main>", "member") };
    });
  }
  views.mRoster = mPage("roster", "신도명부 · 탈퇴 기록", function () { var s = seenKeys(); return (
    "<p>" + X.roster.note + "</p><h2>간부</h2><p>" + X.roster.staffNote + "</p>" +
    table(["번호", "이름", "직분"], X.roster.staff.map(function (r) { return [r[0] && s.indexOf(r[3]) >= 0 ? r[0] : "비공개", r[1], r[2]]; })) +
    "<h2>신도</h2>" + table(["번호", "이름", "입교", "상태"], X.roster.rows) +
    "<h2>탈퇴 기록</h2>" + table(["번호", "이름", "탈퇴", "비고"], X.roster.left)); });
  views.mConfession = mPage("confession", "연화고백 신청 · 일정 안내",
    '<h2>일정 안내</h2><pre class="sched">' + esc(X.confessionForm) + "</pre><h2>신청 기록</h2>" + table(["항목", "내용"], X.confessionApply));
  views.mMessages = mPage("messages", "문재성 관련 메시지", "<p>2013년</p>" + X.jaeseong.map(function (m) { return msgCard("보낸 사람 " + m[0] + (m[0] === "문재성" ? " (lotus004)" : ""), m[1]); }).join(""));
  views.mRecording = mPage("recording", "녹음 재생",
    '<div class="player"><button type="button" disabled aria-label="재생 (음성 제작 대기)">▶</button><div class="bar" aria-hidden="true"></div><span>00:00</span></div>' + pending("녹음이"));
  views.mRecontact = mPage("recontact", "재연락 기록",
    msgCard(C.recontact.date + " " + val(C.recontact.time) + "<br>보낸 사람 한상훈 원로 (lotus007) · 받는 사람 서지혜", X.recontact));

  /* 후반 보관함 */
  function seenKeys() { try { return JSON.parse(ls("saimun.seen") || "[]"); } catch (e) { return []; } }
  function markSeen(k) { var s = seenKeys(); if (s.indexOf(k) < 0) { s.push(k); ls("saimun.seen", JSON.stringify(s)); } }
  /* ---------- 진행도 ----------
     지나온 단계를 저장한다. 가장 멀리 간 단계의 바로 다음이 "지금 단계"이고, 힌트는 여기까지만 보여 준다 */
  var MEMBER_KEYS = ["roster", "confession", "messages", "recording", "recontact"];
  var VAULT_KEYS = ["journal", "siblings", "after-mijeong", "after-jaeseong", "records", "photos"];
  function readList(k) { try { return JSON.parse(ls(k) || "[]"); } catch (e) { return []; } }
  function reach(id) { var d = readList("saimun.progress"); if (d.indexOf(id) < 0) { d.push(id); ls("saimun.progress", JSON.stringify(d)); } }
  function seeVault(id) {
    markSeen("vault:" + id); var s = seenKeys();
    if (VAULT_KEYS.every(function (k) { return s.indexOf("vault:" + k) >= 0; })) reach("secret");
  }
  /* 신도 전용 기록과 보관함 자료를 모두 열어 봤는가 */
  function leftToSee() { var s = seenKeys(); return MEMBER_KEYS.concat(VAULT_KEYS.map(function (k) { return "vault:" + k; })).filter(function (k) { return s.indexOf(k) < 0; }).length; }
  function allSeen() { return leftToSee() === 0; }
  function progress() {
    /* 이 기능을 넣기 전에 이미 열어 둔 화면도 반영한다 */
    if (ss("saimun.portal") === "1") reach("portal");
    if (ss("saimun.member") === "1") reach("member");
    if (ls("saimun.vault") === "1") reach("vault");
    if (endState().step === "mail") reach("ending");
    var d = readList("saimun.progress"), now = 0;
    X.hints.forEach(function (h, i) { if (d.indexOf(h.id) >= 0) now = i + 1; });
    return { done: d, now: now, total: X.hints.length };
  }
  function partOf(id) {
    var s = seenKeys();
    if (id === "records") return [MEMBER_KEYS.filter(function (k) { return s.indexOf(k) >= 0; }).length, MEMBER_KEYS.length];
    if (id === "secret") return [VAULT_KEYS.filter(function (k) { return s.indexOf("vault:" + k) >= 0; }).length, VAULT_KEYS.length];
    return null;
  }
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
      body = '<form class="vault" id="vault-gate" novalidate><h2 style="color:#ffd9a0;margin-top:0">잠긴 보관함</h2><p>두 가지를 모두 갖춰야 열립니다.</p>' +
        '<ul class="checklist"><li>지류 자료에서 찾은 인증 코드</li><li>신도 전용 화면에서 확인한 자료 ' + (req.length ? n + " / " + req.length : "3건") + "</li></ul>" +
        '<div class="field"><label for="vc">인증 코드</label><input id="vc" autocomplete="off" aria-describedby="vc-msg"></div><button class="btn" type="submit">열기</button> <span class="msg" id="vc-msg" role="status"></span>' +
        draftNote(C.vault.authCode) + "</form>";
    } else {
      body = '<div class="y-tiles">' + [["journal", "기도일지", "본인 계정 전용", ["journal"]], ["siblings", "2008년 메시지", "주고받은 사람의 계정 전용", ["siblings"]], ["aftermath", "2013년 메시지", "수신자별 계정", ["after-mijeong", "after-jaeseong"]], ["records", "관련 기록", "참석자 계정 전용", ["records"]], ["photos", "증거물 사진", "현장과 물건의 사진", ["photos"]]].map(function (x) {
        return '<a class="y-tile" href="#/yeonseong/vault/' + x[0] + '"><b>' + x[1] + "</b><span>" + x[2] + "</span>" + seenMark(x[3].every(function (k) { return s.indexOf("vault:" + k) >= 0; })) + "</a>";
      }).join("") + "</div>";
    }
    return { site: "yeonseong", html: yShell('<main class="y-in y-main"><p><a class="y-back" href="#/yeonseong/member">← 신도 전용</a></p><h1>후반 보관함</h1>' + body + "</main>", "member") };
  });
  function vaultGuard(fn) { return memberGuard(function (a) { if (ls("saimun.vault") !== "1") return views.yVault(); return fn(a); }); }
  function vWrap(title, body) { return { site: "yeonseong", html: yShell('<main class="y-in y-main"><p><a class="y-back" href="#/yeonseong/vault">← 후반 보관함</a></p><h1>' + title + "</h1>" + body + "</main>", "member") }; }
  function gated(id, title, note, body) {
    var ok = ss("saimun.auth." + id) === "1";
    if (ok) seeVault(id);
    return ok ? body : authForm(id, title, note);
  }
  views.vJournal = vaultGuard(function () {
    return vWrap("기도일지", gated("journal", "본인 계정으로 열기", "이 기록은 작성한 본인의 계정으로만 열립니다. 관리자 계정으로도 열리지 않습니다.<br><b>비밀번호 힌트</b> · 하나뿐인 동생의 번호, 그리고 동생에게 처음 약속한 해", X.journal.map(function (j) { return msgCard(j[0], j[1]); }).join("")));
  });
  views.vRecords = vaultGuard(function () {
    var m = X.minutes;
    return vWrap("관련 기록", gated("records", "참석자 계정으로 열기", "주간회의 회의록은 참석한 사람의 계정으로만 열립니다.",
      "<h2>" + m.title + "</h2>" + table(["항목", "내용"], m.head) + "<h2>참석자</h2>" + table(["번호", "이름", "직분"], m.people) +
      "<h2>안건</h2><ul>" + m.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"));
  });
  views.vPhotos = vaultGuard(function () {
    seeVault("photos");
    var ph = ["사진 1", "사진 2", "사진 3"].map(function (t) { return '<figure class="photo-slot"><div class="photo-box" role="img" aria-label="' + t + ' 자리">제작 중</div><figcaption>' + t + "</figcaption></figure>"; }).join("");
    return vWrap("증거물 사진", '<div class="photo-grid">' + ph + "</div>");
  });
  views.vSiblings = vaultGuard(function () {
    return vWrap("2008년 메시지", gated("siblings", "계정 확인", "메시지를 주고받은 사람의 계정으로만 열립니다.", X.siblings.map(function (b) { return msgCard("2008년 · 받는 사람 한미정", b); }).join("")));
  });
  views.vAftermath = vaultGuard(function (tab) {
    tab = tab === "jaeseong" ? "jaeseong" : "mijeong";
    var m = X.aftermath[tab];
    var tabs = '<nav class="tabs" aria-label="수신자별 메시지">' + [["mijeong", "한미정 수신본"], ["jaeseong", "문재성 수신본"]].map(function (x) {
      return '<a class="btn"' + (tab === x[0] ? ' aria-current="page"' : "") + ' href="#/yeonseong/vault/aftermath/' + x[0] + '">' + x[1] + "</a>";
    }).join("") + "</nav>";
    var msg = msgCard("수신 " + m.to, m.body) + msgCard(m.to + "의 답장", m.reply);
    return vWrap("2013년 메시지", tabs + gated("after-" + tab, "수신자 계정으로 열기", esc(m.to) + " 수신본은 수신자 계정으로만 열립니다.", msg));
  });

  /* 결말 (정본 9.2.14 q1·q2): 갇힌 곳 짚기 → 박수철의 전화 → 빈칸 기사 → 기사 → 마지막 두 줄.
     원문은 js/ending-data.js에 감싸 두었다(스포일러). 진행은 saimun.end에 저장한다 */
  var END = null;
  function endData() {
    if (END) return END;
    try { var b = atob(window.SAIMUN_END || ""), u = new Uint8Array(b.length); for (var k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); END = JSON.parse(new TextDecoder().decode(u)); } catch (e) { END = null; }
    return END;
  }
  function endState(v) { if (v === undefined) { try { return JSON.parse(ls("saimun.end") || "{}"); } catch (e) { return {}; } } ls("saimun.end", JSON.stringify(v)); }
  function endSet(k, v) { var st = endState(); st[k] = v; endState(st); }
  function endingOk() { return allSeen() || preview(); }
  /* 플레이어용 도면(연성회_도면_플레이어용.pdf)의 본관 방 이름. 계단·승강장 같은 통로는 뺐다 */
  var PLAN = [
    ["B1", "지하 1층", [["b1-archive", "자료실", "교단 문서 · 접근 제한"], ["b1-machine", "기계실", "보일러 · 공조"], ["b1-water", "저수조실", "소방펌프"], ["b1-storage", "대형창고", "봉사물품 보관 · 장비 반출입"], ["b1-electric", "전기실", "수배전반"], ["b1-server", "전산실", "서버 · 네트워크"], ["b1-wait", "대기 · 임시보관", ""], ["b1-wc", "화장실", ""]]],
    ["1F", "1층", [["1f-hall", "여명의식 대강당", "제단"], ["1f-prep", "의식 준비실", "내부 전용"], ["1f-small", "소창고", "관계자 전용"], ["1f-lobby", "로비 · 안내", "외부인 출입 가능"], ["1f-service", "봉사 안내 사무실", "봉사 준비 · 물품 배분"], ["1f-office", "사무실", "봉사 담당"], ["1f-guard", "방재 · 경비실", ""], ["1f-wc", "화장실", ""]]],
    ["2F", "2층", [["2f-archive", "자료실", "잠금 서고"], ["2f-moon", "문재성 사무실", "관리 · 인사"], ["2f-han", "한미정 사무실", "재정"], ["2f-edu", "교육실", ""], ["2f-pray", "기도실", "소모임"], ["2f-hsh", "한상훈 사무실", ""], ["2f-go", "고예진 사무실", ""], ["2f-pantry", "탕비실", "인쇄 · 복사"], ["2f-conf", "연화고백실", ""], ["2f-wc", "화장실", ""]]],
    ["3F", "3층", [["3f-office", "사무실", "관계자 전용"], ["3f-sec", "비서실", ""], ["3f-chief", "집무실", "관계자 전용"], ["3f-wait", "대기실", ""], ["3f-meet", "회의실", ""], ["3f-lee", "이정호 사무실", ""], ["3f-wc", "화장실", ""]]]
  ];
  function endLines(who, lines) { return lines.map(function (l) { return '<p><b>' + who + "</b> " + esc(l) + "</p>"; }).join(""); }
  function endPlace(D, st) {
    var fl = st.floor || "1F", miss = st.miss || [];
    var tabs = '<div class="plan-tabs" role="group" aria-label="층 고르기">' + PLAN.map(function (f) { return '<button type="button" class="btn" data-floor="' + f[0] + '" aria-pressed="' + (f[0] === fl) + '">' + f[0] + "</button>"; }).join("") + "</div>";
    var floor = PLAN.filter(function (f) { return f[0] === fl; })[0];
    var rooms = '<ul class="plan">' + floor[2].map(function (r) {
      var x = miss.indexOf(r[0]) >= 0;
      return '<li><button type="button" class="room' + (x ? " miss" : "") + '" data-room="' + r[0] + '"' + (x ? ' aria-describedby="end-msg"' : "") + "><b>" + r[1] + "</b>" + (r[2] ? "<small>" + r[2] + "</small>" : "") + (x ? '<span class="sr-only"> (없었음)</span>' : "") + "</button></li>";
    }).join("") + "</ul>";
    return '<section class="end-step" aria-labelledby="ep"><h2 id="ep">갇힌 곳 알리기</h2><p>' + esc(D.place.intro) + "</p>" +
      '<p class="plan-cap">연성회 본관 · ' + floor[1] + "</p>" + tabs + rooms +
      '<p class="msg end-msg" id="end-msg" role="status">' + (st.lastMiss ? esc(D.place.wrong) : "") + "</p></section>";
  }
  function endCall(D, st) {
    var out = '<section class="end-step" aria-labelledby="ec"><h2 id="ec">박수철의 전화</h2><div class="end-scene">' + endLines("박수철", D.call.lines);
    if (!st.who) {
      return out + '</div><div class="end-btns" role="group" aria-label="누가 그랬어?">' + D.suspects.map(function (n) { return '<button class="btn end-btn" type="button" data-who="' + esc(n) + '">' + esc(n) + "</button>"; }).join("") + "</div></section>";
    }
    var right = st.who === D.call.culprit;
    out += '<p class="you"><b>나</b> ' + esc(st.who) + "</p>" + endLines("박수철", right ? [D.call.right] : [D.call.wrong[st.who] || "", D.call.wrongTail]) + endLines("박수철", [D.call.handoff]) + "</div>";
    return out + (st.step === "call" ? '<p><button class="btn end-next" type="button" data-end-go="draft">기사 초고 열기</button></p>' : "") + "</section>";
  }
  function endDraft(D, st) {
    var picks = st.picks || {};
    var opt = function (list, cur, ph) { return '<option value="">' + ph + "</option>" + list.map(function (o) { var v = o.push ? o[0] : o, t = o.push ? o[1] : o; return '<option value="' + esc(v) + '"' + (cur === v ? " selected" : "") + ">" + esc(t) + "</option>"; }).join(""); };
    var rows = D.cases.map(function (c, i) {
      var p = picks[c.id] || {};
      return '<fieldset class="blank"><legend>' + esc(c.text) + "</legend>" +
        '<label for="bw-' + i + '">이름</label><select id="bw-' + i + '" name="' + c.id + '-who"' + (st.judged ? " disabled" : "") + ">" + opt(D.suspects, p.who, "누구") + "</select>" +
        '<label for="be-' + i + '">근거 자료</label><select id="be-' + i + '" name="' + c.id + '-ev"' + (st.judged ? " disabled" : "") + ">" + opt(D.evidence, p.ev, "어느 기록") + "</select></fieldset>";
    }).join("");
    var form = '<form id="end-draft" novalidate>' + rows + (st.judged ? "" : '<p><button class="btn end-next" type="submit">편집장에게 넘기기</button> <span class="msg" role="status"></span></p>') + "</form>";
    var verdict = st.judged ? '<div class="end-scene"><p><b>편집장</b> ' + esc(D.editor[st.score]) + "</p></div>" + (st.step === "draft" ? '<p><button class="btn end-next" type="button" data-end-go="article">기사 내보내기</button></p>' : "") : "";
    return '<section class="end-step" aria-labelledby="ed"><h2 id="ed">기사 초고</h2><p>사건마다 이름과 근거 자료를 하나씩 채워 주세요. 한 번 넘기면 고칠 수 없습니다.</p>' + form + verdict + "</section>";
  }
  function endArticle(D, st) {
    var A = D.article;
    return '<article class="end-article" aria-labelledby="ea"><p class="art-date">사이문 뉴스 · ' + esc(A.date) + '</p><h2 id="ea">' + esc(A.title) + "</h2>" + A.body.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + '<p class="art-credit">' + esc(A.credit) + "</p></article>" +
      (st.step === "article" ? '<p><button class="btn end-next" type="button" data-end-go="mail">새 메일 1통</button></p>' : "");
  }
  views.ending = function () {
    var D = endData();
    if (!endingOk() || !D) {
      return { site: "ending", html: '<main class="end-wrap"><h1>아직 열 수 없습니다</h1><p>남아 있는 기록을 모두 열어 보면 메일함에 새 메일이 옵니다.</p><p><a class="btn btn-ghost" href="#/desktop">데스크탑으로</a></p></main>' };
    }
    var st = endState(), step = st.step || "place", order = ["place", "call", "draft", "article", "mail"], at = order.indexOf(step);
    if (step === "mail") {
      return { site: "ending", title: "새 메일", html: '<main class="end-wrap end-last"><p class="crumb">받은메일함 · 보낸 사람 표시 없음</p>' + D.mail.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "</main>" };
    }
    var html = '<main class="end-wrap"><p class="crumb">《연성회 기자 실종사건》</p><h1>사건의 전말</h1>';
    if (at === 0) html += endPlace(D, st);
    else html += '<section class="end-step"><h2>갇힌 곳 알리기</h2><div class="end-scene">' + D.place.right.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "</div></section>";
    if (at >= 1) html += endCall(D, st);
    if (at >= 2) html += endDraft(D, st);
    if (at >= 3) html += endArticle(D, st);
    return { site: "ending", html: html + "</main>" };
  };
  function endFocus(sel) { setTimeout(function () { var el = document.querySelector(sel); if (el) { el.setAttribute("tabindex", "-1"); el.focus(); el.scrollIntoView({ block: "start", behavior: "smooth" }); } }, 350); }

  /* ---------- 데스크탑과 브라우저 ---------- */
  var B = { open: false, min: false, stack: [], path: "#/portal/home" };
  function clockText() { var d = new Date(); function z(n) { return n < 10 ? "0" + n : n; } return z(d.getHours()) + ":" + z(d.getMinutes()); }
  var N = { open: null, tab: "todo" };   /* 취재 수첩. null: 아직 정하지 않음(처음이면 저절로 열린다) */
  views.desktop = function () {
    var icons = '<ul class="d-icons"><li><button class="d-icon" type="button" data-open-browser><span class="d-glyph g-browser" aria-hidden="true"></span><span>브라우저</span></button></li>' +
      '<li><button class="d-icon" type="button" data-note>' + NOTE_ICON + '<span>취재 수첩</span></button></li></ul>';
    return { site: "desktop", name: "desktop", cls: "desk-enter", html:
      '<div class="desk"><h1 class="sr-only">데스크탑</h1>' + icons +
      '<div class="bw-slot"></div><div class="bw-slot nb-slot"></div><div class="toast-slot" role="status"></div>' +
      '<div class="taskbar"><div class="tb-left"><span class="tb-start">사이문</span><button class="tb-task" type="button" data-tb-browser aria-pressed="false" hidden>브라우저</button></div>' +
      '<div class="tb-right"><button class="tb-btn" type="button" data-fs-toggle>' + fsLabel() + '</button><button class="tb-btn tb-note" type="button" data-note aria-pressed="false">' + NOTE_ICON + '취재 수첩</button><button class="tb-btn" type="button" data-leave-desktop>사건 화면으로</button><span class="tb-clock" aria-label="현재 시각">' + clockText() + "</span></div></div></div>" };
  };
  /* 탭 제목을 화면 이름으로 바꾸고, 바뀐 이름만 낭독한다. v.title이 없으면 화면의 큰 제목을 쓴다 */
  function retitle(v, root) {
    var full = titleOf(v, root);
    if (document.title === full) return;
    document.title = full; document.getElementById("announce").textContent = full;
  }
  function titleOf(v, root) {
    var h = root.querySelector("h1"), t = v.title || "", site = v.site === "yeonseong" ? "연성회" : "사이문";
    if (!t && h) { h = h.cloneNode(true); h.querySelectorAll("small,.tbd").forEach(function (x) { x.remove(); }); t = h.textContent.trim(); }
    return t.indexOf(site) === 0 && !/검색 결과$/.test(t) ? t : t + " · " + site;
  }
  function deskTitle() { retitle({ site: "desktop", title: "데스크탑" }, stage); }
  function bwHtml() {
    var v = B.view = resolve(B.path);
    return '<section class="bw win bw-open" data-win="browser" role="dialog" aria-label="브라우저 창" aria-modal="false"><div class="bw-bar" data-win-bar><span class="bw-title">브라우저</span><span class="bw-ctl"><button class="bw-m" type="button" data-bw-min aria-label="브라우저 최소화">&#8211;</button><button class="bw-m bw-max" type="button" data-win-max aria-label="최대화" aria-pressed="false"><i aria-hidden="true"></i></button><button class="bw-x" type="button" data-bw-close aria-label="브라우저 닫기">×</button></span></div>' +
      '<div class="bw-tool"><button class="bw-back" type="button" data-bw-back aria-label="뒤로 가기"' + (B.stack.length ? "" : " disabled") + '>←</button>' +
      '<div class="bw-addr" aria-hidden="true"></div><nav class="bw-marks" aria-label="즐겨찾기"><button type="button" data-mark="#/portal/home">사이문</button>' +
      (readList("saimun.progress").indexOf("home") >= 0 ? '<button type="button" data-mark="#/yeonseong">연성회</button>' : "") + "</nav></div>" +
      '<div class="bw-view" data-site="' + v.site + '"><div class="bw-page ' + (v.cls || "") + '">' + v.html + "</div></div>" + WIN.handles + "</section>";
  }
  function bwRender(focus) {
    var slot = stage.querySelector(".bw-slot");
    if (!slot) return;
    var old = slot.querySelector(".bw");
    var wasOpen = old && !old.classList.contains("bw-open-anim");
    slot.innerHTML = bwHtml();
    var bw = slot.querySelector(".bw");
    if (old) bw.classList.remove("bw-open");
    WIN.place(bw);
    bw.hidden = B.min;
    /* 좁은 화면에서 옆으로 미는 메뉴는 지금 메뉴가 보이게 맞춘다 */
    var yn = bw.querySelector(".y-nav"), on = yn && yn.querySelector("[aria-current]");
    if (on) yn.scrollLeft = on.offsetLeft - (yn.clientWidth - on.offsetWidth) / 2;
    /* 게임 안 주소가 정해지기 전에는 주소 대신 지금 화면의 이름을 보여 준다 */
    bw.querySelector(".bw-addr").textContent = titleOf(B.view, bw);
    noteSync(); toast();
    if (B.min) deskTitle(); else retitle(B.view, bw);
    var t = stage.querySelector(".tb-task"); if (t) { t.hidden = false; t.setAttribute("aria-pressed", B.min ? "false" : "true"); }
    if (focus && !B.min) { var pg = bw.querySelector(".bw-page"); pg.setAttribute("tabindex", "-1"); pg.focus({ preventScroll: true }); }
  }
  function bwGo(path, push) {
    path = path === "#/" || path === "" ? "#/portal/home" : path;
    if (push !== false && B.open && path !== B.path) B.stack.push([B.path, (stage.querySelector(".bw-view") || {}).scrollTop || 0]);
    B.path = path; B.open = true; bwRender(true);
  }
  function bwOpen() { if (N.open) noteShow(false); if (!B.open) { B.stack = []; B.path = "#/portal/home"; } B.open = true; B.min = false; bwRender(true); }
  function bwMin(on) {
    B.min = on;
    var bw = stage.querySelector(".bw:not(.nb)"); if (bw) bw.hidden = on;
    if (on || !bw) deskTitle(); else retitle(B.view, bw);
    var t = stage.querySelector(".tb-task"); if (t) t.setAttribute("aria-pressed", on ? "false" : "true");
    if (on) { if (t) t.focus(); } else if (bw) { var pg = bw.querySelector(".bw-page"); if (pg) pg.focus({ preventScroll: true }); }
  }
  function bwClose() {
    var slot = stage.querySelector(".bw-slot"); B.open = false; B.min = false; WIN.reset("browser"); deskTitle();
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
  function refresh(inB) { if (inB) bwRender(true); else route(); }

  /* ---------- 취재 수첩 ----------
     첫 탭은 사건 개요와 지금 할 일. 막히면 그 아래에서 힌트를 하나씩 연다. "메모"는 직접 적는 곳이다.
     확인한 자료나 정답은 자동으로 정리하지 않는다(정본 8.6). 뒤 단계의 힌트는 보여 주지 않는다 */
  function opened() { try { return JSON.parse(ls("saimun.hints") || "{}"); } catch (e) { return {}; } }
  function tipList(tips) { return "<ol>" + tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>"; }
  function todoHtml() {
    var p = progress(), cur = X.hints[p.now], o = opened(), out;
    out = "<h2>사건 개요</h2>" + X.brief.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + "<h2>지금 할 일</h2>";
    if (cur) {
      var n = Math.min(o[cur.id] || 0, cur.tips.length), part = partOf(cur.id), left0 = leftToSee();
      out += '<p class="nb-goal">' + esc(cur.goal) + (part ? " (" + part[0] + "/" + part[1] + ")" : "") + "</p>" +
        (cur.id === "ending" ? "<p>" + (left0 ? "아직 열어 보지 않은 기록이 " + left0 + "건 있습니다." : "메일함에 새 메일이 왔습니다.") + "</p>" : "") +
        '<div class="nb-tips" role="status" aria-live="polite">' + (n ? tipList(cur.tips.slice(0, n)) : "") + "</div>" +
        (n < cur.tips.length ? '<p><button type="button" class="nb-more" data-more>' + (n ? "힌트 하나 더 보기" : "막혔다면 힌트 보기") + " (" + n + "/" + cur.tips.length + ")</button></p>" : "");
    } else out += '<p class="nb-goal">모든 단계를 마쳤습니다.</p>';
    if (p.now) out += '<details class="nb-past"><summary>지난 힌트 다시 보기</summary>' + X.hints.slice(0, p.now).map(function (h) { return "<h3>" + esc(h.goal) + "</h3>" + tipList(h.tips); }).join("") + "</details>";
    return out + '<p class="nb-foot"><button type="button" data-reset>처음부터 다시 시작</button></p>';
  }
  function memoHtml() { return '<label for="nb-memo">내 메모</label><textarea id="nb-memo" placeholder="이름, 날짜, 이상한 점을 적어 두세요."></textarea><p class="nb-foot">메모는 이 브라우저에 저장됩니다.</p>'; }
  function noteKey() { return JSON.stringify([progress().now, leftToSee(), opened()]); }
  function noteFill() {
    var box = stage.querySelector(".nb-in"); if (!box) return;
    N.key = noteKey(); box.innerHTML = N.tab === "memo" ? memoHtml() : todoHtml(); box.scrollTop = 0;
    if (N.tab === "memo") box.querySelector("#nb-memo").value = ls("saimun.memo") || "";
    stage.querySelectorAll(".nb [data-tab]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-tab") === N.tab)); });
  }
  function noteSync() { if (N.open && N.tab !== "memo" && N.key !== noteKey()) noteFill(); }   /* 진행이 바뀌었을 때만 다시 그린다 */
  function noteShow(on, focus) {
    var slot = stage.querySelector(".nb-slot"); if (!slot) return;
    var btn = stage.querySelector(".tb-note");
    N.open = on; ls("saimun.note.seen", "1"); btn.setAttribute("aria-pressed", String(on));
    if (!on) { slot.innerHTML = ""; if (focus) btn.focus(); return; }
    slot.innerHTML = '<section class="bw nb win bw-open" data-win="note" role="dialog" aria-label="취재 수첩" aria-modal="false"><div class="bw-bar" data-win-bar><span class="bw-title">취재 수첩</span><span class="bw-ctl"><button class="bw-x" type="button" data-note aria-label="수첩 닫기">×</button></span></div>' +
      '<div class="nb-tabs"><button type="button" data-tab="todo">사건과 할 일</button><button type="button" data-tab="memo">메모</button></div><div class="nb-in"></div>' + WIN.handles + "</section>";
    noteFill();
    var nb = slot.querySelector(".nb"); WIN.place(nb);
    if (focus) { nb.setAttribute("tabindex", "-1"); nb.focus({ preventScroll: true }); }
  }
  /* 모든 기록을 열어 보면 새 메일이 왔다고 알린다 */
  function toast() {
    var t = stage.querySelector(".toast-slot"); if (!t) return;
    if (!allSeen() || ls("saimun.final.read") || ls("saimun.final.hide") || (B.open && !B.min && B.path.indexOf("#/portal/mail") === 0)) { t.innerHTML = ""; return; }
    if (!t.firstChild) t.innerHTML = '<div class="toast"><button type="button" data-final><b>새 메일이 도착했습니다</b><span>남아 있는 기록을 모두 보셨군요.</span></button><button class="toast-x" type="button" data-final-x aria-label="알림 닫기">×</button></div>';
  }
  /* 다른 사람이 처음부터 플레이할 수 있게 저장한 것을 모두 지운다. 소리 크기는 남긴다 */
  function resetAll() {
    [localStorage, sessionStorage].forEach(function (st) { try { Object.keys(st).forEach(function (k) { if (k.indexOf("saimun.") === 0 && k !== "saimun.volume" && k !== "saimun.window") st.removeItem(k); }); } catch (e) {} });
    location.hash = "#/cover"; location.reload();
  }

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
      if (p[1] === "mail") return p[2] === "first" ? views.portalMailFirst() : p[2] === "last" ? views.portalMailLast() : views.portalMail();
      if (p[1] === "login") return views.portalLogin();
      return views.portalHome();
    }
    if (a === "yeonseong") {
      reach("home");
      var b = p[1] || "";
      var map = { "": "yHome", about: "yAbout", people: "yPeople", service: "yService", education: "yEducation", dawn: "yDawn", confession: "yConfession", member: "yMember", vault: "yVault", notice: "yNotice" };
      if (b === "member" && p[2]) {
        var mm = { roster: "mRoster", confession: "mConfession", messages: "mMessages", recording: "mRecording", recontact: "mRecontact" };
        return (views[mm[p[2]]] || views.yMember)();
      }
      if (b === "vault" && p[2]) {
        var vv = { journal: "vJournal", siblings: "vSiblings", aftermath: "vAftermath", records: "vRecords", photos: "vPhotos" };
        return (views[vv[p[2]]] || views.yVault)(p[3]);
      }
      return (views[map[b]] || views.yHome)(p[2]);
    }
    return views.shelf();
  }

  var cur = null, first = true;   /* cur: 지금 보이는 화면 이름 */
  function paint(v, plain) {
    cur = v.name || null;
    app.setAttribute("data-site", v.site);
    stage.innerHTML = '<div class="' + (plain ? "" : v.cls || "") + '">' + v.html + "</div>";
    if (v.site === "desktop" && B.open) bwRender(false); else retitle(v, stage);
    toast();
    if (v.site === "desktop" && (N.open === null ? !B.open && !ls("saimun.note.seen") : N.open)) noteShow(true);
    if (!stage.querySelector(".cover")) visited();
    Sound.sync();
    stage.classList.remove("is-leaving");
    stage.classList.remove("is-entering"); void stage.offsetWidth;
    if (!plain && !reduce.matches) stage.classList.add("is-entering");
    window.scrollTo(0, 0);
    stage.focus({ preventScroll: true });
  }

  /* ---------- 화면 사이 모션 ----------
     앞으로 갈 때와 되돌아갈 때가 같은 모션이고, 되돌아갈 때는 거꾸로 재생한다.
     표지 ↔ 책장: 문이 열리고 닫힌다 · 책장 ↔ 사건책: 책이 나와 펼쳐지고, 덮여 꽂힌다 · 사건책 ↔ 데스크탑: 책 속 사진으로 다가가고 물러난다 */
  var motion = null;   /* 진행 중인 모션을 끝 상태로 정리하는 함수 */
  function endMotion() { var f = motion; motion = null; if (f) f(); }
  function runMotion(ms, finish) { motion = finish; setTimeout(function () { if (motion === finish) endMotion(); }, ms); }
  function play(list, ms, back, finish) {
    var all = list.filter(function (a) { return a[0]; }).map(function (a) {
      return a[0].animate(a[1], { duration: ms, easing: a[2] || "linear", direction: back ? "reverse" : "normal", fill: "both" });
    });
    runMotion(ms + 30, function () { finish(); all.forEach(function (a) { a.cancel(); }); });
  }
  function nodeOf(v) { var d = document.createElement("div"); d.innerHTML = v.html; return d.firstElementChild; }

  function doors(v, back) {
    var cv = back ? nodeOf(v) : stage.querySelector(".cover");
    cv.classList.add("doors", "opening"); cv.setAttribute("aria-hidden", "true"); cv.inert = true;
    if (back) cv.classList.add("parted");
    app.appendChild(cv);
    if (!back) paint(v, true);
    void cv.offsetWidth;
    var under = stage.firstElementChild.firstElementChild;
    var rise = under.animate([{ transform: "scale(.952)", filter: "brightness(.75)" }, { transform: "none", filter: "none" }], { duration: 1500, easing: "cubic-bezier(.3,0,.2,1)", direction: back ? "reverse" : "normal", fill: "both" });
    setTimeout(function () { cv.classList.toggle("parted", !back); }, 40);
    runMotion(1570, function () {
      rise.cancel();
      if (back) {
        paint(v, true);
        var now = stage.querySelector(".cover"); now.classList.add("opening"); void now.offsetWidth; now.classList.remove("opening");
      }
      cv.remove();
    });
  }

  function turnBook(v, back) {
    var old = back ? null : stage.querySelector(".shelf"), from = old && old.querySelector(".shelf-book img").getBoundingClientRect();
    if (!back) paint(v, true);
    var box = stage.querySelector(".opened"), shelf = old || nodeOf(v), q = function (s) { return box.querySelector(s); };
    shelf.classList.add("behind"); shelf.inert = true; shelf.setAttribute("aria-hidden", "true");
    window.scrollTo(0, 0);
    box.classList.add("moving"); box.insertBefore(shelf, box.firstChild);
    var img = shelf.querySelector(".shelf-book img"); if (!from) from = img.getBoundingClientRect();
    img.style.visibility = "hidden";
    var spread = q(".spread"), leaf = q(".leaf-cover"), page = q(".leaf-page"), s = spread.getBoundingClientRect(), small = getComputedStyle(leaf).position === "absolute";
    var w = leaf.offsetWidth, hinge = small ? 0 : w;   /* 덮인 책은 오른쪽 면 자리에 놓이고, 표지가 가운데 책등을 축으로 넘어간다 */
    var k = from.width * 660 / 672 / w, x = from.left + from.width * 6 / 672 - s.left - hinge * k, y = from.top + from.height * 6 / 1020 - s.top;
    var mid = s.width / 2 - hinge - w / 2, out = "cubic-bezier(.45,0,.2,1)";
    var list = [
      [spread, [{ transform: "translate(" + x + "px," + y + "px) scale(" + k + ")", easing: out }, { transform: "translate(" + mid + "px,0) scale(1)", offset: .42, easing: out }, { transform: "none" }]],
      [shelf, [{ opacity: 1 }, { opacity: 1, offset: .1 }, { opacity: 0, offset: .45 }, { opacity: 0 }]],
      [q(".spread-sh"), [{ left: hinge + "px" }, { left: hinge + "px", offset: .62, easing: "ease-out" }, { left: 0 }]],
      [leaf, small
        ? [{ transform: "perspective(1400px) rotateY(0deg)", opacity: 1 }, { transform: "perspective(1400px) rotateY(0deg)", opacity: 1, offset: .4, easing: "ease-in-out" }, { opacity: 1, offset: .85 }, { transform: "perspective(1400px) rotateY(-120deg)", opacity: 0 }]
        : [{ transform: "perspective(2400px) rotateY(180deg)" }, { transform: "perspective(2400px) rotateY(180deg)", offset: .4, easing: "cubic-bezier(.5,0,.25,1)" }, { transform: "perspective(2400px) rotateY(0deg)" }]]
    ];
    [].concat([].slice.call(page.children), [q(".fs-line")]).forEach(function (el) {
      list.push([el, [{ opacity: 0 }, { opacity: 0, offset: .52 }, { opacity: 1, offset: .9 }, { opacity: 1 }]]);
    });
    play(list, 1500, back, function () {
      if (back) paint(v, true);
      else { shelf.remove(); box.classList.remove("moving"); }
    });
  }

  function dive(v, back) {
    var layer = document.createElement("div");
    layer.className = "lift" + (back ? " front" : ""); layer.setAttribute("data-site", app.getAttribute("data-site"));
    layer.inert = true; layer.setAttribute("aria-hidden", "true");
    var y = window.scrollY; layer.appendChild(stage.firstElementChild); if (y) layer.firstElementChild.style.marginTop = -y + "px";
    app.insertBefore(layer, stage); paint(v, true); stage.classList.add("diving");
    var book = (back ? stage : layer).querySelector(".opened"), desk = (back ? layer : stage).querySelector(".desk");
    /* 왼쪽 면의 사건 사진으로 다가가면 그 안에서 데스크탑이 화면 가득 커진다. 사진이 없는 좁은 화면에서는 오른쪽 면으로 다가간다 */
    var p = book.querySelector(".leaf-left img").getBoundingClientRect(); if (!p.width) p = book.querySelector(".leaf-page").getBoundingClientRect();
    var o = book.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    var cx = p.left + p.width / 2, cy = p.top + p.height / 2, k = Math.max(W / p.width, H / p.height), dx = W / 2 - cx, dy = H / 2 - cy;
    book.style.transformOrigin = (cx - o.left) + "px " + (cy - o.top) + "px";
    var ease = "cubic-bezier(.55,0,.2,1)";
    play([
      [book, [{ transform: "none" }, { transform: "translate(" + dx + "px," + dy + "px) scale(" + k + ")" }], ease],
      [desk, [{ transform: "translate(" + -dx + "px," + -dy + "px) scale(" + 1 / k + ")" }, { transform: "none" }], ease],
      [desk, [{ opacity: 0 }, { opacity: 0, offset: .12 }, { opacity: 1, offset: .62 }, { opacity: 1 }]]
    ], 1150, back, function () { book.style.transformOrigin = ""; layer.remove(); stage.classList.remove("diving"); });
  }

  var MOTION = { "cover>shelf": [doors], "shelf>cover": [doors, true], "case>cover": [doors, true], "shelf>case": [turnBook], "case>shelf": [turnBook, true], "case>desktop": [dive], "desktop>case": [dive, true] };
  var pend = 0;
  function route() {
    var h = location.hash, v;
    endMotion(); clearTimeout(pend);
    if (/^#\/(portal|yeonseong)/.test(h)) { B.path = h; B.stack = []; B.open = true; B.min = false; v = views.desktop(); }
    else v = resolve(h);
    if (first || reduce.matches) { first = false; paint(v); return; }
    if (v.name && v.name === cur && cur !== "desktop") { stage.classList.remove("is-leaving"); return; }
    var m = MOTION[cur + ">" + v.name];
    if (m && Element.prototype.animate) { stage.classList.remove("is-leaving", "is-entering"); m[0](v, !!m[1]); return; }
    stage.classList.add("is-leaving");
    pend = setTimeout(function () { paint(v); }, 150);
  }
  window.addEventListener("hashchange", route);

  /* ---------- 이벤트 ---------- */
  function msgOf(f) { return f.querySelector(".msg"); }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, a");
    if (!t) {
      /* 표지는 소리 조절을 뺀 어디를 눌러도 열린다 */
      if (e.target.closest(".cover:not(.opening)") && !e.target.closest(".snd-box")) openDoors(false);
      return;
    }
    var inB = inBrowser(t);
    if (t.classList.contains("skip")) {
      /* 주소(#)를 바꾸면 다른 화면으로 넘어가므로, 초점만 본문으로 옮긴다 */
      e.preventDefault();
      var to = stage.querySelector(".bw:not([hidden]) main") || stage.querySelector("main") || stage;
      to.setAttribute("tabindex", "-1"); to.focus(); return;
    }
    if (t.hasAttribute("data-tab")) { N.tab = t.getAttribute("data-tab"); noteFill(); return; }
    if (t.hasAttribute("data-more")) {
      var hc = X.hints[progress().now], ho = opened();
      ho[hc.id] = Math.min((ho[hc.id] || 0) + 1, hc.tips.length); ls("saimun.hints", JSON.stringify(ho));
      noteFill(); (stage.querySelector("[data-more]") || stage.querySelector(".nb")).focus(); return;
    }
    if (t.hasAttribute("data-final")) { if (WIN.small()) noteShow(false); B.min = false; bwGo("#/portal/mail/last"); return; }
    if (t.hasAttribute("data-final-x")) { ls("saimun.final.hide", "1"); toast(); return; }
    if (t.hasAttribute("data-ending")) { location.hash = "#/ending"; return; }
    if (t.hasAttribute("data-sound")) {
      Sound.toggle(); showSound(); return;
    }
    if (t.hasAttribute("data-cover")) {
      openDoors(t.getAttribute("data-cover") === "window"); return;
    }
    if (t.hasAttribute("data-take")) { location.hash = "#/case"; return; }
    if (t.hasAttribute("data-enter-case")) { enterCase(); return; }
    if (t.hasAttribute("data-eye")) {
      var ci = document.getElementById("cc"), show = ci.type === "password";
      ci.type = show ? "text" : "password"; t.setAttribute("aria-pressed", String(show)); t.setAttribute("aria-label", show ? "암호 숨기기" : "암호 보기"); ci.focus(); return;
    }
    if (t.hasAttribute("data-fs-toggle")) { toggleFs(); return; }
    if (t.hasAttribute("data-leave-desktop")) { location.hash = "#/case"; return; }
    if (t.hasAttribute("data-tb-browser")) { if (N.open && WIN.small()) noteShow(false); else if (B.open && !B.min) bwMin(true); else bwOpen(); return; }
    if (t.hasAttribute("data-open-browser")) { bwOpen(); return; }
    if (t.hasAttribute("data-bw-min")) { bwMin(true); return; }
    if (t.hasAttribute("data-bw-close")) { bwClose(); return; }
    if (t.hasAttribute("data-bw-back")) { var prev = B.stack.pop(); if (prev) { B.path = prev[0]; bwRender(true); stage.querySelector(".bw-view").scrollTop = prev[1]; } return; }
    if (t.hasAttribute("data-mark")) { bwGo(t.getAttribute("data-mark")); return; }
    if (t.hasAttribute("data-note")) { noteShow(!N.open, true); return; }
    if (t.hasAttribute("data-reset")) {
      if (!t.classList.contains("sure")) { t.classList.add("sure"); t.textContent = "한 번 더 누르면 진행도와 메모가 모두 지워집니다"; return; }
      resetAll(); return;
    }
    if (t.hasAttribute("data-floor")) { endSet("floor", t.getAttribute("data-floor")); route(); return; }
    if (t.hasAttribute("data-room")) {
      var rid = t.getAttribute("data-room"), es = endState();
      if (rid === endData().place.answer) { es.step = "call"; es.lastMiss = false; endState(es); route(); endFocus("#ec"); return; }
      es.miss = (es.miss || []).concat(es.miss && es.miss.indexOf(rid) >= 0 ? [] : [rid]); es.lastMiss = true; endState(es); route();
      setTimeout(function () { var b2 = document.querySelector('[data-room="' + rid + '"]'); if (b2) b2.focus(); }, 350); return;
    }
    if (t.hasAttribute("data-who")) { var ew = endState(); if (!ew.who) { ew.who = t.getAttribute("data-who"); endState(ew); } route(); endFocus(".you"); return; }
    if (t.hasAttribute("data-end-go")) {
      var go = t.getAttribute("data-end-go"); endSet("step", go); if (go === "mail") reach("ending"); route();
      if (go !== "mail") endFocus(go === "draft" ? "#ed" : "#ea"); else endFocus(".end-last"); return;
    }
    if (inB && t.tagName === "A") {
      var hh = t.getAttribute("href") || "";
      if (hh.indexOf("#/") === 0) { e.preventDefault(); bwGo(hh); }
      return;
    }
    if (t.hasAttribute("data-logout")) {
      var mem = t.getAttribute("data-logout") === "member";
      ss(mem ? "saimun.member" : "saimun.portal", "0"); nav(inB, mem ? "#/yeonseong" : "#/portal/home"); return;
    }
  });
  function fsLabel() { return fsOn() ? "전체 화면 끝내기" : "전체 화면"; }
  document.addEventListener("fullscreenchange", function () { var b = stage.querySelector("[data-fs-toggle]"); if (b) b.textContent = fsLabel(); });
  function toggleFs() {
    if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); }
    else if (document.documentElement.requestFullscreen) { try { var r = document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(function () {}); } catch (err) {} }
  }
  setInterval(function () { var c = stage.querySelector(".tb-clock"); if (c) c.textContent = clockText(); }, 20000);
  document.addEventListener("input", function (e) {
    e.target.removeAttribute("aria-invalid");
    if (e.target.id === "nb-memo") ls("saimun.memo", e.target.value);
    if (e.target.hasAttribute("data-vol")) { Sound.set(Number(e.target.value) / 100); showSound(); }
  });
  /* 빈칸이 있으면 안내하고 그 칸으로 옮긴다 */
  function blank(f, m, list) {
    return list.some(function (x) {
      var el = f.querySelector(x[0]);
      if (el.value.trim()) return false;
      wrong(m, el, x[1]); return true;
    });
  }
  function wrong(m, el, text) { m.textContent = text; el.setAttribute("aria-invalid", "true"); el.focus(); }
  document.addEventListener("submit", function (e) {
    var f = e.target, m = msgOf(f), inB = inBrowser(f);
    e.preventDefault();
    if (f.id === "end-draft") {
      var D2 = endData(), picks = {}, empty = 0, score = 0;
      D2.cases.forEach(function (c) { var w = f.elements[c.id + "-who"].value, v = f.elements[c.id + "-ev"].value; empty += (w ? 0 : 1) + (v ? 0 : 1); picks[c.id] = { who: w, ev: v }; if (w === D2.call.culprit && c.ok.indexOf(v) >= 0) score++; });
      if (empty) { m.textContent = "빈칸이 " + empty + "곳 남아 있습니다."; return; }
      var sd = endState(); sd.picks = picks; sd.judged = true; sd.score = score; endState(sd); route(); endFocus("#ed"); return;
    }
    if (f.id === "case-code") {
      var ci = f.querySelector("#cc"), cm = f.querySelector(".code-msg"), given = ci.value.trim();
      if (given && check(C.caseBook.code, given)) { enterCase(); return; }
      cm.textContent = given ? "암호가 맞지 않습니다. 대문자와 소문자를 확인하세요." : "암호를 입력하세요.";
      f.querySelector(".code-box").classList.add("bad"); ci.setAttribute("aria-invalid", "true"); ci.focus(); ci.select();
    } else if (f.id === "portal-login") {
      var id = f.querySelector("#pl-id").value, pw = f.querySelector("#pl-pw").value;
      if (blank(f, m, [["#pl-id", "아이디를 입력하세요."], ["#pl-pw", "비밀번호를 입력하세요."]])) return;
      var idOk = C.portal.id == null || id.trim().split("@")[0].toLowerCase() === C.portal.id;
      if (idOk && check(C.portal.password, pw)) { ss("saimun.portal", "1"); reach("portal"); ss("saimun.portal.id", id.trim().split("@")[0]); nav(inB, "#/portal/mail"); }
      else wrong(m, f.querySelector("#pl-pw"), C.portal.password == null ? "비밀번호 값이 정해지지 않았습니다." : "아이디 또는 비밀번호가 맞지 않습니다.");
    } else if (f.id === "p-search") {
      var q = f.querySelector("#q").value.trim();
      if (q) nav(inB, "#/portal/search/" + encodeURIComponent(q));
    } else if (f.id === "member-login") {
      if (blank(f, m, [["#ml-id", "신도 ID를 입력하세요."], ["#ml-pw", "비밀번호를 입력하세요."]])) return;
      if (idIn(f.querySelector("#ml-id").value, C.member.ids) && check(C.member.password, f.querySelector("#ml-pw").value)) { ss("saimun.member", "1"); ss("saimun.member.id", f.querySelector("#ml-id").value.trim().toLowerCase()); reach("member"); refresh(inB); }
      else wrong(m, f.querySelector("#ml-pw"), C.member.password == null ? "비밀번호 값이 정해지지 않았습니다." : "계정 정보가 맞지 않습니다.");
    } else if (f.id === "vault-gate") {
      if (!materialsOk()) { m.textContent = "아직 확인하지 못한 자료가 있습니다."; return; }
      if (blank(f, m, [["#vc", "인증 코드를 입력하세요."]])) return;
      if (check(plain(C.vault.authCode), plain(f.querySelector("#vc").value))) { ls("saimun.vault", "1"); reach("vault"); refresh(inB); }
      else wrong(m, f.querySelector("#vc"), C.vault.authCode == null ? "인증 코드 값이 정해지지 않았습니다." : "코드가 맞지 않습니다.");
    } else if (f.hasAttribute("data-auth")) {
      var key = f.getAttribute("data-auth");
      var pwv = key === "journal" ? C.journal.password : C.member.password;
      if (blank(f, m, [["#a-id-" + key, "열람 계정을 입력하세요."], ["#a-pw-" + key, "비밀번호를 입력하세요."]])) return;
      if (idIn(f.querySelector("#a-id-" + key).value, C.gates[key]) && check(pwv, f.querySelector('input[type="password"]').value)) { ss("saimun.auth." + key, "1"); refresh(inB); }
      else wrong(m, f.querySelector("#a-pw-" + key), pwv == null ? "비밀번호 값이 정해지지 않았습니다." : "계정 정보가 맞지 않습니다.");
    }
  });

  route();
})();

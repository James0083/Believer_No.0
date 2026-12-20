/* 창 공용 기능: 옮기기, 가장자리를 끌어 크기 바꾸기, 최대화.
   쓰는 법: 창에 class="win" data-win="이름"을 주고 안에 WIN.handles 를 넣은 뒤 WIN.place(창)을 부른다.
   [data-win-bar]를 끌면 옮겨지고, 두 번 누르면 최대화된다(최대화 단추가 있는 창만). */
window.WIN = (function () {
  "use strict";
  var G = {}, MINW = 320, MINH = 260, drag = null;
  /* 화면이 이보다 작으면 창을 나누지 않고 꽉 채운다. desktop.css 의 같은 조건과 함께 고친다 */
  var small = window.matchMedia("(max-width:900px),(max-height:500px)");
  var handles = ["n", "s", "w", "e", "nw", "ne", "sw"].map(function (d) { return '<i class="wh wh-' + d + '" data-dir="' + d + '" aria-hidden="true"></i>'; }).join("") +
    '<button class="wh wh-se" type="button" data-dir="se" aria-label="창 크기 조절. 화살표 키로도 바꿀 수 있습니다"></button>';

  function state(el) { var k = el.getAttribute("data-win"); return G[k] || (G[k] = {}); }
  function area(el) {
    if (el.tagName === "DIALOG") return { x: 0, y: 0, w: document.documentElement.clientWidth, h: window.innerHeight };
    var r = el.parentNode.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(v, hi)); }
  /* 저장된 값은 사용자가 정한 크기 그대로 두고, 그릴 때만 화면에 맞춘다.
     그래서 화면이 작아졌다가 다시 커지면 원래 크기로 돌아온다. 오른쪽 위 단추는 늘 화면 안에 남는다 */
  function place(el) {
    var g = state(el), s = el.style;
    el.classList.toggle("win-max", !!g.max);
    var b = el.querySelector("[data-win-max]");
    if (b) { b.setAttribute("aria-pressed", String(!!g.max)); b.setAttribute("aria-label", g.max ? "이전 크기로" : "최대화"); }
    if (g.max || g.w == null || small.matches) { el.classList.remove("win-set"); s.left = s.top = s.width = s.height = ""; return; }
    var a = area(el), w = Math.min(g.w, a.w), h = Math.min(g.h, a.h);
    el.classList.add("win-set");
    s.width = w + "px"; s.height = h + "px";
    s.left = clamp(g.x, Math.min(0, 200 - w), a.w - w) + "px"; s.top = clamp(g.y, 0, Math.max(0, a.h - (g.fit ? h : 44))) + "px";
  }
  function grab(el) {   /* 지금 보이는 위치와 크기에서 시작한다 */
    var r = el.getBoundingClientRect(), a = area(el), g = state(el);
    var now = { x: r.left - a.x, y: r.top - a.y, w: r.width, h: r.height };
    if (g.w == null) { g.w = now.w; g.h = now.h; }
    g.x = now.x; g.y = now.y; g.fit = false;
    return now;
  }
  function size(g, o, dir, dx, dy, a) {
    if (dir.indexOf("e") >= 0) g.w = clamp(o.w + dx, MINW, Math.max(MINW, a.w - o.x));
    if (dir.indexOf("s") >= 0) g.h = clamp(o.h + dy, MINH, Math.max(MINH, a.h - o.y));
    if (dir.indexOf("w") >= 0) { g.w = clamp(o.w - dx, MINW, Math.max(MINW, o.x + o.w - Math.min(0, o.x))); g.x = o.x + o.w - g.w; }
    if (dir.indexOf("n") >= 0) { g.h = clamp(o.h - dy, MINH, Math.max(MINH, o.y + o.h)); g.y = o.y + o.h - g.h; }
  }
  document.addEventListener("pointerdown", function (e) {
    if (!e.target.closest || e.button > 0 || small.matches) return;
    var h = e.target.closest("[data-dir]"), bar = e.target.closest("[data-win-bar]"), el = (h || bar) && e.target.closest(".win");
    if (!el || state(el).max || (!h && e.target.closest("button"))) return;
    var o = grab(el); if (h) { state(el).w = o.w; state(el).h = o.h; }
    drag = { id: e.pointerId, el: el, dir: h ? h.getAttribute("data-dir") : "", sx: e.clientX, sy: e.clientY, o: o, on: h || bar };
    place(el);
    try { drag.on.setPointerCapture(e.pointerId); } catch (err) {}
    el.classList.add("win-busy");
    if (!h) e.preventDefault();
  });
  document.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var g = state(drag.el), dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (drag.dir) size(g, drag.o, drag.dir, dx, dy, area(drag.el));
    else { g.x = drag.o.x + dx; g.y = drag.o.y + dy; }
    place(drag.el);
  });
  function end(e) { if (drag && e.pointerId === drag.id) { drag.el.classList.remove("win-busy"); drag = null; } }
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  function toggle(el) { var g = state(el); g.max = !g.max; place(el); }
  document.addEventListener("dblclick", function (e) {
    var bar = e.target.closest("[data-win-bar]"), el = bar && bar.closest(".win");
    if (el && !e.target.closest("button") && el.querySelector("[data-win-max]") && !small.matches) toggle(el);
  });
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-win-max]"); if (b) toggle(b.closest(".win")); });
  document.addEventListener("keydown", function (e) {
    var d = { ArrowLeft: [-32, 0], ArrowRight: [32, 0], ArrowUp: [0, -32], ArrowDown: [0, 32] }[e.key];
    if (!d || !e.target.matches || !e.target.matches(".wh-se")) return;
    e.preventDefault();
    var el = e.target.closest(".win"), o = grab(el); size(state(el), o, "se", d[0], d[1], area(el)); place(el);
  });
  function all() { document.querySelectorAll(".win").forEach(function (el) { state(el).fit = true; place(el); }); }   /* 화면 크기가 바뀌면 아래쪽이 잘리지 않게 올린다 */
  window.addEventListener("resize", all);
  return { handles: handles, place: place, reset: function (k) { delete G[k]; } };
})();

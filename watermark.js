/* ===== v11 · 动态访客水印 + 图片防盗保护（纯前端） ===== */
(function () {
  "use strict";
  var ID = "yl-wm";
  var ANGLE = -24;
  var MAXLEN = 24;

  function clean(v) {
    if (!v) return "";
    v = String(v);
    try { v = decodeURIComponent(v); } catch (e) {}
    v = v.replace(/<[^>]*>/g, "")
         .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069<>"'`\\{}]/g, "")
         .replace(/\s+/g, " ").trim();
    return Array.from(v).slice(0, MAXLEN).join("");
  }
  function param() {
    var q = new URLSearchParams(location.search);
    var keys = ["for", "viewer", "to"];
    for (var i = 0; i < keys.length; i++) { var c = clean(q.get(keys[i])); if (c) return c; }
    return "";
  }
  function today() {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  var who = param();
  var LINE1 = who ? "杨丽原创 · 仅供 " + who + " 面试评估" : "杨丽原创 · 仅供受邀访客面试评估";
  var LINE2 = today() + " · 严禁转载盗用";

  function theme() { return document.documentElement.getAttribute("data-theme") === "corp" ? "corp" : "grass"; }

  /* 高清 Canvas 生成斜向平铺单元：深色字 + 极淡白色描边，亮底与深色大图上都可辨认 */
  function tileURL() {
    var dpr = Math.max(2, Math.min(window.devicePixelRatio || 1, 3));
    var font1 = '600 15px -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
    var font2 = '500 12px ui-monospace, SFMono-Regular, Menlo, "PingFang SC", monospace';
    var m = document.createElement("canvas").getContext("2d");
    m.font = font1; var w1 = m.measureText(LINE1).width;
    m.font = font2; var w2 = m.measureText(LINE2).width;
    var tw = Math.ceil(Math.max(w1, w2));
    var a = Math.abs(ANGLE) * Math.PI / 180;
    var gapX = 120, gapY = 96, blockH = 46;
    var W = Math.ceil(tw * Math.cos(a) + blockH * Math.sin(a) + gapX);
    var H = Math.ceil(tw * Math.sin(a) + blockH * Math.cos(a) + gapY);
    var cv = document.createElement("canvas");
    cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext("2d");
    c.scale(dpr, dpr);
    var ink = theme() === "corp" ? "15,23,42" : "20,33,25";
    function drawAt(ox, oy) {
      c.save(); c.translate(ox + W / 2, oy + H / 2); c.rotate(-a);
      c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
      c.font = font1;
      c.lineWidth = 2.5; c.strokeStyle = "rgba(255,255,255,0.055)"; c.strokeText(LINE1, 0, -10);
      c.fillStyle = "rgba(" + ink + ",0.042)"; c.fillText(LINE1, 0, -10);
      c.font = font2;
      c.strokeText(LINE2, 0, 12);
      c.fillStyle = "rgba(" + ink + ",0.04)"; c.fillText(LINE2, 0, 12);
      c.restore();
    }
    /* 四角补画，保证平铺接缝连续 */
    [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H], [W, H], [-W, -H], [W, -H], [-W, H]].forEach(function (o) { drawAt(o[0], o[1]); });
    return { url: cv.toDataURL("image/png"), size: W + "px " + H + "px" };
  }

  var expected = null;
  var applying = false;
  function css() {
    return "position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;margin:0!important;padding:0!important;border:0!important;" +
      "pointer-events:none!important;user-select:none!important;-webkit-user-select:none!important;z-index:2147483000!important;" +
      "opacity:1!important;display:block!important;visibility:visible!important;transform:none!important;clip-path:none!important;filter:none!important;mix-blend-mode:normal!important;" +
      "background-repeat:repeat!important;background-position:0 0!important;background-size:" + expected.size + "!important;background-image:url(\"" + expected.url + "\")!important;";
  }
  function intact(el) {
    if (!el || !el.isConnected) return false;
    var s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) < 0.99) return false;
    if (!s.backgroundImage || s.backgroundImage === "none" || s.backgroundImage.indexOf(expected.url.slice(0, 80)) === -1) return false;
    if (parseInt(s.zIndex, 10) < 2147483000) return false;
    if (el.getAttribute("style") !== css()) return false;
    if (el.hidden) return false;
    return true;
  }
  function build() {
    applying = true;
    var all = document.querySelectorAll('[data-yl-wm],#' + ID);
    var el = null;
    all.forEach(function (n) { if (!el) el = n; else n.remove(); });
    if (!el) { el = document.createElement("div"); }
    el.id = ID; el.setAttribute("data-yl-wm", ""); el.setAttribute("aria-hidden", "true");
    el.removeAttribute("hidden"); el.removeAttribute("class");
    el.style.cssText = css();
    if (el.parentNode !== document.body || el !== document.body.lastElementChild) document.body.appendChild(el);
    setTimeout(function () { applying = false; }, 0);
  }
  function ensure() {
    if (applying) return;
    if (!expected) expected = tileURL();
    var el = document.getElementById(ID);
    if (!intact(el) || document.querySelectorAll('[data-yl-wm]').length !== 1) build();
  }

  var mo = new MutationObserver(function () { ensure(); });
  function start() {
    expected = tileURL();
    build();
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class", "id", "hidden", "data-yl-wm"] });
    /* 兜底巡检：应对样式表注入等属性监听之外的改动 */
    setInterval(ensure, 1200);
    var lastTheme = theme();
    new MutationObserver(function () { if (theme() !== lastTheme) { lastTheme = theme(); expected = tileURL(); build(); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { expected = tileURL(); build(); }, 200); });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);

  /* 图片防保存：仅拦截 <img> 的右键菜单与原生拖拽；便签墙使用 Pointer 事件拖拽，不受影响 */
  document.addEventListener("contextmenu", function (e) {
    var t = e.target;
    if (t && (t.tagName === "IMG" || (t.closest && t.closest("picture")))) e.preventDefault();
  }, true);
  document.addEventListener("dragstart", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG") e.preventDefault();
  }, true);
})();

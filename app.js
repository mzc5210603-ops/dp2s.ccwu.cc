/* 工具箱 · 纯前端逻辑 · 零依赖 */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* 导航切换 */
  $$('.nav-item').forEach(function (item) {
    item.addEventListener('click', function () {
      var tool = item.getAttribute('data-tool');
      $$('.nav-item').forEach(function (n) { n.classList.remove('active'); });
      $$('.panel').forEach(function (p) { p.classList.remove('active'); });
      item.classList.add('active');
      $('#panel-' + tool).classList.add('active');
      $('.main').scrollTop = 0;
      closeMenu();
    });
  });
  function closeMenu() { $('#sidebar').classList.remove('open'); $('#overlay').classList.remove('show'); }
  $('#menuToggle').addEventListener('click', function () { $('#sidebar').classList.add('open'); $('#overlay').classList.add('show'); });
  $('#overlay').addEventListener('click', closeMenu);

  /* 复制 */
  $$('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById(btn.getAttribute('data-copy'));
      if (!el) return;
      var text = el.value !== undefined ? el.value : el.textContent;
      if (!text || text === '—') return;
      var done = function () { var old = btn.textContent; btn.textContent = '已复制'; setTimeout(function () { btn.textContent = old; }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
      } else { fallbackCopy(text, done); }
    });
  });
  function fallbackCopy(t, cb) {
    var ta = document.createElement('textarea'); ta.value = t;
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta);
    ta.select(); try { document.execCommand('copy'); cb(); } catch (e) {} document.body.removeChild(ta);
  }

  /* 01 JSON */
  function jsonRun(minify) {
    var input = $('#jsonInput').value.trim();
    var out = $('#jsonOutput'), st = $('#jsonStatus');
    if (!input) { out.value = ''; st.textContent = ''; return; }
    try {
      var obj = JSON.parse(input);
      out.value = minify ? JSON.stringify(obj) : JSON.stringify(obj, null, 2);
      st.textContent = '解析成功';
    } catch (e) { out.value = ''; st.textContent = '解析失败：' + e.message; }
  }
  $('#jsonBeautify').addEventListener('click', function () { jsonRun(false); });
  $('#jsonMinify').addEventListener('click', function () { jsonRun(true); });
  $('#jsonClear').addEventListener('click', function () { $('#jsonInput').value = ''; $('#jsonOutput').value = ''; $('#jsonStatus').textContent = ''; });

  /* 02 Base64 */
  function b64run(encode) {
    var inp = $('#b64Input').value, out = $('#b64Output'), st = $('#b64Status');
    if (!inp) { out.value = ''; st.textContent = ''; return; }
    try {
      if (encode) {
        var bytes = new TextEncoder().encode(inp), bin = '';
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        out.value = btoa(bin); st.textContent = '编码成功';
      } else {
        var bin2 = atob(inp), arr = new Uint8Array(bin2.length);
        for (var j = 0; j < bin2.length; j++) arr[j] = bin2.charCodeAt(j);
        out.value = new TextDecoder().decode(arr); st.textContent = '解码成功';
      }
    } catch (e) { out.value = ''; st.textContent = '操作失败：输入内容不合法'; }
  }
  $('#b64Encode').addEventListener('click', function () { b64run(true); });
  $('#b64Decode').addEventListener('click', function () { b64run(false); });
  $('#b64Swap').addEventListener('click', function () {
    var a = $('#b64Input'), b = $('#b64Output'); var t = a.value; a.value = b.value; b.value = t;
  });

  /* 03 URL */
  function urlRun(encode) {
    var inp = $('#urlInput').value, out = $('#urlOutput'), st = $('#urlStatus');
    if (!inp) { out.value = ''; st.textContent = ''; return; }
    try { out.value = encode ? encodeURIComponent(inp) : decodeURIComponent(inp); st.textContent = '完成'; }
    catch (e) { out.value = ''; st.textContent = '解码失败：输入含非法转义序列'; }
  }
  $('#urlEncode').addEventListener('click', function () { urlRun(true); });
  $('#urlDecode').addEventListener('click', function () { urlRun(false); });
  $('#urlClear').addEventListener('click', function () { $('#urlInput').value = ''; $('#urlOutput').value = ''; $('#urlStatus').textContent = ''; });

  /* 04 时间戳 */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fmtDate(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function tickNow() { $('#tsNow').textContent = String(Math.floor(Date.now() / 1000)); }
  tickNow(); setInterval(tickNow, 1000);
  $('#tsConvert').addEventListener('click', function () {
    var v = $('#tsInput').value.trim();
    if (!v || !/^\d+$/.test(v)) { $('#tsToDate').textContent = '请输入纯数字时间戳'; return; }
    var n = Number(v); if (v.length <= 10) n *= 1000;
    var d = new Date(n);
    $('#tsToDate').textContent = isNaN(d.getTime()) ? '无效时间戳' : fmtDate(d);
  });
  $('#dateConvert').addEventListener('click', function () {
    var v = $('#dateInput').value.trim();
    if (!v) { $('#dateToTs').textContent = '请输入日期时间'; return; }
    var d = new Date(v.replace(/-/g, '/'));
    $('#dateToTs').textContent = isNaN(d.getTime()) ? '日期格式无效' : (Math.floor(d.getTime() / 1000) + ' 秒 / ' + d.getTime() + ' 毫秒');
  });

  /* 05 密码 */
  function genPass() {
    var sets = '';
    if ($('#passUpper').checked) sets += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if ($('#passLower').checked) sets += 'abcdefghijkmnopqrstuvwxyz';
    if ($('#passDigit').checked) sets += '23456789';
    if ($('#passSymbol').checked) sets += '!@#$%^&*()-_=+[]{}?';
    if (!sets) { $('#passValue').textContent = '请至少选择一种字符'; return; }
    var len = parseInt($('#passLen').value, 10);
    var buf = new Uint32Array(len);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    var s = ''; for (var i = 0; i < len; i++) s += sets[buf[i] % sets.length];
    $('#passValue').textContent = s;
  }
  $('#passLen').addEventListener('input', function () { $('#passLenOut').textContent = this.value; });
  $('#passGenerate').addEventListener('click', genPass);
  $('#passAgain').addEventListener('click', genPass);
  genPass();

  /* 06 文本统计 */
  function countText() {
    var t = $('#countInput').value;
    $('#stChars').textContent = t.length;
    $('#stNoSpace').textContent = t.replace(/\s/g, '').length;
    var words = t.trim() ? t.trim().split(/\s+/).length : 0;
    $('#stWords').textContent = words;
    $('#stLines').textContent = t ? t.split(/\r\n|\r|\n/).length : 0;
    $('#stParas').textContent = t.split(/\n\s*\n/).filter(function (p) { return p.trim(); }).length;
    $('#stBytes').textContent = new TextEncoder().encode(t).length;
  }
  $('#countInput').addEventListener('input', countText);

  /* 07 颜色 */
  function hexToRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0, s = 0, l = (mx + mn) / 2;
    if (d) {
      s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
  }
  function hslToRgb(h, s, l) {
    s /= 100; l /= 100;
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    var r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }
  function applyHex(hex) {
    var rgb = hexToRgb(hex);
    if (!rgb) return false;
    var hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    $('#colorPreview').style.background = hex.startsWith('#') ? hex : '#' + hex;
    $('#colorHex').value = '#' + hex.replace('#', '').toLowerCase();
    $('#colorRgb').value = rgb.join(', ');
    $('#colorHsl').value = hsl.join(', ') + '%';
    return true;
  }
  $('#colorApply').addEventListener('click', function () { applyHex($('#colorHex').value.trim()); });
  $('#colorHex').addEventListener('keydown', function (e) { if (e.key === 'Enter') applyHex(this.value.trim()); });
  $('#colorRgb').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var p = this.value.split(',').map(function (x) { return parseInt(x.trim(), 10); });
    if (p.length === 3 && p.every(function (x) { return x >= 0 && x <= 255; })) {
      applyHex('#' + p.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''));
    }
  });
  $('#colorHsl').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var p = this.value.replace('%', '').split(',').map(function (x) { return parseFloat(x.trim()); });
    if (p.length === 3 && !isNaN(p[0]) && !isNaN(p[1]) && !isNaN(p[2])) {
      var rgb = hslToRgb(p[0], p[1], p[2]);
      applyHex('#' + rgb.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''));
    }
  });
  $('#colorRandom').addEventListener('click', function () {
    var b = new Uint8Array(3); (window.crypto || window.msCrypto).getRandomValues(b);
    applyHex('#' + Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''));
  });
  applyHex('#B76E79');

  /* 08 正则 */
  function runRegex() {
    var pat = $('#regexPattern').value, flags = $('#regexFlags').value, text = $('#regexText').value;
    var box = $('#regexResult');
    if (!pat) { box.textContent = '匹配结果将显示在这里'; return; }
    var re;
    try { re = new RegExp(pat, flags); }
    catch (e) { box.textContent = '表达式错误：' + e.message; return; }
    if (!text) { box.textContent = '请输入测试文本'; return; }
    var matches = [], m, guard = 0;
    while ((m = re.exec(text)) !== null && guard < 200) {
      matches.push({ index: m.index, value: m[0] });
      if (m[0] === '') re.lastIndex++;
      guard++;
      if (!flags.includes('g')) break;
    }
    if (!matches.length) { box.textContent = '没有匹配结果'; return; }
    var html = '', pos = 0;
    matches.forEach(function (x) {
      html += escapeHtml(text.slice(pos, x.index));
      html += '<mark>' + escapeHtml(x.value) + '</mark>';
      pos = x.index + x.value.length;
    });
    html += escapeHtml(text.slice(pos));
    box.innerHTML = html + '<br><span style="color:var(--rose)">共 ' + matches.length + ' 处匹配</span>';
  }
  function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  ['#regexPattern', '#regexFlags', '#regexText'].forEach(function (id) { $(id).addEventListener('input', runRegex); });

  /* 09 UUID */
  function genUuid() {
    var n = parseInt($('#uuidCount').value, 10), lines = [];
    for (var i = 0; i < n; i++) {
      if (window.crypto && window.crypto.randomUUID) lines.push(window.crypto.randomUUID());
      else lines.push('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8); return v.toString(16);
      }));
    }
    $('#uuidOutput').value = lines.join('\n');
  }
  $('#uuidCount').addEventListener('input', function () { $('#uuidCountOut').textContent = this.value; });
  $('#uuidGenerate').addEventListener('click', genUuid);
  $('#uuidCopyAll').addEventListener('click', function () {
    var t = $('#uuidOutput').value; if (!t) return;
    if (navigator.clipboard) navigator.clipboard.writeText(t);
    else fallbackCopy(t, function () {});
  });
  genUuid();

  /* 10 大小写 */
  function words(t) { return t.trim().split(/[\s_\-]+/).filter(Boolean); }
  function updateCase() {
    var t = $('#caseInput').value, w = words(t);
    $('#caseUpper').textContent = t.toUpperCase() || '—';
    $('#caseLower').textContent = t.toLowerCase() || '—';
    $('#caseTitle').textContent = w.map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }).join(' ') || '—';
    $('#caseCamel').textContent = w.map(function (x, i) { return i === 0 ? x.toLowerCase() : x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }).join('') || '—';
    $('#caseSnake').textContent = w.map(function (x) { return x.toLowerCase(); }).join('_') || '—';
    $('#caseKebab').textContent = w.map(function (x) { return x.toLowerCase(); }).join('-') || '—';
  }
  $('#caseInput').addEventListener('input', updateCase);
  $$('.case-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-case'), val = $('#case' + id.charAt(0).toUpperCase() + id.slice(1)).textContent;
      if (!val || val === '—') return;
      if (navigator.clipboard) navigator.clipboard.writeText(val);
      else fallbackCopy(val, function () {});
      var old = btn.style.borderColor; btn.style.borderColor = 'var(--rose)';
      setTimeout(function () { btn.style.borderColor = old; }, 900);
    });
  });
  updateCase();
})();

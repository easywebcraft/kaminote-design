// 人の写真の「顔の加工」を見比べるための切り替えボタン（比較用・2026-12-11 トップ、12-12 に全ページへ広げた）
// そのまま／ぼかし／モザイク／スタンプ。加工済みの写真は img/fv-mask/<方式>/ にある（顔の位置は faces.json）
// 人が写っていない写真（建物・部屋など）は加工していないので切り替えない
// 決まったらこのファイルと各ページの読み込み1行を消し、選んだ写真を img/ に置き換える
(function () {
  var modes = [
    { key: 'none', label: 'そのまま' },
    { key: 'blur', label: 'ぼかし' },
    { key: 'mosaic', label: 'モザイク' },
    { key: 'stamp', label: 'スタンプ' }
  ];
  var masked = ['kids-autumn', 'kids-bousai', 'kids-colorplay', 'kids-cookie', 'kids-farm-listen', 'kids-hog-birthday', 'kids-hog-class', 'kids-hog-graduation', 'kids-hog-santa', 'kids-hog-xmas', 'kids-parents', 'kids-planting', 'kids-police', 'kids-sandbox', 'kids-sandwater', 'kids-santa-arrive', 'kids-santa-baby', 'kids-setsubun', 'kids-walk', 'kids-waterplay', 'kids-xmas-costume'];
  var imgs = Array.prototype.slice.call(document.querySelectorAll('img')).filter(function (img) {
    var m = /^img\/([^\/?]+)\.jpg$/.exec(img.getAttribute('src') || '');
    return m && masked.indexOf(m[1]) >= 0;
  });
  if (!imgs.length) { return; }
  imgs.forEach(function (img) { img.dataset.orig = img.getAttribute('src'); });

  function srcFor(orig, key) {
    return key === 'none' ? orig : orig.replace(/^img\//, 'img/fv-mask/' + key + '/');  // 後ろに ?v= を付けない：CSS が img[src$="〜.jpg"] で写真ごとの切り取り位置を決めているため
  }

  var style = document.createElement('style');
  style.textContent =
    '.fvmask{position:fixed;left:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:4px;padding:6px;' +
    'background:rgba(255,255,255,.96);border-radius:9999px;box-shadow:0 4px 18px rgba(0,0,0,.18);font-size:13px;line-height:1}' +
    '.fvmask-t{padding:0 8px 0 10px;color:#555;font-weight:700;white-space:nowrap}' +
    '.fvmask button{appearance:none;border:0;background:transparent;color:#2c6f92;font:inherit;font-weight:700;' +
    'padding:9px 12px;border-radius:9999px;cursor:pointer;white-space:nowrap}' +
    '.fvmask button:hover{background:#dcedf8}' +
    '.fvmask button[aria-pressed="true"]{background:#2c6f92;color:#fff}' +
    '@media (max-width:900px){.fvmask{left:10px;right:10px;bottom:calc(78px + env(safe-area-inset-bottom,0px));justify-content:space-between}' +
    '.fvmask-t{padding:0 2px 0 8px;font-size:12px}.fvmask button{padding:9px 8px;font-size:12.5px}}';
  document.head.appendChild(style);

  var box = document.createElement('div');
  box.className = 'fvmask';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', '写真の顔の加工を切り替える');
  box.innerHTML = '<span class="fvmask-t">顔の加工</span>';
  modes.forEach(function (m) {
    var b = document.createElement('button');
    b.type = 'button';
    b.dataset.key = m.key;
    b.textContent = m.label;
    box.appendChild(b);
  });
  document.body.appendChild(box);

  function apply(key) {
    imgs.forEach(function (img) { img.setAttribute('src', srcFor(img.dataset.orig, key)); });
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
      b.setAttribute('aria-pressed', b.dataset.key === key ? 'true' : 'false');
    });
    // アドレスに ?fv=blur などを残し、その表示のままURLを人に送れるようにする
    // ページを移っても同じ加工で見られるよう、選んだものを覚えておく（この端末のブラウザだけ）
    try { localStorage.setItem('kaminote-fvmask', key); } catch (e) {}
    try {
      var u = new URL(location.href);
      if (key === 'none') { u.searchParams.delete('fv'); } else { u.searchParams.set('fv', key); }
      history.replaceState(null, '', u);
    } catch (e) {}
  }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) { apply(b.dataset.key); }
  });

  var start = 'none';
  try { start = new URL(location.href).searchParams.get('fv') || localStorage.getItem('kaminote-fvmask') || 'none'; } catch (e) {}
  if (!modes.some(function (m) { return m.key === start; })) { start = 'none'; }
  apply(start);

  // 切り替えた時に待たされないよう、加工済みの写真を先に読み込んでおく
  window.addEventListener('load', function () {
    modes.forEach(function (m) {
      if (m.key === 'none') { return; }
      imgs.forEach(function (img) { new Image().src = srcFor(img.dataset.orig, m.key); });
    });
  });
})();

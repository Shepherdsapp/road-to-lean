/* KAIZEN opening — Agent: Ice.
   Seven cards rise into a fan: your latest freed hero in the middle, lit gold, and the six bosses waiting for you on
   either side, in shadow with a red rim. A frost line cuts across, the fan drops away, and the logo builds itself: the
   horizon draws out, the mountain rises, the sun comes up behind it, and KAIZEN spells itself in. About 3.6 seconds;
   a tap skips it.
   Smooth on a phone: every moving thing is a transform or opacity on its own layer, there is no canvas and no video,
   and the seven pictures are small tiles decoded before the first frame. */
(function () {
  'use strict';
  var KEY = 'kaizen-intro-opens';
  function opens() { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } }
  function count() { try { localStorage.setItem(KEY, String(opens() + 1)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // the fan, from left to right: three bosses, the hero, three bosses (the outer cards lower and turned further)
  var FAN = [[-3, -21], [-2, -14], [-1, -7], [0, 0], [1, 7], [2, 14], [3, 21]];

  function cardHTML(c, slot) {
    var i = slot[0], hero = i === 0, a = Math.abs(i);
    var x = (i * 10.6).toFixed(1) + 'vw', y = (a * a * 0.95 - 9 + (hero ? -2.2 : 0)).toFixed(2) + 'vh', r = slot[1] + 'deg';
    return '<div class="kz-card' + (hero ? ' kz-hero' : '') + '" style="--x:' + x + ';--y:' + y + ';--r:' + r + ';--d:' + (0.12 + (3 - a) * 0.07 + (hero ? 0.12 : 0)).toFixed(2) + 's;z-index:' + (10 - a) + '">' +
      '<div class="kz-in">' + (c && c.src ? '<img alt="" decoding="async" src="' + esc(c.src) + '">' : '') + '<i class="kz-shade"></i><i class="kz-foil"></i>' +
      (hero && c && c.name ? '<b class="kz-name">' + esc(c.name) + '</b>' : '') + '</div></div>';
  }

  /* play(splash, { cards: [{src, name}] × 7 (the hero 4th), onDone }) → { skip(), end() } */
  function play(sp, o) {
    o = o || {}; count();
    var cards = (o.cards || []).slice(0, 7), done = false, timers = [];
    while (cards.length < 7) cards.push(null);
    sp.classList.add('kz');
    var z = document.createElement('div'); z.className = 'kz-stage'; z.setAttribute('aria-hidden', 'true');
    var snow = ''; for (var s = 0; s < 14; s++) snow += '<i style="--sx:' + ((s * 37) % 100) + 'vw;--sd:' + (2.2 + (s % 5) * 0.5).toFixed(1) + 's;--sw:' + (s % 3 + 1) + 'px;--so:' + (0.25 + (s % 4) * 0.12).toFixed(2) + ';--sl:-' + ((s * 0.43) % 2.4).toFixed(2) + 's"></i>';
    z.innerHTML = '<div class="kz-snow">' + snow + '</div><div class="kz-fan">' + FAN.map(function (slot, n) { return cardHTML(cards[n], slot); }).join('') + '</div>' +
      '<div class="kz-crack"></div><div class="kz-flash"></div>';
    sp.insertBefore(z, sp.firstChild);
    // KAIZEN spelled out a letter at a time
    var t = sp.querySelector('.sp-t'); if (t && !t.querySelector('span')) t.innerHTML = t.textContent.split('').map(function (ch, j) { return '<span style="--j:' + j + '">' + esc(ch) + '</span>'; }).join('');
    // the stage starts only once the pictures are decoded, so no card ever pops in half-drawn (never later than 0.6s)
    var imgs = Array.prototype.slice.call(z.querySelectorAll('img')), started = false;
    function start() { if (started || done) return; started = true; sp.classList.add('kz-go'); timers.push(setTimeout(finish, 3650)); }
    if (!imgs.length) start();
    else {
      Promise.all(imgs.map(function (im) { return im.decode ? im.decode().catch(function () {}) : Promise.resolve(); })).then(start);
      timers.push(setTimeout(start, 600));
    }
    function finish() { if (done) return; done = true; timers.forEach(clearTimeout); if (o.onDone) o.onDone(); }
    return { full: true, total: 3650, skip: finish, end: function () { done = true; timers.forEach(clearTimeout); } };
  }
  function preload(list) { (list || []).forEach(function (c) { if (c && c.src) { var i = new Image(); i.decoding = 'async'; i.src = c.src; } }); }
  window.AscendIntro = { play: play, preload: preload, opens: opens, KEY: KEY };
})();

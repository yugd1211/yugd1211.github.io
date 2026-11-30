// 픽셀 시안 인트로 v3 (목업 전용). <body> 바로 뒤에서 동기로 실행되어 본문이 그려지기 전에 화면을 덮는다.
// 빈 무대 한가운데 작은 장면(약 3초): 노트북을 든 사람이 달려와 급정지 → 책상에 "쿵"(고양이가 놀람) →
// 돌아 앉으며 뚜껑을 연다 → 전원, 고양이 로고 → 페이지가 켜지고 화면으로 확대 → 저해상도 화면이 위에서부터 실제 페이지로 바뀐다.
// 탭마다 한 번(sessionStorage). ?intro=1 은 다시 재생, ?intro=1&introT=1200 은 그 시각(ms)에 멈춘 한 장면(검수용).
// 동작 줄이기 설정이면 재생하지 않는다. 클릭, 아무 키, SKIP 버튼으로 바로 끝난다. 오류가 나거나 멈추면 스스로 걷힌다.
(function () {
  var q = location.search;
  var force = /[?&]intro=1\b/.test(q);
  var freeze = /[?&]introT=(\d+)/.exec(q);
  var seen = false;
  try { seen = sessionStorage.getItem('intro') === '1'; } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!force && (seen || reduce)) return;
  try { sessionStorage.setItem('intro', '1'); } catch (e) {}

  // 시간표(ms)
  var T = { run: 600, skid: 720, lift: 840, thud: 930, turn: 1010, sit: 1250, lidFrom: 1050, lid: 1400, press: 1450, scan: 1500, logo: 1590, page: 1960, zoomFrom: 2150, zoom: 2750, wipe: 3000 };
  var BG = '#201F1C', BOOT = '#0E0E0C', DUST = '#A39C88';
  var DH = 15;                                    // 책상 높이
  var CH = -9, LP = 7;                            // 의자 중심, 노트북 중심(무대 중심 기준 x). 사람이 화면을 가리지 않게 비켜 앉는다
  var PAL = {
    h: '#2B2320', H: '#4A3B33', s: '#F1C9A5', S: '#D9A47E', y: '#F5C542', Y: '#C99A1E', p: '#3F4F6B', P: '#2C3850', k: '#141414', w: '#F4EFE2',
    g: '#C9CDD4', G: '#8A8F98', d: '#23262B', o: '#E8892B', O: '#B5651D', c: '#F7D9A8', e: '#1A1A1A', b: '#A9743F', B: '#7A4E25', n: '#C48A4E',
    m: '#566070', M: '#3A414C', r: '#E5533D'
  };
  var SPR = {
    head: ['...hhhhhhh..', '..hhhhhhhhh.', '.hhhHHhhhhhh', '.hhHhhhhhhhh', 'hhhhhhhsssss', 'hhhhssssssss', 'hhhsssssesss', 'hhhsssssesss', '.hssssssssss', '.hSssssssSs.', '..SSssssss..', '....SSss....'],
    torso: ['..YYyyyyy...', '.YYyyyyyyy..', 'YYyyyyyyyyy.', 'YYyyyyyyyyy.', 'YYyyyyyyyyy.', 'YYyyyyyyyyy.', 'YYyyyyyyyyy.', 'YYyyyyyyyyy.', 'YYyyyyyyyyy.', 'YYyyyyyyyyy.', 'YYyyyyyyyyy.', '.YYYYYYYYY..'],
    armCarry: ['.yyy....', '.yyy....', '.Yyyy...', '..Yyyyy.', '...Yyyss', '....YYss'],
    legs: [
      ['..ppppp.....', '..ppppp.....', '..pppppp....', '.Ppp..ppp...', '.PP....pp...', 'PP.....ppp..', 'PP......pp..', 'PP......pp..', 'PP......pp..', 'kkk.....kkk.'],
      ['..ppppp.....', '..ppppp.....', '..ppppp.....', '..pPppp.....', '..pPpp......', '..pPpp......', '..pPpp......', '..pPpp......', '..pPpp......', '..kkkkk.....'],
      ['..ppppp.....', '..ppppp.....', '..pppPPP....', '.ppp..PPP...', '.pp....PP...', 'pp.....PPP..', 'pp......PP..', 'pp......PP..', 'pp......PP..', 'kkk.....kkk.'],
      ['..ppppp.....', '..ppppp.....', '..ppppp.....', '..ppPPp.....', '..pp.PP.....', '..pp..PP....', '..pp...PP...', '..pp...kk...', '..pp........', '..kkk.......']
    ],
    legsStand: ['..ppppp.....', '..ppppp.....', '..ppppp.....', '..pPppp.....', '..pPpp......', '..pPpp......', '..pPpp......', '..pPpp......', '..pPpp......', '..kkkkk.....'],
    backHead: ['...hhhhhh...', '..hhhhhhhh..', '.hhhHHhhhhh.', '.hhHhhhhhhh.', 'shhhhhhhhhhs', 'shhhhhhhhhhs', '.hhhhhhhhhh.', '.hhhhhhhhhh.', '..hhhhhhhh..', '...ssssss...', '....ssss....'],
    backBody: ['....YYYYYYYYYYYY....', '..yyYYYYYYYYYYYYyy..', '.yyyyyYYYYYYYYyyyyy.', 'yyyyyyyyyyyyyyyyyyyy', 'yYyyyyyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyyyyyYy', 'YYYYYYYYYYYYYYYYYYYY'],
    turnBody: ['...YYYYYYYYYY...', '.yyYYYYYYYYYYyy.', 'yyyyyyyyyyyyyyyy', 'yYyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyYy', 'yYyyyyyyyyyyyyYy', 'YYYYYYYYYYYYYYYY'],
    catSleep: ['.o..o.........', '.oooo.oooooo..', 'oooooooooooooo', 'oOoOoooooooooo', 'oocooooooooooO', '.ooooooooooooO', '..cc.....cc.OO'],
    catSit: ['.o..o......', '.oooo......', 'ooooo......', 'oeoeo......', 'oocoo......', '.ooooo.....', '.oooooo....', '.ooooooo...', '.occoooo...', '.occoooo..O', '.ooooooo.OO', '.ooooooooO.', '.cc..cc....'],
    catSit2: ['.o..o......', '.oooo......', 'ooooo......', 'oeoeo......', 'oocoo......', '.ooooo.....', '.oooooo....', '.ooooooo..O', '.occoooo.OO', '.occoooo.O.', '.ooooooo.O.', '.ooooooooO.', '.cc..cc....'],
    catLogo: ['o...o', 'ooooo', 'oeoeo', 'ooooo', '.ooo.'],
    bang: ['kkkk', 'kyyk', 'kyyk', 'kyyk', 'kyyk', 'kkkk', 'kyyk', 'kkkk'],
    heart: ['r.r', 'rrr', '.r.']
  };

  var root = document.documentElement;
  var wrap = document.createElement('div');
  wrap.id = 'intro';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText = 'position:fixed;inset:0;z-index:1000;overflow:hidden;cursor:pointer;background:' + BG;
  var canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges;transform-origin:0 0;will-change:transform';
  wrap.appendChild(canvas);
  var skip = document.createElement('button');
  skip.type = 'button';
  skip.textContent = 'SKIP ▸';
  skip.setAttribute('aria-label', '인트로 건너뛰기');
  skip.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:1001;min-height:44px;min-width:44px;padding:0 14px;border:1px solid #7D7767;background:' + BG + ';color:#E4DCC6;font:700 14px Galmuri11,Pretendard,sans-serif;letter-spacing:1px;cursor:pointer';
  document.body.appendChild(wrap);
  document.body.appendChild(skip);

  var g = canvas.getContext('2d');
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var span = function (t, a, b) { return clamp((t - a) / (b - a)); };
  var out = function (p) { return 1 - Math.pow(1 - p, 3); };
  var back = function (p) { var c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  var hop = function (p) { return Math.sin(Math.PI * clamp(p)); };
  var R = function (c, x, y, w, h) { g.fillStyle = PAL[c] || c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function S(map, x, y, tint) {
    x = Math.round(x); y = Math.round(y);
    for (var j = 0; j < map.length; j++) for (var i = 0, row = map[j]; i < row.length; i++) {
      var ch = row[i]; if (ch === '.') continue;
      g.fillStyle = tint || PAL[ch]; g.fillRect(x + i, y + j, 1, 1);
    }
  }
  var page = { bg: '#0E0E0C', sheet: '#181816', ink: '#E4DCC6', accent: '#F5C542', line: '#33312B' };

  // 장면 좌표: ox = 화면 가로 중심, gy = 바닥선
  function shadow(x, w, gy) { g.globalAlpha = .3; R('#000', x + 1, gy + 1, w - 2, 1); g.globalAlpha = 1; }
  function ground(ox, gy) { R('#3A3832', ox - 70, gy, 140, 1); R('#3A3832', ox - 80, gy, 6, 1); R('#3A3832', ox - 86, gy, 2, 1); R('#3A3832', ox + 74, gy, 6, 1); R('#3A3832', ox + 84, gy, 2, 1); }
  function dust(x, gy, age, dir) {
    if (age < 0 || age >= 1) return;
    g.globalAlpha = (1 - age) * .7;
    R(DUST, x + dir * (2 + age * 6), gy - 2 - age * 3, 2, 2); R(DUST, x + dir * (5 + age * 9), gy - 1 - age * 2, 1, 1); R(DUST, x + dir * (1 + age * 4), gy - 4 - age * 4, 1, 1);
    g.globalAlpha = 1;
  }
  function desk(ox, gy, dy, lit) {
    var y = gy - DH + dy;
    shadow(ox - 42, 84, gy);
    R('B', ox - 38, y + 4, 3, DH - dy - 4); R('B', ox + 35, y + 4, 3, DH - dy - 4);
    R('b', ox - 42, y, 84, 3); R('n', ox - 42, y, 84, 1); R('B', ox - 42, y + 3, 84, 1);
    R(BG, ox - 42, y, 1, 1); R(BG, ox + 41, y, 1, 1);
    if (lit) { g.globalAlpha = .35; R(page.accent, ox + LP - 16, y, 32, 1); g.globalAlpha = 1; }   // 상판에 비친 화면 빛
  }
  function mug(ox, gy, t, dy) {
    var x = ox - 38, y = gy - DH - 5 + dy;
    R('w', x, y, 5, 5); R('G', x, y + 4, 5, 1); R('w', x + 5, y + 1, 1, 3); R('r', x + 1, y + 2, 2, 1);
    var f = Math.floor(t / 220) % 3;
    g.globalAlpha = .5; R('w', x + 1 + (f === 1 ? 1 : 0), y - 2 - f, 1, 1); R('w', x + 3 - (f === 2 ? 1 : 0), y - 4 - f, 1, 1); g.globalAlpha = 1;
  }
  function cat(ox, gy, t, dy) {
    var bx = ox + 25, by = gy - DH + dy;
    if (t < T.thud) {                                                 // 잠
      S(SPR.catSleep, bx, by - 7);
      if (Math.floor(t / 400) % 2) R('o', bx + 6, by - 7, 6, 1);      // 숨쉬기
      var zf = (t % 700) / 700, zx = bx + 1 - zf * 4, zy = by - 12 - zf * 6;
      g.globalAlpha = 1 - zf; R(DUST, zx, zy, 4, 1); R(DUST, zx + 2, zy + 1, 1, 1); R(DUST, zx + 1, zy + 2, 1, 1); R(DUST, zx, zy + 3, 4, 1); g.globalAlpha = 1;
      return;
    }
    var j = hop(span(t, T.thud, T.thud + 220)) * 5;
    var look = t >= T.logo ? 1 : 0;                                   // 로고가 뜨면 화면 쪽으로 몸을 뺀다
    var cheer = hop(span(t, T.page, T.page + 200)) * 3;               // 페이지가 켜지면 한 번 폴짝
    var wag = Math.floor(t / 180) % 2;
    S(wag && t > T.thud + 220 ? SPR.catSit2 : SPR.catSit, bx - look, by - 13 - j - cheer);
    if (t < T.thud + 280) S(SPR.bang, bx, by - 23 - j);
    if (t >= T.page + 60) S(SPR.heart, bx + 4, by - 18 - Math.min(4, (t - T.page - 60) / 60));
    if (t >= T.page) { g.globalAlpha = .45; R(page.accent, bx - look, by - 10 - cheer, 1, 5); g.globalAlpha = 1; }  // 화면 빛이 닿는 쪽
  }
  // 노트북: 받침 24칸, 뚜껑 26x19, 화면 안쪽 22x15. 들고 있을 때도 같은 24칸이다
  function slab(x, y) { R('g', x, y, 24, 2); R('w', x, y, 24, 1); R('G', x, y + 2, 24, 1); }
  function laptop(ox, gy, t, dy) {
    var y = gy - DH + dy, x = ox + LP - 12;
    var open = back(span(t, T.lidFrom, T.lid)), h = Math.max(0, Math.round(19 * open));
    var st = t < T.scan ? 0 : t < T.logo ? 1 : t < T.page ? 2 : 3;
    if (h > 0) {
      var top = y - 2 - h;
      if (st === 3) { g.globalAlpha = .35; R(page.accent, x - 2, top - 1, 28, h + 1); g.globalAlpha = 1; }   // 화면 둘레 1칸 빛
      R('g', x - 1, top, 26, h); R('w', x - 1, top, 26, 1); R('G', x - 1, top, 1, h); R('G', x + 24, top, 1, h);
      R(BG, x - 1, top, 1, 1); R(BG, x + 24, top, 1, 1);
      if (h > 4) {
        var ih = h - 4, iy = top + 2;
        R(st === 3 ? page.bg : st ? BOOT : 'd', x + 1, iy, 22, ih);
        if (st === 1) { var sl = Math.floor(span(t, T.scan, T.logo) * ih); R('w', x + 1, iy + Math.min(ih - 1, sl), 22, 1); }
        if (st === 2) S(SPR.catLogo, x + 9, iy + 3 - Math.round(hop(span(t, T.logo, T.logo + 160)) * 2), '#F5C542');
        if (st === 3 && ih >= 15) mini(x + 1, iy, t);
      }
    }
    R('g', x, y - 2, 24, 2); R('w', x, y - 2, 24, 1); R('G', x, y - 1, 24, 1);
    if (t >= T.press) R(t < T.scan ? 'w' : '#6BE675', x + 21, y - 1, 1, 1);   // 전원 LED
  }
  function mini(x, y, t) {
    var pop = t < T.page + 70;                                        // 켜지는 순간 한 번 밝게
    R(pop ? page.ink : page.bg, x, y, 22, 15);
    if (pop) return;
    R(page.sheet, x, y, 22, 2); R(page.accent, x + 1, y, 2, 1); R(page.ink, x + 4, y, 3, 1); R(page.line, x + 13, y, 5, 1); R(page.accent, x + 19, y, 2, 1);
    R(page.accent, x + 1, y + 3, 6, 1); R(page.ink, x + 1, y + 5, 7, 2); R(page.ink, x + 1, y + 8, 9, 1);
    R(page.accent, x + 1, y + 10, 4, 2); R(page.line, x + 6, y + 10, 4, 2);
    R(page.line, x + 12, y + 3, 9, 7); R(page.accent, x + 13, y + 4, 3, 3); R(page.ink, x + 17, y + 5, 3, 4);
    R(page.line, x + 1, y + 13, 20, 1);
  }
  function chair(ox, gy, dy) {
    var cx = ox + CH;
    shadow(cx - 11, 22, gy);
    R('M', cx - 1, gy - 5, 2, 4); R('M', cx - 9, gy - 1, 18, 1); R('M', cx - 10, gy, 3, 1); R('M', cx + 7, gy, 3, 1);
    R('M', cx - 11, gy - 7 + dy, 22, 2);
    R('m', cx - 9, gy - 17 + dy, 18, 10); R('m', cx - 10, gy - 16 + dy, 20, 8); R('M', cx - 7, gy - 13 + dy, 14, 1); R('#6B7686', cx - 9, gy - 17 + dy, 18, 1);
  }
  function walker(x, gy, frame, lean, lapDy) {
    var bob = frame >= 0 && frame % 2 === 0 ? 1 : 0;
    shadow(x - 1, 14, gy);
    S(frame < 0 ? SPR.legsStand : SPR.legs[frame], x, gy - 10);
    S(SPR.torso, x + lean, gy - 22 + bob);
    S(SPR.head, x + 1 + lean * 2, gy - 34 + bob);
    slab(x + 7 + lean, gy - 17 + bob + lapDy);
    S(SPR.armCarry, x + 3 + lean, gy - 21 + bob + lapDy);
  }
  function sitter(ox, gy, t) {
    var cx = ox + CH, p = span(t, T.turn, T.sit);
    var y = p < .45 ? -3 + 4 * (p / .45) : p < .7 ? 1 : 0;            // 내려앉고 한 칸 눌렸다 돌아온다
    var lift = t >= T.lidFrom && t < T.lid ? -1 : 0;                  // 뚜껑을 여는 동안 어깨가 올라간다
    var press = t >= T.press - 60 && t < T.press + 60 ? 1 : 0;
    R('k', cx - 5, gy - 1, 4, 1); R('k', cx + 2, gy - 1, 4, 1);       // 의자 밑 신발
    S(SPR.backBody, cx - 10, gy - 21 + y + lift);
    S(SPR.backHead, cx - 6, gy - 32 + y + lift + press);
    if (t >= T.lidFrom && t < T.press + 60) { R('y', cx + 10, gy - 19 + lift, 3, 2); R('s', cx + 13, gy - 19 + lift + press, 2, 2); }   // 노트북으로 뻗은 팔
    if (t >= T.page) { g.globalAlpha = .5; R(page.accent, cx + 5, gy - 30, 1, 5); R(page.accent, cx + 9, gy - 19, 1, 4); g.globalAlpha = 1; }
    return y;
  }

  function draw(t, Wl, Hl) {
    var ox = Math.floor(Wl / 2), gy = Math.floor(Hl * .58);
    g.clearRect(0, 0, Wl, Hl);
    R(BG, 0, 0, Wl, Hl);
    var thud = t >= T.thud && t < T.thud + 90 ? 1 : 0;                // 내려놓는 순간 책상이 한 칸 눌린다
    ground(ox, gy);
    desk(ox, gy, thud, t >= T.page);
    mug(ox, gy, t, thud);
    if (t >= T.thud) laptop(ox, gy, t, thud);
    cat(ox, gy, t, thud);

    var stopX = ox + LP - 12 - 7;                                     // 든 노트북이 놓일 자리 바로 위에 오는 위치
    var seatDy = 0;
    if (t < T.run) {
      var x = stopX - 110 * (1 - t / T.run);
      for (var d = 1; d <= 3; d++) { var born = d * 150; dust(stopX - 110 * (1 - born / T.run), gy, (t - born) / 260, -1); }
      walker(x, gy, Math.floor(t / 70) & 3, 1, 0);
    } else if (t < T.skid) {
      dust(stopX, gy, (t - T.run) / 240, -1);
      walker(stopX, gy, 0, -1, 0);                                    // 급정지: 뒤로 젖힌다
    } else if (t < T.thud) {
      dust(stopX, gy, (t - T.run) / 240, -1);
      var up = t < T.lift ? -4 * out(span(t, T.skid, T.lift)) : -4 + 6 * Math.pow(span(t, T.lift, T.thud), 2);   // 들어 올렸다가 내려놓는다
      walker(stopX, gy, -1, 0, up);
    } else if (t < T.turn) {
      dust(ox + LP - 12, gy - DH - 1, (t - T.thud) / 200, -1); dust(ox + LP + 12, gy - DH - 1, (t - T.thud) / 200, 1);
      S(SPR.legsStand, ox + CH - 5, gy - 10);
      S(SPR.turnBody, ox + CH - 8, gy - 23); S(SPR.backHead, ox + CH - 6, gy - 34);     // 돌아서는 한 장면
    } else {
      dust(ox + LP - 12, gy - DH - 1, (t - T.thud) / 200, -1); dust(ox + LP + 12, gy - DH - 1, (t - T.thud) / 200, 1);
      seatDy = sitter(ox, gy, t);
    }
    chair(ox, gy, seatDy > 0 ? 1 : 0);
    return { sx: ox + LP, sy: gy - DH - 2 - 19 + 2 + 7.5, sw: 22, sh: 15 };
  }

  var start = 0, raf = 0, done = false, wiping = false, guard = 0, blocked = [];
  var stopScroll = function (e) { e.preventDefault(); };
  function frame(now) {
    if (done || wiping) return;
    try {
      if (!start) start = now;
      var t = freeze ? +freeze[1] : now - start;
      var vw = window.innerWidth, vh = window.innerHeight, dpr = window.devicePixelRatio || 1;
      // 장면은 작게: 무대 200칸이 화면 폭의 절반 남짓. 배율은 기기 픽셀에 맞춘다(125%·150% 배율에서 칸 크기가 섞이지 않게)
      var k = Math.max(2, Math.min(5, Math.floor(Math.min(vw * .56 / 200, vh * .62 / 110))));
      if (vw < 520) k = 2;
      k = Math.max(1, Math.round(k * dpr)) / dpr;
      var Wl = Math.ceil(vw / k), Hl = Math.ceil(vh / k);
      if (canvas.width !== Wl || canvas.height !== Hl) { canvas.width = Wl; canvas.height = Hl; canvas.style.width = Wl * k + 'px'; canvas.style.height = Hl * k + 'px'; }
      var sc = draw(Math.min(t, T.zoom), Wl, Hl);
      var zp = Math.pow(span(t, T.zoomFrom, T.zoom), 2);
      var Sx = Math.max(vw / (sc.sw * k), vh / (sc.sh * k)) * 1.12, s = Math.pow(Sx, zp);
      var px = sc.sx * k, py = sc.sy * k, tx = px + (vw / 2 - px) * zp - s * px, ty = py + (vh / 2 - py) * zp - s * py;
      canvas.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      skip.style.opacity = String(1 - span(t, T.zoomFrom, T.zoomFrom + 200));
      if (freeze) return;
      if (t >= T.zoom) return wipe();
      raf = requestAnimationFrame(frame);
    } catch (e) { finish(); }
  }
  // 화면이 뷰포트를 채운 뒤: 저해상도 화면이 위에서부터 10단계로 걷히며 실제 페이지가 드러난다
  function wipe() {
    wiping = true;
    var steps = 10, i = 0, each = (T.wipe - T.zoom) / steps;
    var tick = function () {
      if (done) return;
      i++;
      wrap.style.clipPath = 'inset(' + (i * 100 / steps) + '% 0 0 0)';
      if (i >= steps) return finish();
      setTimeout(tick, each);
    };
    setTimeout(tick, each);
  }
  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf); clearTimeout(guard);
    wrap.remove(); skip.remove();
    for (var i = 0; i < blocked.length; i++) blocked[i].inert = false;
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('wheel', stopScroll, { passive: false });
    window.removeEventListener('touchmove', stopScroll, { passive: false });
  }
  function onKey(e) { if (e.key !== 'Tab' && e.key !== 'Shift') { e.preventDefault(); finish(); } }
  wrap.addEventListener('click', finish);
  skip.addEventListener('click', finish);
  window.addEventListener('keydown', onKey, true);
  // 스크롤바를 숨기지 않고 스크롤만 막는다(끝날 때 페이지가 옆으로 밀리지 않게)
  window.addEventListener('wheel', stopScroll, { passive: false });
  window.addEventListener('touchmove', stopScroll, { passive: false });
  window.addEventListener('resize', function () { if (freeze && !done) requestAnimationFrame(frame); });

  // 화면 속 축소판과 마지막 바탕은 실제 테마 색을 따른다(스타일시트가 온 뒤에 읽는다)
  function begin() {
    try {
      var cs = getComputedStyle(root), v = function (n, d) { return (cs.getPropertyValue(n) || '').trim() || d; };
      page = { bg: v('--bg', page.bg), sheet: v('--sheet', page.sheet), ink: v('--ink', page.ink), accent: v('--accent', page.accent), line: v('--line', page.line) };
      // 재생 중에는 덮개 뒤 본문으로 포커스가 가지 않게 한다
      for (var el = document.body.firstElementChild; el; el = el.nextElementSibling) if (el !== wrap && el !== skip && el.tagName !== 'SCRIPT') { el.inert = true; blocked.push(el); }
      if (!freeze) guard = setTimeout(finish, T.wipe + 1500);         // 어떤 이유로든 멈추면 걷어낸다
      raf = requestAnimationFrame(frame);
    } catch (e) { finish(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin); else begin();
})();

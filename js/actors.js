/*
  Fun page characters. The art is in images/sprites/plumber.png and hedgehog.png:
  48x48 frames, one row per animation in the order of ROWS below, frames left to right.
  Redraw the PNGs to change how they look; this file only controls how they move.
*/
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const CELL = 48, GRAVITY = 1900;
  const ROWS = {
    idle:    { row: 0, frames: 2, fps: 2 },
    walk:    { row: 1, frames: 4, fps: 8 },
    run:     { row: 2, frames: 4, fps: 14 },
    jump:    { row: 3, frames: 2, fps: 0 },
    crouch:  { row: 4, frames: 1, fps: 0 },
    special: { row: 5, frames: 4, fps: 16 },
    skid:    { row: 6, frames: 1, fps: 0 },
  };
  const CAST = [
    { name: 'plumber', sheet: 'images/sprites/plumber.png', walk: 70, run: 190, jump: 700, airAnim: 'jump',
      moves: { idle: 2, walk: 4, run: 3, crouch: 1, hop: 2, climb: 3 } },
    { name: 'hedgehog', sheet: 'images/sprites/hedgehog.png', walk: 45, run: 150, jump: 620, airAnim: 'special',
      moves: { idle: 3, walk: 4, run: 2, crouch: 2, roll: 2, climb: 2 } },
  ];

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (weights) => {
    let total = 0; for (const k in weights) total += weights[k];
    let r = Math.random() * total;
    for (const k in weights) { r -= weights[k]; if (r <= 0) return k; }
    return Object.keys(weights)[0];
  };
  const ground = () => window.innerHeight - 6;
  const navBottom = () => { const n = document.querySelector('nav'); return n ? n.getBoundingClientRect().bottom : 0; };

  function platforms() {
    const top = navBottom() + 56, bottom = ground() - 20, out = [];
    document.querySelectorAll('main .card, main .page-title, main .section-head h2').forEach(function (el) {
      const r = el.getBoundingClientRect();
      if (r.top > top && r.top < bottom && r.width > 60) out.push({ el: el, top: r.top, left: r.left, right: r.right });
    });
    return out;
  }

  function Actor(def, x) {
    this.def = def; this.x = x; this.y = ground(); this.vx = 0; this.vy = 0; this.dir = x < window.innerWidth / 2 ? 1 : -1;
    this.grounded = true; this.plat = null; this.state = 'idle'; this.timer = rand(0.5, 1.5); this.animT = 0; this.anim = 'idle';
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'actor actor-' + def.name; el.setAttribute('aria-label', 'Make the ' + def.name + ' do a trick');
    const sp = document.createElement('span'); sp.className = 'sprite'; sp.style.backgroundImage = 'url(' + def.sheet + ')';
    el.appendChild(sp); document.body.appendChild(el);
    this.el = el; this.sp = sp;
    el.addEventListener('click', () => this.trick());
  }

  Actor.prototype.set = function (state, time) { this.state = state; this.timer = time; };

  Actor.prototype.jump = function (vy, vx) {
    this.grounded = false; this.plat = null; this.vy = -vy; this.vx = vx;
  };

  Actor.prototype.trick = function () {
    if (!this.grounded) return;
    if (this.def.name === 'plumber') { this.jump(this.def.jump * 1.15, 60); this.set('flip', 9); }
    else { this.jump(this.def.jump * 1.1, 0); this.set('rollAfter', 9); }
  };

  Actor.prototype.choose = function () {
    const m = this.pickMove();
    const d = this.def;
    if (m === 'idle') { this.vx = 0; this.set('idle', rand(1, 2.5)); }
    else if (m === 'walk') { this.vx = d.walk; this.set('walk', rand(1.5, 4)); if (Math.random() < 0.3) this.dir *= -1; }
    else if (m === 'run') { this.vx = d.run; this.set('run', rand(0.8, 2)); }
    else if (m === 'crouch') { this.vx = 0; this.set('crouch', rand(0.6, 1.4)); }
    else if (m === 'hop') { this.jump(d.jump * 0.8, d.walk * 1.5); this.set('air', 9); }
    else if (m === 'roll') { this.vx = d.run * 1.7; this.set('roll', rand(0.8, 1.4)); }
    else if (m === 'climb') {
      const target = this.findPlatformAbove();
      if (target) {
        const cx = rand(target.left + 30, target.right - 30), dx = cx - (this.x + 24), dy = this.y - target.top;
        const vy = Math.sqrt(2 * GRAVITY * (dy + 40));
        const t = (vy + Math.sqrt(vy * vy - 2 * GRAVITY * dy)) / GRAVITY;
        this.dir = dx >= 0 ? 1 : -1;
        this.jump(vy, Math.abs(dx) / t); this.set('air', 9);
      } else { this.vx = d.walk; this.set('walk', rand(1, 2)); }
    }
  };

  Actor.prototype.pickMove = function () { return pick(this.def.moves); };

  Actor.prototype.findPlatformAbove = function () {
    const cands = platforms().filter(p => p.top < this.y - 30 && p.top > this.y - 360 && p.el !== (this.plat && this.plat.el) &&
      Math.abs((p.left + p.right) / 2 - (this.x + 24)) < 460);
    return cands.length ? cands[Math.floor(Math.random() * cands.length)] : null;
  };

  Actor.prototype.update = function (dt) {
    const W = window.innerWidth, feet = this.x + 24;
    this.timer -= dt; this.animT += dt;

    if (this.grounded) {
      if (this.state === 'skid') { this.vx = Math.max(0, this.vx - 600 * dt); }
      if (this.timer <= 0) {
        if (this.state === 'skid') { this.dir *= -1; }
        this.choose();
      }
      if (this.plat) {
        const r = this.plat.el.getBoundingClientRect();
        const lost = r.top < navBottom() + 40 || r.top > ground() - 10;
        if (lost || feet < r.left - 6 || feet > r.right + 6) { this.grounded = false; this.plat = null; this.vy = 0; }
        else {
          this.y = r.top;
          const nearEdge = (this.dir > 0 && r.right - feet < 14) || (this.dir < 0 && feet - r.left < 14);
          if (nearEdge && (this.state === 'walk' || this.state === 'idle') && Math.random() < 0.02) this.set('skid', 0.35);
        }
      } else { this.y = ground(); }
    } else {
      const prev = this.y;
      this.vy += GRAVITY * dt; this.y += this.vy * dt;
      if (this.vy > 0) {
        const landing = platforms().find(p => prev <= p.top + 2 && this.y >= p.top && feet >= p.left && feet <= p.right);
        if (landing) { this.land(landing.top, landing); }
        else if (this.y >= ground()) { this.land(ground(), null); }
      }
    }

    this.x += this.vx * this.dir * dt;
    if (this.x < 0) { this.x = 0; this.dir = 1; }
    if (this.x > W - CELL) { this.x = W - CELL; this.dir = -1; }
    this.render();
  };

  Actor.prototype.land = function (y, plat) {
    this.y = y; this.vy = 0; this.grounded = true; this.plat = plat;
    if (this.state === 'rollAfter') { this.vx = this.def.run * 1.7; this.set('roll', 1); return; }
    if (this.state === 'air' || this.state === 'flip') { this.vx = 0; this.set(Math.random() < 0.4 ? 'crouch' : 'idle', rand(0.3, 1)); }
  };

  Actor.prototype.render = function () {
    let a;
    if (!this.grounded) {
      if (this.state === 'flip' || this.state === 'rollAfter') a = 'special';
      else a = this.def.airAnim;
    } else if (this.state === 'roll') a = 'special';
    else if (this.state === 'run' || this.state === 'walk' || this.state === 'idle' || this.state === 'crouch' || this.state === 'skid') a = this.state;
    else a = 'idle';
    if (a !== this.anim) { this.anim = a; this.animT = 0; }
    const R = ROWS[a];
    let frame = R.fps ? Math.floor(this.animT * R.fps) % R.frames : 0;
    if (a === 'jump') frame = this.vy < 0 ? 0 : 1;
    this.sp.style.backgroundPosition = (-frame * CELL) + 'px ' + (-R.row * CELL) + 'px';
    this.el.style.transform = 'translate(' + Math.round(this.x) + 'px,' + Math.round(this.y - CELL) + 'px)';
    this.el.classList.toggle('flip', this.dir < 0);
  };

  const actors = CAST.map((def, i) => new Actor(def, i === 0 ? 40 : window.innerWidth - 120));
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    actors.forEach(a => a.update(dt));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

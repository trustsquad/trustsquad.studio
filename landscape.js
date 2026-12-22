// Adapted from Algorave's SynthwaveBackground for a static page.
function startLandscape() {
  const element = document.querySelector('#landscape');
  const hero = document.querySelector('.hero');
  const tagline = hero.querySelector('p');
  const toggle = document.querySelector('#motion');
  const ctx = element?.getContext('2d', { alpha: false });
  if (!element || !ctx) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let horizon, radius;
  let width = 0, height = 0, frame = 0, time = 0, previous = 0;
  let seed = 1984;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const stars = Array.from({ length: 100 }, () => [random(), random() * .48, random(), random()]);
  const draw = () => {
    const w = width, h = height, floor = Math.max(1, h - horizon);
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#080512'); sky.addColorStop(.65, '#190c32'); sky.addColorStop(1, '#482548');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    for (const [x, y, size, phase] of stars) {
      ctx.fillStyle = `rgba(218,205,255,${.15 + size * .2 + .035 * Math.sin(time * Math.PI / 16 + phase * Math.PI * 2)})`;
      ctx.beginPath(); ctx.arc(x * w, y * h, .4 + size * .65, 0, Math.PI * 2); ctx.fill();
    }
    const sunY = horizon - radius * 1.12;
    const glow = ctx.createRadialGradient(w / 2, sunY, radius * .6, w / 2, sunY, radius * 2.5);
    glow.addColorStop(0, `rgba(247,69,173,${.12 + .008 * Math.sin(time * Math.PI / 16)})`); glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, horizon);
    ctx.save(); ctx.beginPath(); ctx.arc(w / 2, sunY, radius, 0, Math.PI * 2); ctx.clip();
    const sun = ctx.createLinearGradient(0, sunY - radius, 0, sunY + radius);
    sun.addColorStop(0, '#ffd597'); sun.addColorStop(.45, '#f29169'); sun.addColorStop(1, '#cc488b');
    ctx.fillStyle = sun; ctx.fillRect(w / 2 - radius, sunY - radius, radius * 2, radius);
    for (let i = 0; i < 7; i++) {
      const y = sunY + i * radius / 7;
      ctx.fillRect(w / 2 - radius, y, radius * 2, radius / 7 * (1 - (i + 1) * .105));
    }
    ctx.restore();
    ctx.fillStyle = '#0c0718'; ctx.fillRect(0, horizon, w, floor);
    ctx.lineWidth = .8;
    const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const grid = ctx.createLinearGradient(0, horizon, 0, h);
    grid.addColorStop(0, '#654273'); grid.addColorStop(.25, '#754f79'); grid.addColorStop(1, '#502466');
    ctx.strokeStyle = grid;
    // One shared world-space speed keeps the grid and terrain travelling together.
    const focal = Math.min(w * .6, h * .7), eyeHeight = 1.25;
    const travel = time * .38, far = 84, segment = 3;
    const project = (x, y, depth) =>
      [w / 2 + x * focal / depth, horizon + (eyeHeight - y) * focal / depth];
    for (let x = -36; x <= 36; x++) {
      const bottom = project(x, 0, eyeHeight * focal / floor);
      line(w / 2, horizon, ...bottom);
    }
    for (let row = Math.floor(travel) + 1; row <= travel + far; row++) {
      const depth = row - travel, y = project(0, 0, depth)[1];
      if (y > h) continue;
      ctx.globalAlpha = Math.min(1, (far - depth) / 18);
      line(0, y, w, y);
    }
    ctx.globalAlpha = 1;
    // Heights depend on world coordinates, never on the frame. New terrain
    // emerges through distant haze; passed terrain falls outside the viewport.
    // Only a fixed window is drawn, so the endless landscape cannot accumulate.
    const noise = (row, column, side) => {
      let hash = Math.imul(row + 1984, 374761393) ^ Math.imul(column + side * 17, 668265263);
      hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
      return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
    };
    const columns = [3.8, 6, 9, 13, 19, 28, 42];
    const vertex = (row, column, side) => {
      const elevation = column === 0 ? 0 : .6 + noise(row, column, side) * (column < 3 ? 2.5 : 4);
      return project(side * columns[column], elevation, Math.max(.12, row * segment - travel));
    };
    const triangle = (a, b, c, tone, haze) => {
      // Skip offscreen triangles rather than sending huge near-plane paths.
      if ([a, b, c].every(p => p[0] < -2) || [a, b, c].every(p => p[0] > w + 2)) return;
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.closePath();
      ctx.fillStyle = tone > .5 ? '#100b20' : '#0c0918'; ctx.fill();
      ctx.strokeStyle = tone > .5 ? `rgba(159,53,129,${haze * .65})` : `rgba(67,95,190,${haze * .65})`;
      ctx.lineWidth = .75; ctx.stroke();
    };
    for (let row = Math.floor((travel + far) / segment); row >= Math.floor(travel / segment); row--) {
      const depth = row * segment - travel;
      const haze = Math.max(0, Math.min(1, (far - depth) / 24));
      ctx.globalAlpha = haze;
      for (const side of [-1, 1]) {
        for (let column = columns.length - 2; column >= 0; column--) {
          const a = vertex(row, column, side), b = vertex(row + 1, column, side);
          const c = vertex(row + 1, column + 1, side), d = vertex(row, column + 1, side);
          const tone = noise(row, column, side);
          triangle(a, b, c, tone, haze); triangle(a, c, d, 1 - tone, haze);
        }
        // Occasional palms share the terrain's motion and stay at the edges.
        if (row % 4 === 0 && depth > .5) {
          const [px, base] = project(side * 5.2, 0, depth);
          const scale = focal / depth, top = base - scale * 1.5;
          const edge = Math.max(0, Math.min(1, (Math.abs(px - w / 2) / w - .34) * 10));
          if (edge > 0 && px > -50 && px < w + 50) {
            ctx.globalAlpha = haze * edge; ctx.strokeStyle = '#070710'; ctx.lineWidth = Math.max(1, scale * .035);
            ctx.beginPath(); ctx.moveTo(px - scale * .08, base); ctx.quadraticCurveTo(px + scale * .12, top + scale * .4, px, top); ctx.stroke();
            for (let leaf = 0; leaf < 7; leaf++) {
              const angle = -Math.PI + leaf * Math.PI / 6, length = scale * .6;
              ctx.beginPath(); ctx.moveTo(px, top);
              ctx.quadraticCurveTo(px + Math.cos(angle) * length * .65, top + Math.sin(angle) * length * .6 - scale * .08,
                px + Math.cos(angle) * length, top + scale * .12 + Math.sin(angle) * length * .4); ctx.stroke();
            }
            ctx.globalAlpha = haze;
          }
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(5,5,12,.38)'; ctx.fillRect(0, 0, w, h);
    const shade = ctx.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, Math.max(w, h) * .7);
    shade.addColorStop(0, 'rgba(5,5,12,.32)'); shade.addColorStop(.45, 'rgba(5,5,12,.12)'); shade.addColorStop(1, 'rgba(0,0,5,.72)');
    ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);
  };
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    horizon = hero.offsetTop + hero.offsetHeight - 55;
    const space = horizon - tagline.offsetTop - tagline.offsetHeight;
    radius = Math.max(12, Math.min(width * .14, space / 2.6, 110));
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    element.width = Math.round(width * ratio); element.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); draw();
  };
  const animate = (stamp) => {
    if (stamp - previous >= 1000 / 30) {
      time += previous ? Math.min((stamp - previous) / 1000, .1) : 0;
      previous = stamp; draw();
    }
    frame = requestAnimationFrame(animate);
  };
  let paused = motion.matches;
  function update() {
    cancelAnimationFrame(frame);
    previous = 0;
    toggle.title = paused ? 'Animate background' : 'Pause background';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.querySelector('path').setAttribute('d', paused ? 'M6 4v16l13-8z' : 'M8 5v14m8-14v14');
    if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
  }
  toggle.onclick = () => { paused = !paused; update(); };
  motion.addEventListener('change', () => { paused = motion.matches; update(); });
  document.addEventListener('visibilitychange', update);
  window.addEventListener('resize', resize);
  document.fonts.ready.then(resize);
  resize();
  update();
}
startLandscape();

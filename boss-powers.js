/* Poderes exclusivos de los jefes. La simulación online sigue siendo del anfitrión. */
(function () {
  function launch(enemy, t) {
    const kind = AldoriaRules.bossKind(enemy), profile = AldoriaRules.profiles[kind];
    const target = P.filter(p => p.alive && t >= (p.invis || 0)).reduce((nearest, p) => !nearest || Math.hypot(p.x - enemy.x, p.y - enemy.y) < Math.hypot(nearest.x - enemy.x, nearest.y - enemy.y) ? p : nearest, null);
    if (!target) return;
    const angle = Math.atan2(target.y - enemy.y, target.x - enemy.x), enraged = enemy.hp < enemy.max * .5;
    AldoriaRules.volley(kind, angle, enraged).forEach(v => {
      shot(enemy.x, enemy.y, v.vx, v.vy, v.damage, 200, 'e', kind === 'dragon' ? 10 : 7, 0);
      Object.assign(B[B.length - 1], { sty: v.style, t0: t, bossKind: kind });
    });
    enemy.sh = t + profile.interval * (enraged ? .75 : 1);
    enemy.casts = (enemy.casts || 0) + 1;
    FX.push({ x: enemy.x, y: enemy.y - enemy.r - 24, tx: profile.name, c: enemy.d.glow || '#eac787', t: 0, l: 55 });
    if (kind === 'wolf' && enemy.casts % 2 === 0) {
      enemy.rushUntil = t + 650;
      enemy.rushX = Math.cos(angle) * 3;
      enemy.rushY = Math.sin(angle) * 3;
    }
  }
  const previousUpdate = update;
  update = function (dt) {
    if (state === 'play' && !PAUSED && NET.role !== 'guest') {
      const t = now();
      E.forEach(enemy => {
        if (!enemy.vil && !enemy.wiz) return;
        enemy.bossPower = true;
        if (t >= (enemy.fr || 0) && t > enemy.sh) launch(enemy, t);
        if (t < (enemy.rushUntil || 0) && t >= (enemy.fr || 0)) {
          enemy.x += enemy.rushX * dt / 16.67;
          enemy.y += enemy.rushY * dt / 16.67;
          rocks(enemy);
        }
      });
      B.forEach(b => {
        if (!b.bossKind) return;
        const nx = b.x + b.vx * dt / 16.67, ny = b.y + b.vy * dt / 16.67;
        P.forEach(p => {
          if (!p.alive || Math.hypot(p.x - nx, p.y - ny) >= p.r + b.r || iva(p, t) < 1) return;
          if (b.bossKind === 'spider') p.webUntil = t + 1400;
          if (b.bossKind === 'wolf') p.chillUntil = t + 1000;
          if (b.bossKind === 'scorpion') { p.poisonUntil = t + 2500; p.poisonNext = t + 600; }
        });
      });
      P.forEach(p => {
        if (p.alive && t < (p.poisonUntil || 0) && t > (p.poisonNext || 0)) { hurt(p, 4); p.poisonNext = t + 700; }
      });
    }
    previousUpdate(dt);
    if (state === 'play' && !PAUSED && NET.role !== 'guest') {
      const t = now(), k = dt / 16.67;
      P.forEach(p => {
        if (!p.alive || t < p.dash) return;
        const slow = t < (p.webUntil || 0) ? .55 : t < (p.chillUntil || 0) ? .3 : 0;
        if (slow) { p.x -= (p.vx || 0) * k * slow; p.y -= (p.vy || 0) * k * slow; rocks(p); }
      });
    }
  };
})();

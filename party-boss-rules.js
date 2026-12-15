/* Reglas compartidas por el juego y sus pruebas, sin modificar héroes. */
(function () {
  const profiles = {
    spider: { name: 'Red de la Reina', style: 'web', count: 8, speed: 2.5, damage: 12, interval: 2200, spread: Math.PI * 2 },
    scorpion: { name: 'Aguijones venenosos', style: 'sting', count: 3, speed: 5, damage: 18, interval: 1800, spread: .5 },
    wolf: { name: 'Ventisca del Alfa', style: 'ice', count: 5, speed: 4, damage: 14, interval: 2000, spread: 1.1 },
    dragon: { name: 'Aliento de ceniza', style: 'fire', count: 7, speed: 3.5, damage: 17, interval: 2400, spread: 1.4 },
    wizard: { name: 'Espiral oscura', style: 'wiz', count: 12, speed: 3, damage: 15, interval: 1900, spread: Math.PI * 2 }
  };
  function validPick(value, count) { return Number.isInteger(value) && value >= 0 && value < count; }
  function randomOtherPick(count, chosen, random = Math.random) {
    if (!Number.isInteger(count) || count < 2 || !validPick(chosen, count)) throw new RangeError('Se necesitan dos personajes y una elección válida');
    const candidate = Math.floor(random() * (count - 1));
    return candidate >= chosen ? candidate + 1 : candidate;
  }
  function bossKind(enemy) {
    if (enemy.wiz) return 'wizard';
    const symbol = enemy.d.em || enemy.d.e || '';
    return symbol.includes('🕷') ? 'spider' : symbol.includes('🦂') ? 'scorpion' : symbol.includes('🐺') ? 'wolf' : symbol.includes('🐲') ? 'dragon' : 'wizard';
  }
  function volley(kind, angle, enraged) {
    const profile = profiles[kind] || profiles.wizard;
    return Array.from({ length: profile.count }, (_, i) => {
      const offset = profile.spread === Math.PI * 2 ? i * profile.spread / profile.count : (i / (profile.count - 1) - .5) * profile.spread;
      const speed = profile.speed * (enraged ? 1.2 : 1);
      return { vx: Math.cos(angle + offset) * speed, vy: Math.sin(angle + offset) * speed, damage: profile.damage, style: profile.style };
    });
  }
  globalThis.AldoriaRules = { profiles, validPick, randomOtherPick, bossKind, volley };
})();

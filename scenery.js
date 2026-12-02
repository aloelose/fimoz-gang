const environmentAtlases = ['broadcast', 'network', 'show', 'forge'].map(name => {
  const image = new Image();
  image.src = 'scenery-' + name + '.jpg';
  return image;
});
const roomLighting = [
  ['#432937', '#f1b174'], ['#272943', '#c4a4ef'], ['#25363d', '#a8e8d5'],
  ['#243844', '#94d6ef'], ['#342746', '#ecb3ed'], ['#303d3b', '#a2dbc6'], ['#482c32', '#ffc083'],
];
const prefersQuietMotion = matchMedia('(prefers-reduced-motion: reduce)');
let arenaSparks = [];

function paintEnvironment(chapter, width, camera = 0) {
  const atlas = environmentAtlases[Math.floor(chapter / 2)];
  const row = chapter % 2;
  if (!atlas?.complete || !atlas.naturalWidth) return false;
  const sourceHeight = Math.floor(atlas.naturalHeight / 2);
  const expandedWidth = 480 + (width - 480) * .32;
  const start = camera * .68;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const sourceWidth = Math.min(atlas.naturalWidth, (sourceHeight - 8) * expandedWidth / 226 * 1.57);
  const leftover = atlas.naturalWidth - sourceWidth;
  const sourceX = chapter === 6 ? leftover * .78 : leftover * .50;
  ctx.drawImage(atlas, sourceX, row * sourceHeight + 4, sourceWidth, sourceHeight - 8,
    start, 0, expandedWidth, 226);
  ctx.restore();
  const tint = ctx.createLinearGradient(0, 0, 0, 225);
  tint.addColorStop(0, '#100b1a65');
  tint.addColorStop(.28, '#100b1a26');
  tint.addColorStop(.72, '#140d2082');
  tint.addColorStop(1, '#160f21e8');
  ctx.fillStyle = tint;
  ctx.fillRect(start, 0, expandedWidth, 225);
  return true;
}

function paintArenaBackdrop(chapter, width) {
  if (!paintEnvironment(chapter, width, cameraX)) cave(chapter, width);
  const [stone, glow] = roomLighting[chapter];
  const floorFade = ctx.createLinearGradient(0, floor, 0, 270);
  floorFade.addColorStop(0, stone);
  floorFade.addColorStop(1, '#171222');
  ctx.fillStyle = floorFade;
  ctx.fillRect(0, floor, width, 49);
  rect(0, floor, width, 2, '#c0a08a');
  rect(0, floor + 2, width, 3, stone);
  for (let x = 0; x < width; x += 38) {
    rect(x, floor + 10, 34, 1, '#d7b6a51f');
    rect(x + 33, floor + 11, 1, 10, '#120b1869');
    rect(x + (x % 11), floor + 22 + x % 13, 9 + x % 23, 1, '#c0a89f35');
  }
  ctx.save();
  ctx.globalAlpha = .33;
  paintRoomIdentity(chapter, width);
  ctx.restore();

  if (!prefersQuietMotion.matches) {
    ctx.fillStyle = glow;
    for (let i = 0; i < 30; i++) {
      const x = (30 + i * 139 + dialogueTime * (2 + i % 4)) % width;
      if (x < cameraX - 10 || x > cameraX + 490) continue;
      const y = 31 + (i * 43) % 161 + Math.sin(dialogueTime * .6 + i) * 5;
      ctx.globalAlpha = (.19 + Math.sin(dialogueTime + i * .77) * .11);
      ctx.fillRect(Math.round(x), Math.round(y), i % 7 === 0 ? 2 : 1, 1);
    }
    ctx.globalAlpha = 1;
  }
}
function paintPlatform(x, y, width, chapter) {
  const [stone, glow] = roomLighting[chapter];
  rect(x + 3, y + 6, width - 6, 6, '#15101edd');
  rect(x, y, width, 7, stone);
  rect(x, y, width, 2, glow);
  rect(x + 1, y + 3, width - 2, 1, '#0908105c');
  for (let segment = 9; segment < width - 4; segment += 16) {
    rect(x + segment, y + 2, 1, 5, '#14101b86');
    rect(x + segment + 3, y + 4, 3, 1, '#fff3d52c');
  }
}
function paintGate(width, open) {
  const x = width - 22;
  const light = open ? '#a7e6bf' : '#9d647c';
  rect(x - 6, floor - 64, 28, 64, '#171522');
  rect(x - 6, floor - 64, 28, 3, light);
  rect(x - 6, floor - 61, 3, 61, '#7b6f82');
  rect(x + 18, floor - 61, 4, 61, '#50455c');
  rect(x - 1, floor - 58, 17, 58, open ? '#294940' : '#37283c');
  for (let y = floor - 53; y < floor; y += 8) rect(x + 1, y, 13, 1, open ? '#82c7a443' : '#92648154');
  if (open) {
    ctx.fillStyle = '#a7e6bf';
    ctx.beginPath();
    ctx.moveTo(x + 4, floor - 37); ctx.lineTo(x + 12, floor - 31);
    ctx.lineTo(x + 4, floor - 25); ctx.closePath(); ctx.fill();
  }
}
function paintAnchor(point, active) {
  const color = active ? '#f5d992' : '#9c92a9';
  const size = active ? 5 : 4;
  ctx.save();
  ctx.translate(Math.round(point.x), Math.round(point.y));
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#080711';
  ctx.fillRect(-size, -size, size * 2, size * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = active ? 1.65 : 1;
  if (active) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 7;
  }
  ctx.strokeRect(-size, -size, size * 2, size * 2);
  ctx.restore();
}
function combatBurst(x, y, color, count) {
  if (prefersQuietMotion.matches) count = Math.min(count, 3);
  for (let i = 0; i < count; i++) {
    const angle = i * 2.399 + dialogueTime;
    const speed = 26 + (i * 37) % 83;
    arenaSparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, time: .25 + i % 3 * .04, color });
  }
}
function tickArenaSparks(dt) {
  arenaSparks = arenaSparks.filter(particle => {
    particle.time -= dt;
    if (particle.time <= 0) return false;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 120 * dt;
    return true;
  });
}
function paintArenaSparks() {
  ctx.save();
  for (const particle of arenaSparks) {
    ctx.globalAlpha = Math.min(1, particle.time * 4);
    rect(particle.x, particle.y, 1.5, 1.5, particle.color);
  }
  ctx.restore();
}
function paintFootlight(x, y, injured = false) {
  if (y > floor + 8) return;
  ctx.save();
  ctx.translate(x, y + 1);
  ctx.scale(1, .30);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 19);
  glow.addColorStop(0, injured ? '#f39b743a' : '#ffd28b37');
  glow.addColorStop(1, '#ffd28b00');
  ctx.fillStyle = glow;
  ctx.fillRect(-19, -19, 38, 38);
  ctx.restore();
}
function healingHint(holding) {
  const healControl = usesTouchControls() ? 'значок с сердцем' : 'S';
  if (player.hp >= maxPlayerHealth) return holding ? 'Здоровье полное' : '';
  if (player.heal) return 'Лечение · продолжай удерживать ' + healControl;
  if (player.charge >= healChargeCost) return 'Лечение готово · остановись на земле и удерживай ' + healControl;
  if (holding || player.charge > 0) return 'Лечение ' + player.charge + '/' + healChargeCost + ' · попадания в ближнем бою';
  return '';
}
function updateArenaHint() {
  const hint = byId('hint');
  if (usesTouchControls()) {
    const charge = String(player.charge);
    if (touchHealButton.dataset.charge !== charge) {
      touchHealButton.dataset.charge = charge;
      touchHealButton.setAttribute('aria-label', 'Лечение, заряд ' + charge + ' из ' + healChargeCost);
    }
  }
  const holdingHeal = holdingHealInput();
  const healMessage = !gatesOpen || holdingHeal ? healingHint(holdingHeal) : '';
  const message = bossIntroPending() ? 'Подойди к боссу' : healMessage || (gatesOpen ? 'Выход справа' :
    !usesTouchControls() && combatTime < 9 ? 'A/D · движение    W · прыжок    ЛКМ · удар    ПКМ · выстрел    Колёсико · крюк' : '');
  if (hint.textContent !== message) hint.textContent = message;
  hint.hidden = !message;
}


function paintDormBackdrop() {
  const atlas = environmentAtlases[3];
  if (!atlas.complete || !atlas.naturalWidth) return false;
  const xRatio = atlas.naturalWidth / 2172;
  const yRatio = atlas.naturalHeight / 724;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(atlas, 809 * xRatio, 366 * yRatio, 1358 * xRatio, 354 * yRatio, 0, 0, 480, 270);
  ctx.restore();
  const shade = ctx.createRadialGradient(244, 139, 38, 244, 139, 272);
  shade.addColorStop(0, '#18132116');
  shade.addColorStop(1, '#140f20ad');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 480, 270);
  return true;
}

function paintDormFurniture(x, y, width, height, table) {
  const atlas = environmentAtlases[3];
  if (!atlas.complete || !atlas.naturalWidth) return false;
  const xRatio = atlas.naturalWidth / 2172;
  const yRatio = atlas.naturalHeight / 724;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / 100, height / 100);
  ctx.beginPath();
  const edge = table
    ? [[2,2],[96,3],[99,16],[92,22],[91,99],[84,99],[81,26],[18,26],[15,99],[9,99],[7,22],[0,16]]
    : [[4,21],[9,5],[79,2],[89,10],[91,28],[98,35],[96,96],[7,97],[2,75],[0,35]];
  edge.forEach(([px,py], i) => i ? ctx.lineTo(px,py) : ctx.moveTo(px,py));
  ctx.closePath();
  ctx.clip();
  const [sx,sy,sw,sh] = table ? [815,605,211,70] : [392,521,417,137];
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(atlas, sx * xRatio, sy * yRatio, sw * xRatio, sh * yRatio, 0, 0, 100, 100);
  rect(0, 0, 100, 100, '#3c29302b');
  ctx.restore();
  return true;
}

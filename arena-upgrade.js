const phaseDetails = [
  { title: 'Пиротехник', move: 'spray', time: .82, color: '#f7975b', file: 'almas-fire-v2.png', lines: ['Искра, кадр, огонь! Искра, кадр, огонь!', 'Теперь каждый кадр будет гореть. Смотри внимательно, Игорь.'] },
  { title: 'Хмель из Главпивторга', move: 'hops', time: .72, color: '#c6e878', file: 'zagir-hops.png', lines: ['Слышишь, как шипит? Это не сэмпл.', 'Хмель из Главпивторга. Сейчас он возьмёт весь зал.'] },
  { title: 'Калина', move: 'kalina', time: .90, color: '#97d5da', file: 'danil-kalina.png', lines: ['Всё зависло. Поднимаю резервную сборку.', 'Калина в проде. Сначала разбирайся с ней.'] },
  { title: 'Водная форма', move: 'surge', time: .78, color: '#7de1ef', file: 'artem-water-v2.png', lines: ['Они опять зовут меня на линию. Слышишь воду?', 'Теперь я сам решаю, куда пойдёт волна.'] },
  { title: 'Ганджуба', move: 'laugh', time: .92, color: '#d9a1f0', file: 'denis-laugh.png', lines: ['Ты не оставил мне выбора. Придётся использовать сверхопасную технику.', 'ГАНДЖУУУБААА, Я ПРИЗЫВАЮ ТЕБЯ!'] },
  { title: 'Борец', move: 'wrestlerSprint', time: .48, color: '#a3e6ba', file: 'muhammad-wrestler.png', lines: ['Ковёр помнит тех, кто встал после падения. И я ещё стою.', 'Сейчас ты услышишь свисток. Вот только для тебя он будет последним.'] },
  { title: 'Рыжий демон', color: '#ffc28c', lines: ['Игорь, отойди. Шов прогорел. Я больше не держу пламя.', 'Теперь кузница дышит за меня. Слышишь гудок? Это идёт Аврора.'] },
].map(phase => {
  if (!phase.file) return phase;
  const atlas = new Image();
  atlas.src = phase.file;
  return { ...phase, atlas };
});
const remixLength = 6.15;
const phaseCell = { width: 512, height: 512, feet: 480, columns: 3 };
const hopRainRadius = 22;
const hopRainWarningTime = .92;

function zagirHopGuard(b) {
  return b.move === 'hopRain' && (b.phase === 'warn' || b.phase === 'remixAttack');
}

function startRemixPhase(b) {
  if (!phaseDetails[room] || b.hp > b.max / 2 || !b.hp || b.remixed) return;
  b.remixed = true;
  b.phase = 'remixTransform';
  b.timer = remixLength;
  b.spokenCue = -1;
  hazards = [];
  shots = [];
  tone(90, 0, .35, .038, 'triangle');
  tone(146, .25, .48, .045, 'sine');
}
function beginRemixWarning(b) {
  if (!b.remixed || room === 6) return false;
  const phase = phaseDetails[room];
  if (room === 2 && !b.car?.hp) return false;
  b.move = phase.move;
  b.dir = Math.sign(player.x - b.x) || 1;
  b.column = Math.max(50, Math.min(arena.width - 80, player.x));
  b.phase = 'warn';
  b.timer = phase.time;
  if (room === 1 && Math.abs(player.x + 8 - (b.x + 17)) >= 115) {
    b.move = 'hopRain';
    b.column = Math.round(player.x + 8);
    b.timer = hopRainWarningTime;
  }
  if (room === 4) markDebris(b, false);
  if (room === 5) {
    b.move = b.turn % 3 === 2 ? 'wrestlerSuper' : phase.move;
    b.timer = b.move === 'wrestlerSuper' ? .74 : phase.time;
    b.column = rushTarget(b);
    if (b.move === 'wrestlerSuper') tone(135, 0, .22, .050, 'sawtooth');
  }
  if (b.car?.hp) b.car.dir = Math.sign(player.x - b.car.x - 29) || 1;
  tone(224, 0, .15, .026, 'triangle');
  return true;
}
function releaseRemixAttack(b) {
  if (b.move !== phaseDetails[room]?.move && b.move !== 'hopRain' && b.move !== 'wrestlerSuper') return false;
  if (b.move === 'laugh') {
    dropDebris(b);
    b.phase = 'laughEncore';
    b.timer = .79;
    markDebris(b, true);
    laughSound();
    return true;
  }
  if (b.move === 'wrestlerSprint' || b.move === 'wrestlerSuper') {
    b.phase = 'remixAttack';
    b.timer = b.move === 'wrestlerSuper' ? .53 : .37;
    b.rushPass = 0;
    tone(99, 0, .19, .053, 'triangle');
    return true;
  }
  if (b.move === 'spray') {
    for (const [speed, rise] of [[255,-28],[220,5],[188,39],[155,64]]) {
      hazard(b.x + 17, b.y + 13, b.dir * speed, rise, 15, 10, '#a7cc59', 2.4);
    }
  } else if (b.move === 'hops') {
    for (const vy of [-60, 0, 40]) {
      const cone = hazard(b.x + 18, b.y + 15, b.dir * 201, vy, 13, 13, '#d7fa79', 2.7);
      cone.isHop = true;
    }
  } else if (b.move === 'hopRain') {
    for (const offset of [-15, 0, 15]) {
      const cone = hazard(b.column + offset - 7, offset === 0 ? 23 : 8, 0, 309, 14, 17, '#d7fa79', .73);
      cone.isHop = true;
    }
  } else if (b.move === 'surge') {
    for (const dir of [-1, 1]) {
      hazard(b.x + 17, floor - 32, dir * 223, 0, 29, 32, '#82dcf1b3', 2.8);
    }
    hazard(b.column, 63, 0, 215, 22, 32, '#a4f5ffc2', .71);
  }
  b.phase = 'remixAttack';
  b.timer = b.move === 'kalina' ? .63 : b.move === 'hopRain' ? .62 : .39;
  tone(102, 0, .21, .049, 'triangle');
  return true;
}
function markDebris(b, encore) {
  const x = Math.max(50, Math.min(arena.width - 50, Math.round(player.x + 8)));
  const offsets = encore ? [-122, -37, 49, 128] : [-83, 0, 83];
  b.decoys = offsets.map(offset => x + offset).filter(lane => lane >= 20 && lane < arena.width - 20);
}
function dropDebris(b) {
  for (const [i, x] of b.decoys.entries()) {
    const size = i % 2 ? 22 : 29;
    const rubble = hazard(x - size / 2, 26 + (i % 3) * 12, 0, 295 + i * 19, size, size - 5, '#ab93b7', .76);
    rubble.isRubble = true;
  }
  tone(57, 0, .25, .055, 'triangle');
}
function laughSound() {
  for (let i = 0; i < 7; i++) tone(143 + ((i * 43) % 70), i * .079, .064, .052, 'triangle');
}
function rushTarget(b) {
  b.dir = Math.sign(player.x - b.x) || 1;
  return Math.max(9, Math.min(arena.width - 46, b.x + b.dir * (b.move === 'wrestlerSuper' ? 350 : 235)));
}
function updateRemixPhase(b, dt) {
  if (b.phase === 'remixTransform') {
    const t = remixLength - b.timer;
    const cue = t >= 3.55 ? 1 : t >= .65 ? 0 : -1;
    if (cue > b.spokenCue) {
      b.spokenCue = cue;
      const count = cue === 0 && room === 0 ? 8 : 5;
      for (let i = 0; i < count; i++) tone(104 + (i * 43 + room * 29) % 70, i * .085, .06, .034, 'triangle');
    }
    if (room === 4 && t >= 4.65 && !b.sceneLaugh) {
      b.sceneLaugh = true;
      laughSound();
    }
    if (b.timer <= 0) {
      b.y = floor - 37;
      if (room === 6) b.demon = true;
      if (room === 2) b.car = { x: Math.max(13, b.x - 93), hp: 6, max: 6, dir: -1 };
      b.phase = 'rest';
      b.timer = .40;
      updateHud();
    }
    return true;
  }
  if (b.phase === 'laughEncore') {
    if (b.timer <= 0) {
      dropDebris(b);
      laughSound();
      b.phase = 'remixAttack';
      b.timer = .52;
    }
    return true;
  }
  if (b.phase === 'rushReset') {
    if (b.timer <= 0) {
      b.phase = 'remixAttack';
      b.timer = .37;
    }
    return true;
  }
  if (b.phase !== 'remixAttack') return false;
  if (b.timer <= 0 && b.move === 'wrestlerSprint' && !b.rushPass) {
    b.rushPass = 1;
    b.phase = 'rushReset';
    b.timer = .44;
    b.column = rushTarget(b);
    return true;
  }
  if (b.timer > 0 && ['wrestlerSprint','wrestlerSuper'].includes(b.move)) {
    const delta = b.column - b.x;
    const speed = b.move === 'wrestlerSuper' ? 820 : 680;
    b.x += Math.sign(delta) * Math.min(Math.abs(delta), speed * dt);
  }
  if (b.timer <= 0) {
    b.phase = 'rest';
    b.timer = .89;
  } else if (b.move === 'kalina' && b.car?.hp) {
    b.car.x = Math.max(6, Math.min(arena.width - 65, b.car.x + b.car.dir * 245 * dt));
  }
  return true;
}
function hitPhaseCar(x, y, w, h, damage, melee = false) {
  const car = boss.car;
  if (!car?.hp || x + w <= car.x || x >= car.x + 59 || y + h <= floor - 25 || y >= floor) return false;
  car.hp = Math.max(0, car.hp - damage);
  if (melee) player.charge = Math.min(healChargeCost, player.charge + 1);
  if (!car.hp) {
    boss.phase = 'rest';
    boss.timer = 1.05;
  }
  tone(car.hp ? 181 : 57, 0, .18, .046, 'triangle');
  updateHud();
  return true;
}
function paintRemixBoss() {
  const phase = phaseDetails[room];
  if (!phase?.atlas || !boss.remixed) return false;
  const transform = boss.phase === 'remixTransform';
  const warning = (boss.phase === 'warn' && (boss.move === phase.move || zagirHopGuard(boss) || boss.move === 'wrestlerSuper')) || ['laughEncore','rushReset'].includes(boss.phase);
  const attacking = boss.phase === 'remixAttack';
  const time = remixLength - boss.timer;
  const transitionFrame = time < 2.4 ? 0 : time < 3.18 ? 1 : 2;
  if (room === 2) {
    const car = boss.car;
    const x = car?.x ?? Math.max(13, boss.x - 93);
    const frame = transform ? transitionFrame : !car?.hp ? 5 : warning || attacking ? 3 : car.hp <= 3 ? 4 : 2;
    if (!drawSprite(phase.atlas, phaseCell, 215, frame, x + 30, floor, 28, car?.dir ?? -1)) {
      rect(x, floor - 19, 59, 15, frame === 5 ? '#52566a' : '#9da9b7');
      rect(x + 13, floor - 28, 33, 13, '#687e98');
      for (const offset of [9, 44]) rect(x + offset, floor - 8, 8, 8, '#20192c');
    }
    if (car?.hp) {
      rect(x, floor - 36, 59, 3, '#34334a');
      rect(x, floor - 36, 59 * car.hp / car.max, 3, phase.color);
      if (warning) rect(car.dir > 0 ? x : x - 100, floor - 3, 157, 3, phase.color);
    }
    return false;
  }
  let frame = transform ? transitionFrame : attacking ? 4 : warning ? 3 : boss.timer > .68 ? 5 : 2;
  if (room === 4 && (transform && time >= 4.6 || attacking || boss.phase === 'laughEncore')) {
    frame = Math.floor(dialogueTime * 9) % 2 ? 4 : 5;
  }
  if (warning) {
    const x = boss.x + 17;
    if (boss.move === 'hopRain') {
      const left = boss.column - hopRainRadius;
      const progress = 1 - boss.timer / hopRainWarningTime;
      rect(left, 31, hopRainRadius * 2, floor - 31, '#c6e87829');
      rect(left, 31, 1, floor - 31, '#c6e87790');
      rect(left + hopRainRadius * 2 - 1, 31, 1, floor - 31, '#c6e87790');
      rect(left, floor - 5, hopRainRadius * 2, 4, '#768b48');
      rect(left, floor - 5, hopRainRadius * 2 * progress, 4, phase.color);
    }
    if (room === 4) {
      for (const lane of boss.decoys) {
        rect(lane - 14, 31, 28, floor - 31, '#d6a5e338');
        rect(lane - 14, floor - 5, 28, 4, '#d9a1f0');
      }
    }
    if (room === 5) {
      rect(Math.min(boss.x, boss.column), floor - 5, Math.abs(boss.x - boss.column) + 35, 4, boss.move === 'wrestlerSuper' ? '#f3a292' : phase.color);
    }
    rect(boss.dir < 0 ? x - 54 : x, boss.y + 14, 54, 2, phase.color);
    if (room === 3) rect(boss.column, 64, 22, floor - 64, '#75d9e340');
  }
  if (zagirHopGuard(boss)) {
    ctx.save();
    ctx.strokeStyle = '#d7fa79c9';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(boss.x + 17, boss.y + 15, 27, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (room === 3 && (!transform || transitionFrame > 0)) {
    const wave = Math.sin(dialogueTime * 6);
    ctx.save();
    ctx.strokeStyle = '#82e8ef9c';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(boss.x + 17, floor - 5, 23 + wave * 2, 4, -.10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#b6f5f087';
    ctx.beginPath();
    ctx.ellipse(boss.x + 17, floor - 24, 21, 5 + wave * 2, .19, -.22, Math.PI);
    ctx.stroke();
    ctx.restore();
  }
  return drawSprite(phase.atlas, phaseCell, room === 4 ? 332 : 450, frame, boss.x + 17, floor, 47, boss.dir);
}
function remixCamera() {
  if (!boss.hp || boss.phase !== 'remixTransform') {
    const shake = boss.move === 'laugh' && ['laughEncore', 'remixAttack'].includes(boss.phase) && !matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.sin(dialogueTime * 74) * 2.4 : 0;
    ctx.translate(-Math.round(cameraX) + shake, 0);
    return;
  }
  const time = remixLength - boss.timer;
  const amount = Math.max(0, Math.min(1, time / 1.12, boss.timer / .68));
  const eased = amount * amount * (3 - 2 * amount);
  const x = boss.x + 17 + (room === 2 ? -26 : 0);
  ctx.translate(-cameraX, 0);
  ctx.translate((x - cameraX) * -eased + 240 * eased, 96 * eased);
  ctx.scale(1 + .68 * eased, 1 + .68 * eased);
  ctx.translate(-x * .68 * eased / (1 + .68 * eased), -floor * 1.24 * eased / (1 + .68 * eased));
}
function paintRemixTitle() {
  if (boss.hp && boss.move === 'wrestlerSuper' && boss.phase === 'warn') {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd8cc';
    ctx.font = "800 14px 'Exo 2',sans-serif";
    ctx.fillText('Сучка ебаная!', 240, 56);
    ctx.restore();
  }
  if (!boss.hp || boss.phase !== 'remixTransform') return;
  const phase = phaseDetails[room];
  const time = remixLength - boss.timer;
  const pulse = Math.max(0, 1 - Math.abs(time - 3.05) / .64);
  ctx.save();
  ctx.globalAlpha = pulse * .32;
  rect(0, 0, 480, 270, phase.color);
  ctx.globalAlpha = 1;
  if (room === 4 && time > 4.60) {
    const fall = (time - 4.60) * 180;
    for (let i = 0; i < 15; i++) rect(13 + i * 33, (fall + i * 27) % 225, 3 + i % 4, 4 + i % 3, '#b7a3be');
  }
  rect(0, 0, 480, 23, '#0f0b15');
  rect(0, 218, 480, 52, '#0f0b15');
  if (time >= .58) {
    ctx.textAlign = 'center';
    ctx.fillStyle = phase.color;
    ctx.font = "800 11px 'Exo 2',sans-serif";
    ctx.fillText(bosses[room][0], 240, 233);
    ctx.font = "600 12px 'Exo 2',sans-serif";
    ctx.fillStyle = '#f2fffc';
    ctx.fillText(phase.lines[time < 3.55 ? 0 : 1], 240, 251, 450);
  }
  ctx.restore();
}
function paintArenaDetails(room, width) {
  if (room === 4 && boss.remixed) paintBrokenCeiling(width);
  const palette = [
    ['#422c35','#b57958'],['#332747','#786da9'],['#24324b','#77aba9'],['#25384b','#649ab5'],
    ['#372846','#a478ab'],['#293939','#71a18d'],['#432a2e','#b88152'],
  ][room];
  const [stone, glow] = palette;
  for (let x = 25; x < width; x += 103) {
    const rise = 29 + ((x + room * 31) % 39);
    rect(x, 35, 57, 141, '#1a1624');
    rect(x, 35, 57, 3, stone);
    rect(x, 35, 3, 141, stone);
    rect(x + 54, 35, 3, 141, stone);
    rect(x + 7, rise, 43, 2, stone);
    rect(x + 14, rise + 12, 4, 43, stone);
    rect(x + 13, rise + 32, 6, 3, glow);
    rect(x + 3, 178, 51, 2, '#15111b');
  }
  for (let y = floor + 12; y <= 260; y += 14) {
    for (let x = (y % 3) * 13 - 21; x < width; x += 49) {
      rect(x, y, 46, 1, '#624553');
      rect(x + 46, y, 1, 9, '#211620');
    }
  }
  for (let x = 11; x < width; x += 73) {
    rect(x, floor - 4, 10, 4, stone);
    rect(x + 11, floor - 2, 4, 2, '#56404d');
  }
}






function paintBrokenCeiling(width) {
  ctx.save();
  ctx.strokeStyle = '#967da2';
  ctx.lineWidth = 2;
  for (let x = 25; x < width; x += 71) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 13, 14);
    ctx.lineTo(x + 4, 24);
    ctx.lineTo(x + 18, 40);
    ctx.stroke();
  }
  ctx.restore();
}

function paintRoomIdentity(room, width) {
  const tones = ['#af805d','#a17ccc','#81b7bb','#8bbcbe','#a287c0','#8db59e','#c38e67'];
  const ink = tones[room];
  for (let x = 81; x < width - 58; x += 141) {
    rect(x, 38, 6, 43, '#292333');
    rect(x - 9, 77, 24, 4, '#433849');
    rect(x - 6, 81, 18, 2, ink);
    const lamp = ctx.createLinearGradient(x, 83, x, 161);
    lamp.addColorStop(0, ink + '30');
    lamp.addColorStop(1, ink + '00');
    ctx.fillStyle = lamp;
    ctx.beginPath();
    ctx.moveTo(x - 6, 83); ctx.lineTo(x + 12, 83);
    ctx.lineTo(x + 39, 169); ctx.lineTo(x - 33, 169);
    ctx.closePath(); ctx.fill();
    if (room === 1 || room === 4) {
      rect(x - 28, 103, 21, 43, '#272238');
      rect(x - 25, 106, 15, 36, '#191825');
      for (const y of [114,133]) {
        ctx.fillStyle = '#4d4266';
        ctx.beginPath(); ctx.arc(x - 17, y, 5, 0, Math.PI * 2); ctx.fill();
        rect(x - 18, y - 1, 2, 2, ink);
      }
    } else if (room === 2) {
      for (let j = 0; j < 3; j++) {
        rect(x - 14, 108 + j * 8, 41, 5, '#394557');
        rect(x + 21, 109 + j * 8, 2, 2, ink);
      }
    } else if (room === 3) {
      rect(x - 19, 105, 47, 19, '#253646');
      rect(x - 16, 108, 41, 13, '#151e2f');
      rect(x - 11, 114, 12, 1, '#93bdb7');
      rect(x + 7, 114, 12, 1, '#c58a86');
    } else if (room === 5) {
      rect(x - 13, 106, 30, 7, '#45615b');
      rect(x - 13, 116, 30, 3, ink);
      rect(x - 11, 120, 26, 4, '#394b4e');
    } else if (room === 6) {
      rect(x - 20, 91, 4, 57, '#523747');
      rect(x - 32, 132, 28, 16, '#6d493e');
      rect(x - 28, 138, 20, 2, ink);
    } else {
      rect(x - 17, 107, 39, 23, '#392834');
      for (let j = 0; j < 3; j++) rect(x - 13, 112 + j * 5, 30 - j * 4, 2, '#745568');
    }
  }
  for (let x = 26; x < width - 28; x += 106) {
    rect(x, floor - 11, 12, 9, '#322737');
    rect(x + 2, floor - 9, 8, 2, '#635267');
  }
}


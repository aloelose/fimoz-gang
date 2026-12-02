let endingTime = 0;
let creditsRunning = false;
let endingLaughter = false;
const creditsLength = 21;
const afterCreditsLength = 19;
const credits = [
  ['ФИМОЗГЕНГ', 'Представляет'],
  ['Режиссёр', 'Кристофер Нолан'],
  ['Художник по свету', 'Лампочка в коридоре'],
  ['В ролях', 'Игорь Морозов · Алмас · Загир · Данил'],
  ['', 'Артём · Денис · Мухаммад · Леонид'],
  ['Координатор короткого пути', 'Леонид, который тут уже ходил'],
  ['За звук отвечали', 'Загир и дверь холодильника'],
  ['Бюджет', 'Восемь банок и один пакет'],
  ['Проверка безопасности', 'Выступ, за который зацепился Игорь'],
  ['Особая благодарность', 'КБ за то, что не закрылся'],
];
function startCredits() {
  endingTime = 0;
  creditsRunning = true;
  endingLaughter = false;
  show('ending');
  const action = byId('endingAction');
  action.onclick = endingAction;
  action.textContent = usesTouchControls() ? 'Пропустить титры' : 'Пропустить титры · Enter';
  action.hidden = false;
}
function startPostCredits() {
  endingTime = 0;
  creditsRunning = false;
  byId('endingAction').hidden = true;
}
function endingAction() {
  if (creditsRunning) startPostCredits();
  else if (endingTime >= afterCreditsLength) {
    store(saveKey, null);
    goMenu();
  }
}
function stepEnding(dt) {
  endingTime = Math.min(creditsRunning ? creditsLength : afterCreditsLength, endingTime + dt);
  if (creditsRunning) {
    if (endingTime >= creditsLength) startPostCredits();
    else {
      paintCredits();
      return;
    }
  }
  paintPostCredits();
  if (endingTime >= 15 && !endingLaughter) {
    endingLaughter = true;
    for (let i = 0; i < 9; i++) tone(175 + (i * 43 % 118), i * .12, .078, .019, 'triangle');
  }
  if (endingTime >= afterCreditsLength) {
    const action = byId('endingAction');
    action.textContent = usesTouchControls() ? 'В главное меню' : 'В главное меню · Enter';
    action.hidden = false;
  }
}
function smoothEnding(value) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}
function endingText(text, x, y, size, color, weight = 'bold') {
  ctx.textAlign = 'center';
  ctx.font = weight + ' ' + size + 'px "Exo 2", system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.textAlign = 'start';
}
function paintShopFinale(cue) {
  if (cue === 'shopBuy' || cue === 'shopHandoff') {
    const shopLight = ctx.createLinearGradient(0, 20, 0, 270);
    shopLight.addColorStop(0, '#302631');
    shopLight.addColorStop(.58, '#64454c');
    shopLight.addColorStop(1, '#281e2a');
    ctx.fillStyle = shopLight;
    ctx.fillRect(0, 0, 480, 270);
    rect(0, 163, 480, 2, '#c99480');
    rect(0, 165, 480, 9, '#4e3943');
    for (let y = 181; y < 230; y += 14) {
      rect(0, y, 480, 1, '#6d5059');
      for (let x = (y % 3) * 13; x < 480; x += 38) rect(x, y, 1, 14, '#6d5059');
    }
    for (const x of [53, 161, 269, 377]) {
      const glow = ctx.createRadialGradient(x + 28, 44, 5, x + 28, 44, 49);
      glow.addColorStop(0, '#ffdeb764');
      glow.addColorStop(1, '#ffa96b00');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 21, 20, 98, 75);
      rect(x, 41, 58, 2, '#8e6e75');
      rect(x + 2, 43, 54, 2, '#f2d3bb');
    }
    rect(319, 81, 3, 60, '#553c48');
    rect(324, 88, 82, 4, '#a97d7e');
    for (const x of [36, 124, 213]) {
      rect(x, 58, 75, 96, '#6d4f58');
      for (let row = 0; row < 3; row++) {
        rect(x + 5, 65 + row * 28, 65, 22, '#362c38');
        rect(x + 5, 87 + row * 28, 65, 1, '#d4a789');
        for (let col = 0; col < 6; col++) {
          const canX = x + 8 + col * 10, canY = 71 + row * 28;
          rect(canX, canY, 6, 14, ['#ba8359', '#bed2ac', '#d2ada2'][col % 3]);
          rect(canX, canY, 6, 1, '#eac9aa');
          rect(canX + 1, canY + 7, 4, 2, '#eaddc1');
        }
      }
      endingPolygon([[x+7,61],[x+13,61],[x+65,146],[x+57,146]], '#bddef519');
      rect(x + 65, 71, 2, 71, '#baaeab');
      rect(x + 62, 103, 2, 13, '#d9c6af');
    }
    sign(348, 60, 'КБ', '#b9514f');
    rect(319, 147, 104, 35, '#80565f');
    rect(322, 156, 98, 1, '#ac7d7e');
    rect(322, 175, 98, 4, '#584052');
    rect(315, 145, 110, 6, '#bc9291');
    rect(371, 132, 26, 13, '#37323f');
    rect(375, 134, 13, 4, '#a3cdb2');
    for (let i = 1; i < 8; i++) {
      person(44 + (i - 1) * 31, 189, i, 'idle');
    }
    const progress = smoothEnding(dialogueTime / 1.65);
    const x = cue === 'shopBuy' ? 226 + 69 * progress : 295;
    person(x, 189, 0, cue === 'shopBuy' && progress < 1 ? 'walk' : 'idle');
    if (cue === 'shopBuy') {
      for (let i = 0; i < 3; i++) rect(329 + i * 7, 136, 5, 9, ['#d8bc8c','#abceab','#d19983'][i]);
    } else {
      const transfer = smoothEnding(dialogueTime / 1.5);
      const bagX = 337 - transfer * 30;
      const bagY = 142 + transfer * 20;
      drawShopBag(bagX, bagY);
      rect(339 - transfer * 38, 133 + transfer * 14, 9, 3, '#f3ddd1');
    }
    return;
  }
  town(false);
  const leaving = cue === 'walkHome';
  const move = smoothEnding(dialogueTime / 3.35);
  for (let i = 0; i < 8; i++) {
    const x = leaving ? 359 - i * 26 - move * 230 : 67 + i * 26 + move * 104;
    if (x > -20) person(x, 188, i, 'walk', 1, leaving ? -1 : 1, i / 2);
    if (leaving && i < 3 && x > 0) drawShopBag(x - 9, 172 + Math.sin(dialogueTime * 10 + i) * 2);
  }
}
function drawShopBag(x, y) {
  endingPolygon([[x,y+4],[x+11,y+4],[x+9,y+15],[x+1,y+14]], '#d7b696');
  rect(x + 2, y, 6, 1, '#f4d0a6');
  rect(x + 2, y + 1, 1, 4, '#f4d0a6');
  rect(x + 7, y + 1, 1, 4, '#f4d0a6');
  rect(x + 3, y + 7, 5, 4, '#9e444d');
}
function paintCredits() {
  rect(0, 0, 480, 270, '#000');
  const roll = endingTime / creditsLength * (259 + (credits.length - 1) * 41);
  for (let i = 0; i < credits.length; i++) {
    const y = 239 + i * 41 - roll;
    const edge = Math.min(1, y / 30, (270 - y) / 30);
    if (edge <= 0) continue;
    const [label, name] = credits[i];
    ctx.save();
    ctx.globalAlpha = edge;
    if (i === 0) {
      endingText(label, 240, y, 25, '#fff0d3');
      endingText(name, 240, y + 14, 8, '#d3a68c');
    } else {
      endingText(label.toUpperCase(), 240, y, 8, '#d3a68c');
      endingText(name, 240, y + 14, 13, '#fff0df');
    }
    ctx.restore();
  }
}
function paintDormExterior(t) {
  const zoom = 1 + 4.65 * smoothEnding((t - 1.4) / 3.85);
  ctx.save();
  ctx.translate(240, 133);
  ctx.scale(zoom, zoom);
  ctx.translate(-257, -134);
  const sky = ctx.createLinearGradient(0, 0, 0, 219);
  sky.addColorStop(0, '#11152a');
  sky.addColorStop(1, '#343247');
  ctx.fillStyle = sky;
  ctx.fillRect(-80, -60, 640, 450);
  for (const [x,y] of [[43,27],[106,20],[172,34],[231,15],[304,37],[374,30],[435,17]]) rect(x,y,1,1,'#b7b2c5');
  for (let i = 0; i < 10; i++) {
    const x = i * 58 - 32;
    const h = 26 + i * 17 % 42;
    rect(x, 205 - h, 52, h, '#24263b');
    for (let j = 0; j < 3; j++) rect(x + 5 + j * 13, 212 - h, 3, 6, '#5e5871');
  }
  rect(-80, 207, 640, 180, '#141423');
  rect(60, 60, 368, 157, '#4e4154');
  rect(54, 57, 380, 6, '#6a596e');
  rect(60, 201, 368, 16, '#363044');
  for (let y = 67; y < 200; y += 6) {
    for (let x = 63 + (y % 12) * 2; x < 425; x += 16) {
      rect(x, y, Math.min(12, 425 - x), 1, '#c69aab18');
    }
  }
  for (let y = 68; y < 199; y += 24) {
    rect(60, y, 368, 2, '#655365');
    rect(60, y + 4, 368, 1, '#413647');
  }
  for (let x = 70; x < 421; x += 42) rect(x, 64, 2, 140, '#5c4a5d');
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      const x = 81 + col * 42;
      const y = 79 + row * 24;
      const lit = (row * 7 + col) % 4 !== 0 || (row === 2 && col === 4);
      rect(x, y, 17, 15, '#292637');
      rect(x + 2, y + 2, 13, 11, lit ? '#ddb485' : '#45516b');
      rect(x + 8, y + 2, 1, 11, '#756077');
      rect(x + 2, y + 7, 13, 1, '#756077');
      rect(x - 1, y + 15, 19, 2, '#696375');
      if (lit) rect(x + 3, y + 3, 3 + col % 3, 3, '#f0d7a1');
    }
  }
  rect(219, 184, 59, 5, '#817080');
  rect(226, 189, 44, 28, '#242132');
  rect(234, 192, 27, 21, '#433d56');
  rect(240, 194, 16, 11, '#b8a082');
  for (const x of [118, 352]) {
    rect(x, 176, 2, 41, '#62556d');
    rect(x - 5, 176, 11, 3, '#f1d59f');
    endingPolygon([[x-5,179],[x+6,179],[x+20,218],[x-24,218]], '#ffd09521');
  }
  rect(31, 218, 418, 3, '#716070');
  sign(216, 173, 'ОБЩАГА №4', '#625264');
  ctx.restore();
  const throughWindow = smoothEnding((t - 4.1) / 1.25);
  rect(0, 0, 480, 270, 'rgba(27,20,34,' + throughWindow + ')');
}
function endingPolygon(points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function paintCorridor(t) {
  const vx = 240, vy = 111;
  rect(0, 0, 480, 270, '#242033');
  endingPolygon([[0,0],[480,0],[vx,vy]], '#403344');
  endingPolygon([[0,270],[480,270],[vx,vy]], '#504050');
  endingPolygon([[0,0],[vx,vy],[0,270]], '#493747');
  endingPolygon([[480,0],[vx,vy],[480,270]], '#382e41');
  for (let i = 7; i >= 0; i--) {
    const distance = 1 + i * .71 - t * .64;
    if (distance <= .23) continue;
    const k = .83 / distance;
    const left = vx - 240 * k, right = vx + 240 * k;
    const top = vy - 111 * k, bottom = vy + 159 * k;
    rect(left, bottom - 4 * k, right - left, 4 * k, '#665266');
    rect(left, top, 2 * k, bottom - top, '#69536b');
    rect(right, top, 2 * k, bottom - top, '#6f5269');
    for (const side of [-1, 1]) {
      const edge = side < 0 ? left : right;
      const far = vx + (edge - vx) * .63;
      const y1 = vy - 33 * k, y2 = vy + 128 * k;
      const farTop = vy + (y1 - vy) * .63, farBottom = vy + (y2 - vy) * .63;
      endingPolygon([[edge,y1],[far,farTop],[far,farBottom],[edge,y2]], '#271e31');
      if (k > .32 && k < 2) {
        const x = (edge + far) / 2;
        rect(x - 11 * k, y1 + 4 * k, 22 * k, 13 * k, '#514051');
        endingText(String(905 + i * 2 + (side > 0 ? 1 : 0)), x, y1 + 14 * k, 9 * k, '#dac1ae');
        rect(x + side * 9 * k, vy + 45 * k, 5 * k, 2 * k, '#bf9c87');
        endingPolygon([[edge,y2],[far,farBottom],[far,farBottom+3*k],[edge,y2+4*k]], '#9a6d6a64');
      }
    }
    const lamp = 22 * k;
    rect(vx - lamp / 2, top + 13 * k, lamp, 3 * k, '#f2d5a4');
    rect(vx - lamp, top + 17 * k, lamp * 2, 2 * k, '#c19c7354');
    rect(vx - 42 * k, bottom - 1 * k, 84 * k, 2 * k, '#765569');
    const emergencyX = vx + 91 * k;
    rect(emergencyX, vy - 19 * k, 8 * k, 5 * k, '#7b8f79');
    rect(emergencyX + 1 * k, vy - 18 * k, 5 * k, 1 * k, '#bfd5a3');
  }
  const fade = (1 - smoothEnding(t / .70)) * .96;
  if (fade > 0) rect(0, 0, 480, 270, 'rgba(27,20,34,' + fade + ')');
}
function paintRoomDoor(t) {
  const approach = smoothEnding(t / 1.45);
  const open = smoothEnding((t - 1.2) / 1.7);
  const width = 91 + approach * 91;
  const height = 145 + approach * 100;
  const left = 240 - width / 2, top = 140 - height / 2;
  rect(0, 0, 480, 270, '#4d394b');
  rect(0, 203, 480, 67, '#564453');
  rect(0, 198, 480, 4, '#33283a');
  const porchLight = ctx.createRadialGradient(240, 33, 11, 240, 100, 230);
  porchLight.addColorStop(0, '#eab48e62');
  porchLight.addColorStop(1, '#1e172a62');
  ctx.fillStyle = porchLight;
  ctx.fillRect(0, 0, 480, 270);
  rect(left - 8, top - 8, width + 16, height + 12, '#7b5b69');
  rect(left, top, width, height, '#271d31');
  for (const side of [-1, 1]) {
    const x = 240 + side * (width / 2 + 23);
    rect(x - 5, 64, 10, 20, '#355857');
    rect(x - 3, 67, 6, 4, '#a1cd9b');
    rect(x - 3, 75, 4, 1, '#172e3b');
  }
  if (open > 0) {
    rect(left + 6, top + 8, width - 12, height - 13, '#87536b');
    rect(left + 6, top + height * .74, width - 12, height * .23, '#be8069');
  }
  const panel = width * (1 - open * .89);
  endingPolygon([[left,top],[left+panel,top+open*23],[left+panel,top+height-open*22],[left,top+height]], '#5b3e50');
  if (open < .78) {
    const x = left + panel * .10, w = panel * .79;
    rect(x, top + height * .32, w, height * .2, '#735365');
    rect(x, top + height * .63, w, height * .24, '#493545');
    rect(x + 1, top + height * .32, w - 2, 1, '#b78277');
  }
  if (open < .78) {
    endingText('920', left + panel / 2, top + 38 + open * 13, 14 + approach * 10, '#f6d5aa');
    rect(left + panel * .81, top + height * .57, 8 * (1 - open), 3, '#f0bd83');
  }
  if (t > 2.75) {
    const pass = smoothEnding((t - 2.75) / .62);
    rect(0, 0, 480, 270, 'rgba(135,83,107,' + pass + ')');
  }
}
function paintBeerCan(x, y, tilt = 0, label = '#b88455') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  rect(-2.2, -8, 4.4, 8, label);
  rect(-2.2, -8, 1, 8, '#744d3f');
  rect(-2.2, -8, 4.4, 1, '#e8d1b3');
  rect(-1.3, -5.3, 2.8, 1.8, '#fff0c4');
  rect(-2.1, -.6, 4.2, .6, '#a47652');
  ctx.restore();
}
function paintDormRoom(t) {
  ctx.save();
  const zoom = 1 + .14 * smoothEnding(t / 1.9);
  ctx.translate(240, 136);
  ctx.scale(zoom, zoom);
  ctx.translate(-240, -136);
  const painted = paintDormBackdrop();
  if (!painted) {
    rect(0, 0, 480, 270, '#593e53');
    rect(53, 49, 104, 77, '#3a364c');
    for (const x of [56, 106]) rect(x, 52, 48, 70, '#293148');
    rect(271, 44, 129, 8, '#755567');
    for (let i = 0; i < 10; i++) rect(275 + i * 11, 33 + i % 4, 8, 11 - i % 4, ['#c18a72','#887b9e','#b3ac8f'][i%3]);
  }
  if (!painted) rect(0, 194, 480, 76, '#67464d');
  if (!paintDormFurniture(89, 128, 306, 73, false)) {
    rect(99, 132, 286, 51, '#936277');
    rect(89, 164, 306, 39, '#a57284');
  }
  const laugh = Math.max(0, t - 1.05);
  for (let i = 0; i < 8; i++) {
    const x = 112 + i * 37;
    const bounce = laugh > 0 ? Math.max(0, Math.sin(laugh * 11 + i * 1.1)) * 1.6 : 0;
    person(x, 195 - bounce, i, 'sit');
    const lift = laugh > 0 ? Math.max(0, Math.sin(laugh * 2.3 + i * 1.6) - .29) / .71 : 0;
    paintBeerCan(x + 9 - lift * 4, 185 - lift * 16 - bounce, -lift * .43, i % 2 ? '#a4a56a' : '#bc865d');
  }
  ctx.fillStyle = '#100a1350';
  ctx.beginPath();
  ctx.ellipse(255, 227, 83, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!paintDormFurniture(179, 197, 153, 31, true)) {
    rect(179, 197, 153, 7, '#ac7d71');
    rect(185, 204, 6, 21, '#765761');
    rect(321, 204, 6, 21, '#765761');
  }
  paintBeerCan(231, 198);
  paintBeerCan(280, 199, .17, '#a4a56a');
  rect(254, 195, 13, 3, '#ddd1b9');
  rect(257, 196, 8, .5, '#92796c');
  ctx.restore();
  const enter = 1 - smoothEnding(t / .65);
  if (enter > 0) rect(0, 0, 480, 270, 'rgba(135,83,107,' + enter + ')');
}
function paintPostCredits() {
  const t = endingTime;
  if (t < 5.35) paintDormExterior(t);
  else if (t < 10.1) paintCorridor(t - 5.35);
  else if (t < 13.45) paintRoomDoor(t - 10.1);
  else paintDormRoom(t - 13.45);
}



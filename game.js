'use strict';
const byId = id => document.getElementById(id);
const film = byId('film');
const canvas = byId('world');
const ctx = canvas.getContext('2d');
ctx.scale(canvas.width / 480, canvas.height / 270);
const igorAtlas = spriteAtlas('igor-morozov-sprites-v2.png');
const almasAtlas = spriteAtlas('almas-sprites.png');
const almasCell = { width: 320, height: 320, feet: 305, columns: 4 };
const zagirAtlas = spriteAtlas('zagir-sprites.png');
const zagirCell = { width: 320, height: 320, feet: 305, columns: 4 };
const zagirWalkAtlas = spriteAtlas('zagir-walk.png', 'low');
const zagirWalkCell = { width: 512, height: 512, feet: 486, columns: 3 };
const danilAtlas = spriteAtlas('danil-sprites.png');
const danilCell = { width: 336, height: 336, feet: 324, columns: 4 };
const danilWalkAtlas = spriteAtlas('danil-walk.png', 'low');
const danilWalkCell = { width: 512, height: 512, feet: 486, columns: 3 };
const artemAtlas = spriteAtlas('artem-sprites.png');
const artemCell = { width: 336, height: 336, feet: 324, columns: 4 };
const artemWalkAtlas = spriteAtlas('artem-walk.png', 'low');
const artemWalkCell = { width: 512, height: 512, feet: 486, columns: 3 };
const denisAtlas = spriteAtlas('denis-sprites.png');
const denisCell = { width: 336, height: 336, feet: 324, columns: 4 };
const denisWalkAtlas = spriteAtlas('denis-walk.png', 'low');
const denisWalkCell = { width: 512, height: 512, feet: 486, columns: 3 };
const muhammadAtlas = spriteAtlas('muhammad-sprites.png');
const muhammadCell = { width: 336, height: 336, feet: 324, columns: 4 };
const muhammadWalkAtlas = spriteAtlas('muhammad-walk.png', 'low');
const muhammadWalkCell = { width: 512, height: 512, feet: 486, columns: 3 };
const leonidAtlas = spriteAtlas('leonid-sprites.png');
const leonidDemonAtlas = spriteAtlas('leonid-demon.png', 'low');
const leonidCell = { width: 336, height: 336, feet: 324, columns: 4 };
const leonidWalkAtlas = spriteAtlas('leonid-walk.png', 'low');
const leonidWalkCell = { width: 512, height: 512, feet: 486, columns: 3 };
const bossAtlases = [almasAtlas, zagirAtlas, danilAtlas, artemAtlas, denisAtlas, muhammadAtlas, leonidAtlas];
const castAtlases = [igorAtlas, ...bossAtlases];
const igorCell = { width: 224, height: 256, feet: 239, columns: 5 };
const igorIdle = [0, 0, 1, 0, 2, 0, 3, 4, 0, 0];
function drawSprite(atlas, cell, nativeHeight, frame, x, feet, height, face) {
  if (!atlas.complete || !atlas.naturalWidth) return false;
  const scale = height / nativeHeight;
  const column = frame % cell.columns;
  const row = Math.floor(frame / cell.columns);
  const sourceScale = atlas.naturalWidth / (cell.width * cell.columns);
  const sourceWidth = cell.width * sourceScale;
  const sourceHeight = cell.height * sourceScale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(feet));
  ctx.scale(face, 1);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(atlas, column * sourceWidth, row * sourceHeight,
    sourceWidth, sourceHeight, -cell.width * scale / 2,
    -cell.feet * scale, cell.width * scale, cell.height * scale);
  ctx.restore();
  return true;
}
function drawIgor(frame, x, feet, height, face) {
  return drawSprite(igorAtlas, igorCell, 220, frame, x, feet, height, face);
}
function igorIdleFrame() {
  return igorIdle[Math.floor(dialogueTime * 4) % igorIdle.length];
}
function igorPlayerFrame(p) {
  if (p.hurt > .46) return p.hurt > .66 ? 30 : 31;
  if (p.heal > 0) return p.heal > .16 ? 33 : 32;
  if (p.healRecover) return 34;
  if (p.dash) return p.dash > .112 ? 15 : p.dash > .026 ? 16 : 17;
  if (p.attack && p.down) return 25;
  if (p.attack) return p.attack > .12 ? 18 : 19;
  if (p.shotWait) return 20 + Math.min(4, Math.floor((.37 - p.shotWait) * 15));
  if (p.hook) return p.hookPose > .08 ? 27 : 28;
  if (p.bouncePose) return 26;
  if (!p.ground) {
    if (p.hookWait > .22) return 29;
    if (p.vy < -294) return 10;
    return p.vy < -140 ? 11 : p.vy < 45 ? 12 : 13;
  }
  if (p.landPose) return 14;
  return p.vx ? 5 + Math.floor(dialogueTime * 11) % 5 : igorIdleFrame();
}
const screens = ['intro', 'menu', 'settings', 'pause', 'exit', 'dialog', 'controlsIntro', 'spriteLoading', 'hud', 'ending'];
const keys = new Set();
const lastTap = new Map();
const saveKey = 'eight-friends.save.v1';
const settingsKey = 'eight-friends.settings.v1';
const controlsSeenKey = 'eight-friends.controls-seen.v1';
const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
const storedSettings = load(settingsKey, {});
let controlsSeen = load(controlsSeenKey, false) === true;
const pref = {
  volume: Number.isFinite(storedSettings.volume) ? Math.min(100, Math.max(0, storedSettings.volume)) : 75,
  music: storedSettings.music !== false,
  skipBosses: storedSettings.skipBosses === true,
};
const bosses = [
  ['Алмас', '#b5a393', 'Склейка', .76, 'cut'],
  ['Загир', '#8eacc9', 'Двойной бас', .75, 'bass'],
  ['Данил', '#9eade4', 'Сброс кеша', .72, 'cache'],
  ['Артём', '#c17983', 'Давление по линии', .74, 'lane'],
  ['Денис', '#a88cdc', 'Выпад клювом', .67, 'beak'],
  ['Мухаммад', '#64baa9', 'Захват', .75, 'grab'],
  ['Леонид', '#ed936d', 'Сварочная дуга', .77, 'weld'],
];
const attackLabels = {
  repeat: 'Повтор дубля', live: 'Прямой эфир', spray: '', hats: 'Хай-хэт', drop: 'Дроп', hops: 'Хмелевые шары', hopRain: 'Хмель сверху',
  plugin: 'Автообновление', deploy: 'Деплой', kalina: 'Разгон Калины', flank: 'Обход', cross: 'Двойной пуш', surge: 'Водяной удар',
  chat: 'Спам чата', dive: 'Клюв сверху', laugh: 'Ганджуба', matRush: 'Рывок по ковру', matSlam: 'Удар по ковру',
  wrestlerSprint: 'Двойной рывок', wrestlerSuper: '', seam: 'Раскалённый шов', cinder: 'Вспышка', aurora: 'Крейсер Аврора', fan: 'Веер снарядов',
};
const opening = [
  ['Игорь Морозов', 'Ну что, ещё катку или за пивом?', 'home'],
  ['Алмас', 'За пивом. Только КБ через десять минут закрывается.', 'home'],
  ['Леонид', 'Тогда на выход. Я знаю короткую дорогу.', 'door'],
  ['Игорь Морозов', 'Почему твоя короткая дорога ведёт к заброшенному подземелью?', 'street'],
  ['Леонид', 'Там с другой стороны люк. Я тут в детстве ходил.', 'entry'],
  ['Игорь Морозов', 'Стой. А почему пол трещит?', 'tunnel'],
  ['Леонид', 'Это не трещина. Это… А-А-А!', 'fall'],
  ['Игорь Морозов', 'Бляяя, все упали. Хорошо, что я смог зацепиться за выступ своим фимозом', 'ledge'],
  ['Игорь Морозов', 'Снизу кто-то рычит. Ладно. Спускаюсь.', 'climb'],
  ['Надпись на стене', 'Чёрная брага делает всякого, кто в неё упадёт, сторожем погреба. Разбей печать сторожа — и он снова станет собой.', 'curse'],
  ['Игорь Морозов', 'Значит все эти долбоебы упали. Верну этих гениев, пока они тут всё не выпили.', 'curse'],
];
const almasIntro = [
  ['Алмас', 'Я всегда уходил из монтажки последним. Когда всё стихало, был слышен только вентилятор.', 'monitor'],
  ['Алмас', 'Я монтировал чужие праздники, а свой день рождения однажды встретил на работе.', 'monitor'],
  ['Игорь Морозов', 'Алмас. Пойдём домой. У тебя уже давно смена закончилась.', 'approach'],
  ['Алмас', 'Я знаю. Только тут кто-то снова зажигает лампу, как только я встаю.', 'approach'],
  ['Алмас', 'Игорь, отойди, мне надо монтировать рилсы Радию Хабирову.', 'onAir'],
];
const zagirIntro = [
  ['Загир', 'Слышишь? Когда внизу тихо, даже капли складываются в бит.', 'listen'],
  ['Загир', 'Я записал их, чтобы было под что идти домой. Теперь петля запускается сама.', 'pads'],
  ['Игорь Морозов', 'Загир, вырубай. Я за тобой пришёл.', 'approach'],
  ['Загир', 'На третью долю отойди от колонок. Я уже пробовал остановить эту штуку.', 'drop'],
];
const danilIntro = [
  ['Данил', 'На Битриксе страницу собрал. На WordPress такую же сделал. А тут обе открываются в одно и то же подземелье.', 'terminal'],
  ['Игорь Морозов', 'Закрой вкладки. Мы тебя домой забираем.', 'approach'],
  ['Данил', 'Я уже закрыл. Смотри, они сами открываются.', 'windows'],
  ['Данил', 'Отойди от пола. Оно опять выкатывает обновление.', 'deploy'],
];
const artemIntro = [
  ['Артём', 'Слышишь этот гул? Как на ЛАНе перед решающей картой. Все уже ждут, а в наушниках вдруг тихо.', 'listen'],
  ['Игорь Морозов', 'Здесь зрителей нет. Это подземелье.', 'approach'],
  ['Артём', 'Знаю. Я уже три раза закончил матч, а табло снова пишет «Начало игры».', 'board'],
  ['Артём', 'Игорь, смотри за краями. Оно сейчас снова выпустит волну.', 'push'],
];
const denisIntro = [
  ['Денис', 'Чат, вы тут? У меня опять счётчик показывает одного зрителя.', 'desk'],
  ['Игорь Морозов', 'Это я, Денис. Сворачивай стрим, пошли.', 'approach'],
  ['Денис', 'Тогда кто только что написал «покажи клюв»?', 'chat'],
  ['Денис', 'Игорь, отойди от камеры. Оно само включает этот режим.', 'beak'],
];
const muhammadIntro = [
  ['Мухаммад', 'Когда выходишь на ковёр, сначала слышишь трибуны. Потом остаётся только дыхание.', 'bench'],
  ['Игорь Морозов', 'Мухаммад, я пришёл за тобой. Уходим.', 'approach'],
  ['Мухаммад', 'Я бы ушёл. Но судья всё не даёт свисток, а ковёр опять тянет меня в центр.', 'mat'],
  ['Мухаммад', 'Как только увижу, что можешь уйти из захвата, отступлю. Давай, Игорь.', 'ready'],
];
const leonidIntro = [
  ['Леонид', 'На работе если шов трещит, выключаешь аппарат и пробуешь снова. А здесь от каждого шва ещё одна дверь заваривается.', 'forge'],
  ['Игорь Морозов', 'Лёня, это последняя дверь. Выключай, мы все уже здесь.', 'approach'],
  ['Леонид', 'Я выключил. Видишь красный свет? Он теперь внутри.', 'ember'],
  ['Леонид', 'Если услышишь гудок, смотри на пол. Там видно, куда не надо вставать.', 'ready'],
];
const finale = [
  ['Леонид', 'Вот и КБ. Я же говорил, что выход рядом.', 'shopArrival'],
  ['Игорь Морозов', 'Ещё открыто! Берём пиво на всех.', 'shopBuy'],
  ['Алмас', 'Чек возьми. Хоть где-то переработку подтвердим.', 'shopHandoff'],
  ['Загир', 'А домой давайте дворами. У меня на это уже бит есть.', 'walkHome'],
];
let mode = 'intro';
let settingsOrigin = 'menu';
let introTimeout;
let dialogueTime = 0;
let shots = [];
let hazards = [];
let audio;
let speech = [];
let lineIndex = 0;
let lineAutoTime = 0;
let dialogueEnd;
let dialogueScene = 'opening';
let room = 0;
let almasIntroSeen = false;
let zagirIntroSeen = false;
let danilIntroSeen = false;
let artemIntroSeen = false;
let denisIntroSeen = false;
let muhammadIntroSeen = false;
let leonidIntroSeen = false;
const bossIntros = [
  { scene: 'almasIntro', lines: almasIntro, approach: 468 },
  { scene: 'zagirIntro', lines: zagirIntro, approach: 188 },
  { scene: 'danilIntro', lines: danilIntro, approach: 208 },
  { scene: 'artemIntro', lines: artemIntro, approach: 199 },
  { scene: 'denisIntro', lines: denisIntro, approach: 205 },
  { scene: 'muhammadIntro', lines: muhammadIntro, approach: 201 },
  { scene: 'leonidIntro', lines: leonidIntro, approach: 202 }
];
const bossPortraits = ['almas-health-portrait.png', 'zagir-health-portrait.png', 'danil-health-portrait.png', 'artem-health-portrait.png', 'denis-health-portrait.png', 'muhammad-health-portrait.png', 'leonid-health-portrait.png'];
function bossIntroPending() {
  const watched = [almasIntroSeen, zagirIntroSeen, danilIntroSeen, artemIntroSeen, denisIntroSeen, muhammadIntroSeen, leonidIntroSeen];
  return room < bossIntros.length && !watched[room];
}
function saveArena() {
  store(saveKey, { room, opening: false, cleared: gatesOpen, almasIntroSeen, zagirIntroSeen, danilIntroSeen, artemIntroSeen, denisIntroSeen, muhammadIntroSeen, leonidIntroSeen });
}
let player;
let boss;
let gatesOpen = false;
let combatTime = 0;
let previous = 0;
const floor = 221;
const maxPlayerHealth = 6;
const healChargeCost = 3;
const healDuration = .75;
const bossHealth = [28, 36, 36, 38, 40, 44, 48];
const openingAttackCycles = [
  ['cut', 'repeat', 'live'], ['bass', 'hats', 'drop'], ['cache', 'plugin', 'deploy'],
  ['lane', 'flank', 'cross'], ['beak', 'chat', 'dive'], ['grab', 'matRush', 'matSlam'],
];
let cameraX = 0;
const standardHooks = [{ x: 132, y: 112 }, { x: 284, y: 98 }, { x: 448, y: 123 }];
const standardGap = { from: 379, to: 449 };
const standardPlatforms = [[105, 179, 62], [218, 152, 55], [312, 183, 54]];

const standardArena = { width: 480, spawn: 43, boss: 357, hooks: standardHooks, gap: standardGap, platforms: standardPlatforms };
const firstArena = {
  width: 920, spawn: 315, boss: 585,
  hooks: [{ x: 122, y: 76 }, { x: 284, y: 100 }, { x: 455, y: 79 }, { x: 650, y: 92 }, { x: 881, y: 109 }],
  gap: { from: 819, to: 889 },
  platforms: [[76,136,92], [239,147,90], [418,134,83], [605,146,91], [831,149,77]],
};
function wideArena(width, boss, platforms) {
  return {
    width, boss, spawn: 72, platforms,
    gap: { from: width - 101, to: width - 31 },
    hooks: platforms.map(([x, y, w]) => ({ x: Math.round(x + w * .53), y: y - 53 }))
  };
}
const studioArena = wideArena(824, 412, [[66,145,86],[213,127,82],[375,146,91],[540,118,92],[663,144,72],[752,152,61]]);
const serverArena = wideArena(866, 434, [[75,138,76],[224,121,67],[371,149,84],[526,126,77],[693,143,79],[794,155,62]]);
const matchArena = wideArena(880, 424, [[64,144,80],[200,127,91],[370,142,88],[544,125,94],[686,134,92],[809,153,61]]);
const streamArena = wideArena(828, 407, [[69,142,86],[218,133,66],[376,142,78],[522,120,105],[654,143,75],[756,154,62]]);
const wrestlingArena = wideArena(890, 427, [[60,146,77],[213,128,76],[372,148,88],[539,124,94],[697,144,75],[817,153,61]]);
const forgeArena = wideArena(960, 458, [[66,142,70],[219,123,83],[390,144,92],[576,118,94],[741,141,84],[889,154,62]]);
let arena = standardArena;
function cameraTarget() {
  return Math.max(0, Math.min(arena.width - 480, player.x + 8 - 240));
}
function show(next) {
  mode = next;
  if (next !== 'hud') byId('stage').classList.remove('phase-cinematic');
  if (next === 'menu') selectMenuItem(byId('menu').querySelector('nav button:not([hidden])'));
  keys.clear();
  clearTouchControls();
  lastTap.clear();
  const menuBehindSettings = next === 'settings' && settingsOrigin === 'menu';
  for (const id of screens) byId(id).hidden = id !== next && !(id === 'menu' && menuBehindSettings);
  byId('menu').inert = menuBehindSettings;
  const background = next === 'settings' ? settingsOrigin : next;
  const videoVisible = ['intro', 'menu', 'exit'].includes(background);
  film.hidden = !videoVisible;
  canvas.hidden = videoVisible;
  if (!videoVisible || next === 'exit') film.pause();
  updateGameMusic();
  if (next === 'hud') { updateBossSkip(); updateArenaHint(); }
  else byId(next)?.querySelector('button:not([hidden])')?.focus({ preventScroll: true });
}
function unlockSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audio ??= new Audio();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
}
function tone(hz, offset, length, gain, wave = 'square') {
  if (!audio || audio.state !== 'running' || !pref.volume) return;
  const start = audio.currentTime + offset;
  const osc = audio.createOscillator();
  const level = audio.createGain();
  osc.type = wave;
  osc.frequency.value = hz;
  level.gain.setValueAtTime(gain * pref.volume / 100, start);
  level.gain.exponentialRampToValueAtTime(.0001, start + length);
  osc.connect(level).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length);
}
function setVolume() {
  film.volume = pref.volume / 100 * (mode === 'intro' ? 1 : .24);
  film.muted = !pref.music || pref.volume === 0;
  byId('volume').value = pref.volume;
  byId('volume').style.setProperty('--level', pref.volume + '%');
  byId('volumeValue').textContent = pref.volume + '%';
  byId('music').checked = pref.music;
  byId('skipBosses').checked = pref.skipBosses;
  updateGameMusic();
}
function hasSave() {
  const save = load(saveKey, null);
  return save && Number.isInteger(save.room) && save.room >= 0 && save.room < bosses.length;
}
function goMenu() {
  const fromIntro = mode === 'intro';
  clearTimeout(introTimeout);
  byId('continueGame').hidden = !hasSave();
  byId('menu').classList.toggle('arrive', fromIntro);
  show('menu');
  film.loop = true;
  setVolume();
  if (film.ended) film.currentTime = 0;
  playFilm();
}
function playFilm() {
  film.play().catch(() => {
    film.muted = true;
    film.play().catch(() => {});
  });
}
function startIntro() {
  film.loop = false;
  setVolume();
  playFilm();
  introTimeout = setTimeout(goMenu, 2800);
}
film.addEventListener('ended', () => { if (mode === 'intro') goMenu(); });
film.addEventListener('error', () => { if (mode === 'intro') goMenu(); });
document.addEventListener('pointerdown', () => {
  if (!['intro', 'menu'].includes(mode) || !film.muted || !pref.music || !pref.volume) return;
  setVolume();
  playFilm();
});
document.addEventListener('keydown', () => {
  if (!['intro', 'menu'].includes(mode) || !film.muted || !pref.music || !pref.volume) return;
  setVolume();
  playFilm();
});
function openSettings(origin) {
  settingsOrigin = origin;
  show('settings');
  setVolume();
}
function closeSettings() {
  show(settingsOrigin);
  byId(settingsOrigin === 'pause' ? 'pauseOptions' : 'options').focus({ preventScroll: true });
}
function updatePref() {
  pref.volume = Number(byId('volume').value);
  pref.music = byId('music').checked;
  pref.skipBosses = byId('skipBosses').checked;
  store(settingsKey, pref);
  setVolume();
  if (settingsOrigin === 'menu') film.play().catch(() => {});
}
byId('options').onclick = () => openSettings('menu');
byId('pauseOptions').onclick = () => openSettings('pause');
byId('volume').oninput = updatePref;
byId('music').onchange = updatePref;
byId('skipBosses').onchange = updatePref;
const mainNav = byId('menu').querySelector('nav');
function selectMenuItem(item) {
  if (!item) return;
  for (const button of item.parentElement.querySelectorAll('button')) {
    button.classList.toggle('selected', button === item);
  }
}
mainNav.addEventListener('focusin', event => selectMenuItem(event.target.closest('button')));
mainNav.addEventListener('pointerover', event => selectMenuItem(event.target.closest('button')));
byId('settingsBack').onclick = closeSettings;
byId('settings').addEventListener('click', event => {
  if (event.target === event.currentTarget) closeSettings();
});
byId('quit').onclick = () => show('exit');
byId('returnMenu').onclick = goMenu;
byId('toMenu').onclick = goMenu;
byId('cancelSpriteLoading').onclick = goMenu;
byId('resume').onclick = () => show('hud');
const desktopGuide = byId('pause').querySelector('.controls').cloneNode(true);
byId('controlsIntroTitle').after(desktopGuide);
byId('startPlaying').onclick = () => {
  if (mode !== 'controlsIntro') return;
  controlsSeen = true;
  store(controlsSeenKey, true);
  enterRoom(0);
};
let pendingSpriteScene;
function withSceneSprites(atlases, next) {
  if (!usesTouchControls() || atlases.every(image => image.complete)) {
    next();
    return;
  }
  const pending = Promise.all(atlases.map(waitForSprite));
  pendingSpriteScene = pending;
  show('spriteLoading');
  pending.then(() => {
    if (pendingSpriteScene === pending && mode === 'spriteLoading') next();
  });
}
function enterRoom(index) {
  const transformation = phaseDetails[index]?.atlas ?? leonidDemonAtlas;
  withSceneSprites([igorAtlas, bossAtlases[index], transformation], () => startRoom(index));
}
function finishOpening() {
  if (controlsSeen) {
    enterRoom(0);
    return;
  }
  store(saveKey, { room: 0, controlsPending: true });
  show('controlsIntro');
}
function startOpening() {
  withSceneSprites(castAtlases, () => dialogue(opening, 'opening', finishOpening));
}
function startFinale() {
  withSceneSprites(castAtlases, () => dialogue(finale, 'finale', startCredits));
}
byId('newGame').onclick = () => {
  if (hasSave() && !window.confirm('Начать заново и заменить сохранение?')) return;
  unlockSound();
  tryLandscapeFullscreen();
  store(saveKey, { room: 0, opening: true });
  startOpening();
};
byId('continueGame').onclick = () => {
  unlockSound();
  const save = load(saveKey, null);
  if (!hasSave()) return;
  tryLandscapeFullscreen();
  if (save.ending && save.room === bosses.length - 1) startFinale();
  else if (save.opening) startOpening();
  else if (save.room === 0 && save.controlsPending) finishOpening();
  else enterRoom(save.room);
};
function dialogue(lines, scene, done) {
  speech = lines;
  lineIndex = 0;
  dialogueScene = scene;
  dialogueEnd = done;
  show('dialog');
  paintDialogue();
  playLine();
}
function playLine() {
  dialogueTime = 0;
  const [name, line, cue] = speech[lineIndex];
  lineAutoTime = cue === 'tunnel' ? 1.1 : cue === 'fall' ? 1.45 : dialogueScene === 'finale' ? 3.4 : 0;
  byId('nextLine').hidden = lineAutoTime > 0;
  if (!lineAutoTime) byId('nextLine').focus({ preventScroll: true });
  byId('speaker').textContent = name;
  byId('subtitle').textContent = line;
  const voice = name === 'Игорь Морозов' ? 145 : name === 'Алмас' ? 117 : name === 'Загир' ? 135 : name === 'Данил' ? 158 : name === 'Артём' ? 121 : name === 'Денис' ? 124 : name === 'Мухаммад' ? 105 : name === 'Леонид' ? 108 : 183;
  const count = Math.min(9, Math.ceil(line.length / 7));
  for (let i = 0; i < count; i++) tone(voice + (i * 37 % 66), i * .042, .037, .033);
}
function advanceLine() {
  if (++lineIndex >= speech.length) dialogueEnd();
  else playLine();
}
byId('dialog').querySelector('.bottom').addEventListener('click', () => {
  if (mode === 'dialog' && !lineAutoTime) advanceLine();
});

function startRoom(index) {
  room = index;
  const checkpoint = load(saveKey, null);
  const cleared = checkpoint?.room === index && checkpoint.cleared === true;
  almasIntroSeen = index > 0 || checkpoint?.almasIntroSeen === true;
  zagirIntroSeen = index > 1 || checkpoint?.zagirIntroSeen === true;
  danilIntroSeen = index > 2 || checkpoint?.danilIntroSeen === true;
  artemIntroSeen = index > 3 || checkpoint?.artemIntroSeen === true;
  denisIntroSeen = index > 4 || checkpoint?.denisIntroSeen === true;
  muhammadIntroSeen = index > 5 || checkpoint?.muhammadIntroSeen === true;
  leonidIntroSeen = checkpoint?.leonidIntroSeen === true;
  arena = [firstArena, studioArena, serverArena, matchArena, streamArena, wrestlingArena, forgeArena][index] ?? standardArena;
  player = { x: cleared ? arena.gap.from - 70 : arena.spawn, y: floor - 23, vx: 0, vy: 0, hp: maxPlayerHealth, face: 1, ground: true, hurt: 0, dash: 0, dashWait: 0, hook: null, hookWait: 0, attack: 0, attackWait: 0, shotWait: 0, down: false, charge: 0, heal: 0, healRecover: 0, landPose: 0, bouncePose: 0, hookPose: 0 };
  cameraX = cameraTarget();
  const health = bossHealth[index];
  boss = { x: arena.boss, y: floor - 37, hp: cleared ? 0 : health, max: health, timer: 1.1, phase: 'rest', dir: -1, turn: 0, target: 0, decoys: [], move: '', edit: null, column: 0, lights: 0, hitPose: 0, demon: false, auroraUsed: false };
  shots = [];
  hazards = [];
  gatesOpen = cleared;
  combatTime = 0;
  arenaSparks = [];
  saveArena();
  show('hud');
  updateHud();
}
function canSkipBoss() {
  return mode === 'hud' && pref.skipBosses && boss?.hp > 0 && !bossIntroPending();
}
function updateBossSkip() {
  const action = byId('skipBoss');
  action.hidden = !canSkipBoss() || boss?.phase === 'remixTransform';
  action.textContent = boss?.remixed ? 'Завершить бой' : 'Пропустить фазу';
}
byId('skipBoss').onclick = () => {
  if (!canSkipBoss() || boss.phase === 'remixTransform') return;
  shots = [];
  if (!boss.remixed && phaseDetails[room]) {
    const half = Math.floor(boss.max / 2);
    hitBoss(boss.hp - half, false, true);
    return;
  }
  hitBoss(boss.hp, false, true);
};
function updateHud() {
  updateBossSkip();
  const health = byId('healthPortrait');
  health.style.setProperty('--health', player.hp / maxPlayerHealth * 100 + '%');
  health.setAttribute('aria-valuemax', maxPlayerHealth);
  health.setAttribute('aria-valuenow', player.hp);
  const portrait = byId('bossPortrait');
  const portraitSource = bossPortraits[room];
  portrait.hidden = !portraitSource;
  if (portraitSource) {
    const photo = portrait.querySelector('img');
    if (photo.getAttribute('src') !== portraitSource) photo.src = portraitSource;
    portrait.dataset.boss = room;
    portrait.setAttribute('aria-label', 'Здоровье: ' + bosses[room][0]);
  }
  portrait.style.setProperty('--health', boss.hp / boss.max * 100 + '%');
  portrait.setAttribute('aria-valuenow', boss.hp);
  portrait.setAttribute('aria-valuemax', boss.max);
  byId('bossLabel').textContent = bosses[room][0];
  byId('bossStatus').hidden = gatesOpen;
}
function intersects(a, ax, ay, width, height) {
  return a.x < ax + width && a.x + 17 > ax && a.y < ay + height && a.y + 23 > ay;
}
function hitBoss(damage, melee = false, force = false) {
  if (!boss.hp || bossIntroPending() || (!force && (boss.car?.hp || boss.phase === 'remixTransform'))) return;
  boss.hp = Math.max(0, boss.hp - damage);
  boss.hitPose = .23;
  combatBurst(boss.x + 17, boss.y + 14, '#f7cb8f', 8);
  if (force && boss.car) boss.car.hp = 0;
  startRemixPhase(boss);
  if (melee) player.charge = Math.min(healChargeCost, player.charge + 1);
  tone(70, 0, .095, .04);
  if (!boss.hp) {
    gatesOpen = true;
    hazards = [];
    saveArena();
  }
  updateHud();
}
function strike(down = false) {
  if (player.attackWait > 0) return;
  player.heal = 0;
  player.down = down && !player.ground;
  player.attack = player.down ? .28 : .16;
  player.attackWait = .29;
  tone(108, 0, .07, .023, 'triangle');
  if (player.down) return;
  const edge = player.face > 0 ? player.x + 13 : player.x - 39;
  if (hitPhaseCar(edge, player.y, 43, 23, 2, true)) return;
  if (boss.x < edge + 43 && boss.x + 35 > edge && player.y + 20 > boss.y && player.y < boss.y + 37) {
    if (boss.move === 'guard' && boss.phase === 'warn') tone(540, 0, .08, .03);
    else hitBoss(2, true);
  }
}
function shoot() {
  if (player.shotWait > 0) return;
  player.heal = 0;
  player.shotWait = .37;
  shots.push({ x: player.x + (player.face > 0 ? 17 : -6), y: player.y + 9, vx: player.face * 335 });
  combatBurst(player.x + (player.face > 0 ? 17 : -2), player.y + 9, '#ffe4a8', 3);
  tone(290, 0, .07, .035, 'triangle');
}
function hazard(x, y, vx, vy, w, h, color, ttl = 2) {
  const active = { x, y, vx, vy, w, h, color, ttl };
  hazards.push(active);
  return active;
}
function fan() {
  for (const vy of [-90, -44, 0, 40]) {
    hazard(boss.x + 17, boss.y + 21, boss.dir * 166, vy, 8, 8, '#d7a4ff');
  }
}
function beginWarning() {
  const b = boss;
  if (beginRemixWarning(b)) return;
  b.move = bosses[room][4];
  if (room < openingAttackCycles.length) b.move = openingAttackCycles[room][b.turn % 3];
  if (b.move === 'weld') {
    if (b.demon) b.move = !b.auroraUsed || b.turn % 4 === 3 ? 'aurora' : b.turn % 2 ? 'cinder' : 'seam';
    else if (b.turn % 2) b.move = 'seam';
  }
  if (b.move === 'rocks' && b.hp <= b.max / 2 && b.turn % 2 === 1) b.move = 'fan';
  b.dir = Math.sign(player.x - b.x) || 1;
  b.target = Math.round(Math.max(40, Math.min(arena.width - 40, player.x + 8)));
  b.decoys = b.move === 'decoy' ? [63, 224, 385].filter(x => Math.abs(x - b.x) > 40).slice(0, 2) : [];
  b.phase = 'warn';
  b.timer = bosses[room][3];
  if (b.move === 'plugin') {
    b.column = b.target;
    b.decoys = [b.column - 76, b.column, b.column + 76].filter(x => x > 18 && x < arena.width - 18);
    b.timer = .83;
  }
  if (b.move === 'deploy') {
    b.dir = player.x < arena.width / 2 ? 1 : -1;
    b.timer = .87;
  }
  if (b.move === 'lane') b.dir = b.turn % 2 === 0 ? 1 : -1;
  if (b.move === 'flank') {
    b.column = Math.max(34, Math.min(arena.width - 58, player.x + (player.x < b.x ? -56 : 56)));
    b.timer = .69;
  }
  if (b.move === 'cross') b.timer = .90;
  if (b.move === 'beak') {
    b.column = Math.max(12, Math.min(arena.width - 47, b.x + b.dir * 104));
  }
  if (b.move === 'chat') {
    b.dir = player.x < b.x ? -1 : 1;
    b.timer = .79;
  }
  if (b.move === 'dive') {
    b.column = Math.max(32, Math.min(arena.width - 67, b.target - 17));
    b.timer = .92;
  }
  if (b.move === 'grab' || b.move === 'matRush') {
    const range = b.move === 'grab' ? 87 : 206;
    b.column = Math.max(12, Math.min(arena.width - 47, b.x + b.dir * range));
    if (b.move === 'matRush') b.timer = .69;
  }
  if (b.move === 'matSlam') b.timer = .91;
  if (b.move === 'seam') b.timer = .79;
  if (b.move === 'cinder') {
    b.decoys = [b.target - 74, b.target, b.target + 74].filter(x => x > 24 && x < arena.width - 24);
    b.timer = .77;
  }
  if (b.move === 'aurora') b.timer = .54;
  if (b.move === 'repeat') b.timer = .86;
  if (b.move === 'hats') { b.column = b.target; b.timer = .63; }
  if (b.move === 'drop') { b.column = Math.max(65, Math.min(arena.width - 65, b.target + (b.dir > 0 ? 44 : -44))); b.timer = .90; }
  if (b.move === 'live') { b.column = b.target; b.timer = .64; b.lights = 0; }
}
function releaseAttack() {
  const b = boss;
  b.phase = 'active';
  b.timer = .29;
  b.turn++;
  if (releaseRemixAttack(b)) return;
  switch (b.move) {
    case 'cut':
      b.edit = { x: b.x, dir: b.dir };
      cutWave(b.edit);
      break;
    case 'repeat':
      cutWave(b.edit);
      b.phase = 'echo';
      b.timer = .52;
      b.dir = Math.sign(player.x - b.x) || 1;
      break;
    case 'live':
      fireStudioLight();
      break;
    case 'bass':
      bassBeat(false);
      b.phase = 'bassUp';
      b.timer = .50;
      break;
    case 'hats':
      hatBeat();
      b.column = Math.max(32, Math.min(arena.width - 32, Math.round(player.x + 8) + (b.column < player.x + 8 ? 43 : -43)));
      b.phase = 'hatAgain';
      b.timer = .59;
      break;
    case 'drop':
      dropBeat();
      break;
    case 'cache': {
      const speed = 187;
      const packet = hazard(b.x + (b.dir < 0 ? -25 : 35), floor - 17, b.dir * speed, 0, 25, 17, '#84dbeb', 4.5);
      packet.returns = true;
      break;
    }
    case 'plugin':
      for (const x of b.decoys) hazard(x - 15, 47, 0, 305, 30, 21, '#d3adff', .62);
      break;
    case 'deploy':
      hazard(b.dir > 0 ? 0 : arena.width - 18, 83, b.dir * 180, 0, 18, floor - 83, '#ff926fa3', arena.width / 180 + .15);
      break;
    case 'guard':
      hazard(b.x + 14, floor - 17, b.dir * 215, 0, 10, 7, '#ffd27f');
      break;
    case 'decoy': {
      const nearest = b.decoys.reduce((best, x) => Math.abs(x - b.target) < Math.abs(best - b.target) ? x : best);
      b.x = nearest;
      b.dir = Math.sign(player.x - b.x) || 1;
      hazard(b.x + 12, floor - 11, b.dir * 196, 0, 11, 10, '#a2e77d');
      break;
    }
    case 'lane':
      lanePulse(b.dir, false, 0);
      b.phase = 'laneNext';
      b.timer = .43;
      break;
    case 'flank':
      b.phase = 'flankRun';
      b.timer = .46;
      break;
    case 'cross':
      lanePulse(1, false, 0);
      b.phase = 'crossNext';
      b.timer = .44;
      break;
    case 'slam':
      hazard(b.x + 16, floor - 12, -195, 0, 23, 12, '#a9f2ee');
      hazard(b.x + 16, floor - 12, 195, 0, 23, 12, '#a9f2ee');
      break;
    case 'beak':
      b.phase = 'peckRun';
      b.timer = .29;
      break;
    case 'chat':
      fireChat(false);
      b.phase = 'chatAgain';
      b.timer = .55;
      break;
    case 'dive':
      b.x = b.column;
      b.y = 63;
      b.phase = 'diving';
      b.timer = .30;
      break;
    case 'double':
      b.timer = .22;
      break;
    case 'grab':
      b.phase = 'grabRun';
      b.timer = .31;
      break;
    case 'matRush':
      b.phase = 'matRun';
      b.timer = .48;
      break;
    case 'matSlam':
      matWave(false);
      b.phase = 'matEcho';
      b.timer = .57;
      break;
    case 'fan':
      fan();
      break;
    case 'weld':
      for (const vy of [-54, -10, 38]) hazard(b.x + 17, b.y + 17, b.dir * 155, vy, 9, 8, '#d4f3ff', 2.8);
      break;
    case 'seam':
      for (const dir of [-1, 1]) hazard(b.x + 17 + (dir < 0 ? -23 : 0), floor - 18, dir * (b.demon ? 249 : 194), 0, 23, 18, '#ffd09a', 2.7);
      break;
    case 'cinder':
      for (const x of b.decoys) hazard(x - 16, floor - 72, 0, 0, 32, 72, '#ff926fa3', .37);
      break;
    case 'aurora':
      b.auroraUsed = true;
      b.phase = 'auroraCinematic';
      b.timer = 2.25;
      hazards = [];
      shots = [];
      tone(55, 0, .84, .075, 'sine');
      tone(82, .42, .95, .045, 'triangle');
      tone(110, 1.1, .84, .047, 'sine');
      break;
    case 'rocks':
      for (const x of [b.target - 74, b.target, b.target + 74]) {
        if (x > 12 && x < arena.width - 13) hazard(x - 9, 47, 0, 305, 18, 19, '#ffa1bd', .57);
      }
      break;
  }
  tone(65 + room * 9, 0, .13, .023);
}
function cutWave(edit) {
  const x = edit.x + (edit.dir < 0 ? -23 : 35);
  const speed = boss.hp <= boss.max / 2 ? 295 : 260;
  hazard(x, floor - 21, edit.dir * speed, 0, 26, 21, '#fff3d4', 3.5);
}
function fireStudioLight() {
  boss.lights++;
  hazard(boss.column - 29, 53, 0, 0, 58, floor - 53, '#ffc272b8', .28);
}
function bassBeat(high) {
  const b = boss;
  hazard(b.x + (b.dir < 0 ? -22 : 35), floor - (high ? 43 : 15),
    b.dir * (high ? 231 : 194), 0, 22, high ? 9 : 15, high ? '#aabffa' : '#8be1d8');
  tone(high ? 116 : 57, 0, .22, .052, 'triangle');
}
function hatBeat() {
  hazard(boss.column - 15, 57, 0, 0, 30, floor - 57, '#f2cb76a0', .20);
  tone(1550, 0, .038, .025, 'triangle');
}
function dropBeat() {
  const x = boss.column;
  const left = x - 33;
  const right = x + 33;
  hazard(0, floor - 23, 0, 0, left, 23, '#ae9bf5b5', .33);
  hazard(right, floor - 23, 0, 0, arena.width - right, 23, '#ae9bf5b5', .33);
  tone(49, 0, .31, .06, 'triangle');
  tone(73, .04, .20, .04, 'triangle');
}
function lanePulse(direction, high, offset) {
  const size = high ? 15 : 17;
  const x = direction > 0 ? offset : arena.width - 22 - offset;
  hazard(x, floor - (high ? 49 : size), direction * (high ? 225 : 183), 0, 22, size, high ? '#eda982' : '#9fe0c8', arena.width / 183 + .2);
  tone(high ? 235 : 160, 0, .12, .036, 'triangle');
}
function fireChat(high) {
  const b = boss;
  const x = b.dir > 0 ? 0 : arena.width - 25;
  const y = floor - (high ? 51 : 21);
  const bubble = hazard(x, y, b.dir * (high ? 224 : 195), 0, 25, 16, high ? '#a58dd9' : '#be9de4', arena.width / 195 + .2);
  bubble.isChat = true;
  tone(high ? 659 : 494, 0, .13, .035, 'triangle');
}
function matWave(echo) {
  const speed = echo ? 243 : 184;
  const height = echo ? 15 : 23;
  for (const dir of [-1, 1]) {
    const origin = boss.x + 17 + (dir < 0 ? -23 : 0);
    hazard(origin, floor - height, dir * speed, 0, 23, height, echo ? '#9fe8d8' : '#f1bf86', 2.8);
  }
  tone(echo ? 87 : 62, 0, .22, .052, 'triangle');
}
function updateBoss(dt) {
  const b = boss;
  b.timer -= dt;
  b.hitPose = Math.max(0, b.hitPose - dt);
  if (updateRemixPhase(b, dt)) return;
  if (b.timer <= 0) {
    if (b.phase === 'auroraCinematic') {
      b.column = Math.max(65, Math.min(arena.width - 65, Math.round(player.x + 8)));
      b.phase = 'auroraAim';
      b.timer = 1.08;
    } else if (b.phase === 'auroraAim') {
      const left = b.column - 43;
      const right = b.column + 43;
      hazard(0, floor - 43, 0, 0, left, 43, '#ffcb8cae', .42);
      hazard(right, floor - 43, 0, 0, arena.width - right, 43, '#ffcb8cae', .42);
      tone(66, 0, .37, .070, 'triangle');
      b.phase = 'return';
      b.timer = .86;
    } else if (b.phase === 'rest') beginWarning();
    else if (b.phase === 'warn') releaseAttack();
    else if (b.phase === 'matEcho') {
      matWave(true);
      b.phase = 'return';
      b.timer = .32;
    } else if (b.phase === 'chatAgain') {
      fireChat(true);
      b.phase = 'return';
      b.timer = .36;
    } else if (b.phase === 'diving') {
      b.y = floor - 37;
      b.phase = 'impact';
      b.timer = .33;
      hazard(b.x - 26, floor - 18, 0, 0, 87, 18, '#ffd28ca8', .28);
      tone(78, 0, .2, .055, 'triangle');
    } else if (b.phase === 'laneNext' || b.phase === 'crossNext') {
      const cross = b.phase === 'crossNext';
      lanePulse(cross ? -1 : b.dir, cross, 0);
      b.phase = 'return';
      b.timer = .31;
    } else if (b.phase === 'bassUp' || b.phase === 'hatAgain') {
      if (b.phase === 'bassUp') bassBeat(true);
      else hatBeat();
      b.phase = 'return';
      b.timer = .27;
    } else if (b.phase === 'echo') {
      cutWave(b);
      b.phase = 'return';
      b.timer = .29;
    } else if (b.move === 'live' && b.phase === 'active' && b.lights < 3) {
      b.phase = 'secondLight';
      b.timer = .64;
      const x = Math.round(player.x + 8);
      b.column = Math.max(40, Math.min(arena.width - 40, x));
    } else if (b.phase === 'secondLight') {
      fireStudioLight();
      b.phase = 'active';
      b.timer = .29;
    } else if (b.move === 'double' && b.phase === 'active') {
      b.phase = 'turn';
      b.timer = .37;
      b.dir = Math.sign(player.x - b.x) || 1;
    } else if (b.phase === 'turn') {
      b.phase = 'return';
      b.timer = .25;
    } else {
      b.phase = 'rest';
      b.timer = room === 0 ? (b.move === 'live' ? .82 : .64) : b.move === 'guard' ? 1.13 : .85;
    }
  }
  if (b.phase === 'grabRun' || b.phase === 'matRun') {
    const delta = b.column - b.x;
    const speed = b.phase === 'grabRun' ? 300 : 465;
    b.x += Math.sign(delta) * Math.min(Math.abs(delta), dt * speed);
  }
  if (b.phase === 'peckRun') {
    const delta = b.column - b.x;
    b.x += Math.sign(delta) * Math.min(Math.abs(delta), dt * 449);
  }
  if (b.phase === 'diving') b.y = floor - 37 - (floor - 100) * (b.timer / .30) ** 2;
  if (b.phase === 'flankRun') {
    const delta = b.column - b.x;
    b.dir = Math.sign(delta) || b.dir;
    b.x += Math.sign(delta) * Math.min(Math.abs(delta), dt * 900);
  }
  if ((b.phase === 'active' || b.phase === 'return') && b.move === 'double') {
    b.x = Math.max(20, Math.min(arena.width - 55, b.x + b.dir * 465 * dt));
  }
}
function updateShots(dt) {
  const active = shots;
  const remaining = [];
  for (const shot of active) {
    shot.x += shot.vx * dt;
    if (shot.x < -10 || shot.x > arena.width + 10) continue;
    if (hitPhaseCar(shot.x, shot.y, 7, 3, 1)) continue;
    if (!boss.hp || shot.x + 7 < boss.x || shot.x > boss.x + 35 || shot.y + 3 < boss.y || shot.y > boss.y + 37) {
      remaining.push(shot);
      continue;
    }
    if (zagirHopGuard(boss)) {
      combatBurst(shot.x + 4, shot.y + 2, '#c6e878', 5);
      tone(465, 0, .07, .025, 'triangle');
    } else if (boss.move === 'guard' && boss.phase === 'warn') {
      hazard(shot.vx > 0 ? boss.x - 9 : boss.x + 35, shot.y, -shot.vx * .74, 0, 9, 5, '#ff926b');
      tone(540, 0, .08, .03);
    } else hitBoss(1);
    // A transformation clears the array. Discard all shots from the previous phase.
    if (shots !== active) return;
  }
  shots = remaining;
}
function updateHazards(dt) {
  hazards = hazards.filter(h => {
    h.x += h.vx * dt;
    if (h.returns && (h.x <= 0 || h.x + h.w >= arena.width)) {
      h.returns = false;
      h.x = Math.max(0, Math.min(arena.width - h.w, h.x));
      h.vx *= -1;
      h.color = '#98a9ff';
      tone(174, 0, .13, .025, 'triangle');
    }
    h.y += h.vy * dt;
    h.ttl -= dt;
    return h.ttl > 0 && h.x > -30 && h.x < arena.width + 15 && h.y < floor;
  });
}
function targetHook() {
  const x = player.x + 8;
  const y = player.y + 10;
  let best = null;
  let distance = 220;
  for (const point of arena.hooks) {
    if (point.y > y + 17) continue;
    const dx = point.x - x;
    const score = Math.hypot(dx, point.y - y) + (dx * player.face < -12 ? 65 : 0);
    if (score < distance) {
      best = point;
      distance = score;
    }
  }
  return best;
}
function releaseHook(lift = -105) {
  player.hook = null;
  player.hookWait = .32;
  player.vy = lift;
}
function toggleHook() {
  if (player.hook) {
    releaseHook();
    return;
  }
  if (player.hookWait || player.dash) return;
  const point = targetHook();
  if (!point) return;
  player.hook = point;
  player.hookPose = .16;
  player.ground = false;
  player.face = Math.sign(point.x - player.x - 8) || player.face;
  tone(398, 0, .08, .036, 'triangle');
}
function stepHook(dt) {
  const point = player.hook;
  const dx = point.x - (player.x + 8);
  const dy = point.y + 14 - player.y;
  const distance = Math.hypot(dx, dy);
  const travel = 390 * dt;
  if (distance <= travel) {
    player.x = point.x - 8;
    player.y = point.y + 14;
    releaseHook();
    return;
  }
  player.x += dx / distance * travel;
  player.y += dy / distance * travel;
}
function dash() {
  if (player.dashWait) return;
  if (player.hook) releaseHook(0);
  player.heal = 0;
  player.dash = .14;
  player.dashWait = .48;
  tone(105, 0, .10, .032, 'triangle');
}
function jump() {
  if (!player.ground || player.dash) return;
  player.vy = -315;
  player.ground = false;
  tone(176, 0, .075, .021, 'triangle');
}
function movementDirection() {
  const right = keys.has('KeyD') || keys.has('ArrowRight') || touchHeld('right');
  const left = keys.has('KeyA') || keys.has('ArrowLeft') || touchHeld('left');
  return Number(right) - Number(left);
}
function holdingHealInput() {
  return keys.has('KeyS') || touchHeld('heal');
}
function updateHealing(dt, direction) {
  const p = player;
  if (!holdingHealInput() || direction || !p.ground || p.hook || p.hurt || p.dash || p.attack || p.shotWait || p.hp >= maxPlayerHealth || p.charge < healChargeCost) {
    p.heal = 0;
    return;
  }
  p.heal += dt;
  if (p.heal >= healDuration) {
    p.heal = 0;
    p.charge = 0;
    p.healRecover = .18;
    p.hp++;
    combatBurst(p.x + 8, p.y + 10, '#c9f39d', 8);
    tone(440, 0, .15, .045, 'triangle');
    updateHud();
  }
}
function bounceAttack(oldBottom) {
  const p = player;
  const b = boss;
  if (!p.attack || !p.down || !b.hp || p.vy < 0 ||
      p.x + 19 <= b.x || p.x - 2 >= b.x + 35 ||
      oldBottom > b.y + 9 || p.y + 32 < b.y) return;
  if (b.move === 'guard' && b.phase === 'warn') return;
  p.vy = -320;
  p.y = Math.min(p.y, b.y - 23);
  p.attack = 0;
  p.attackWait = .12;
  p.bouncePose = .19;
  hitBoss(2, true);
}
function step(dt) {
  const p = player;
  const b = boss;
  tickArenaSparks(dt);
  if (b.hp && ['auroraCinematic', 'remixTransform'].includes(b.phase)) {
    updateBoss(dt);
    return;
  }
  for (const timer of ['hurt', 'dash', 'dashWait', 'attack', 'attackWait', 'shotWait', 'hookWait', 'healRecover', 'landPose', 'bouncePose', 'hookPose']) p[timer] = Math.max(0, p[timer] - dt);
  const direction = movementDirection();
  updateHealing(dt, direction);
  if (!p.dash && !p.hook && direction) p.face = direction;
  if (p.hook) stepHook(dt);
  else {
    const oldBottom = p.y + 23;
    const hadGround = p.ground;
    p.vx = p.dash ? p.face * 480 : direction * 145;
    p.vy = p.dash ? 0 : p.vy + 830 * dt;
    p.x = Math.min(arena.width - (gatesOpen ? 0 : 29), Math.max(10, p.x + p.vx * dt));
    p.y += p.vy * dt;
    if (!p.dash) bounceAttack(oldBottom);
    p.ground = false;
    const gap = arena.gap;
    const ground = gatesOpen ? [[0, floor, gap.from], [gap.to, floor, arena.width - gap.to]] : [[0, floor, arena.width]];
    const landings = [...arena.platforms, ...ground];
    for (const [x, y, width] of landings) {
      if (p.vy >= 0 && oldBottom <= y + .001 && p.y + 23 >= y && p.x + 17 > x && p.x < x + width) {
        if (!hadGround && p.vy > 105) p.landPose = .12;
        p.y = y - 23;
        p.vy = 0;
        p.ground = true;
      }
    }
  }
  if (p.y > 270) {
    const nextHp = p.hp - 1;
    if (nextHp <= 0) {
      dialogue([['Игорь Морозов', 'Ещё раз. Теперь со шнуром.']], 'resume', () => startRoom(room));
      return;
    }
    Object.assign(p, { x: arena.gap.from - 39, y: floor - 23, vx: 0, vy: 0, hp: nextHp, ground: true, dash: 0, hook: null, hurt: .7 });
    updateHud();
  }
  if (p.x > arena.width - 12 && p.y < floor && gatesOpen) {
    if (room + 1 < bosses.length) enterRoom(room + 1);
    else {
      store(saveKey, { room, ending: true });
      startFinale();
    }
    return;
  }
  const intro = bossIntros[room];
  if (bossIntroPending() && p.x >= intro.approach) {
    shots = [];
    hazards = [];
    dialogue(intro.lines, intro.scene, () => {
      if (room === 0) almasIntroSeen = true;
      else if (room === 1) zagirIntroSeen = true;
      else if (room === 2) danilIntroSeen = true;
      else if (room === 3) artemIntroSeen = true;
      else if (room === 4) denisIntroSeen = true;
      else if (room === 5) muhammadIntroSeen = true;
      else leonidIntroSeen = true;
      saveArena();
      show('hud');
    });
    if (pref.music) {
      tone(room === 0 ? 130.81 : 98, 0, .7, .036, 'sine');
      tone(room === 0 ? 155.56 : 147, .26, .8, .026, 'sine');
      tone(room === 0 ? 196 : 174.61, .56, .8, .023, 'sine');
    }
    return;
  }
  if (b.hp && !bossIntroPending()) updateBoss(dt);
  updateShots(dt);
  if (bossIntroPending() || b.phase === 'remixTransform') return;
  if (!b.hp) return;
  updateHazards(dt);
  const peck = b.phase === 'peckRun' && intersects(p, b.x + (b.dir > 0 ? 35 : -27), b.y + 3, 27, 21);
  const grab = b.phase === 'grabRun' && intersects(p, b.x + (b.dir > 0 ? 24 : -20), b.y + 7, 31, 30);
  const carHit = b.car?.hp && b.phase === 'remixAttack' && intersects(p, b.car.x, floor - 25, 59, 25);
  const hit = carHit || grab || peck || intersects(p, b.x, b.y, 35, 37) || hazards.some(h => intersects(p, h.x, h.y, h.w, h.h));
  if (!p.hurt && !p.dash && hit) {
    if (p.hook) releaseHook();
    p.heal = 0;
    const superHit = b.move === 'wrestlerSuper' && b.phase === 'remixAttack' && intersects(p, b.x, b.y, 35, 37);
    p.hp = Math.max(0, p.hp - (superHit ? 2 : 1));
    p.hurt = .85;
    combatBurst(p.x + 8, p.y + 10, '#ffc1a8', 10);
    p.x = Math.max(10, Math.min(arena.width - 30, p.x + (p.x < b.x ? -21 : 21)));
    p.vy = grab ? -195 : -126;
    if (grab) {
      p.x = Math.min(arena.width - 30, Math.max(10, p.x + b.dir * 45));
      b.phase = 'grabRelease';
      b.timer = .42;
    }
    tone(88, 0, .14, .045, 'sawtooth');
    if (!p.hp) {
      dialogue([['Игорь Морозов', 'Ладно. Ещё попытка.']], 'resume', () => startRoom(room));
      return;
    }
    updateHud();
  }
}
function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function cave(chapter, width = 480) {
  rect(0, 0, width, 270, '#17111d');
  for (let i = 0; i < Math.ceil(width / 41) + 1; i++) {
    const x = i * 41 - 20;
    const h = 63 + (i * 37 + chapter * 19) % 106;
    rect(x, 221 - h, 31, h, i % 2 ? '#221829' : '#2b1d32');
    rect(x + 7, 217 - h, 19, 4, '#322239');
  }
  rect(0, floor, width, 49, '#352332');
  rect(0, floor, width, 4, '#76505d');
  for (let x = 0; x < width; x += 44) rect(x, 239 + x % 9, 29, 2, '#4e3546');
}
const skin = ['#dca482','#edb78c','#cc8a6e','#dba681','#be8266','#ebba91','#cf9578','#e3ad84'];
const hair = ['#50342e','#38262b','#513623','#2e282d','#6d4631','#392c32','#5d3b31','#292632'];
const clothes = ['#ffdb91', ...bosses.map(b => b[1])];
const sceneHeight = { standing: 37, sitting: 31 };
const sceneSpriteHeights = [{ standing: 221, sitting: 153 }, { standing: 286, sitting: 193 }];
function person(x, feet, index, motion = 'idle', scale = 1, facing = 1, phase = 0) {
  const size = motion === 'sit' ? 'sitting' : 'standing';
  const height = sceneHeight[size] * scale;
  if (index === 0) {
    let pose = igorIdleFrame();
    if (motion === 'walk') pose = 5 + Math.floor(dialogueTime * 11) % 5;
    if (motion === 'sit') pose = 33;
    if (motion === 'hang') pose = 28;
    if (motion === 'lower') pose = Math.floor(dialogueTime * 5) % 2 ? 28 : 27;
    if (drawSprite(igorAtlas, igorCell, sceneSpriteHeights[index][size], pose, x, feet, height, facing)) return;
  }
  if (index === 1) {
    const walking = motion === 'walk';
    const beat = (dialogueTime * 9 + phase) % 4;
    const frame = motion === 'sit' ? 15 : walking ? [8, 10, 8, 1][Math.floor(beat)] : [0, 1, 0, 2][Math.floor(beat)];
    const bob = walking ? Math.sin(beat / 2 * Math.PI) ** 2 * 1.5 : 0;
    if (drawSprite(almasAtlas, almasCell, sceneSpriteHeights[index][size], frame, x, feet - bob, height, facing)) return;
  }
  if (index === 2) {
    if (motion === 'walk') {
      const step = Math.floor(dialogueTime * 10 + phase) % 6;
      if (drawSprite(zagirWalkAtlas, zagirWalkCell, 452, step, x, feet, height, facing)) return;
    }
    const beat = Math.floor(dialogueTime * 5 + phase) % 4;
    const frame = motion === 'sit' ? 3 : [0, 1, 0, 2][beat];
    const nativeHeight = motion === 'sit' ? 258 : 299;
    if (drawSprite(zagirAtlas, zagirCell, nativeHeight, frame, x, feet, height, facing)) return;
  }
  if (index === 3) {
    if (motion === 'walk') {
      const step = Math.floor(dialogueTime * 10 + phase) % 6;
      if (drawSprite(danilWalkAtlas, danilWalkCell, 469, step, x, feet, height, facing)) return;
    }
    const frame = motion === 'sit' ? 2 : [0, 0, 1, 0][Math.floor(dialogueTime * 4 + phase) % 4];
    if (drawSprite(danilAtlas, danilCell, motion === 'sit' ? 244 : 306, frame, x, feet, height, facing)) return;
  }
  if (index === 4) {
    if (motion === 'walk') {
      const step = Math.floor(dialogueTime * 10 + phase) % 6;
      if (drawSprite(artemWalkAtlas, artemWalkCell, 452, step, x, feet, height, facing)) return;
    }
    const frame = motion === 'sit' ? 2 : [0, 0, 1, 0][Math.floor(dialogueTime * 4 + phase) % 4];
    if (drawSprite(artemAtlas, artemCell, motion === 'sit' ? 249 : 295, frame, x, feet, height, facing)) return;
  }
  if (index === 5) {
    if (motion === 'walk') {
      const step = Math.floor(dialogueTime * 10 + phase) % 6;
      if (drawSprite(denisWalkAtlas, denisWalkCell, 451, step, x, feet, height, facing)) return;
    }
    const frame = motion === 'sit' ? 2 : [0, 0, 1, 0][Math.floor(dialogueTime * 4 + phase) % 4];
    if (drawSprite(denisAtlas, denisCell, motion === 'sit' ? 252 : 291, frame, x, feet, height, facing)) return;
  }
  if (index === 6) {
    if (motion === 'walk') {
      const step = Math.floor(dialogueTime * 10 + phase) % 6;
      if (drawSprite(muhammadWalkAtlas, muhammadWalkCell, 466, step, x, feet, height, facing)) return;
    }
    const frame = motion === 'sit' ? 2 : [0, 0, 1, 0][Math.floor(dialogueTime * 4 + phase) % 4];
    if (drawSprite(muhammadAtlas, muhammadCell, motion === 'sit' ? 240 : 294, frame, x, feet, height, facing)) return;
  }
  if (index === 7) {
    if (motion === 'walk') {
      const step = Math.floor(dialogueTime * 10 + phase) % 6;
      if (drawSprite(leonidWalkAtlas, leonidWalkCell, 444, step, x, feet, height, facing)) return;
    }
    const frame = motion === 'sit' ? 2 : [0, 0, 1, 0][Math.floor(dialogueTime * 4 + phase) % 4];
    if (drawSprite(leonidAtlas, leonidCell, motion === 'sit' ? 259 : 299, frame, x, feet, height, facing)) return;
  }
  const walk = motion === 'walk';
  const sit = motion === 'sit';
  const tick = dialogueTime * 10 + phase;
  const stride = walk ? Math.sin(tick) * 4 : 0;
  const bob = walk ? Math.abs(Math.sin(tick)) * 2 : 0;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(feet - bob));
  const figureScale = height / (sit ? 31 : 37);
  ctx.scale(figureScale * facing, figureScale);
  const waist = sit ? -7 : -13;
  rect(-7 + stride, waist, 6, sit ? 6 : 12, '#251f31');
  rect(1 - stride, waist, 6, sit ? 6 : 12, '#453a50');
  rect(-7 + stride, -3, 8, 3, '#16131d');
  rect(1 - stride, -3, 8, 3, '#16131d');
  rect(-8, waist - 12, 16, 13, clothes[index]);
  rect(-8, waist - 11, 4, 10, '#21112049');
  rect(3, waist - 10 + stride, 6, 9, clothes[index]);
  rect(4, waist - 3 + stride, 5, 4, skin[index]);
  rect(-6, waist - 22, 12, 11, skin[index]);
  rect(-6, waist - 24, 12, 5, hair[index]);
  rect(-7, waist - 22, 3, 7, hair[index]);
  rect(2, waist - 18, 2, 2, '#241a23');
  if (index % 3 === 1) rect(0, waist - 13, 6, 2, hair[index]);
  ctx.restore();
}
function sign(x, y, label, color) {
  rect(x, y, 65, 16, color);
  ctx.fillStyle = '#fff1df';
  ctx.font = 'bold 9px monospace';
  ctx.fillText(label, x + 7, y + 11);
}
function town(inside) {
  rect(0, 0, 480, 270, '#1b1a2c');
  for (let i = 0; i < 10; i++) {
    rect(i * 52, 126 - i % 3 * 15, 44, 80, '#302940');
    rect(i * 52 + 6, 135 - i % 3 * 15, 9, 13, '#756065');
  }
  rect(0, 190, 480, 80, '#352936');
  rect(0, 190, 480, 4, '#685366');
  rect(339, 108, 100, 82, '#53394a');
  rect(368, 134, 43, 56, '#201927');
  sign(356, 113, inside ? 'ПРОХОД' : 'КБ', inside ? '#745357' : '#be534e');
}
function paintShaft(cue) {
  const fall = cue === 'fall';
  const descend = cue === 'climb';
  const curse = cue === 'curse';
  const depth = descend ? Math.min(1, dialogueTime / 2.45) : 0;
  const camera = depth * 155;
  rect(0, 0, 480, 270, '#07060b');
  rect(0, 0, 139, 270, '#181322');
  rect(432, 0, 48, 270, '#181322');
  for (let i = 0; i < 10; i++) {
    const y = i * 36 - 28 - camera % 36;
    rect(105 + i % 2 * 15, y, 34, 26, '#251a2a');
    rect(434, y + 13, 30, 18, '#241a2d');
  }
  if (curse) {
    rect(0, 163, 187, 56, '#302333');
    rect(0, 163, 187, 4, '#58404d');
    rect(206, 78, 111, 63, '#35232c');
    rect(212, 84, 99, 50, '#60404b');
    sign(229, 94, 'ПОГРЕБ', '#55414a');
    rect(253, 117, 18, 3, '#d0898e');
    rect(187, 170, 293, 42, '#25112b');
    for (let i = 0; i < 8; i++) {
      const t = (dialogueTime * 17 + i * 17) % 29;
      rect(202 + i * 31, 170 - t, 3, 3, '#c96cad88');
    }
    person(130, 163, 0);
    return;
  }
  rect(0, 99 - camera, 161, 17, '#795566');
  rect(161, 102 - camera, 27, 13, '#9a6b75');
  const heroFeet = 156 + depth * 112;
  rect(166, 112 - camera, 3, Math.max(0, heroFeet - 142 + camera), '#ffdb91');
  const light = ctx.createRadialGradient(166, heroFeet - 17, 3, 166, heroFeet - 17, 88 - depth * 39);
  light.addColorStop(0, '#d3964d44');
  light.addColorStop(1, '#d3964d00');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 480, 270);
  person(166, heroFeet, 0, descend ? 'lower' : 'hang');
  if (fall) {
    for (let i = 0; i < 7; i++) {
      const time = Math.max(0, dialogueTime - i * .035);
      const feet = 112 + i % 3 * 5 + 148 * time * time + 48 * time;
      if (feet > 221) continue;
      ctx.globalAlpha = Math.min(1, (221 - feet) / 52);
      person(197 + i * 33, feet, i + 1, 'idle', 1, -1);
      ctx.globalAlpha = 1;
    }
  }
  if (descend) {
    const darkness = Math.max(0, (depth - .44) / .56);
    rect(0, 0, 480, 270, 'rgba(0,0,0,' + darkness + ')');
  }
}
function paintAlmasIntro(cue) {
  cave(0);
  const lit = cue === 'onAir';
  const dim = .25 + Math.sin(dialogueTime * 2.8) * .04;
  rect(0, 0, 480, 270, '#0f0b18a8');
  rect(275, 49, 135, 145, '#241a2d');
  rect(282, 56, 121, 129, '#181322');
  const source = ctx.createRadialGradient(245, 113, 12, 245, 113, 116);
  source.addColorStop(0, lit ? '#d2546388' : 'rgba(125,155,185,' + dim + ')');
  source.addColorStop(1, '#00000000');
  ctx.fillStyle = source;
  ctx.fillRect(130, 23, 248, 200);
  sign(289, 68, 'ЭФИР', lit ? '#ad3e51' : '#423244');
  rect(207, 159, 104, 8, '#5e475a');
  rect(215, 166, 6, 25, '#493747');
  rect(296, 166, 6, 25, '#493747');
  rect(221, 110, 53, 39, '#5f536a');
  rect(225, 114, 45, 28, '#25384b');
  rect(242, 149, 10, 10, '#47394d');
  for (let i = 0; i < 4; i++) {
    rect(230 + i * 7, 133 - i % 2 * 3, 5, 2, '#9bb5be');
  }
  drawAlmas(284, -1, lit ? 11 : cue === 'monitor' ? 15 : lineIndex === 3 ? 9 : 3, 190);
  if (cue !== 'monitor') {
    const walk = lineIndex === 2 ? Math.min(1, dialogueTime / 1.15) : 1;
    person(112 + 55 * walk, 190, 0, walk < 1 ? 'walk' : 'idle');
  }
}
function paintZagirIntro(cue) {
  cave(1);
  rect(0, 0, 480, 270, '#110d20af');
  const light = ctx.createRadialGradient(276, 135, 8, 276, 135, 135);
  light.addColorStop(0, cue === 'drop' ? '#855bcba6' : '#5478998c');
  light.addColorStop(1, '#00000000');
  ctx.fillStyle = light;
  ctx.fillRect(140, 27, 278, 190);
  paintBeatStation(287, 188, cue === 'drop');
  drawZagir(261, -1, cue === 'listen' ? 3 : cue === 'drop' ? 10 : cue === 'pads' ? 8 : 15, 188);
  if (cue === 'approach' || cue === 'drop') {
    const t = cue === 'approach' ? Math.min(1, dialogueTime) : 1;
    person(112 + 55 * t, 188, 0, t < 1 ? 'walk' : 'idle');
  }
}
function paintBeatStation(x, feet, lit) {
  rect(x, feet - 29, 61, 8, '#5d4d67');
  rect(x + 5, feet - 21, 5, 21, '#382d49');
  rect(x + 49, feet - 21, 5, 21, '#382d49');
  rect(x + 7, feet - 40, 45, 11, '#242033');
  for (let i = 0; i < 6; i++) {
    rect(x + 10 + i * 6, feet - 37, 4, 4, lit || Math.floor(dialogueTime * 5) % 6 === i ? '#d5a5ff' : '#667591');
  }
}
function paintServerRack(x, feet, alarm) {
  rect(x, feet - 83, 45, 80, '#2b2b48');
  rect(x + 4, feet - 79, 37, 70, '#161b32');
  for (let i = 0; i < 5; i++) {
    rect(x + 8, feet - 73 + i * 13, 30, 8, '#454866');
    rect(x + 11, feet - 71 + i * 13, 4, 3, alarm || Math.floor(dialogueTime * 5 + i) % 4 === 1 ? '#ed977f' : '#81c5b7');
  }
}
function paintDanilIntro(cue) {
  cave(2);
  rect(0, 0, 480, 270, '#171226b0');
  paintServerRack(270, 191, cue === 'deploy');
  paintServerRack(327, 191, cue === 'deploy');
  rect(247, 158, 95, 6, '#51415e');
  rect(251, 164, 4, 26, '#40324c');
  rect(333, 164, 4, 26, '#40324c');
  const blink = Math.floor(dialogueTime * 2) % 2 === 0;
  if (cue !== 'terminal') {
    sign(248, 77, 'БИТРИКС', cue === 'deploy' ? '#a84e5a' : '#514377');
    if (blink || cue !== 'windows') sign(318, 95, 'WORDPRESS', '#485b7a');
    person(112 + 55 * (cue === 'approach' ? Math.min(1, dialogueTime) : 1), 190, 0, cue === 'approach' && dialogueTime < 1 ? 'walk' : 'idle');
  }
  drawDanil(237, -1, cue === 'terminal' ? 2 : cue === 'deploy' ? 10 : cue === 'windows' ? 8 : 3, 190);
}
function paintMatchBoard(x, y, lit) {
  rect(x, y, 105, 31, '#282337');
  rect(x + 2, y + 2, 101, 27, '#131520');
  rect(x + 10, y + 21, 33, 2, '#8fc2b1');
  rect(x + 62, y + 21, 33, 2, '#c58a86');
  sign(x + 20, y + 4, lit ? 'ИГРА' : '00 : 00', lit ? '#805164' : '#344053');
}
function paintArtemIntro(cue) {
  cave(3);
  rect(0, 0, 480, 270, '#15131da5');
  paintMatchBoard(259, 70, cue === 'push');
  const light = ctx.createRadialGradient(241, 134, 5, 241, 134, 114);
  light.addColorStop(0, cue === 'push' ? '#ba6b7b7a' : '#6fa6b96b');
  light.addColorStop(1, '#00000000');
  ctx.fillStyle = light;
  ctx.fillRect(126, 23, 230, 219);
  rect(225, 144, 43, 26, '#516477');
  rect(229, 147, 35, 18, '#2b4551');
  rect(239, 170, 13, 5, '#394052');
  rect(217, 175, 71, 5, '#654b62');
  drawArtem(266, -1, cue === 'listen' ? 2 : cue === 'push' ? 10 : cue === 'board' ? 8 : 3, 191);
  if (cue !== 'listen') {
    const t = cue === 'approach' ? Math.min(1, dialogueTime) : 1;
    person(112 + 55 * t, 191, 0, t < 1 ? 'walk' : 'idle');
  }
}
function paintStreamStation(x, feet, alert) {
  rect(x, feet - 42, 75, 35, '#3c3151');
  rect(x + 4, feet - 38, 67, 25, '#20192c');
  for (let i = 0; i < 3; i++) {
    rect(x + 10, feet - 34 + i * 7, 37 + (i % 2) * 13, 3, alert ? '#e5b3ff' : '#8c77a8');
  }
  rect(x + 35, feet - 10, 5, 6, '#51415e');
  rect(x - 5, feet - 5, 85, 5, '#584467');
  sign(x + 5, feet - 65, 'В ЭФИРЕ', alert ? '#944861' : '#464367');
}
function paintDenisIntro(cue) {
  cave(4);
  rect(0, 0, 480, 270, '#140c219e');
  const alert = cue === 'beak' || cue === 'chat';
  const glow = ctx.createRadialGradient(260, 145, 7, 260, 145, 130);
  glow.addColorStop(0, alert ? '#9862b989' : '#5369ab8a');
  glow.addColorStop(1, '#00000000');
  ctx.fillStyle = glow;
  ctx.fillRect(130, 23, 260, 218);
  paintStreamStation(225, 185, alert);
  drawDenis(283, -1, cue === 'desk' ? 2 : cue === 'beak' ? 4 : cue === 'chat' ? 8 : 3, 190);
  if (cue !== 'desk') {
    const t = cue === 'approach' ? Math.min(1, dialogueTime) : 1;
    person(112 + 55 * t, 190, 0, t < 1 ? 'walk' : 'idle');
  }
}
function paintWrestlingMat(x, feet, width, lit) {
  rect(x, feet - 7, width, 7, '#45685f');
  rect(x + 4, feet - 7, width - 8, 2, '#91b6a4');
  rect(x + 15, feet - 4, width - 30, 2, lit ? '#f0be84' : '#668e80');
  for (const post of [x + 5, x + width - 11]) {
    rect(post, feet - 73, 6, 66, '#53766e');
    rect(post - 1, feet - 73, 8, 7, '#a7c7b1');
  }
  rect(x + 11, feet - 48, width - 22, 2, '#86ac9b77');
  rect(x + 11, feet - 34, width - 22, 2, '#86ac9b77');
}
function paintMuhammadIntro(cue) {
  cave(5);
  rect(0, 0, 480, 270, '#0f1b1aa8');
  const light = ctx.createRadialGradient(244, 151, 6, 244, 151, 138);
  light.addColorStop(0, '#9bb48a99');
  light.addColorStop(1, '#00000000');
  ctx.fillStyle = light;
  ctx.fillRect(102, 25, 284, 208);
  paintWrestlingMat(124, 194, 245, cue === 'ready');
  if (cue === 'bench') {
    rect(254, 172, 65, 6, '#637c6c');
    rect(259, 178, 5, 14, '#455f56');
    rect(307, 178, 5, 14, '#455f56');
  } else {
    const t = cue === 'approach' ? Math.min(1, dialogueTime) : 1;
    person(112 + 55 * t, 190, 0, t < 1 ? 'walk' : 'idle');
  }
  drawMuhammad(268, -1, cue === 'bench' ? 2 : cue === 'ready' ? 4 : 3, 191);
}
function paintForge(x, feet, hot) {
  rect(x, feet - 108, 81, 102, '#3c293e');
  rect(x + 6, feet - 101, 69, 92, '#211824');
  rect(x + 12, feet - 69, 57, 47, '#4d323c');
  for (let i = 0; i < 6; i++) {
    rect(x + 15 + i * 8, feet - 33 - (i * 13 + Math.floor(dialogueTime * 11)) % 38, 4, 3, hot ? '#ffc579' : '#697889');
  }
  rect(x + 13, feet - 21, 54, 4, hot ? '#a64b37' : '#45455a');
}
function paintLeonidIntro(cue) {
  cave(6);
  rect(0, 0, 480, 270, '#1b121da4');
  const hot = cue === 'ember' || cue === 'ready';
  const glow = ctx.createRadialGradient(253, 143, 4, 253, 143, 127);
  glow.addColorStop(0, hot ? '#ee79558f' : '#92adc789');
  glow.addColorStop(1, '#00000000');
  ctx.fillStyle = glow;
  ctx.fillRect(126, 16, 254, 226);
  paintForge(240, 191, hot);
  drawLeonid(295, -1, hot ? 10 : cue === 'forge' ? 4 : 3, 191);
  if (cue !== 'forge') {
    const t = cue === 'approach' ? Math.min(1, dialogueTime) : 1;
    person(112 + 55 * t, 190, 0, t < 1 ? 'walk' : 'idle');
  }
}
function paintDialogue() {
  const cue = speech[lineIndex]?.[2];
  const move = Math.min(1, dialogueTime / 3.2);
  if (dialogueScene === 'leonidIntro') {
    paintLeonidIntro(cue);
    return;
  }
  if (dialogueScene === 'muhammadIntro') {
    paintMuhammadIntro(cue);
    return;
  }
  if (dialogueScene === 'denisIntro') {
    paintDenisIntro(cue);
    return;
  }
  if (dialogueScene === 'artemIntro') {
    paintArtemIntro(cue);
    return;
  }
  if (dialogueScene === 'danilIntro') {
    paintDanilIntro(cue);
    return;
  }
  if (dialogueScene === 'zagirIntro') {
    paintZagirIntro(cue);
    return;
  }
  if (dialogueScene === 'almasIntro') {
    paintAlmasIntro(cue);
    return;
  }
  if (dialogueScene === 'resume') {
    cave(room);
    person(70, 193, 0);
    return;
  }
  if (dialogueScene === 'finale') {
    paintShopFinale(cue);
    return;
  }
  if (cue === 'home' || cue === 'door') {
    const painted = paintDormBackdrop();
    if (!painted) {
      rect(0, 0, 480, 270, '#342638');
      rect(42, 67, 63, 53, '#211c32');
      rect(71, 68, 3, 50, '#735365');
      rect(42, 92, 63, 3, '#735365');
      rect(363, 71, 52, 112, '#806058');
      rect(368, 77, 41, 106, '#34243a');
      rect(400, 123, 5, 3, '#edbd76');
    }
    const leaving = cue === 'door';
    if (!painted) rect(0, 183, 480, 87, '#4b3541');
    if (!paintDormFurniture(80, 119, 239, 60, false)) {
      rect(86, 122, 224, 53, '#8a5d6e');
    }
    for (let i = 0; i < 8; i++) {
      const x = 106 + i * 25 + (leaving ? Math.min(125, move * 210) : 0);
      person(x, leaving ? 182 : 166, i, leaving ? 'walk' : 'sit', 1, 1, i / 2);
    }
    if (!paintDormFurniture(160, 166, 90, 23, true)) {
      rect(163, 165, 86, 7, '#aa7968');
      rect(169, 172, 5, 13, '#79564e');
      rect(237, 172, 5, 13, '#79564e');
    }
    return;
  }
  if (cue === 'street' || cue === 'entry') {
    town(true);
    const start = cue === 'street' ? 45 : 179;
    for (let i = 0; i < 8; i++) {
      const x = start + i * 23 + move * 123;
      if (x < 390) person(x, 189, i, move < 1 ? 'walk' : 'idle', 1, 1, i / 2);
    }
    return;
  }
  cave(2);
  if (cue === 'tunnel') {
    rect(0, 151, 480, 68, '#392738');
    rect(0, 151, 480, 4, '#916574');
    for (let i = 0; i < 8; i++) {
      person(57 + i * 35 + move * 51, 151, i, move < 1 ? 'walk' : 'idle');
    }
    rect(198, 155, 32, 3, '#1a121e');
    rect(220, 158, 4, 11, '#1a121e');
    return;
  }
  paintShaft(cue);
}
function almasFrame(b) {
  if (b.phase === 'warn' && b.move === 'live') return b.timer > .2 ? 10 : 11;
  if (b.move === 'live' && ['active', 'secondLight', 'return'].includes(b.phase)) return 11;
  if (['warn', 'echo'].includes(b.phase)) return b.timer > .28 ? 4 : 5;
  if (['active', 'return'].includes(b.phase)) return b.timer > .18 ? 6 : 7;
  if (b.hitPose) return b.hitPose > .12 ? 12 : 13;
  if (b.move && b.timer > .35) return 8;
  return [0, 0, 1, 0, 2, 0][Math.floor(dialogueTime * 4) % 6];
}
function drawAlmas(x, direction, frame, feet = floor) {
  if (drawSprite(almasAtlas, almasCell, 290, frame, x + 17, feet, 45, direction)) return;
  const raised = frame >= 4 && frame <= 6;
  person(x + 17, feet, 1, 'idle', 1.17, direction);
  rect(x + 5, feet - 48, 25, 8, '#201923');
  rect(x, feet - 41, 35, 4, '#17131c');
  rect(x + (direction > 0 ? 18 : 8), feet - 33, 11, 3, '#a7bacc');
  const hand = x + (direction > 0 ? 30 : 1);
  const height = raised ? feet - 43 : feet - 23;
  rect(hand, height, 3, 17, '#a67b60');
  rect(hand - 4, height, 11, 5, '#666275');
}
function zagirFrame(b) {
  if (b.phase === 'warn') return b.move === 'drop' ? 10 : b.move === 'hats' ? 8 : b.timer < .26 ? 5 : 4;
  if (b.phase === 'bassUp') return b.timer > .27 ? 6 : 5;
  if (b.phase === 'hatAgain') return b.timer > .3 ? 9 : 8;
  if (b.phase === 'active' || b.phase === 'return') return b.move === 'drop' ? 11 : b.move === 'hats' ? 9 : 6;
  if (b.hitPose) return b.hitPose > .12 ? 12 : 13;
  return b.move && b.timer > .40 ? 7 : [0, 1, 0, 2][Math.floor(dialogueTime * 4) % 4];
}
function drawZagir(x, direction, frame, feet = floor) {
  if (drawSprite(zagirAtlas, zagirCell, 299, frame, x + 17, feet, 43, direction)) return;
  person(x + 17, feet, 2, 'idle', 1.17, direction);
}
function danilFrame(b) {
  if (b.phase === 'warn') return b.move === 'deploy' ? 10 : b.move === 'plugin' ? 8 : b.timer < .25 ? 4 : 6;
  if (b.phase === 'active' || b.phase === 'return') return b.move === 'deploy' ? 11 : b.move === 'plugin' ? 9 : 5;
  if (b.hitPose) return b.hitPose > .12 ? 12 : 13;
  return b.move && b.timer > .4 ? 7 : [0, 0, 1, 15][Math.floor(dialogueTime * 4) % 4];
}
function drawDanil(x, direction, frame, feet = floor) {
  if (drawSprite(danilAtlas, danilCell, 306, frame, x + 17, feet, 43, direction)) return;
  person(x + 17, feet, 3, 'idle', 1.17, direction);
}
function artemFrame(b) {
  if (b.phase === 'warn') return b.move === 'flank' ? 5 : b.move === 'cross' ? 10 : 4;
  if (b.phase === 'flankRun') return 6;
  if (b.phase === 'crossNext') return 11;
  if (b.phase === 'laneNext') return 9;
  if (b.hitPose) return b.hitPose > .12 ? 12 : 13;
  return b.move && b.timer > .4 ? 7 : [0, 0, 1, 15][Math.floor(dialogueTime * 4) % 4];
}
function drawArtem(x, direction, frame, feet = floor) {
  if (drawSprite(artemAtlas, artemCell, 295, frame, x + 17, feet, 43, direction)) return;
  person(x + 17, feet, 4, 'idle', 1.17, direction);
}
function denisFrame(b) {
  if (b.phase === 'warn') return b.move === 'beak' ? 4 : b.move === 'chat' ? 8 : 10;
  if (b.phase === 'peckRun') return b.timer > .10 ? 5 : 6;
  if (b.phase === 'chatAgain') return 9;
  if (b.phase === 'diving') return 10;
  if (b.phase === 'impact') return 11;
  if (b.hitPose) return b.hitPose > .12 ? 12 : 13;
  return b.move && b.timer > .4 ? 7 : [0, 0, 1, 15][Math.floor(dialogueTime * 4) % 4];
}
function drawDenis(x, direction, frame, feet = floor) {
  if (drawSprite(denisAtlas, denisCell, 291, frame, x + 17, feet, 43, direction)) return;
  person(x + 17, feet, 5, 'idle', 1.17, direction);
}
function muhammadFrame(b) {
  if (b.phase === 'warn') return b.move === 'matSlam' ? 10 : b.move === 'matRush' ? 8 : 4;
  if (b.phase === 'grabRun') return 5;
  if (b.phase === 'grabRelease') return 6;
  if (b.phase === 'matRun') return 9;
  if (b.phase === 'matEcho' || (b.move === 'matSlam' && b.phase === 'return')) return 11;
  if (b.hitPose) return b.hitPose > .12 ? 12 : 13;
  return b.move && b.timer > .4 ? 7 : [0, 0, 1, 15][Math.floor(dialogueTime * 4) % 4];
}
function drawMuhammad(x, direction, frame, feet = floor) {
  if (drawSprite(muhammadAtlas, muhammadCell, 294, frame, x + 17, feet, 43, direction)) return;
  person(x + 17, feet, 6, 'idle', 1.17, direction);
}
function leonidFrame(b) {
  if (b.phase === 'remixTransform') return b.timer > 2.85 ? 10 : 15;
  if (b.move === 'aurora' && ['warn', 'auroraCinematic', 'auroraAim'].includes(b.phase)) return 10;
  if (b.phase === 'warn') return b.move === 'cinder' ? 8 : b.move === 'seam' ? 5 : 4;
  if (b.phase === 'active' || b.phase === 'return') return b.move === 'aurora' ? 11 : b.move === 'cinder' ? 9 : b.move === 'seam' ? 6 : 9;
  if (b.hitPose) return b.hitPose > .12 ? 12 : 13;
  return b.move && b.timer > .4 ? 7 : [0, 0, 1, 15][Math.floor(dialogueTime * 4) % 4];
}
function drawLeonid(x, direction, frame, feet = floor, demon = false) {
  const atlas = demon ? leonidDemonAtlas : leonidAtlas;
  if (drawSprite(atlas, leonidCell, 299, frame, x + 17, feet, demon ? 52 : 43, direction)) return;
  person(x + 17, feet, 7, 'idle', 1.17, direction);
}
function paintAurora() {
  const t = 1 - boss.timer / 2.25;
  ctx.save();
  rect(0, 0, 480, 270, '#100b1ded');
  const glow = ctx.createRadialGradient(244, 110, 6, 244, 110, 176);
  glow.addColorStop(0, '#9d4c667b');
  glow.addColorStop(1, '#00000000');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 480, 270);
  for (let i = 0; i < 5; i++) {
    rect((i * 95 + t * 80) % 480, 147 + i * 12, 118, 2, '#c19c924f');
  }
  const shipX = -155 + 258 * Math.min(1, t * 1.75);
  ctx.translate(shipX, 0);
  ctx.fillStyle = '#302541';
  ctx.beginPath();
  ctx.moveTo(6, 128); ctx.lineTo(283, 128); ctx.lineTo(251, 155);
  ctx.lineTo(33, 155); ctx.closePath(); ctx.fill();
  rect(35, 122, 224, 6, '#51415c');
  rect(74, 105, 117, 18, '#3d314f');
  rect(103, 85, 51, 22, '#41374f');
  rect(121, 62, 3, 45, '#a78e9c');
  rect(93, 79, 63, 2, '#79647c');
  for (const x of [70, 91, 112, 132, 152, 174, 193, 214]) rect(x, 135, 5, 3, '#e1a385');
  ctx.restore();
  const opacity = Math.min(1, t * 4, (1 - t) * 8);
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff0d3';
  ctx.font = 'bold 20px system-ui';
  ctx.fillText('КРЕЙСЕР АВРОРА', 240, 205);
  ctx.restore();
}
function paintArena() {
  rect(0, 0, 480, 270, '#100b1a');
  const { gap, width, platforms } = arena;
  ctx.save();
  remixCamera();
  paintArenaBackdrop(room, width);
  if (room === 0) {
    for (const [x, y, w, h] of [[35,48,105,159], [448,46,162,165], [731,64,100,146]]) {
      rect(x, y, w, h, '#302439');
      rect(x + 10, y + 10, w - 20, h - 10, '#221a2d');
      rect(x + 25, y + 16, w - 50, h - 16, '#191321');
    }
    for (const x of [70, 235, 395, 605, 765]) {
      rect(x, 201, 12, 4, '#47323e');
      rect(x + 3, 195, 4, 6, '#997054');
      rect(x + 3, 193, 3, 3, '#d6a165');
    }
  }
  if (room === 0) {
    const onAir = boss.hp && boss.hp <= boss.max / 2;
    sign(571, 63, 'ЭФИР', onAir ? '#a33645' : '#46303c');
    rect(73, 203, 54, 17, '#553c50');
    rect(82, 192, 32, 13, '#755a70');
    rect(86, 194, 24, 8, '#352f42');
  }
  if (room === 6) { paintForge(330, floor, boss.demon); paintForge(530, floor, boss.demon); }
  if (room === 5) paintWrestlingMat(85, floor, width - 190, boss.hp > 0 && boss.move === 'matSlam');
  if (room === 4) paintStreamStation(383, 174, boss.hp > 0 && boss.move === 'chat');
  if (room === 3) paintMatchBoard(366, 70, boss.hp > 0 && boss.move === 'cross');
  if (room === 1) paintBeatStation(385, floor, boss.hp > 0 && boss.move === 'drop');
  if (room === 2) {
    const alarm = boss.hp > 0 && boss.move === 'deploy';
    paintServerRack(149, floor, alarm);
    paintServerRack(398, floor, alarm);
    paintServerRack(626, floor, alarm);
  }
  if (gatesOpen) rect(gap.from, floor, gap.to - gap.from, 270 - floor, '#09070f');
  const target = targetHook();
  for (const point of arena.hooks) paintAnchor(point, point === target);
  if (player.hook) {
    ctx.strokeStyle = '#ffdb91';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(player.hook.x, player.hook.y);
    ctx.lineTo(player.x + 8, player.y + 9);
    ctx.stroke();
  }
  for (const [x, y, span] of platforms) paintPlatform(x, y, span, room);
  paintGate(width, gatesOpen);
  if (boss.hp) {
    const warn = ['warn', 'turn', 'secondLight', 'echo', 'bassUp', 'hatAgain', 'laneNext', 'crossNext', 'chatAgain', 'matEcho', 'auroraAim'].includes(boss.phase);
    if (warn) {
      const color = '#ff9a7599';
      if (boss.move === 'weld') rect(boss.dir < 0 ? boss.x - 55 : boss.x + 35, boss.y + 16, 55, 2, '#d4f3ffa8');
      if (boss.move === 'seam') rect(0, floor - 5, width, 4, '#ffd09a');
      if (boss.move === 'cinder') for (const x of boss.decoys) rect(x - 16, floor - 72, 32, 72, '#ff926f39');
      if (boss.phase === 'auroraAim') {
        rect(0, floor - 43, boss.column - 43, 43, '#ffbc7968');
        rect(boss.column + 43, floor - 43, width - boss.column - 43, 43, '#ffbc7968');
        rect(boss.column - 43, floor - 5, 86, 5, '#a7e4b7');
      }
      if (boss.move === 'grab' || boss.move === 'matRush') {
        const left = Math.min(boss.x, boss.column);
        const reach = boss.move === 'grab' ? 26 : 0;
        rect(left - (boss.dir < 0 ? reach : 0), floor - 5, Math.abs(boss.x - boss.column) + 35 + reach, 4,
          boss.move === 'grab' ? '#efbe83' : '#9fe8d8');
      }
      if (boss.move === 'matSlam') rect(0, floor - 5, width, 4, boss.phase === 'matEcho' ? '#9fe8d8' : '#efbe83');
      if (boss.move === 'beak') {
        const left = Math.min(boss.x, boss.column);
        rect(left - (boss.dir < 0 ? 25 : 0), floor - 5, Math.abs(boss.x - boss.column) + 60, 4, '#ffd28c88');
      }
      if (boss.move === 'chat') rect(boss.dir > 0 ? 0 : width - 49, floor - (boss.phase === 'chatAgain' ? 46 : 14), 49, 3, '#d6acff');
      if (boss.move === 'dive') {
        rect(boss.column - 26, 69, 87, floor - 69, '#ffd28c32');
        rect(boss.column - 26, floor - 5, 87, 4, '#ffd28c');
      }
      if (boss.move === 'lane') rect(boss.dir > 0 ? 0 : width - 63, floor - 5, 63, 4, '#9fe0c8');
      if (boss.move === 'flank') {
        const left = Math.min(boss.x, boss.column);
        rect(left, floor - 4, Math.abs(boss.x - boss.column) + 35, 3, '#ecb0b1');
        rect(boss.column + 10, floor - 12, 14, 8, '#ecb0b1');
      }
      if (boss.move === 'cross') {
        rect(0, floor - 5, 63, 4, '#9fe0c8');
        rect(width - 63, floor - 46, 63, 4, '#eda982');
      }
      if (boss.move === 'cache') rect(0, floor - 4, width, 3, '#84dbeba6');
      if (boss.move === 'plugin') {
        for (const x of boss.decoys) {
          rect(x - 15, 47, 30, floor - 47, '#c7a6ff36');
          rect(x - 15, floor - 4, 30, 4, '#d3adff');
        }
      }
      if (boss.move === 'deploy') rect(boss.dir > 0 ? 0 : width - 18, 83, 18, floor - 83, '#ff926fad');
      if (boss.move === 'bass') {
        const x = boss.x + 17;
        const high = boss.phase === 'bassUp';
        rect(boss.dir < 0 ? 0 : x, floor - (high ? 37 : 5), boss.dir < 0 ? x : width - x, 3, high ? '#aabffa86' : '#8be1d896');
      }
      if (boss.move === 'hats') {
        rect(boss.column - 15, 57, 30, floor - 57, '#f2cb7640');
        rect(boss.column - 15, floor - 4, 30, 4, '#f2cb76');
      }
      if (boss.move === 'drop') {
        rect(0, floor - 5, boss.column - 33, 5, '#ab91ed');
        rect(boss.column + 33, floor - 5, width - boss.column - 33, 5, '#ab91ed');
        rect(boss.column - 33, floor - 5, 66, 5, '#87c9af');
      }
      if (boss.move === 'cut' || boss.move === 'repeat') {
        const edit = boss.move === 'cut' || boss.phase === 'echo' ? boss : boss.edit;
        const origin = edit.x + 17;
        rect(edit.dir < 0 ? 0 : origin, floor - 4, edit.dir < 0 ? origin : width - origin, 3, '#fff0d3a6');
        if (boss.move === 'repeat' && boss.phase !== 'echo') {
          ctx.globalAlpha = .46;
          drawAlmas(edit.x - 22, edit.dir, boss.timer > .28 ? 4 : 5);
          ctx.globalAlpha = 1;
        }
      }
      if (boss.move === 'live') {
        rect(boss.column - 29, 53, 58, floor - 53, '#ffc27245');
        rect(boss.column - 29, floor - 4, 58, 4, '#ffc272');
      }
      if (boss.move === 'guard') rect(boss.x - 6, boss.y - 5, 47, 42, '#ffc97077');
      if (boss.move === 'double') rect(boss.dir < 0 ? boss.x - 79 : boss.x + 35, floor - 5, 79, 3, color);
      if (boss.move === 'slam') rect(10, floor - 4, 450, 3, '#a9f2ee88');
      if (boss.move === 'fan') {
        for (const [x, y] of [[22, -9], [34, -14], [34, 3], [22, 7]]) rect(boss.x + 17 + x * boss.dir, boss.y + 21 + y, 5, 5, '#d7a4ff99');
      }
      if (boss.move === 'rocks') {
        for (const x of [boss.target - 74, boss.target, boss.target + 74]) {
          if (x > 12 && x < arena.width - 13) rect(x - 9, 47, 18, floor - 47, '#ff819935');
        }
      }
      if (boss.move === 'decoy') {
        for (const x of boss.decoys) {
          ctx.globalAlpha = .38;
          person(x + 17, floor, room + 1, 'idle', 1.17);
          ctx.globalAlpha = 1;
          rect(x, floor - 3, 35, 3, '#a2e77daa');
        }
      }
    }
    const paintedPhase = paintRemixBoss();
    if (!paintedPhase) {
      if (room === 0) drawAlmas(boss.x, boss.dir, almasFrame(boss));
      else if (room === 1) drawZagir(boss.x, boss.dir, zagirFrame(boss));
      else if (room === 2) drawDanil(boss.x, boss.dir, danilFrame(boss));
      else if (room === 3) drawArtem(boss.x, boss.dir, artemFrame(boss));
      else if (room === 4) drawDenis(boss.x, boss.dir, denisFrame(boss), boss.y + 37);
      else if (room === 5) drawMuhammad(boss.x, boss.dir, muhammadFrame(boss));
      else if (room === 6) drawLeonid(boss.x, boss.dir, leonidFrame(boss), floor, boss.demon || (boss.phase === 'remixTransform' && boss.timer <= 2.85));
      else person(boss.x + 17, floor, room + 1, 'idle', 1.17, boss.dir);
    }
    const attackName = attackLabels[boss.move] ?? bosses[room][2];
    if (warn && attackName) {
      const hopRain = boss.move === 'hopRain';
      const x = Math.min(width - 57, Math.max(58, hopRain ? boss.column : boss.x + 17));
      const y = hopRain ? 68 : boss.y - 12;
      ctx.save();
      ctx.strokeStyle = '#100a16';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.fillStyle = '#ffe4ac';
      ctx.font = '800 9px "Exo 2", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText(attackName, x, y);
      ctx.fillText(attackName, x, y);
      ctx.restore();
    }
  }
  if (!boss.hp && room === 0) drawAlmas(boss.x, boss.dir, 14);
  if (!boss.hp && room === 1) drawZagir(boss.x, boss.dir, 14);
  if (!boss.hp && room === 2) drawDanil(boss.x, boss.dir, 14);
  if (!boss.hp && room === 3) drawArtem(boss.x, boss.dir, 14);
  if (!boss.hp && room === 4) drawDenis(boss.x, boss.dir, 14);
  if (!boss.hp && room === 5) drawMuhammad(boss.x, boss.dir, 14);
  if (!boss.hp && room === 6) drawLeonid(boss.x, boss.dir, 14);
  paintFootlight(player.x + 8, player.y + 23, player.hurt > 0);
  if (!player.hurt || prefersQuietMotion.matches || Math.floor(player.hurt * 16) % 2 === 0) {
    if (player.charge) {
      for (let i = 0; i < player.charge; i++) rect(player.x + 2 + i * 5, player.y - 7, 3, 3, '#e3c88a');
    }
    if (!drawIgor(igorPlayerFrame(player), player.x + 8, player.y + 23, 23 * 1.15, player.face)) {
      person(player.x + 8, player.y + 23, 0, player.ground && player.vx ? 'walk' : 'idle', .66, player.face);
    }
  }
  if (player.attack) {
    if (player.down) rect(player.x + 6, player.y + 20, 5, 14, '#fff0b0');
    else rect(player.face > 0 ? player.x + 17 : player.x - 38, player.y + 10, 38, 4, '#fff0b0');
  }
  if (player.heal) {
    rect(player.x - 3, player.y - 14, 24, 5, '#141322');
    rect(player.x - 2, player.y - 13, 22 * player.heal / healDuration, 3, '#c9f39d');
  }
  for (const shot of shots) {
    rect(shot.x + (shot.vx > 0 ? -8 : 7), shot.y + 1, 8, 1, '#eab87985');
    rect(shot.x, shot.y, 7, 3, '#ffe7ae');
  }
  paintArenaSparks();
  for (const h of hazards) {
    rect(h.x, h.y, h.w, h.h, h.color);
    if (h.isRubble) {
      rect(h.x + 2, h.y, h.w - 6, 3, '#d2becf');
      rect(h.x + 5, h.y + 5, h.w - 10, h.h - 7, '#88728f');
      rect(h.x + h.w / 2, h.y + 3, 3, h.h - 4, '#695a76');
    }
    if (h.isHop) {
      rect(h.x + 3, h.y - 2, 7, h.h + 4, '#9cc64b');
      rect(h.x + 4, h.y + 3, 4, 3, '#eeffaf');
    }
    if (h.isChat) {
      rect(h.x + 4, h.y + 4, 17, 8, '#312344');
      rect(h.x + 7, h.y + 7, 11, 2, '#edcff7');
    }
  }
  ctx.restore();
  if (boss.hp && boss.phase === 'auroraCinematic') paintAurora();
  paintRemixTitle();
}
function frame(now) {
  const dt = Math.min(.025, Math.max(0, (now - (previous || now)) / 1000));
  previous = now;
  byId('stage').classList.toggle('phase-cinematic', mode === 'hud' && boss?.phase === 'remixTransform');
  if (mode === 'hud') {
    dialogueTime += dt;
    step(dt);
    if (mode === 'hud') {
      combatTime += dt;
      updateArenaHint();
      cameraX += (cameraTarget() - cameraX) * (1 - Math.exp(-10 * dt));
      paintArena();
    }
  } else if (mode === 'ending') {
    stepEnding(dt);
  } else if (mode === 'dialog') {
    dialogueTime += dt;
    if (lineAutoTime && dialogueTime >= lineAutoTime) advanceLine();
    if (mode === 'dialog') paintDialogue();
  }
  updateGameMusic(dt);
  requestAnimationFrame(frame);
}
function acceptsCombatInput() {
  return mode === 'hud' && boss.phase !== 'auroraCinematic' && boss.phase !== 'remixTransform';
}
window.addEventListener('keydown', event => {
  const key = event.code;
  if (mode === 'menu' && key === 'Enter' && !event.repeat) {
    event.preventDefault();
    mainNav.querySelector('button.selected:not([hidden])')?.click();
    return;
  }
  if (mode === 'menu' && (key === 'ArrowUp' || key === 'ArrowDown')) {
    event.preventDefault();
    const items = [...byId('menu').querySelectorAll('nav button:not([hidden])')];
    const current = items.findIndex(item => item.classList.contains('selected'));
    const offset = key === 'ArrowDown' ? 1 : -1;
    const next = current < 0 ? (offset > 0 ? 0 : items.length - 1) : (current + offset + items.length) % items.length;
    selectMenuItem(items[next]);
    items[next]?.focus();
    return;
  }
  if (mode === 'settings' && key === 'Tab') {
    const controls = [...byId('settings').querySelectorAll('button, input')];
    const current = controls.indexOf(document.activeElement);
    const offset = event.shiftKey ? -1 : 1;
    const next = current < 0 ? (offset > 0 ? 0 : controls.length - 1) : (current + offset + controls.length) % controls.length;
    event.preventDefault();
    controls[next].focus();
    return;
  }
  if (mode === 'ending' && key === 'Enter' && !event.repeat && document.activeElement !== byId('endingAction')) {
    if (!byId('endingAction').hidden) endingAction();
    return;
  }
  if (mode === 'dialog' && (key === 'Enter' || key === 'Space')) {
    event.preventDefault();
    if (!event.repeat && !lineAutoTime) advanceLine();
    return;
  }
  if (key === 'Escape' && !event.repeat) {
    if (mode === 'exit' || mode === 'spriteLoading') goMenu();
    else if (acceptsCombatInput()) show('pause');
    else if (mode === 'pause') show('hud');
    else if (mode === 'settings') closeSettings();
    return;
  }
  if (!acceptsCombatInput()) return;
  if (['Space', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(key)) event.preventDefault();
  keys.add(key);
  if (event.repeat) return;
  if (key === 'KeyA' || key === 'KeyD') {
    const now = performance.now();
    if (now - (lastTap.get(key) ?? -Infinity) < 245) {
      player.face = key === 'KeyA' ? -1 : 1;
      lastTap.delete(key);
      dash();
    } else lastTap.set(key, now);
  }
  if (['Space', 'ArrowUp', 'KeyW'].includes(key)) jump();
  if (key === 'KeyJ') strike(keys.has('KeyS') || keys.has('ArrowDown'));
  if (key === 'KeyK') shoot();
  if (key === 'KeyE') toggleHook();
  if (key === 'ShiftLeft' || key === 'ShiftRight') dash();
});
const stage = byId('stage');
stage.addEventListener('pointerdown', event => {
  if (!acceptsCombatInput() || event.pointerType !== 'mouse' || event.target.closest('button')) return;
  if (![0, 1, 2].includes(event.button)) return;
  event.preventDefault();
  if (event.button === 0) strike(keys.has('KeyS'));
  else if (event.button === 1) toggleHook();
  else shoot();
});
stage.addEventListener('auxclick', event => {
  if (mode === 'hud' && event.button === 1) event.preventDefault();
});
stage.addEventListener('contextmenu', event => {
  if (mode === 'hud') event.preventDefault();
});
window.addEventListener('keyup', e => keys.delete(e.code));
function pauseForInterruption() {
  keys.clear();
  clearTouchControls();
  if (mode === 'hud') show('pause');
  lastTap.clear();
}
window.addEventListener('blur', pauseForInterruption);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseForInterruption();
});
show('intro');
startIntro();
requestAnimationFrame(frame);






















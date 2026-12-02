const openingTrack = 'opg-romantic.mp3';
const endingTrack = 'room-920.mp3';
const arenaTracks = [
  'brat.mp3', 'Неизвестен - в ржавой броне.mp3', 'kill-lazat-part-1.mp3',
  'opg-romantic.mp3', 'brat.mp3', 'goat-simulator.mp3', 'kill-lazat-part-2.mp3',
];
const gameMusic = new Audio();
gameMusic.loop = true;
gameMusic.preload = 'none';
gameMusic.volume = 0;
let loadedMusicTrack;
let musicPlayRequested = false;

function soundtrackTrack() {
  if (mode === 'ending' || (mode === 'dialog' && dialogueScene === 'finale')) return endingTrack;
  if (mode === 'controlsIntro' || (mode === 'dialog' && dialogueScene === 'opening')) return openingTrack;
  if (mode === 'hud' || mode === 'dialog' || mode === 'pause' || (mode === 'settings' && settingsOrigin === 'pause')) {
    return arenaTracks[room];
  }
  return null;
}

function soundtrackLevel() {
  if (mode === 'dialog' || mode === 'controlsIntro') return .07;
  if (mode === 'ending') return creditsRunning ? .30 : .09;
  if (mode === 'pause' || mode === 'settings') return .10;
  if (['remixTransform', 'auroraCinematic'].includes(boss.phase) || (boss.move === 'wrestlerSuper' && boss.phase === 'warn')) return .07;
  return bossIntroPending() || !boss.hp ? .22 : .36;
}

function updateGameMusic(dt = 0) {
  const track = soundtrackTrack();
  if (!track || !pref.music || !pref.volume || document.hidden) {
    if (!gameMusic.paused) gameMusic.pause();
    if (gameMusic.volume) gameMusic.volume = 0;
    musicPlayRequested = false;
    if (!track && loadedMusicTrack) {
      gameMusic.removeAttribute('src');
      gameMusic.load();
      loadedMusicTrack = undefined;
    }
    return;
  }

  if (track !== loadedMusicTrack && (gameMusic.paused || !gameMusic.volume)) {
    gameMusic.volume = 0;
    gameMusic.src = 'music/' + encodeURIComponent(track);
    loadedMusicTrack = track;
    musicPlayRequested = false;
  }
  const target = track === loadedMusicTrack ? soundtrackLevel() * pref.volume / 100 : 0;
  const volume = gameMusic.volume;
  if (volume !== target) {
    gameMusic.volume = volume > target ? Math.max(target, volume - 1.6 * dt) : Math.min(target, volume + .45 * dt);
  }
  if (gameMusic.paused && !musicPlayRequested) {
    musicPlayRequested = true;
    gameMusic.play().catch(() => {});
  }
}

function retryGameMusicOnInput() {
  // Browsers can delay the first play until a click or keypress.
  if (gameMusic.paused && musicPlayRequested) {
    musicPlayRequested = false;
    updateGameMusic();
  }
}
document.addEventListener('pointerdown', retryGameMusicOnInput);
document.addEventListener('keydown', retryGameMusicOnInput);
document.addEventListener('visibilitychange', () => updateGameMusic());

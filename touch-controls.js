const touchControls = document.getElementById('touchControls');
const touchHealButton = touchControls.querySelector('[data-action="heal"]');
const coarsePointer = matchMedia('(pointer: coarse)');
const portraitScreen = matchMedia('(orientation: portrait)');
const appWindow = matchMedia('(display-mode: standalone), (display-mode: fullscreen)');
const fullscreenButton = document.getElementById('fullscreen');
const touchPointers = new Map();
const touchDashInterval = 300;
let touchSeen = false;
let lastDirectionTap;

function usesTouchControls() {
  return coarsePointer.matches || touchSeen;
}

function isFullScreen() {
  return Boolean(document.fullscreenElement) || appWindow.matches || navigator.standalone === true;
}

function updateTouchLayout() {
  document.body.classList.toggle('touch-game', usesTouchControls());
  fullscreenButton.hidden = !usesTouchControls() || !document.fullscreenEnabled || isFullScreen();
  if (fullscreenButton.hidden) document.getElementById('fullscreenHint').hidden = true;
}

function touchHeld(action) {
  for (const button of touchPointers.values()) {
    if (button.dataset.action === action) return true;
  }
  return false;
}

function releaseTouchControl(pointerId) {
  const button = touchPointers.get(pointerId);
  if (!button) return;
  touchPointers.delete(pointerId);
  if (!touchHeld(button.dataset.action)) button.classList.remove('pressed');
  if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId);
}

function clearTouchControls() {
  for (const id of touchPointers.keys()) releaseTouchControl(id);
  lastDirectionTap = undefined;
}

function tryLandscapeFullscreen() {
  if (!usesTouchControls() || !document.fullscreenEnabled || isFullScreen()) return;
  return document.documentElement.requestFullscreen({navigationUI: 'hide'}).then(() => {
    if (portraitScreen.matches && screen.orientation?.lock) screen.orientation.lock('landscape').catch(() => {});
    return true;
  }, () => false);
}

function tapTouchDirection(action) {
  const now = performance.now();
  if (lastDirectionTap?.action === action && now - lastDirectionTap.time <= touchDashInterval) {
    lastDirectionTap = undefined;
    player.face = action === 'left' ? -1 : 1;
    dash();
  } else {
    lastDirectionTap = { action, time: now };
  }
}

function activateTouchAction(action) {
  switch (action) {
    case 'jump': jump(); break;
    case 'attack': strike(); break;
    case 'down': strike(true); break;
    case 'shoot': shoot(); break;
    case 'hook': toggleHook(); break;
    case 'pause': show('pause'); break;
  }
}

touchControls.addEventListener('pointerdown', event => {
  const button = event.target.closest('button[data-action]');
  if (!button || event.button !== 0 || !acceptsCombatInput()) return;
  event.preventDefault();
  const action = button.dataset.action;
  const alreadyHeld = touchHeld(action);
  touchPointers.set(event.pointerId, button);
  button.classList.add('pressed');
  button.setPointerCapture(event.pointerId);
  if (action === 'left' || action === 'right') {
    if (!alreadyHeld) tapTouchDirection(action);
  } else {
    activateTouchAction(action);
  }
});

touchControls.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button && event.detail === 0 && acceptsCombatInput()) activateTouchAction(button.dataset.action);
});

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  touchControls.addEventListener(type, event => {
    if (type === 'pointercancel' && touchPointers.get(event.pointerId)?.dataset.action === lastDirectionTap?.action) lastDirectionTap = undefined;
    releaseTouchControl(event.pointerId);
  });
}
document.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || touchSeen) return;
  touchSeen = true;
  updateTouchLayout();
}, {capture: true});
coarsePointer.addEventListener('change', updateTouchLayout);
portraitScreen.addEventListener('change', clearTouchControls);
appWindow.addEventListener('change', updateTouchLayout);
document.addEventListener('fullscreenchange', updateTouchLayout);
fullscreenButton.addEventListener('click', async () => {
  if (await tryLandscapeFullscreen() === false) document.getElementById('fullscreenHint').hidden = false;
});
updateTouchLayout();

const touchControls = document.getElementById('touchControls');
const coarsePointer = matchMedia('(pointer: coarse)');
const portraitScreen = matchMedia('(orientation: portrait)');
const touchPointers = new Map();
let touchSeen = false;

function usesTouchControls() {
  return coarsePointer.matches || touchSeen;
}

function updateTouchLayout() {
  document.body.classList.toggle('touch-game', usesTouchControls());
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
}

function tryLandscapeFullscreen() {
  if (!usesTouchControls() || !portraitScreen.matches || !screen.orientation?.lock) return;
  if (document.fullscreenElement) {
    screen.orientation.lock('landscape').catch(() => {});
  } else if (document.fullscreenEnabled) {
    document.documentElement.requestFullscreen().then(() => screen.orientation.lock('landscape')).catch(() => {});
  }
}

function activateTouchAction(action) {
  switch (action) {
    case 'jump': jump(); break;
    case 'attack': strike(); break;
    case 'down': strike(true); break;
    case 'shoot': shoot(); break;
    case 'hook': toggleHook(); break;
    case 'dash': {
      const direction = movementDirection();
      if (direction) player.face = direction;
      dash();
      break;
    }
    case 'pause': show('pause'); break;
  }
}

touchControls.addEventListener('pointerdown', event => {
  const button = event.target.closest('button[data-action]');
  if (!button || event.button !== 0 || !acceptsCombatInput()) return;
  event.preventDefault();
  touchPointers.set(event.pointerId, button);
  button.classList.add('pressed');
  button.setPointerCapture(event.pointerId);
  activateTouchAction(button.dataset.action);
});

touchControls.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button && event.detail === 0 && acceptsCombatInput()) activateTouchAction(button.dataset.action);
});

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  touchControls.addEventListener(type, event => releaseTouchControl(event.pointerId));
}
document.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || touchSeen) return;
  touchSeen = true;
  updateTouchLayout();
}, {capture: true});
coarsePointer.addEventListener('change', updateTouchLayout);
portraitScreen.addEventListener('change', clearTouchControls);
updateTouchLayout();

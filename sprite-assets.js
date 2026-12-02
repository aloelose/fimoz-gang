const compactSprites = matchMedia('(pointer: coarse)').matches;

function spriteAtlas(file, priority = 'high') {
  const image = new Image();
  if (compactSprites) {
    image.fetchPriority = priority;
    image.addEventListener('error', () => { image.src = file; }, { once: true });
  }
  image.src = compactSprites ? 'mobile-sprites/' + file : file;
  return image;
}

function waitForSprite(image) {
  if (image.complete) return Promise.resolve();
  return new Promise(resolve => {
    function settle() {
      // The error handler may have started loading the full-size fallback.
      if (!image.complete) return;
      image.removeEventListener('load', settle);
      image.removeEventListener('error', settle);
      resolve();
    }
    image.addEventListener('load', settle);
    image.addEventListener('error', settle);
  });
}

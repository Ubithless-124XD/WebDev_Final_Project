const motionButton = document.querySelector('#motion');
const depthVideo = document.querySelector('#depth-video');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let paused = reducedMotion.matches;

function applyMotion() {
  document.body.classList.toggle('motion-paused', paused);

  if (motionButton) {
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.setAttribute('aria-label', paused ? 'Play bottom background video' : 'Pause bottom background video');
    motionButton.textContent = paused ? 'Play video ▷' : 'Pause video Ⅱ';
  }

  if (!depthVideo) return;

  if (paused) depthVideo.pause();
  else depthVideo.play().catch(() => {
    // The poster remains visible when the browser blocks autoplay.
  });
}

if (motionButton) {
  motionButton.addEventListener('click', () => {
    paused = !paused;
    applyMotion();
  });
}

reducedMotion.addEventListener('change', (event) => {
  paused = event.matches;
  applyMotion();
});

if (depthVideo) {
  depthVideo.addEventListener('loadeddata', () => {
    if (paused) depthVideo.pause();
  });
}

document.querySelectorAll('.art-frame img').forEach((image) => {
  image.addEventListener('error', () => {
    const fallback = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    fallback.setAttribute('viewBox', '0 0 400 260');
    fallback.setAttribute('role', 'img');
    fallback.setAttribute('aria-label', 'Jaro artwork preview unavailable — follow the link to explore');
    fallback.innerHTML = '<rect width="400" height="260" fill="#26362b"/><path fill="#65734b" d="M0 210L100 80l90 110 65-90 145 110v50H0z"/><text x="200" y="65" text-anchor="middle" fill="#f2edda" font-size="20" font-family="monospace">A world awaits inside.</text>';
    image.replaceWith(fallback);
  });
});

document.querySelectorAll('.forest-scene img').forEach((image) => {
  image.addEventListener('error', () => {
    const fallback = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    fallback.setAttribute('viewBox', '0 0 100 100');
    fallback.setAttribute('class', image.className);
    fallback.setAttribute('aria-hidden', 'true');
    fallback.innerHTML = '<path fill="#293c2c" d="M40 0h20v20h10v20h15v20H60v40H40V60H15V40h15V20h10z"/>';
    image.replaceWith(fallback);
  });
});

applyMotion();

const navbar = document.querySelector('header nav');
const heroSurface = document.querySelector('.surface');

if (navbar && heroSurface) {
  let navTicking = false;

  const updateNavbarVisibility = () => {
    const surfaceBottom = heroSurface.getBoundingClientRect().bottom;
    const navHeight = navbar.offsetHeight || 100;
    const pastHero = surfaceBottom <= navHeight;

    navbar.classList.toggle('is-hidden', pastHero);
    navbar.inert = pastHero;
    navTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!navTicking) {
      window.requestAnimationFrame(updateNavbarVisibility);
      navTicking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateNavbarVisibility, { passive: true });
  updateNavbarVisibility();
}

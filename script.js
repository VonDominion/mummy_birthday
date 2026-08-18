const photoCount = 10;
const stage = document.querySelector('.memory-stage');
const photos = [...document.querySelectorAll('.photo')];
const currentMemory = document.querySelector('#currentMemory');
const celebration = document.querySelector('#celebration');
const loader = document.querySelector('#loader');
const threadPath = document.querySelector('#threadPath');
const canvas = document.querySelector('#fireworks');
const ctx = canvas.getContext('2d');

let progress = 0;
let fireworksStarted = false;
let resizeTimer;

window.addEventListener('load', () => {
  setTimeout(() => {
    document.body.classList.remove('is-loading');
    loader.classList.add('hidden');
  }, 900);
  prepareImages();
  requestAnimationFrame(updateExperience);
});

document.body.classList.add('is-loading');

function prepareImages() {
  photos.forEach((photo, i) => {
    const img = photo.querySelector('img');
    img.addEventListener('error', () => {
      img.src = createPlaceholder(i + 1);
    }, { once: true });
  });
  document.querySelector('#totalMemory').textContent = String(photoCount).padStart(2, '0');
}

function createPlaceholder(number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#332a26"/><stop offset="1" stop-color="#100e0f"/></linearGradient></defs><rect width="800" height="1000" fill="url(#g)"/><circle cx="400" cy="390" r="130" fill="none" stroke="#d9b77a" stroke-opacity=".35"/><text x="400" y="570" text-anchor="middle" fill="#d9b77a" font-family="Georgia" font-size="44">Memory ${number}</text><text x="400" y="625" text-anchor="middle" fill="#b9aa98" font-family="Arial" font-size="18">Add your photo here</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function updateExperience() {
  const rect = stage.getBoundingClientRect();
  const maxScroll = stage.offsetHeight - window.innerHeight;
  progress = Math.min(1, Math.max(0, -rect.top / maxScroll));

  // Keep the thread visible as a sticky visual, while each photo takes its turn.
  photos.forEach((photo, i) => {
    const segment = 1 / photoCount;
    const center = (i + 0.5) * segment;
    const local = (progress - center) / segment;
    const clamped = Math.max(-1, Math.min(1, local));

    // -1 = entering, 0 = center, +1 = leaving.
    const eased = easeInOut((clamped + 1) / 2);
    const direction = i % 2 === 0 ? 1 : -1;
    const x = direction * (Math.abs(local) * 1.12) * window.innerWidth;
    const y = Math.sin((i + progress * photoCount) * 1.8) * 20;
    const scale = 1 - Math.min(.15, Math.abs(local) * .12);
    const opacity = Math.max(0, 1 - Math.pow(Math.abs(local), 2.4));
    const rotate = (direction * Math.min(10, Math.abs(local) * 8));

    photo.style.opacity = opacity;
    photo.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${scale}) rotate(${rotate}deg)`;
    photo.style.filter = `blur(${Math.max(0, Math.abs(local) - .72) * 3}px)`;
    photo.style.zIndex = String(20 - Math.round(Math.abs(local) * 10));
  });

  const active = Math.min(photoCount, Math.max(1, Math.floor(progress * photoCount) + 1));
  currentMemory.textContent = String(active).padStart(2, '0');

  if (progress > .97 && !fireworksStarted) {
    fireworksStarted = true;
    celebration.classList.add('revealed');
    startFireworks();
  }

  requestAnimationFrame(updateExperience);
}

function easeInOut(t) {
  return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(sizeCanvas, 100);
});
sizeCanvas();

const particles = [];
const rockets = [];

function startFireworks() {
  // Launch a small wave immediately, then keep the celebration alive.
  for (let i = 0; i < 5; i++) {
    setTimeout(() => launchRocket(), i * 450);
  }
  setInterval(() => launchRocket(), 1050);
  requestAnimationFrame(drawFireworks);
}

function launchRocket() {
  rockets.push({
    x: window.innerWidth * (.12 + Math.random() * .76),
    y: window.innerHeight + 20,
    vx: (Math.random() - .5) * 1.6,
    vy: -(8 + Math.random() * 3),
    targetY: window.innerHeight * (.18 + Math.random() * .42),
    hue: 35 + Math.random() * 35
  });
}

function explode(x, y, hue) {
  const count = 65 + Math.floor(Math.random() * 35);
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * .12;
    const speed = 1.5 + Math.random() * 4.5;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: .012 + Math.random() * .018,
      size: 1 + Math.random() * 2.3,
      hue: hue + (Math.random() * 22 - 11)
    });
  }
}

function drawFireworks() {
  ctx.fillStyle = 'rgba(9,7,8,.18)';
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  rockets.forEach((r, index) => {
    r.x += r.vx;
    r.y += r.vy;
    r.vy += .075;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${r.hue}, 75%, 75%, .9)`;
    ctx.fill();

    if (r.y <= r.targetY || r.vy >= -1) {
      explode(r.x, r.y, r.hue);
      rockets.splice(index, 1);
    }
  });

  particles.forEach((p, index) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= .986;
    p.vy *= .986;
    p.vy += .035;
    p.life -= p.decay;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${p.hue}, 75%, 76%, ${Math.max(0, p.life)})`;
    ctx.fill();

    if (p.life <= 0) particles.splice(index, 1);
  });

  requestAnimationFrame(drawFireworks);
}

// 1. Interactive Neural-Circuit Background
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
let nodes = [];
const mouse = { x: -999, y: -999 };

function resizeBg() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
  initNodes();
}

function initNodes() {
  nodes = [];
  const count = Math.min(72, Math.floor((bgCanvas.width * bgCanvas.height) / 18000));
  for (let i = 0; i < count; i++) {
    nodes.push({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.8 + 1
    });
  }
}

window.addEventListener('resize', resizeBg);
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

function drawBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  bgCtx.strokeStyle = 'rgba(56, 189, 248, 0.025)';
  bgCtx.lineWidth = 1;
  const grid = 64;
  for (let x = 0; x < bgCanvas.width; x += grid) {
    bgCtx.beginPath(); bgCtx.moveTo(x, 0); bgCtx.lineTo(x, bgCanvas.height); bgCtx.stroke();
  }
  for (let y = 0; y < bgCanvas.height; y += grid) {
    bgCtx.beginPath(); bgCtx.moveTo(0, y); bgCtx.lineTo(bgCanvas.width, y); bgCtx.stroke();
  }

  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    a.x += a.vx;
    a.y += a.vy;
    if (a.x < 0 || a.x > bgCanvas.width) a.vx *= -1;
    if (a.y < 0 || a.y > bgCanvas.height) a.vy *= -1;

    const mdx = mouse.x - a.x;
    const mdy = mouse.y - a.y;
    const mdist = Math.hypot(mdx, mdy);
    if (mdist < 180) {
      a.x += mdx * 0.004;
      a.y += mdy * 0.004;
    }

    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < 145) {
        const alpha = (1 - dist / 145) * 0.16;
        bgCtx.strokeStyle = mdist < 180
          ? `rgba(56, 189, 248, ${alpha * 1.9})`
          : `rgba(56, 189, 248, ${alpha})`;
        bgCtx.beginPath();
        bgCtx.moveTo(a.x, a.y);
        bgCtx.lineTo(b.x, b.y);
        bgCtx.stroke();
      }
    }

    bgCtx.fillStyle = mdist < 180 ? '#38BDF8' : 'rgba(56, 189, 248, 0.45)';
    bgCtx.beginPath();
    bgCtx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    bgCtx.fill();
  }

  requestAnimationFrame(drawBg);
}

resizeBg();
drawBg();

// 2. Interactive Van der Pol Phase Plane
const pCanvas = document.getElementById('phase-canvas');
const pCtx = pCanvas.getContext('2d');
let seeds = [];

function setupPhase() {
  pCanvas.width = pCanvas.offsetWidth;
  pCanvas.height = pCanvas.offsetHeight;
  seeds = [];
  for (let i = 0; i < 22; i++) {
    seeds.push({
      x: (Math.random() - 0.5) * 4.2,
      y: (Math.random() - 0.5) * 4.2,
      life: 0
    });
  }
}

pCanvas.addEventListener('click', (e) => {
  const rect = pCanvas.getBoundingClientRect();
  const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 5;
  const ny = -((e.clientY - rect.top) / rect.height - 0.5) * 4;
  for (let i = 0; i < 8; i++) {
    seeds.push({
      x: nx + (Math.random() - 0.5) * 0.4,
      y: ny + (Math.random() - 0.5) * 0.4,
      life: 0
    });
  }
  if (seeds.length > 60) seeds.splice(0, seeds.length - 60);
});

function drawPhase() {
  pCtx.fillStyle = 'rgba(7, 12, 22, 0.14)';
  pCtx.fillRect(0, 0, pCanvas.width, pCanvas.height);

  pCtx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  pCtx.beginPath();
  pCtx.moveTo(0, pCanvas.height / 2);
  pCtx.lineTo(pCanvas.width, pCanvas.height / 2);
  pCtx.moveTo(pCanvas.width / 2, 0);
  pCtx.lineTo(pCanvas.width / 2, pCanvas.height);
  pCtx.stroke();

  const mu = 1.1;
  const dt = 0.02;

  seeds.forEach((s) => {
    const px = pCanvas.width / 2 + s.x * (pCanvas.width / 6.2);
    const py = pCanvas.height / 2 - s.y * (pCanvas.height / 6.2);

    const dx = s.y;
    const dy = mu * (1 - s.x * s.x) * s.y - s.x;
    s.x += dx * dt;
    s.y += dy * dt;

    const nx = pCanvas.width / 2 + s.x * (pCanvas.width / 6.2);
    const ny = pCanvas.height / 2 - s.y * (pCanvas.height / 6.2);

    pCtx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
    pCtx.lineWidth = 1.4;
    pCtx.beginPath();
    pCtx.moveTo(px, py);
    pCtx.lineTo(nx, ny);
    pCtx.stroke();
  });

  requestAnimationFrame(drawPhase);
}

setupPhase();
drawPhase();

// 3. Animated Signal Processing (Raw vs Filtered)
const sCanvas = document.getElementById('signal-canvas');
const sCtx = sCanvas.getContext('2d');
let phase = 0;

function resizeSignal() {
  sCanvas.width = sCanvas.offsetWidth;
  sCanvas.height = sCanvas.offsetHeight;
}

function drawSignal() {
  sCtx.clearRect(0, 0, sCanvas.width, sCanvas.height);
  const w = sCanvas.width;
  const h = sCanvas.height;
  const mid = h / 2;

  sCtx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  sCtx.beginPath(); sCtx.moveTo(0, mid); sCtx.lineTo(w, mid); sCtx.stroke();

  sCtx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  sCtx.lineWidth = 1.2;
  sCtx.beginPath();
  for (let x = 0; x < w; x += 3) {
    const clean = Math.sin(x * 0.015 + phase) * (h * 0.25) + Math.sin(x * 0.032 - phase * 0.5) * (h * 0.08);
    const noise = Math.sin(x * 0.31 + phase * 6) * 14 + Math.cos(x * 0.19 - phase * 4) * 10;
    const y = mid + clean + noise;
    if (x === 0) sCtx.moveTo(x, y);
    else sCtx.lineTo(x, y);
  }
  sCtx.stroke();

  sCtx.strokeStyle = '#38BDF8';
  sCtx.lineWidth = 2.6;
  sCtx.beginPath();
  for (let x = 0; x < w; x += 3) {
    const clean = Math.sin(x * 0.015 + phase) * (h * 0.25) + Math.sin(x * 0.032 - phase * 0.5) * (h * 0.08);
    const y = mid + clean;
    if (x === 0) sCtx.moveTo(x, y);
    else sCtx.lineTo(x, y);
  }
  sCtx.stroke();

  phase += 0.02;
  requestAnimationFrame(drawSignal);
}

resizeSignal();
drawSignal();
window.addEventListener('resize', () => {
  setupPhase();
  resizeSignal();
});

// 4. Timeline Category Filtering
const filterBtns = document.querySelectorAll('.filter-btn');
const timelineItems = document.querySelectorAll('.timeline-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    timelineItems.forEach(item => {
      if (filter === 'all' || item.dataset.category === filter) {
        item.classList.remove('hidden');
      } else {
        item.classList.add('hidden');
      }
    });
  });
});
// 1. Custom Neural-Circuit Background (No harsh grid lines)
const bgCanvas = document.getElementById('bg-canvas');
const bgCtx = bgCanvas.getContext('2d');
let nodes = [];
let pulses = [];
const mouse = { x: -999, y: -999 };

function resizeBg() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
  initNodes();
}

function initNodes() {
  nodes = [];
  pulses = [];
  const isMobile = bgCanvas.width < 768;
  const count = isMobile ? 28 : Math.min(58, Math.floor((bgCanvas.width * bgCanvas.height) / 22000));
  for (let i = 0; i < count; i++) {
    nodes.push({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.8 + 1.1,
      type: i % 3 === 0 ? 'ic' : 'neuron'
    });
  }
}

window.addEventListener('resize', resizeBg);
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

function drawCircuitTrace(a, b, alpha, highlight) {
  bgCtx.strokeStyle = highlight
    ? `rgba(56, 189, 248, ${alpha * 2.1})`
    : `rgba(56, 189, 248, ${alpha})`;
  bgCtx.lineWidth = highlight ? 1.15 : 0.85;
  bgCtx.beginPath();

  if (a.type === 'ic' && b.type === 'ic') {
    const midX = (a.x + b.x) / 2;
    bgCtx.moveTo(a.x, a.y);
    bgCtx.lineTo(midX, a.y);
    bgCtx.lineTo(midX, b.y);
    bgCtx.lineTo(b.x, b.y);
  } else {
    const cx = (a.x + b.x) / 2 + (b.y - a.y) * 0.14;
    const cy = (a.y + b.y) / 2 - (b.x - a.x) * 0.14;
    bgCtx.moveTo(a.x, a.y);
    bgCtx.quadraticCurveTo(cx, cy, b.x, b.y);
  }
  bgCtx.stroke();
}

function drawBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    a.x += a.vx;
    a.y += a.vy;
    if (a.x < 0 || a.x > bgCanvas.width) a.vx *= -1;
    if (a.y < 0 || a.y > bgCanvas.height) a.vy *= -1;

    const mdx = mouse.x - a.x;
    const mdy = mouse.y - a.y;
    const mdist = Math.hypot(mdx, mdy);
    if (mdist < 190) {
      a.x += mdx * 0.0035;
      a.y += mdy * 0.0035;
    }

    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < 155) {
        const alpha = (1 - dist / 155) * 0.13;
        drawCircuitTrace(a, b, alpha, mdist < 190);

        if (pulses.length < 10 && Math.random() < 0.00055) {
          pulses.push({ a, b, t: 0, speed: 0.012 + Math.random() * 0.01 });
        }
      }
    }

    if (a.type === 'ic') {
      bgCtx.strokeStyle = mdist < 190 ? 'rgba(56, 189, 248, 0.9)' : 'rgba(56, 189, 248, 0.35)';
      bgCtx.lineWidth = 1.2;
      bgCtx.beginPath();
      bgCtx.arc(a.x, a.y, a.r + 1.2, 0, Math.PI * 2);
      bgCtx.stroke();
    } else {
      bgCtx.fillStyle = mdist < 190 ? '#38BDF8' : 'rgba(56, 189, 248, 0.35)';
      bgCtx.beginPath();
      bgCtx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      bgCtx.fill();
    }
  }

  for (let i = pulses.length - 1; i >= 0; i--) {
    const p = pulses[i];
    p.t += p.speed;
    if (p.t >= 1) { pulses.splice(i, 1); continue; }
    const px = p.a.x + (p.b.x - p.a.x) * p.t;
    const py = p.a.y + (p.b.y - p.a.y) * p.t;
    bgCtx.fillStyle = 'rgba(224, 242, 254, 0.85)';
    bgCtx.beginPath();
    bgCtx.arc(px, py, 1.8, 0, Math.PI * 2);
    bgCtx.fill();
  }

  requestAnimationFrame(drawBg);
}

resizeBg();
drawBg();

// 2. Interactive Inverted Pendulum (P.01)
const pendCanvas = document.getElementById('pendulum-canvas');
const pendCtx = pendCanvas.getContext('2d');
let angle = 0.28;
let angVel = 0;

function resizePend() {
  pendCanvas.width = pendCanvas.offsetWidth;
  pendCanvas.height = pendCanvas.offsetHeight;
}

pendCanvas.addEventListener('click', (e) => {
  const rect = pendCanvas.getBoundingClientRect();
  const dir = e.clientX - rect.left < rect.width / 2 ? -1 : 1;
  angVel += dir * 2.1;
});

function drawPendulum() {
  pendCtx.clearRect(0, 0, pendCanvas.width, pendCanvas.height);
  const w = pendCanvas.width;
  const h = pendCanvas.height;
  const cx = w / 2;
  const baseY = h - 38;
  const len = h * 0.56;

  // Stabilizing PID-like torque toward angle = 0
  const kp = 14.5;
  const kd = 3.2;
  const control = -kp * angle - kd * angVel;
  const gravity = 4.2 * Math.sin(angle);
  const angAcc = gravity + control;
  angVel += angAcc * 0.016;
  angle += angVel * 0.016;

  // Gentle micro-disturbance for alive feel
  angle += Math.sin(Date.now() * 0.0014) * 0.0007;

  // Rail line
  pendCtx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  pendCtx.lineWidth = 2;
  pendCtx.beginPath();
  pendCtx.moveTo(w * 0.14, baseY + 12);
  pendCtx.lineTo(w * 0.86, baseY + 12);
  pendCtx.stroke();

  // Cart position reacts subtly to angle
  const cartX = cx + angle * 46;
  pendCtx.fillStyle = '#0B1220';
  pendCtx.strokeStyle = '#38BDF8';
  pendCtx.lineWidth = 1.6;
  pendCtx.beginPath();
  pendCtx.roundRect(cartX - 24, baseY - 4, 48, 20, 6);
  pendCtx.fill();
  pendCtx.stroke();

  // Reference vertical line
  pendCtx.setLineDash([4, 5]);
  pendCtx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  pendCtx.beginPath();
  pendCtx.moveTo(cartX, baseY);
  pendCtx.lineTo(cartX, baseY - len - 12);
  pendCtx.stroke();
  pendCtx.setLineDash([]);

  // Pendulum rod
  const bobX = cartX + Math.sin(angle) * len;
  const bobY = baseY - Math.cos(angle) * len;

  pendCtx.strokeStyle = '#E0F2FE';
  pendCtx.lineWidth = 3;
  pendCtx.beginPath();
  pendCtx.moveTo(cartX, baseY);
  pendCtx.lineTo(bobX, bobY);
  pendCtx.stroke();

  // Bob
  pendCtx.fillStyle = '#38BDF8';
  pendCtx.shadowColor = '#38BDF8';
  pendCtx.shadowBlur = 14;
  pendCtx.beginPath();
  pendCtx.arc(bobX, bobY, 10, 0, Math.PI * 2);
  pendCtx.fill();
  pendCtx.shadowBlur = 0;

  // Pivot
  pendCtx.fillStyle = '#070B14';
  pendCtx.strokeStyle = '#E0F2FE';
  pendCtx.lineWidth = 1.8;
  pendCtx.beginPath();
  pendCtx.arc(cartX, baseY, 4.5, 0, Math.PI * 2);
  pendCtx.fill();
  pendCtx.stroke();

  requestAnimationFrame(drawPendulum);
}

resizePend();
drawPendulum();

// 3. Animated Signal Processing (P.02 MEMS-TEG)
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

  sCtx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
  sCtx.lineWidth = 1.15;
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
  sCtx.lineWidth = 2.4;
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

// 4. PLC Boiler HMI Schematic Animation (P.03)
const bCanvas = document.getElementById('boiler-canvas');
const bCtx = bCanvas.getContext('2d');
let bt = 0;

function resizeBoiler() {
  bCanvas.width = bCanvas.offsetWidth;
  bCanvas.height = bCanvas.offsetHeight;
}

function drawBoiler() {
  bCtx.clearRect(0, 0, bCanvas.width, bCanvas.height);
  const w = bCanvas.width;
  const h = bCanvas.height;
  const cx = w / 2;
  const tankW = Math.min(180, w * 0.34);
  const tankH = h * 0.64;
  const tx = cx - tankW / 2;
  const ty = (h - tankH) / 2;

  bt += 0.022;
  const level = 0.55 + Math.sin(bt) * 0.12;
  const temp = (82 + Math.sin(bt * 0.7) * 4).toFixed(1);

  // Input pipe
  bCtx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
  bCtx.lineWidth = 4;
  bCtx.beginPath();
  bCtx.moveTo(tx - 60, ty + 34);
  bCtx.lineTo(tx, ty + 34);
  bCtx.stroke();

  // Animated flow dot in input pipe
  const fx = tx - 60 + ((bt * 35) % 60);
  bCtx.fillStyle = '#38BDF8';
  bCtx.beginPath();
  bCtx.arc(fx, ty + 34, 3, 0, Math.PI * 2);
  bCtx.fill();

  // Water fill inside tank
  const fillH = tankH * level;
  const grad = bCtx.createLinearGradient(0, ty + tankH - fillH, 0, ty + tankH);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  grad.addColorStop(1, 'rgba(37, 99, 235, 0.25)');
  bCtx.fillStyle = grad;
  bCtx.beginPath();
  bCtx.roundRect(tx + 3, ty + tankH - fillH, tankW - 6, fillH - 3, [0, 0, 10, 10]);
  bCtx.fill();

  // Tank outline
  bCtx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
  bCtx.lineWidth = 2;
  bCtx.beginPath();
  bCtx.roundRect(tx, ty, tankW, tankH, 12);
  bCtx.stroke();

  // Labels
  bCtx.fillStyle = '#CBD5E1';
  bCtx.font = '11px JetBrains Mono, monospace';
  bCtx.fillText(`LVL: ${Math.round(level * 100)}%`, tx + tankW + 18, ty + 40);
  bCtx.fillText(`TMP: ${temp}°C`, tx + tankW + 18, ty + 64);
  bCtx.fillStyle = '#38BDF8';
  bCtx.fillText('PLC: S7-400 OK', tx + tankW + 18, ty + 88);

  requestAnimationFrame(drawBoiler);
}

resizeBoiler();
drawBoiler();

window.addEventListener('resize', () => {
  resizePend();
  resizeSignal();
  resizeBoiler();
});

// 5. Timeline Category Filtering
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
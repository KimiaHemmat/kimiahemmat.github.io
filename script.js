/* Kimia Hemmat — portfolio interactions
   Plain HTML/CSS/JS, no dependencies. All animations pause when the tab
   is hidden or the canvas is off-screen, and respect prefers-reduced-motion. */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Shared site palette for project animations: navy, sky, cyan and ice.
     Secondary series use softer blues rather than amber/purple accents. */

  /* Run fn(timestamp) on rAF only while the canvas is on screen, the tab
     is visible, and — for project animations — its project panel is open.
     With reduced motion, draw a single static frame when opened. */
  function animateCanvas(canvas, fn) {
    if (!canvas) return;
    function panelOpen() {
      var panel = canvas.closest ? canvas.closest('.project-panel') : null;
      return !panel || !panel.hidden;
    }
    if (reducedMotion) {
      if (panelOpen()) fn(0, true);
      document.addEventListener('project-toggled', function () {
        if (panelOpen()) fn(0, true);
      });
      return;
    }
    var active = false, rafId = null;
    function frame(ts) {
      rafId = null;
      if (!active || document.hidden || !panelOpen()) return;
      fn(ts, false);
      rafId = requestAnimationFrame(frame);
    }
    function kick() {
      if (active && !document.hidden && panelOpen() && rafId === null) {
        rafId = requestAnimationFrame(frame);
      }
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        active = entries[0].isIntersecting;
        kick();
      }, { rootMargin: '80px' }).observe(canvas);
    } else { active = true; kick(); }
    document.addEventListener('visibilitychange', kick);
    document.addEventListener('project-toggled', kick);
  }

  function fitCanvas(canvas) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (w === 0 || h === 0) return null;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  var resizeCallbacks = [];
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resizeCallbacks.forEach(function (cb) { cb(); });
    }, 150);
  });

  /* ================= Mobile menu ================= */
  var menuBtn = document.getElementById('menu-btn');
  var navLinks = document.getElementById('nav-links');
  if (menuBtn && navLinks) {
    function setMenu(open) {
      navLinks.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }
    menuBtn.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('open'));
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (navLinks.classList.contains('open') &&
          !navLinks.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
  }

  /* ================= Hero realistic neuron network =================
     Soft, clean, code-drawn network: irregular soma hubs, dendrites,
     curved axons, synaptic boutons and gentle pulses. No mouse trail. */
  (function heroNeuronNetwork() {
  var stage=document.getElementById('hero'),canvas=document.getElementById('hero-network');if(!stage||!canvas)return;var ctx=canvas.getContext('2d');
  var reduced=reducedMotion;
  var W=0,H=0,DPR=1,nodes=[],edges=[],mouse={x:-999,y:-999};
  function seeded(seed){let s=seed;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
  function build(){
   const r=stage.getBoundingClientRect();W=r.width;H=r.height;DPR=Math.min(2,devicePixelRatio||1);
   canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);
   const rand=seeded(20261229);nodes=[];
   const hubs=[[.13,.24],[.30,.48],[.47,.30],[.58,.62],[.20,.78],[.68,.18]];
   hubs.forEach((h,i)=>nodes.push({x:h[0]*W,y:h[1]*H,r:5.2+rand()*2.2,hub:true,warm:i===4,phase:rand()*6.28,drift:rand()*6.28}));
   for(let i=0;i<56;i++){
     const x=Math.pow(rand(),.88)*W*.78,y=rand()*H;
     nodes.push({x,y,r:.8+Math.pow(rand(),2.4)*3.4,hub:false,warm:rand()<.07,phase:rand()*6.28,drift:rand()*6.28});
   }
   edges=[];
   nodes.forEach((a,i)=>{
     const near=nodes.map((b,j)=>({b,j,d:Math.hypot(a.x-b.x,a.y-b.y)})).filter(o=>o.j>i&&o.d<W*.24).sort((p,q)=>p.d-q.d).slice(0,a.hub?7:3);
     near.forEach(o=>edges.push({a,b:o.b,d:o.d,phase:rand()}));
   });
   draw(performance.now());
  }
  function pos(n,now){
   if(reduced)return{x:n.x,y:n.y};
   const depth=n.hub?1:.45+n.r*.16;return{x:n.x+Math.sin(now*.00024+n.drift)*4.2*depth,y:n.y+Math.cos(now*.00021+n.drift)*3.4*depth};
  }
  function fade(x){return x>W*.62?Math.max(.12,1-(x-W*.62)/(W*.22)):1}
  function prox(x,y){return mouse.x<-100?0:Math.max(0,1-Math.hypot(x-mouse.x,y-mouse.y)/240)}
  function draw(now){
   ctx.clearRect(0,0,W,H);ctx.lineCap='round';
   edges.forEach(e=>{
     const a=pos(e.a,now),b=pos(e.b,now),p=Math.max(prox(a.x,a.y),prox(b.x,b.y));
     const wave=(Math.sin(now*.0016-e.d*.018)+1)/2;const alpha=(.035+(1-e.d/(W*.24))*.11+wave*.055+p*.14)*Math.min(fade(a.x),fade(b.x));
     const bend=Math.sin(e.phase*6.28)*e.d*.10,cx=(a.x+b.x)/2-(b.y-a.y)/Math.max(1,e.d)*bend,cy=(a.y+b.y)/2+(b.x-a.x)/Math.max(1,e.d)*bend;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(cx,cy,b.x,b.y);
     ctx.strokeStyle=`rgba(125,211,252,${alpha})`;ctx.lineWidth=e.a.hub||e.b.hub?1.05:.62;ctx.stroke();
     if(e.a.hub||e.b.hub){[.28,.52,.76].forEach(u=>{const x=(1-u)*(1-u)*a.x+2*(1-u)*u*cx+u*u*b.x,y=(1-u)*(1-u)*a.y+2*(1-u)*u*cy+u*u*b.y;ctx.fillStyle=`rgba(165,243,252,${alpha*.75})`;ctx.beginPath();ctx.arc(x,y,1.15,0,6.283);ctx.fill();});}
     if((e.a.hub||e.b.hub)&&!reduced){
       const u=((now*.000035)+e.phase)%1,x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;
       ctx.globalAlpha=Math.sin(u*Math.PI)*.48*fade(x);ctx.fillStyle='#e0f2fe';ctx.shadowColor='rgba(56,189,248,.95)';ctx.shadowBlur=8;
       ctx.beginPath();ctx.arc(x,y,2,0,6.283);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1;
     }
   });
   nodes.filter(n=>n.hub).forEach(n=>{
     const c=pos(n,now);
     for(let i=0;i<9;i++){
       const ang=n.phase+i*0.72,len=38+((i*19)%36);
       const ex=c.x+Math.cos(ang)*len,ey=c.y+Math.sin(ang)*len;
       const mx=c.x+Math.cos(ang+.35)*len*.55,my=c.y+Math.sin(ang+.35)*len*.55;
       ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.quadraticCurveTo(mx,my,ex,ey);
       ctx.strokeStyle=`rgba(125,211,252,${.09*fade(ex)})`;ctx.lineWidth=.85;ctx.stroke();
       ctx.beginPath();ctx.moveTo(ex,ey);ctx.quadraticCurveTo(ex+Math.cos(ang-.5)*12,ey+Math.sin(ang-.5)*12,ex+Math.cos(ang-.75)*20,ey+Math.sin(ang-.75)*20);
       ctx.strokeStyle=`rgba(125,211,252,${.055*fade(ex)})`;ctx.lineWidth=.6;ctx.stroke();
     }
   });
   nodes.forEach(n=>{
     const p=pos(n,now),near=prox(p.x,p.y),pulse=reduced?0:(Math.sin(now*.0015+n.phase)+1)/2;
     const r=n.r+near*1.8+pulse*(n.hub?.55:.25),a=fade(p.x);
     const color=n.warm?'251,146,60':'56,189,248',core=n.warm?'255,237,213':'240,249,255';
     const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*5.2);
     g.addColorStop(0,`rgba(${core},${(.72)*a})`);g.addColorStop(.22,`rgba(${color},${(.34+near*.22)*a})`);g.addColorStop(1,`rgba(${color},0)`);
     ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,r*4.1,0,6.283);ctx.fill();
     ctx.fillStyle=`rgba(${core},${a})`;
     if(n.hub){
       ctx.beginPath();
       for(let i=0;i<=10;i++){const ang=i/10*6.283,rr=r*(.72+Math.sin(ang*3+n.phase)*.13);const x=p.x+Math.cos(ang)*rr*1.18,y=p.y+Math.sin(ang)*rr*.88;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
       ctx.closePath();ctx.fill();
       ctx.fillStyle=`rgba(8,47,73,${.55*a})`;ctx.beginPath();ctx.ellipse(p.x-r*.12,p.y-r*.08,r*.30,r*.23,n.phase,0,6.283);ctx.fill();
     }else{ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,r*.48),0,6.283);ctx.fill();}
   });
   if(!reduced)requestAnimationFrame(draw);
  }
  stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top;if(reduced)draw(performance.now())});
  stage.addEventListener('pointerleave',()=>{mouse.x=-999;mouse.y=-999;if(reduced)draw(performance.now())});
  resizeCallbacks.push(build);build();
  })();

  /* ================= P.01 Two torque-actuated pendulums =================
     Real thesis parameters: m = 1 kg, l = 1 m, b = 0.08, g = 9.81,
     torque limit 5 N·m, dt = 0.02 s, RK4.
     Manual PID (Kp 100, Ki 0, Kd 12, Imax 1) vs BO-PID seed 7
     (Kp 41.350010, Ki 1.341996, Kd 14.822813, Imax 2.954858). */
  (function pendulums() {
    var canvas = document.getElementById('pendulum-canvas');
    if (!canvas) return;
    var playBtn = document.getElementById('pend-play');
    var pulseBtn = document.getElementById('pend-pulse');
    var resetBtn = document.getElementById('pend-reset');
    var offsetInput = document.getElementById('pend-offset');
    var offsetVal = document.getElementById('pend-offset-val');
    var P = { m: 1, l: 1, b: 0.08, g: 9.81, umax: 5, dt: 0.02 };
    var controllers = [
      { name: 'Manual PID', color: '#38BDF8', kp: 100, ki: 0, kd: 12, imax: 1 },
      { name: 'BO-PID (seed 7)', color: '#60A5FA', kp: 41.350010, ki: 1.341996, kd: 14.822813, imax: 2.954858 }
    ];
    var state = null, playing = !reducedMotion, pulseUntil = -1, lastTs = null, acc = 0;
    var view = null;

    function wrap(a) { while (a >= Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    function reset() {
      var off = parseFloat(offsetInput.value);
      offsetVal.textContent = off.toFixed(2) + ' rad';
      state = {
        t: 0,
        items: controllers.map(function (c) {
          return { c: c, theta: Math.PI + off, omega: 0, integral: 0, u: 0, effort: 0, trail: [] };
        })
      };
      pulseUntil = -1; acc = 0;
    }

    function deriv(theta, omega, u, d) {
      return [omega, (u + d - P.b * omega - P.m * P.g * P.l * Math.sin(theta)) / (P.m * P.l * P.l)];
    }
    function step(item, d) {
      var c = item.c, e = wrap(item.theta - Math.PI);
      item.integral = clamp(item.integral + P.dt * e, -c.imax, c.imax);
      var u = clamp(-(c.kp * e + c.ki * item.integral + c.kd * item.omega), -P.umax, P.umax);
      item.u = u;
      item.effort += u * u * P.dt;
      var th = item.theta, om = item.omega, h = P.dt;
      var k1 = deriv(th, om, u, d);
      var k2 = deriv(th + h / 2 * k1[0], om + h / 2 * k1[1], u, d);
      var k3 = deriv(th + h / 2 * k2[0], om + h / 2 * k2[1], u, d);
      var k4 = deriv(th + h * k3[0], om + h * k3[1], u, d);
      item.theta = th + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      item.omega = om + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      item.trail.push(item.theta);
      if (item.trail.length > 90) item.trail.shift();
    }

    function draw() {
      if (!view) view = fitCanvas(canvas);
      if (!view) return;
      var ctx = view.ctx, W = view.w, H = view.h;
      ctx.clearRect(0, 0, W, H);
      var scale = H / 270;
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.07)';
      ctx.lineWidth = 1;
      for (var gx = 0; gx < W; gx += 44 * scale) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (var gy = 0; gy < H; gy += 44 * scale) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      state.items.forEach(function (item, i) {
        var cx = W * (i === 0 ? 0.27 : 0.73), cy = H * 0.74, len = H * 0.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
        ctx.setLineDash([5 * scale, 6 * scale]);
        ctx.lineWidth = 1.3 * scale;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - len); ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = item.c.color;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 2 * scale;
        ctx.beginPath();
        item.trail.forEach(function (th, j) {
          var x = cx + Math.sin(th) * len, y = cy + Math.cos(th) * len;
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.globalAlpha = 1;

        var bx = cx + Math.sin(item.theta) * len;
        var by = cy + Math.cos(item.theta) * len;
        ctx.strokeStyle = item.c.color;
        ctx.lineWidth = 5 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx, by); ctx.stroke();
        ctx.fillStyle = item.c.color;
        ctx.beginPath(); ctx.arc(bx, by, 12 * scale, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath(); ctx.arc(cx, cy, 6 * scale, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#070B14';
        ctx.beginPath(); ctx.arc(cx, cy, 2.6 * scale, 0, Math.PI * 2); ctx.fill();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#E0F2FE';
        ctx.font = '700 ' + (14 * scale) + 'px Inter, sans-serif';
        ctx.fillText(item.c.name, cx, H * 0.1);
        ctx.font = (11.5 * scale) + 'px JetBrains Mono, monospace';
        ctx.fillStyle = '#B4C4D8';
        var e = wrap(item.theta - Math.PI);
        var settled = Math.abs(e) <= 0.05 && Math.abs(item.omega) <= 0.10;
        ctx.fillText('error ' + e.toFixed(3) + ' rad · torque ' + item.u.toFixed(2) + ' N·m', cx, H * 0.16);
        ctx.fillText('effort ' + item.effort.toFixed(2) + ' (N·m)²s' + (settled ? ' · in settling band' : ''), cx, H * 0.215);

        var bw = W * 0.3, bx0 = cx - bw / 2, by0 = H * 0.9;
        ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
        ctx.fillRect(bx0, by0, bw, 5 * scale);
        ctx.fillStyle = item.c.color;
        var frac = clamp(item.u / P.umax, -1, 1);
        ctx.fillRect(frac < 0 ? cx + frac * bw / 2 : cx, by0, Math.abs(frac) * bw / 2, 5 * scale);
        ctx.restore();
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = '#B4C4D8';
      ctx.font = (11.5 * scale) + 'px JetBrains Mono, monospace';
      ctx.fillText('t = ' + state.t.toFixed(2) + ' s' + (state.t < pulseUntil ? ' · disturbance on' : ''), 12 * scale, H - 12 * scale);
    }

    function frame(ts, staticFrame) {
      if (staticFrame) { draw(); return; }
      if (lastTs === null) lastTs = ts;
      var elapsed = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) {
        acc += elapsed;
        while (acc >= P.dt) {
          var d = state.t < pulseUntil ? 0.30 : 0;
          state.items.forEach(function (item) { step(item, d); });
          state.t += P.dt;
          acc -= P.dt;
          if (state.t > 14) { reset(); break; }
        }
      }
      draw();
    }

    playBtn.textContent = playing ? 'Pause' : 'Play';
    playBtn.addEventListener('click', function () {
      playing = !playing;
      playBtn.textContent = playing ? 'Pause' : 'Play';
      lastTs = null;
    });
    pulseBtn.addEventListener('click', function () {
      pulseUntil = state.t + 0.5;
      if (!playing) { playing = true; playBtn.textContent = 'Pause'; lastTs = null; }
    });
    resetBtn.addEventListener('click', function () { reset(); if (reducedMotion) draw(); });
    offsetInput.addEventListener('input', function () { reset(); if (reducedMotion) draw(); });
    resizeCallbacks.push(function () { view = null; if (reducedMotion) draw(); });

    reset();
    animateCanvas(canvas, frame);
  })();

  /* ================= P.02 Shear-stress waveform (illustrative) ================= */
  (function waveform() {
    var canvas = document.getElementById('signal-canvas');
    if (!canvas) return;
    var condBtns = Array.prototype.slice.call(document.querySelectorAll('.cond-btn'));
    var rawBtn = document.getElementById('wave-raw');
    var filtBtn = document.getElementById('wave-filtered');
    var playBtn = document.getElementById('wave-play');
    var conds = {
      none:  { label: 'No motor',       offset: 0.24, amp: 0.035, freq: 0.7,  noise: 0.055, color: '#7C93AD' },
      motor: { label: 'With motor',     offset: 0.52, amp: 0.13,  freq: 1.15, noise: 0.075, color: '#38BDF8' },
      angle: { label: 'Motor at angle', offset: 0.68, amp: 0.17,  freq: 1.35, noise: 0.085, color: '#60A5FA' }
    };
    var current = 'motor', showRaw = true, showFiltered = true;
    var playing = !reducedMotion, t0 = 0, lastTs = null, view = null;

    function noise(t) {
      return Math.sin(t * 37.7) * 0.45 + Math.sin(t * 61.3 + 1.7) * 0.3 + Math.sin(t * 97.1 + 4.1) * 0.25;
    }
    function signal(t, c) {
      var wave = Math.sin(2 * Math.PI * c.freq * t) * c.amp +
                 Math.sin(2 * Math.PI * c.freq * 2.7 * t + 0.8) * c.amp * 0.28;
      return c.offset + wave + noise(t) * c.noise;
    }

    function draw() {
      if (!view) view = fitCanvas(canvas);
      if (!view) return;
      var ctx = view.ctx, W = view.w, H = view.h, scale = H / 240, c = conds[current];
      ctx.clearRect(0, 0, W, H);
      var left = 54 * scale, right = W - 18 * scale, top = 34 * scale, bottom = H - 42 * scale;
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.12)';
      ctx.lineWidth = 1;
      var i, j;
      for (i = 0; i <= 10; i++) {
        var x = left + (right - left) * i / 10;
        ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
      }
      for (j = 0; j <= 6; j++) {
        var y = top + (bottom - top) * j / 6;
        ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
      }
      ctx.fillStyle = '#B4C4D8';
      ctx.font = (12 * scale) + 'px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(c.label, left, 22 * scale);
      ctx.save();
      ctx.translate(16 * scale, (top + bottom) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillText('output voltage', 0, 0);
      ctx.restore();
      ctx.textAlign = 'right';
      ctx.fillText('time', right, H - 14 * scale);

      var N = 420, span = 4, raw = [], filt = [], k;
      for (k = 0; k < N; k++) raw.push(signal(t0 + span * k / (N - 1), c));
      for (k = 0; k < N; k++) {
        var sum = 0, count = 0;
        for (var m = -14; m <= 14; m++) {
          var idx = k + m;
          if (idx >= 0 && idx < N) { sum += raw[idx]; count++; }
        }
        filt.push(sum / count);
      }
      function plot(data, color, width, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = width * scale;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        data.forEach(function (v, idx) {
          var x = left + (right - left) * idx / (N - 1);
          var y = bottom - (bottom - top) * Math.max(0, Math.min(1, v));
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.restore();
      }
      if (showRaw) plot(raw, c.color, 1.6, 0.55);
      if (showFiltered) plot(filt, '#E0F2FE', 2.6, 0.95);

      ctx.textAlign = 'left';
      var lx = right - 190 * scale;
      if (showRaw) {
        ctx.strokeStyle = c.color; ctx.lineWidth = 2 * scale;
        ctx.beginPath(); ctx.moveTo(lx, 20 * scale); ctx.lineTo(lx + 24 * scale, 20 * scale); ctx.stroke();
        ctx.fillStyle = '#B4C4D8'; ctx.fillText('raw', lx + 30 * scale, 24 * scale);
      }
      if (showFiltered) {
        ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 2.6 * scale;
        ctx.beginPath(); ctx.moveTo(lx + 82 * scale, 20 * scale); ctx.lineTo(lx + 106 * scale, 20 * scale); ctx.stroke();
        ctx.fillStyle = '#B4C4D8'; ctx.fillText('filtered', lx + 112 * scale, 24 * scale);
      }
    }

    function frame(ts, staticFrame) {
      if (staticFrame) { draw(); return; }
      if (lastTs === null) lastTs = ts;
      if (playing) t0 += Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      draw();
    }

    condBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        current = btn.getAttribute('data-cond');
        condBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        if (reducedMotion) draw();
      });
    });
    rawBtn.addEventListener('click', function () {
      showRaw = !showRaw;
      rawBtn.setAttribute('aria-pressed', showRaw ? 'true' : 'false');
      if (reducedMotion) draw();
    });
    filtBtn.addEventListener('click', function () {
      showFiltered = !showFiltered;
      filtBtn.setAttribute('aria-pressed', showFiltered ? 'true' : 'false');
      if (reducedMotion) draw();
    });
    playBtn.textContent = playing ? 'Pause' : 'Play';
    playBtn.addEventListener('click', function () {
      playing = !playing;
      playBtn.textContent = playing ? 'Pause' : 'Play';
      lastTs = null;
    });
    resizeCallbacks.push(function () { view = null; if (reducedMotion) draw(); });
    animateCanvas(canvas, frame);
  })();

  /* ================= P.03 PLC boiler HMI (illustrative) ================= */
  (function boiler() {
    var canvas = document.getElementById('boiler-canvas');
    if (!canvas) return;
    var bt = 0, view = null, lastTs = null;

    function draw() {
      if (!view) view = fitCanvas(canvas);
      if (!view) return;
      var ctx = view.ctx, w = view.w, h = view.h;
      ctx.clearRect(0, 0, w, h);
      var cx = w / 2;
      var tankW = Math.min(180, w * 0.34);
      var tankH = h * 0.64;
      var tx = cx - tankW / 2;
      var ty = (h - tankH) / 2;
      var level = 0.55 + Math.sin(bt) * 0.12;
      var temp = (82 + Math.sin(bt * 0.7) * 4).toFixed(1);

      ctx.strokeStyle = 'rgba(125, 211, 252, 0.34)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tx - 60, ty + 34);
      ctx.lineTo(tx, ty + 34);
      ctx.stroke();

      var fx = tx - 60 + ((bt * 35) % 60);
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.arc(fx, ty + 34, 3, 0, Math.PI * 2); ctx.fill();

      var fillH = tankH * level;
      var grad = ctx.createLinearGradient(0, ty + tankH - fillH, 0, ty + tankH);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      grad.addColorStop(1, 'rgba(37, 99, 235, 0.25)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(tx + 3, ty + tankH - fillH, tankW - 6, fillH - 3, [0, 0, 10, 10]);
      else ctx.rect(tx + 3, ty + tankH - fillH, tankW - 6, fillH - 3);
      ctx.fill();

      /* wavy surface */
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (var x = tx + 4; x <= tx + tankW - 4; x += 4) {
        var y = ty + tankH - fillH + Math.sin(x * 0.09 + bt * 3) * 2;
        if (x === tx + 4) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(tx, ty, tankW, tankH, 12);
      else ctx.rect(tx, ty, tankW, tankH);
      ctx.stroke();

      ctx.fillStyle = '#B4C4D8';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('LVL: ' + Math.round(level * 100) + '%', tx + tankW + 18, ty + 40);
      ctx.fillText('TMP: ' + temp + '°C', tx + tankW + 18, ty + 64);
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('PLC: S7-400 OK', tx + tankW + 18, ty + 88);
      ctx.fillStyle = '#B4C4D8';
      ctx.fillText('HMI: TIA Portal', tx + tankW + 18, ty + 112);
    }

    function frame(ts, staticFrame) {
      if (staticFrame) { draw(); return; }
      if (lastTs === null) lastTs = ts;
      bt += Math.min(0.05, (ts - lastTs) / 1000) * 1.4;
      lastTs = ts;
      draw();
    }
    resizeCallbacks.push(function () { view = null; if (reducedMotion) draw(); });
    animateCanvas(canvas, frame);
  })();

  /* ================= Selected-project mini animations (illustrative) ================= */

  /* ECG + PCG */
  (function ecg() {
    var canvas = document.getElementById('ecg-canvas');
    if (!canvas) return;
    var t = 0, view = null, lastTs = null;
    function ecgValue(p) { /* p in [0,1) within one beat */
      function gauss(c, w, a) { var d = p - c; return a * Math.exp(-(d * d) / (2 * w * w)); }
      return gauss(0.16, 0.025, 0.16) + gauss(0.225, 0.008, -0.14) +
             gauss(0.25, 0.009, 1.0) + gauss(0.275, 0.008, -0.24) +
             gauss(0.46, 0.04, 0.3);
    }
    function draw() {
      if (!view) view = fitCanvas(canvas);
      if (!view) return;
      var ctx = view.ctx, w = view.w, h = view.h;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.1)';
      ctx.lineWidth = 1;
      for (var gx = 0; gx < w; gx += 22) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
      for (var gy = 0; gy < h; gy += 22) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
      var mid = h * 0.58, amp = h * 0.42, beat = 0.85; /* seconds per beat, illustrative */
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (var x = 0; x <= w; x += 2) {
        var tt = t - (w - x) / w * 3.2;
        var p = ((tt / beat) % 1 + 1) % 1;
        var y = mid - ecgValue(p) * amp + Math.sin(tt * 31) * 0.7;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      /* PCG markers under each QRS */
      ctx.fillStyle = 'rgba(96, 165, 250, 0.9)';
      for (var k = 0; k < 5; k++) {
        var bt2 = Math.floor(t / beat) - k;
        var xq = w - (t - (bt2 + 0.25) * beat) / 3.2 * w;
        if (xq < 0 || xq > w) continue;
        ctx.beginPath(); ctx.arc(xq, h - 14, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(xq + 16, h - 14, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#B4C4D8';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('ECG', 8, 16);
      ctx.fillStyle = '#60A5FA';
      ctx.fillText('PCG', 8, h - 8);
    }
    function frame(ts, staticFrame) {
      if (staticFrame) { t = 2; draw(); return; }
      if (lastTs === null) lastTs = ts;
      t += Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      draw();
    }
    resizeCallbacks.push(function () { view = null; if (reducedMotion) draw(); });
    animateCanvas(canvas, frame);
  })();

  /* EEG channels + spectrogram strip */
  (function eeg() {
    var canvas = document.getElementById('eeg-canvas');
    if (!canvas) return;
    var t = 0, view = null, lastTs = null;
    var channels = [
      { f: 2.1, a: 0.5, c: '#67E8F9' },
      { f: 3.4, a: 0.38, c: '#38BDF8' },
      { f: 5.2, a: 0.3, c: '#60A5FA' },
      { f: 8.0, a: 0.2, c: '#3B82F6' }
    ];
    function draw() {
      if (!view) view = fitCanvas(canvas);
      if (!view) return;
      var ctx = view.ctx, w = view.w, h = view.h;
      ctx.clearRect(0, 0, w, h);
      var specH = 26, traceH = h - specH - 8;
      channels.forEach(function (ch, i) {
        var mid = traceH * (i + 0.5) / channels.length;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
        ctx.strokeStyle = ch.c;
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (var x = 0; x <= w; x += 2) {
          var tt = t - (w - x) / w * 2.4;
          var y = mid + (Math.sin(2 * Math.PI * ch.f * tt + i * 1.7) * 0.6 +
                         Math.sin(2 * Math.PI * ch.f * 2.63 * tt + i) * 0.4) *
                        ch.a * traceH / channels.length * 0.85;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
      /* spectrogram strip */
      var cols = 56, rows = 6, cw = w / cols, chh = specH / rows;
      for (var cx2 = 0; cx2 < cols; cx2++) {
        for (var ry = 0; ry < rows; ry++) {
          var tt2 = t - (cols - cx2) / cols * 2.4;
          var v = 0.5 + 0.5 * Math.sin(tt2 * (1.5 + ry * 1.3) + ry * 2.1) *
                  Math.sin(tt2 * 0.7 + cx2 * 0.12);
          ctx.fillStyle = 'rgba(' + Math.round(7 + v * 49) + ', ' +
                          Math.round(47 + v * 142) + ', ' +
                          Math.round(79 + v * 169) + ', ' + (0.25 + v * 0.7) + ')';
          ctx.fillRect(cx2 * cw, h - specH + ry * chh, cw - 1, chh - 1);
        }
      }
    }
    function frame(ts, staticFrame) {
      if (staticFrame) { t = 2; draw(); return; }
      if (lastTs === null) lastTs = ts;
      t += Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      draw();
    }
    resizeCallbacks.push(function () { view = null; if (reducedMotion) draw(); });
    animateCanvas(canvas, frame);
  })();

  /* Microfluidic two-phase flow */
  (function micro() {
    var canvas = document.getElementById('micro-canvas');
    if (!canvas) return;
    var t = 0, view = null, lastTs = null;
    function draw() {
      if (!view) view = fitCanvas(canvas);
      if (!view) return;
      var ctx = view.ctx, w = view.w, h = view.h;
      ctx.clearRect(0, 0, w, h);
      var top = h * 0.3, bottom = h * 0.72, mid = (top + bottom) / 2;
      /* continuous phase */
      var grad = ctx.createLinearGradient(0, top, 0, bottom);
      grad.addColorStop(0, 'rgba(37, 99, 235, 0.35)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.28)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, top, w, bottom - top);
      /* channel walls */
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(w, top); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, bottom); ctx.lineTo(w, bottom); ctx.stroke();
      /* inlet junction */
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.4)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, 6); ctx.lineTo(w * 0.16, top);
      ctx.moveTo(w * 0.3, 6); ctx.lineTo(w * 0.3, top);
      ctx.stroke();
      /* droplets */
      var spacing = 92, speed = 46;
      var offset = (t * speed) % spacing;
      for (var x = -spacing + offset; x < w + spacing; x += spacing) {
        var rx = 26, ry = (bottom - top) * 0.34;
        var wob = Math.sin(t * 3 + x * 0.05) * 1.6;
        ctx.fillStyle = 'rgba(165, 243, 252, 0.20)';
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.92)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(x, mid + wob * 0.3, rx, ry + wob, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(224, 242, 254, 0.42)';
        ctx.beginPath();
        ctx.ellipse(x - rx * 0.35, mid - ry * 0.4, rx * 0.3, ry * 0.28, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      /* flow arrows */
      ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('flow →', 8, top - 8);
    }
    function frame(ts, staticFrame) {
      if (staticFrame) { t = 1.2; draw(); return; }
      if (lastTs === null) lastTs = ts;
      t += Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      draw();
    }
    resizeCallbacks.push(function () { view = null; if (reducedMotion) draw(); });
    animateCanvas(canvas, frame);
  })();

  /* ================= Projects accordion =================
     Clean expandable list: one project open at a time. Animations inside
     a panel run only while that panel is open (see animateCanvas). */
  (function accordion() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.project-item'));
    function setOpen(item, open) {
      var btn = item.querySelector('.project-toggle');
      var panel = item.querySelector('.project-panel');
      if (!btn || !panel) return;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open;
      item.classList.toggle('open', open);
    }
    items.forEach(function (item) {
      var btn = item.querySelector('.project-toggle');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var willOpen = btn.getAttribute('aria-expanded') !== 'true';
        items.forEach(function (other) { setOpen(other, false); });
        if (willOpen) setOpen(item, true);
        document.dispatchEvent(new CustomEvent('project-toggled'));
      });
    });
  })();

  /* Early control studies: illustrative PID step response */
  (function early() {
    var canvas = document.getElementById('early-canvas');
    if (!canvas) return;
    var t = 0, view = null, lastTs = null;
    function response(x) { /* underdamped second-order step response */
      if (x < 0) return 0;
      var zeta = 0.32, wn = 2.6;
      var wd = wn * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * wn * x) *
        (Math.cos(wd * x) + (zeta * wn / wd) * Math.sin(wd * x));
    }
    function draw() {
      if (!view) view = fitCanvas(canvas);
      if (!view) return;
      var ctx = view.ctx, w = view.w, h = view.h;
      ctx.clearRect(0, 0, w, h);
      var left = 34, right = w - 16, top = 18, bottom = h - 24;
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.12)';
      ctx.lineWidth = 1;
      for (var gx = left; gx <= right; gx += 34) {
        ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, bottom); ctx.stroke();
      }
      /* setpoint */
      var ySet = bottom - (bottom - top) * 0.72;
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.75)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(left, ySet); ctx.lineTo(right, ySet); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#60A5FA';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('setpoint', left + 4, ySet - 6);
      /* response curve, drawn up to current time, looping */
      var span = 4.2, now = t % (span + 1.2);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      var started = false, lastX = left, lastY = bottom;
      for (var x = left; x <= right; x += 2) {
        var tt = (x - left) / (right - left) * span;
        if (tt > now) break;
        var y = bottom - response(tt) * (bottom - top) * 0.72;
        if (!started) { ctx.moveTo(x, y); started = true; }
        else ctx.lineTo(x, y);
        lastX = x; lastY = y;
      }
      ctx.stroke();
      if (started) {
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath(); ctx.arc(lastX, lastY, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#B4C4D8';
      ctx.fillText('PID step response (illustrative)', left + 4, top + 2);
      ctx.textAlign = 'right';
      ctx.fillText('time', right, h - 8);
    }
    function frame(ts, staticFrame) {
      if (staticFrame) { t = 3.4; draw(); return; }
      if (lastTs === null) lastTs = ts;
      t += Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      draw();
    }
    resizeCallbacks.push(function () { view = null; if (reducedMotion) draw(); });
    animateCanvas(canvas, frame);
  })();

  /* ================= Timeline reveal + filters ================= */
  var timeline = document.querySelector('.timeline');
  var timelineItems = Array.prototype.slice.call(document.querySelectorAll('.timeline-item'));
  if (reducedMotion || !('IntersectionObserver' in window)) {
    timelineItems.forEach(function (item) { item.classList.add('inview'); });
    if (timeline) timeline.style.setProperty('--timeline-progress', '1');
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('inview');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -55px 0px' });
    var activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle('is-active', entry.isIntersecting && !entry.target.classList.contains('hidden'));
      });
    }, { rootMargin: '-42% 0px -48% 0px', threshold: 0 });
    timelineItems.forEach(function (item) { revealObserver.observe(item); activeObserver.observe(item); });

    var progressTicking = false;
    function updateTimelineProgress() {
      progressTicking = false;
      if (!timeline) return;
      var rect = timeline.getBoundingClientRect();
      var focus = window.innerHeight * 0.52;
      var progress = Math.max(0, Math.min(1, (focus - rect.top) / Math.max(1, rect.height)));
      timeline.style.setProperty('--timeline-progress', progress.toFixed(4));
    }
    function requestTimelineProgress() {
      if (!progressTicking) { progressTicking = true; window.requestAnimationFrame(updateTimelineProgress); }
    }
    window.addEventListener('scroll', requestTimelineProgress, { passive: true });
    window.addEventListener('resize', requestTimelineProgress);
    updateTimelineProgress();
  }

  function updateUniqueYears() {
    var lastYear = '';
    timelineItems.forEach(function (item) {
      if (item.classList.contains('hidden')) return;
      var year = item.getAttribute('data-year') || '';
      var firstOfYear = year !== lastYear;
      var yearEl = item.querySelector('.t-year');
      if (yearEl) {
        yearEl.textContent = firstOfYear ? year : '';
        if (firstOfYear) yearEl.removeAttribute('aria-hidden');
        else yearEl.setAttribute('aria-hidden', 'true');
      }
      item.classList.toggle('same-year', !firstOfYear);
      lastYear = year;
    });
  }
  updateUniqueYears();

  /* Very calm neuron-like light following the mouse along the timeline */
  (function timelineMouseLight() {
    var light = document.getElementById('timeline-mouse-light');
    if (!timeline || !light || reducedMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var lightY = 34, targetY = 34, frameId = null;
    function animate() {
      lightY += (targetY - lightY) * 0.055;
      light.style.transform = 'translateY(' + lightY + 'px)';
      if (Math.abs(targetY - lightY) > 0.15) frameId = window.requestAnimationFrame(animate);
      else frameId = null;
    }
    timeline.addEventListener('pointermove', function (e) {
      var rect = timeline.getBoundingClientRect();
      targetY = Math.max(18, Math.min(timeline.offsetHeight - 18, e.clientY - rect.top));
      timeline.classList.add('mouse-active');
      if (!frameId) frameId = window.requestAnimationFrame(animate);
    }, { passive: true });
    timeline.addEventListener('pointerleave', function () {
      timeline.classList.remove('mouse-active');
    });
  })();

  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var filterTimer = null;
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.classList.contains('active')) return;
      filterBtns.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      var filter = btn.getAttribute('data-filter');
      window.clearTimeout(filterTimer);
      timelineItems.forEach(function (item) {
        if (!item.classList.contains('hidden')) item.classList.add('filtering-out');
      });
      filterTimer = window.setTimeout(function () {
        var visibleIndex = 0;
        timelineItems.forEach(function (item) {
          var show = filter === 'all' || item.getAttribute('data-category') === filter;
          item.classList.toggle('hidden', !show);
          item.classList.remove('filtering-out');
          if (show) {
            item.classList.remove('inview');
            item.style.transitionDelay = Math.min(visibleIndex * 55, 330) + 'ms';
            visibleIndex += 1;
            window.requestAnimationFrame(function () {
              window.requestAnimationFrame(function () { item.classList.add('inview'); });
            });
            window.setTimeout(function () { item.style.transitionDelay = ''; }, 1250);
          }
        });
        updateUniqueYears();
        window.dispatchEvent(new Event('resize'));
      }, reducedMotion ? 0 : 230);
    });
  });
})();

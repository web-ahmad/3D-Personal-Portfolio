/* ═══════════════════════════════════════════════════
   AHMAD MUSTAFA — CRAFTON-STYLE ADVANCED SCRIPT
   ═══════════════════════════════════════════════════ */
'use strict';

/* ── LOADER ─────────────────────────────────────── */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('out');
    document.body.classList.remove('loading');
    boot();
  }, 1600);
});

/* ═══════════════════════════════════════════
   CURSOR (Crafton magnetic style)
═══════════════════════════════════════════ */
const dot   = document.getElementById('cur-dot');
const ring  = document.getElementById('cur-ring');
const label = document.getElementById('cur-label');

let mx = -200, my = -200;
let rx = -200, ry = -200;
let curState = 'default';

document.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
  dot.style.left = mx + 'px';
  dot.style.top  = my + 'px';
});

(function cursorLoop() {
  rx += (mx - rx) * 0.09;
  ry += (my - ry) * 0.09;
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(cursorLoop);
})();

function setCursor(state, lbl = '') {
  curState = state;
  label.textContent = lbl;

  const s = {
    default: { w:'36px', h:'36px', bg:'transparent', bc:'rgba(168,85,247,.5)',  dot:'#a855f7' },
    hover:   { w:'60px', h:'60px', bg:'rgba(168,85,247,.12)', bc:'rgba(168,85,247,.8)', dot:'#ec4899' },
    mag:     { w:'80px', h:'80px', bg:'rgba(168,85,247,.18)', bc:'rgba(168,85,247,1)',  dot:'transparent' },
    text:    { w:'70px', h:'18px', bg:'rgba(168,85,247,.08)', bc:'rgba(168,85,247,.4)', dot:'#a855f7' },
  }[state];

  ring.style.width  = s.w;
  ring.style.height = s.h;
  ring.style.background  = s.bg;
  ring.style.borderColor = s.bc;
  dot.style.background   = s.dot;
}

function bindCursorEvents() {
  document.querySelectorAll('.mag-btn').forEach(el => {
    el.addEventListener('mouseenter', () => setCursor('mag', el.dataset.label || ''));
    el.addEventListener('mouseleave', () => setCursor('default'));
  });
  document.querySelectorAll('a:not(.mag-btn),button:not(.mag-btn)').forEach(el => {
    el.addEventListener('mouseenter', () => setCursor('hover'));
    el.addEventListener('mouseleave', () => setCursor('default'));
  });
  document.querySelectorAll('p,li').forEach(el => {
    el.addEventListener('mouseenter', () => setCursor('text'));
    el.addEventListener('mouseleave', () => setCursor('default'));
  });
}

/* ═══════════════════════════════════════════
   MAGNETIC PULL on .mag-btn
═══════════════════════════════════════════ */
function initMagnetic() {
  document.querySelectorAll('.mag-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r  = btn.getBoundingClientRect();
      const x  = e.clientX - r.left - r.width  / 2;
      const y  = e.clientY - r.top  - r.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;

      // Blob follow
      const px = ((e.clientX - r.left) / r.width  * 100).toFixed(1) + '%';
      const py = ((e.clientY - r.top)  / r.height * 100).toFixed(1) + '%';
      btn.style.setProperty('--bx', px);
      btn.style.setProperty('--by', py);
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ═══════════════════════════════════════════
   SCROLL PROGRESS LINE
═══════════════════════════════════════════ */
function initScrollLine() {
  const line = document.getElementById('scroll-line');
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.body.scrollHeight - innerHeight)) * 100;
    line.style.width = Math.min(pct, 100) + '%';
  }, { passive: true });
}

/* ═══════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════ */
function initNav() {
  const nav    = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const menu   = document.getElementById('navMenu');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('solid', window.scrollY > 30);
  }, { passive: true });

  burger?.addEventListener('click', () => {
    burger.classList.toggle('on');
    menu.classList.toggle('open');
  });

  menu?.querySelectorAll('.nl').forEach(a => {
    a.addEventListener('click', () => {
      burger.classList.remove('on');
      menu.classList.remove('open');
    });
  });

  // Active link highlight
  const sections = document.querySelectorAll('section[id]');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        document.querySelectorAll('.nl').forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });
  sections.forEach(s => obs.observe(s));
}

/* ═══════════════════════════════════════════
   THREE.JS PARTICLES
═══════════════════════════════════════════ */
function initParticles() {
  if (typeof THREE === 'undefined') return;
  const canvas = document.getElementById('hero-canvas');
  const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.setSize(innerWidth, innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 1000);
  camera.position.z = 60;

  const N   = 220;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const pal = [
    new THREE.Color('#a855f7'), new THREE.Color('#ec4899'),
    new THREE.Color('#06b6d4'), new THREE.Color('#3b82f6'),
  ];
  for (let i = 0; i < N; i++) {
    const i3 = i * 3;
    pos[i3]   = (Math.random() - .5) * 180;
    pos[i3+1] = (Math.random() - .5) * 110;
    pos[i3+2] = (Math.random() - .5) * 80;
    const c = pal[Math.floor(Math.random() * pal.length)];
    col[i3] = c.r; col[i3+1] = c.g; col[i3+2] = c.b;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size:.6, vertexColors:true, transparent:true, opacity:.6, blending:THREE.AdditiveBlending, depthWrite:false });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);

  let dmx = 0, dmy = 0;
  document.addEventListener('mousemove', e => {
    dmx = (e.clientX / innerWidth  - .5) * 2;
    dmy = (e.clientY / innerHeight - .5) * 2;
  });

  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    R.setSize(innerWidth, innerHeight);
  });

  const h3d = document.getElementById('hero3d');
  (function tick() {
    requestAnimationFrame(tick);
    const t = Date.now() * .001;
    pts.rotation.y = t * .04;
    pts.rotation.x = t * .018;
    camera.position.x += (dmx * 6 - camera.position.x) * .04;
    camera.position.y += (-dmy * 3 - camera.position.y) * .04;
    if (h3d) h3d.style.transform = `perspective(900px) rotateY(${dmx*6}deg) rotateX(${-dmy*4}deg)`;
    R.render(scene, camera);
  })();
}

/* ═══════════════════════════════════════════
   TYPEWRITER
═══════════════════════════════════════════ */
function initTypewriter() {
  const el = document.getElementById('tw-word');
  if (!el) return;
  const words = ['Full Stack Developer','MERN Stack Expert','UI/UX Designer','React Developer','Node.js Developer','Creative Coder'];
  let wi = 0, ci = 0, del = false;
  const run = () => {
    const w = words[wi % words.length];
    el.textContent = del ? w.slice(0, ci--) : w.slice(0, ci++);
    let d = del ? 55 : 95;
    if (!del && ci > w.length)  { d = 1800; del = true; }
    else if (del && ci < 0)     { del = false; wi++; d = 400; }
    setTimeout(run, d);
  };
  run();
}

/* ═══════════════════════════════════════════
   COUNTER ANIMATION
═══════════════════════════════════════════ */
function initCounters() {
  const nums = document.querySelectorAll('[data-to]');
  let done = false;
  const obs = new IntersectionObserver(e => {
    if (e[0].isIntersecting && !done) {
      done = true;
      nums.forEach(el => {
        const target = +el.dataset.to;
        const dur = 2000, step = target / (dur / 16);
        let cur = 0;
        const tick = () => {
          cur = Math.min(cur + step, target);
          el.textContent = Math.floor(cur);
          if (cur < target) requestAnimationFrame(tick);
          else el.textContent = target;
        };
        tick();
      });
    }
  }, { threshold: .6 });
  if (nums[0]) obs.observe(nums[0].closest('.h-stats') || nums[0]);
}

/* ═══════════════════════════════════════════
   TICKER
═══════════════════════════════════════════ */
function initTicker() {
  const track = document.getElementById('tickerTrack');
  if (!track) return;
  track.innerHTML += track.innerHTML; // duplicate
  let pos = 0;
  const w = track.scrollWidth / 2;
  (function run() {
    pos -= 1;
    if (Math.abs(pos) >= w) pos = 0;
    track.style.transform = `translateX(${pos}px)`;
    requestAnimationFrame(run);
  })();
}

/* ═══════════════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════════════ */
function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const delay = e.target.dataset.delay || 0;
        setTimeout(() => {
          e.target.classList.add('vis');
          if (e.target.closest('#skills')) animateSkillBars();
        }, +delay);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: .08 });
  document.querySelectorAll('[data-reveal]').forEach(el => obs.observe(el));
}

/* ═══════════════════════════════════════════
   SKILL BARS
═══════════════════════════════════════════ */
let sbDone = false;
function animateSkillBars() {
  if (sbDone) return; sbDone = true;
  document.querySelectorAll('.sb-fill[data-w]').forEach((b, i) => {
    setTimeout(() => {
      b.style.width = b.dataset.w + '%';
      b.style.background = b.style.getPropertyValue('--bc');
    }, 200 + i * 100);
  });
}

/* ═══════════════════════════════════════════
   3D TILT on .tilt elements
═══════════════════════════════════════════ */
function initTilt() {
  document.querySelectorAll('.tilt').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r  = el.getBoundingClientRect();
      const x  = e.clientX - r.left, y = e.clientY - r.top;
      const cx = r.width / 2, cy = r.height / 2;
      const rX = ((y - cy) / cy) * -10;
      const rY = ((x - cx) / cx) *  10;
      el.style.transform = `perspective(700px) rotateX(${rX}deg) rotateY(${rY}deg) scale3d(1.02,1.02,1.02)`;
      el.style.transition = 'transform .08s linear';

      // Shine effect
      let shine = el.querySelector('._shine');
      if (!shine) {
        shine = document.createElement('div');
        shine.className = '_shine';
        shine.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:999;border-radius:inherit';
        el.style.position = el.style.position || 'relative';
        el.appendChild(shine);
      }
      const px = ((x / r.width)  * 100).toFixed(0);
      const py = ((y / r.height) * 100).toFixed(0);
      shine.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,0.06) 0%, transparent 55%)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(700px) rotateX(0) rotateY(0) scale3d(1,1,1)';
      el.style.transition = 'transform .5s cubic-bezier(0.23,1,0.32,1)';
      const shine = el.querySelector('._shine');
      if (shine) shine.style.background = 'none';
    });
  });
}

/* ═══════════════════════════════════════════
   TESTIMONIALS auto-scroll is pure CSS
   (stop on hover handled by CSS)
═══════════════════════════════════════════ */

/* ═══════════════════════════════════════════
   CONTACT FORM
═══════════════════════════════════════════ */
function initForm() {
  const form = document.getElementById('cForm');
  if (!form) return;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    if (!form.name.value.trim() || !form.email.value.trim()) {
      showToast('Please fill required fields!', true); return;
    }
    btn.innerHTML = 'Sending… <i class="fas fa-spinner fa-spin"></i>';
    btn.disabled = true;
    await new Promise(r => setTimeout(r, 1800));
    btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
    btn.disabled = false;
    form.reset();
    showToast('Message sent! I\'ll reply soon ✅');
  });
}

function showToast(msg, err = false) {
  const t = document.getElementById('toast');
  const s = document.getElementById('toastTxt');
  if (!t || !s) return;
  s.textContent = msg;
  t.style.background  = err ? 'rgba(239,68,68,.12)' : 'rgba(34,197,94,.12)';
  t.style.borderColor = err ? 'rgba(239,68,68,.3)'  : 'rgba(34,197,94,.3)';
  t.querySelector('i').style.color = err ? '#ef4444' : '#22c55e';
  t.classList.add('on');
  setTimeout(() => t.classList.remove('on'), 3500);
}

/* ═══════════════════════════════════════════
   BACK TO TOP
═══════════════════════════════════════════ */
function initBtt() {
  const btn = document.getElementById('btt');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 500), { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ═══════════════════════════════════════════
   SMOOTH ANCHORS
═══════════════════════════════════════════ */
function initAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
}

/* ═══════════════════════════════════════════
   PARALLAX BLOBS
═══════════════════════════════════════════ */
function initParallax() {
  const blobs = document.querySelectorAll('.blob');
  window.addEventListener('scroll', () => {
    blobs.forEach((b, i) => {
      b.style.transform = `translateY(${window.scrollY * (.08 + i * .06)}px)`;
    });
  }, { passive: true });
}

/* ═══════════════════════════════════════════
   TELL US section — mouse track
═══════════════════════════════════════════ */
function initTellUs() {
  const sec = document.querySelector('.tellus');
  const h   = sec?.querySelector('.tl-heading');
  if (!sec || !h) return;
  sec.addEventListener('mousemove', e => {
    const r  = sec.getBoundingClientRect();
    const cx = r.width  / 2, cy = r.height / 2;
    const dx = (e.clientX - r.left - cx) / cx;
    const dy = (e.clientY - r.top  - cy) / cy;
    h.style.transform = `translate(${dx * 18}px, ${dy * 12}px)`;
  });
  sec.addEventListener('mouseleave', () => { h.style.transform = ''; });
}

/* ═══════════════════════════════════════════
   BOOT
═══════════════════════════════════════════ */
function boot() {
  bindCursorEvents();
  initMagnetic();
  initScrollLine();
  initNav();
  initParticles();
  initTypewriter();
  initCounters();
  initTicker();
  initReveal();
  initTilt();
  initForm();
  initBtt();
  initAnchors();
  initParallax();
  initTellUs();
}

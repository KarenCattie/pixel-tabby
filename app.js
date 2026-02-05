// ============ SOUND ENGINE (Web Audio API) ============
let audioCtx = null;
let soundEnabled = true;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

document.getElementById('sound-toggle').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  document.getElementById('sound-toggle').textContent = soundEnabled ? '\u{1F50A}' : '\u{1F507}';
});

function playNote(freq, duration, type, vol, delay) {
  if (!soundEnabled) return;
  const ctx = getAudioCtx();
  const t = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'square';
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol || 0.15, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration);
}

function playNoise(duration, vol, delay) {
  if (!soundEnabled) return;
  const ctx = getAudioCtx();
  const t = ctx.currentTime + (delay || 0);
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.value = 800;
  bandpass.Q.value = 1.5;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol || 0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  src.connect(bandpass);
  bandpass.connect(gain);
  gain.connect(ctx.destination);
  src.start(t);
  src.stop(t + duration);
}

// Feed sound: crunchy munching — short noise bursts + low notes
function sfxFeed() {
  playNoise(0.06, 0.12, 0);
  playNote(220, 0.08, 'square', 0.08, 0.02);
  playNoise(0.06, 0.12, 0.1);
  playNote(260, 0.08, 'square', 0.08, 0.12);
  playNoise(0.06, 0.12, 0.2);
  playNote(220, 0.08, 'square', 0.08, 0.22);
  playNoise(0.05, 0.10, 0.3);
  playNote(290, 0.1, 'square', 0.07, 0.32);
}

// Play sound: happy ascending jingle
function sfxPlay() {
  const notes = [523, 659, 784, 1047, 1175];
  notes.forEach((n, i) => {
    playNote(n, 0.12, 'square', 0.12, i * 0.08);
  });
  playNote(1319, 0.25, 'square', 0.10, notes.length * 0.08);
}

// Sleep sound: soft descending lullaby
function sfxSleep() {
  const notes = [659, 587, 523, 440, 392];
  notes.forEach((n, i) => {
    playNote(n, 0.3, 'sine', 0.10, i * 0.22);
  });
}

// Purr sound: low rumbling for petting
function sfxPurr() {
  if (!soundEnabled) return;
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(28, t);
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(32, t);
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(22, t);
  lfoGain.gain.setValueAtTime(0.15, t);

  gain.gain.setValueAtTime(0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);

  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  osc.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc.start(t);
  osc2.start(t);
  lfo.start(t);
  osc.stop(t + 0.6);
  osc2.stop(t + 0.6);
  lfo.stop(t + 0.6);
}

// Meow sound for denied actions
function sfxMeow() {
  if (!soundEnabled) return;
  const ctx = getAudioCtx();
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, t);
  osc.frequency.linearRampToValueAtTime(900, t + 0.08);
  osc.frequency.linearRampToValueAtTime(700, t + 0.2);
  osc.frequency.linearRampToValueAtTime(400, t + 0.35);
  gain.gain.setValueAtTime(0.13, t);
  gain.gain.setValueAtTime(0.13, t + 0.15);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.36);
}

// ============ STATE ============
const pet = {
  hunger: 70,
  happiness: 70,
  energy: 70,
  age: 0,
  state: 'idle',
  stateTimer: 0,
  animFrame: 0,
  blinkTimer: 0,
  isBlinking: false,
  bounceY: 0,
  tailWag: 0,
  particles: [],
  zzz: [],
  hearts: [],
  stars: [],
};

const GRID = 32;
const canvas = document.getElementById('canvas');
const ctx2 = canvas.getContext('2d');
let W, H;

function resize() {
  canvas.width = GRID;
  canvas.height = GRID;
  W = GRID;
  H = GRID;
}
resize();
window.addEventListener('resize', resize);

// ============ CAT COLORS ============
const C = {
  fur:      '#FF8C42',
  furDark:  '#D96B1C',
  furLight: '#FFAD70',
  belly:    '#FFECD2',
  nose:     '#FF7BAC',
  earIn:    '#FFB5C5',
  eye:      '#FFFFFF',
  iris:     '#4CAF50',
  pupil:    '#111111',
  mouth:    '#CC5533',
  whisker:  '#DDCCBB',
  pawPad:   '#FFB5C5',
  tail:     '#D96B1C',
  sad:      '#8899AA',
  sadDark:  '#667788',
  sadBelly: '#BBCCDD',
};

// ============ PIXEL HELPERS ============
function px(x, y, color) {
  ctx2.fillStyle = color;
  ctx2.fillRect(Math.round(x), Math.round(y), 1, 1);
}

// ============ DRAW TABBY CAT ============
function drawPet(time) {
  const s = pet.state;
  const bY = Math.round(pet.bounceY);
  const bX = 10;
  const bYY = 10 + bY;

  const avg = (pet.hunger + pet.happiness + pet.energy) / 3;
  const isSad = avg < 30;

  const fur   = isSad ? C.sad     : C.fur;
  const furD  = isSad ? C.sadDark : C.furDark;
  const furL  = isSad ? '#99aabb' : C.furLight;
  const belly = isSad ? C.sadBelly: C.belly;

  // --- Ears (pointy triangles) ---
  // Left ear
  px(bX + 2, bYY + 0, furD);
  px(bX + 1, bYY + 1, furD);
  px(bX + 2, bYY + 1, fur);
  px(bX + 3, bYY + 1, fur);
  px(bX + 1, bYY + 2, fur);
  px(bX + 2, bYY + 2, C.earIn);
  px(bX + 3, bYY + 2, fur);
  // Right ear
  px(bX + 9, bYY + 0, furD);
  px(bX + 8, bYY + 1, fur);
  px(bX + 9, bYY + 1, fur);
  px(bX + 10, bYY + 1, furD);
  px(bX + 8, bYY + 2, fur);
  px(bX + 9, bYY + 2, C.earIn);
  px(bX + 10, bYY + 2, fur);

  // --- Head ---
  for (let x = 2; x <= 9; x++) px(bX + x, bYY + 3, fur);
  for (let x = 1; x <= 10; x++) px(bX + x, bYY + 4, fur);
  for (let x = 1; x <= 10; x++) px(bX + x, bYY + 5, fur);
  for (let x = 1; x <= 10; x++) px(bX + x, bYY + 6, fur);
  for (let x = 2; x <= 9; x++) px(bX + x, bYY + 7, fur);

  // Tabby forehead stripes (M shape)
  if (!isSad) {
    px(bX + 4, bYY + 3, furD);
    px(bX + 7, bYY + 3, furD);
    px(bX + 5, bYY + 3, furD);
    px(bX + 6, bYY + 3, furD);
    px(bX + 3, bYY + 4, furD);
    px(bX + 5, bYY + 4, furL);
    px(bX + 6, bYY + 4, furL);
    px(bX + 8, bYY + 4, furD);
  }

  // --- Eyes ---
  const blink = pet.isBlinking;
  if (s === 'sleeping') {
    px(bX + 3, bYY + 5, furD);
    px(bX + 4, bYY + 5, furD);
    px(bX + 3, bYY + 6, furL);
    px(bX + 4, bYY + 6, furL);
    px(bX + 7, bYY + 5, furD);
    px(bX + 8, bYY + 5, furD);
    px(bX + 7, bYY + 6, furL);
    px(bX + 8, bYY + 6, furL);
  } else if (blink) {
    px(bX + 3, bYY + 5, furD);
    px(bX + 4, bYY + 5, furD);
    px(bX + 7, bYY + 5, furD);
    px(bX + 8, bYY + 5, furD);
  } else {
    px(bX + 3, bYY + 5, C.eye);
    px(bX + 4, bYY + 5, C.eye);
    px(bX + 3, bYY + 6, C.iris);
    px(bX + 4, bYY + 6, C.iris);
    px(bX + 7, bYY + 5, C.eye);
    px(bX + 8, bYY + 5, C.eye);
    px(bX + 7, bYY + 6, C.iris);
    px(bX + 8, bYY + 6, C.iris);

    const lookX = s === 'playing' ? (Math.sin(time * 4) > 0 ? 1 : 0) : 0;
    px(bX + 4 + lookX, bYY + 6, C.pupil);
    px(bX + 8 + lookX, bYY + 6, C.pupil);

    if (pet.happiness > 70 && !isSad) {
      px(bX + 3, bYY + 5, '#fff');
      px(bX + 7, bYY + 5, '#fff');
    }
  }

  // --- Nose (pink triangle) ---
  px(bX + 5, bYY + 6, C.nose);
  px(bX + 6, bYY + 6, C.nose);

  // --- Mouth ---
  if (isSad) {
    px(bX + 4, bYY + 7, furD);
    px(bX + 5, bYY + 7, furD);
    px(bX + 6, bYY + 7, furD);
    px(bX + 7, bYY + 7, furD);
  } else if (s === 'eating') {
    px(bX + 5, bYY + 7, C.mouth);
    px(bX + 6, bYY + 7, C.mouth);
    if (Math.sin(time * 10) > 0) {
      px(bX + 5, bYY + 7, belly);
      px(bX + 6, bYY + 7, belly);
    }
  } else if (s === 'playing') {
    px(bX + 4, bYY + 7, C.mouth);
    px(bX + 5, bYY + 7, belly);
    px(bX + 6, bYY + 7, belly);
    px(bX + 7, bYY + 7, C.mouth);
  } else {
    px(bX + 5, bYY + 7, furD);
    px(bX + 6, bYY + 7, furD);
    px(bX + 4, bYY + 7, fur);
    px(bX + 7, bYY + 7, fur);
  }

  // --- Whiskers ---
  if (!isSad) {
    px(bX + 0, bYY + 5, C.whisker);
    px(bX + 0, bYY + 6, C.whisker);
    px(bX + 0, bYY + 7, C.whisker);
    px(bX + 11, bYY + 5, C.whisker);
    px(bX + 11, bYY + 6, C.whisker);
    px(bX + 11, bYY + 7, C.whisker);
  }

  // --- Body ---
  for (let x = 3; x <= 8; x++) px(bX + x, bYY + 8, fur);
  for (let x = 2; x <= 9; x++) px(bX + x, bYY + 9, fur);
  for (let x = 2; x <= 9; x++) px(bX + x, bYY + 10, fur);
  for (let x = 2; x <= 9; x++) px(bX + x, bYY + 11, fur);
  for (let x = 3; x <= 8; x++) px(bX + x, bYY + 12, fur);
  for (let x = 3; x <= 8; x++) px(bX + x, bYY + 13, fur);

  // --- Cream belly patch ---
  for (let x = 4; x <= 7; x++) px(bX + x, bYY + 9, belly);
  for (let x = 4; x <= 7; x++) px(bX + x, bYY + 10, belly);
  for (let x = 5; x <= 6; x++) px(bX + x, bYY + 11, belly);

  // --- Tabby body stripes ---
  if (!isSad) {
    px(bX + 2, bYY + 9, furD);
    px(bX + 9, bYY + 9, furD);
    px(bX + 3, bYY + 10, furD);
    px(bX + 8, bYY + 10, furD);
    px(bX + 2, bYY + 11, furD);
    px(bX + 9, bYY + 11, furD);
    px(bX + 3, bYY + 12, furD);
    px(bX + 8, bYY + 12, furD);
  }

  // --- Front legs/paws ---
  if (s === 'playing') {
    px(bX + 1, bYY + 9, fur);
    px(bX + 1, bYY + 8, fur);
    px(bX + 1, bYY + 7, C.pawPad);
    px(bX + 10, bYY + 9, fur);
    px(bX + 10, bYY + 8, fur);
    px(bX + 10, bYY + 7, C.pawPad);
  } else if (s === 'eating') {
    px(bX + 1, bYY + 9, fur);
    px(bX + 1, bYY + 10, fur);
    px(bX + 0, bYY + 10, C.pawPad);
    px(bX + 10, bYY + 9, fur);
    px(bX + 10, bYY + 10, fur);
    px(bX + 11, bYY + 10, C.pawPad);
  } else {
    px(bX + 1, bYY + 10, fur);
    px(bX + 1, bYY + 11, fur);
    px(bX + 10, bYY + 10, fur);
    px(bX + 10, bYY + 11, fur);
  }

  // --- Back paws ---
  px(bX + 3, bYY + 14, C.pawPad);
  px(bX + 4, bYY + 14, C.pawPad);
  px(bX + 7, bYY + 14, C.pawPad);
  px(bX + 8, bYY + 14, C.pawPad);

  // --- Tail (curves to the right, wags) ---
  const tw = Math.sin(pet.tailWag) * 1.2;
  const tailBase = bX + 9;
  px(tailBase, bYY + 12, furD);
  px(tailBase + 1, bYY + 11, furD);
  px(tailBase + 2, bYY + 10, fur);
  px(tailBase + 2 + Math.round(tw * 0.3), bYY + 9, fur);
  px(tailBase + 3 + Math.round(tw * 0.5), bYY + 8, furD);
  px(tailBase + 3 + Math.round(tw * 0.7), bYY + 7, furD);
}

// ============ PARTICLES ============
function spawnHearts() {
  for (let i = 0; i < 4; i++) {
    pet.hearts.push({
      x: 13 + Math.random() * 6,
      y: 10 + Math.random() * 3,
      life: 1,
      speed: 0.3 + Math.random() * 0.3,
    });
  }
}

function spawnStars() {
  for (let i = 0; i < 5; i++) {
    pet.stars.push({
      x: 10 + Math.random() * 12,
      y: 9 + Math.random() * 6,
      life: 1,
      speed: 0.2 + Math.random() * 0.4,
    });
  }
}

function spawnFood() {
  for (let i = 0; i < 4; i++) {
    pet.particles.push({
      x: 7 + Math.random() * 5,
      y: 18 + Math.random() * 2,
      life: 1,
      speed: 0.15,
      color: ['#C0C0C0','#A0A0A0','#FFD93D','#FF9966'][i % 4],
    });
  }
}

function spawnZzz() {
  pet.zzz.push({
    x: 22 + Math.random() * 2,
    y: 12,
    life: 1,
    speed: 0.2,
  });
}

function drawParticles(dt) {
  pet.hearts = pet.hearts.filter(h => {
    h.y -= h.speed;
    h.life -= dt * 0.8;
    if (h.life <= 0) return false;
    ctx2.globalAlpha = h.life;
    px(Math.round(h.x), Math.round(h.y), '#FF6B9D');
    px(Math.round(h.x) + 1, Math.round(h.y), '#FF6B9D');
    px(Math.round(h.x), Math.round(h.y) + 1, '#FF6B9D');
    ctx2.globalAlpha = 1;
    return true;
  });

  pet.stars = pet.stars.filter(s => {
    s.y -= s.speed * 0.5;
    s.x += Math.sin(s.life * 8) * 0.1;
    s.life -= dt * 0.7;
    if (s.life <= 0) return false;
    ctx2.globalAlpha = s.life;
    px(Math.round(s.x), Math.round(s.y), '#FFD93D');
    ctx2.globalAlpha = 1;
    return true;
  });

  pet.particles = pet.particles.filter(p => {
    p.y -= p.speed;
    p.life -= dt * 0.6;
    if (p.life <= 0) return false;
    ctx2.globalAlpha = p.life;
    px(Math.round(p.x), Math.round(p.y), p.color);
    ctx2.globalAlpha = 1;
    return true;
  });

  pet.zzz = pet.zzz.filter(z => {
    z.y -= z.speed;
    z.x += Math.sin(z.life * 6) * 0.15;
    z.life -= dt * 0.35;
    if (z.life <= 0) return false;
    ctx2.globalAlpha = z.life;
    const rx = Math.round(z.x), ry = Math.round(z.y);
    px(rx, ry, '#88aaff');
    px(rx + 1, ry, '#88aaff');
    ctx2.globalAlpha = 1;
    return true;
  });
}

// ============ BACKGROUND ============
function drawBg(time) {
  ctx2.fillStyle = '#0d1117';
  ctx2.fillRect(0, 0, W, H);

  // Ground
  for (let x = 0; x < W; x++) {
    px(x, 27, '#1a2a1a');
    px(x, 28, '#152015');
    for (let y = 29; y < H; y++) px(x, y, '#0f180f');
  }

  // Grass tufts
  for (let i = 0; i < W; i += 3) {
    px(i, 26, '#2a4a2a');
    if (i % 6 === 0) px(i, 25, '#1e3a1e');
  }

  // Twinkling stars
  const starPositions = [
    [3,2],[7,4],[15,1],[22,3],[28,2],[12,5],[25,6],[5,7],[19,4],[30,5],
    [1,5],[10,2],[18,6],[26,1],[8,1],[20,7],[14,3],[31,4]
  ];
  starPositions.forEach(([sx, sy], i) => {
    const twinkle = Math.sin(time * 2 + i * 1.7) * 0.5 + 0.5;
    ctx2.globalAlpha = 0.3 + twinkle * 0.5;
    px(sx, sy, '#ffffff');
    ctx2.globalAlpha = 1;
  });

  // Moon
  px(27, 3, '#ffe8a0');
  px(28, 3, '#ffe8a0');
  px(27, 4, '#ffe8a0');
  px(28, 4, '#ffd866');

  // Yarn ball on ground
  px(4, 25, '#e94560');
  px(5, 25, '#e94560');
  px(4, 26, '#c33050');
  px(5, 26, '#e94560');
}

// ============ UI ============
function updateUI() {
  const h = Math.round(pet.hunger);
  const hp = Math.round(pet.happiness);
  const e = Math.round(pet.energy);

  document.getElementById('bar-hunger').style.width = h + '%';
  document.getElementById('bar-happy').style.width = hp + '%';
  document.getElementById('bar-energy').style.width = e + '%';
  document.getElementById('val-hunger').textContent = h;
  document.getElementById('val-happy').textContent = hp;
  document.getElementById('val-energy').textContent = e;

  const bars = [
    ['bar-hunger', h, 'var(--hunger)', '#ff3333'],
    ['bar-happy', hp, 'var(--happy)', '#ff8800'],
    ['bar-energy', e, 'var(--energy)', '#ff8800'],
  ];
  bars.forEach(([id, val, normal, warn]) => {
    document.getElementById(id).style.background = val < 25 ? warn : normal;
  });

  const avg = (h + hp + e) / 3;
  const moodEl = document.getElementById('mood-text');
  if (pet.state === 'sleeping') {
    moodEl.textContent = '~ purring in sleep ~';
    moodEl.style.color = '#6BCB77';
  } else if (avg > 75) {
    moodEl.textContent = '~ purrrfect! ~';
    moodEl.style.color = '#FFD93D';
  } else if (avg > 50) {
    moodEl.textContent = '~ content kitty ~';
    moodEl.style.color = '#aaa';
  } else if (avg > 30) {
    moodEl.textContent = '~ meow... needs attention ~';
    moodEl.style.color = '#ff8800';
  } else {
    moodEl.textContent = '~ sad kitty... ~';
    moodEl.style.color = '#ff4444';
  }

  const mins = Math.floor(pet.age / 60);
  const hrs = Math.floor(mins / 60);
  const ageStr = hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`;
  document.getElementById('age-display').textContent = `Age: ${ageStr}`;

  document.getElementById('btn-feed').disabled = pet.state !== 'idle';
  document.getElementById('btn-play').disabled = pet.state !== 'idle';
  document.getElementById('btn-sleep').disabled = pet.state !== 'idle';
}

// ============ ACTIONS ============
function showNotif(text) {
  const el = document.getElementById('notif');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 1800);
}

function feed() {
  if (pet.state !== 'idle') return;
  if (pet.hunger >= 100) { sfxMeow(); showNotif("Already full! Meow!"); return; }
  pet.state = 'eating';
  pet.stateTimer = 2.5;
  pet.hunger = Math.min(100, pet.hunger + 25);
  pet.happiness = Math.min(100, pet.happiness + 5);
  spawnFood();
  sfxFeed();
  showNotif("Munch munch! +25 food");
}

function play() {
  if (pet.state !== 'idle') return;
  if (pet.energy < 10) { sfxMeow(); showNotif("Too tired to play!"); return; }
  pet.state = 'playing';
  pet.stateTimer = 2.5;
  pet.happiness = Math.min(100, pet.happiness + 25);
  pet.energy = Math.max(0, pet.energy - 15);
  pet.hunger = Math.max(0, pet.hunger - 8);
  spawnStars();
  sfxPlay();
  showNotif("Pounce! +25 happy");
}

function sleep() {
  if (pet.state !== 'idle') return;
  if (pet.energy >= 100) { sfxMeow(); showNotif("Not sleepy! Meow!"); return; }
  pet.state = 'sleeping';
  pet.stateTimer = 4;
  pet.energy = Math.min(100, pet.energy + 35);
  pet.happiness = Math.min(100, pet.happiness + 5);
  sfxSleep();
  showNotif("Zzz... +35 energy");
}

document.getElementById('btn-feed').addEventListener('click', feed);
document.getElementById('btn-play').addEventListener('click', play);
document.getElementById('btn-sleep').addEventListener('click', sleep);

// Tap pet to show hearts + purr
canvas.parentElement.addEventListener('click', () => {
  if (pet.state === 'idle') {
    spawnHearts();
    sfxPurr();
  }
});

// ============ DECAY ============
let decayTimer = 0;
function decay(dt) {
  decayTimer += dt;
  if (decayTimer >= 3) {
    decayTimer = 0;
    pet.hunger = Math.max(0, pet.hunger - 1.5);
    pet.happiness = Math.max(0, pet.happiness - 1.2);
    pet.energy = Math.max(0, pet.energy - 0.8);
    pet.age += 3;
  }
}

// ============ MAIN LOOP ============
let lastTime = 0;
let zzzTimer = 0;
let playSparkTimer = 0;

function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
  lastTime = timestamp;
  const time = timestamp / 1000;

  decay(dt);

  // State timer
  if (pet.stateTimer > 0) {
    pet.stateTimer -= dt;
    if (pet.stateTimer <= 0) {
      pet.state = 'idle';
      pet.stateTimer = 0;
    }
  }

  // Blink
  pet.blinkTimer -= dt;
  if (pet.blinkTimer <= 0) {
    if (pet.isBlinking) {
      pet.isBlinking = false;
      pet.blinkTimer = 2 + Math.random() * 3;
    } else {
      pet.isBlinking = true;
      pet.blinkTimer = 0.12;
    }
  }

  // Bounce animation
  if (pet.state === 'idle' || pet.state === 'eating') {
    pet.bounceY = Math.sin(time * 1.5) * 0.8;
  } else if (pet.state === 'playing') {
    pet.bounceY = Math.sin(time * 6) * 1.5;
  } else if (pet.state === 'sleeping') {
    pet.bounceY = Math.sin(time * 0.8) * 0.4;
  }

  // Tail wag
  if (pet.state === 'playing') {
    pet.tailWag = time * 8;
  } else if (pet.state === 'idle') {
    pet.tailWag = time * 1.5;
  } else {
    pet.tailWag = time * 0.5;
  }

  // Zzz particles
  if (pet.state === 'sleeping') {
    zzzTimer += dt;
    if (zzzTimer > 0.8) {
      zzzTimer = 0;
      spawnZzz();
    }
  }

  // Play sparkles
  if (pet.state === 'playing') {
    playSparkTimer += dt;
    if (playSparkTimer > 0.5) {
      playSparkTimer = 0;
      spawnStars();
    }
  }

  // Sad override
  const avg = (pet.hunger + pet.happiness + pet.energy) / 3;
  if (pet.state === 'idle' && avg < 30) {
    pet.bounceY = Math.sin(time * 0.6) * 0.3;
  }

  // --- Draw ---
  ctx2.clearRect(0, 0, W, H);
  drawBg(time);
  drawPet(time);
  drawParticles(dt);

  updateUI();
  requestAnimationFrame(loop);
}

requestAnimationFrame((t) => { lastTime = t; loop(t); });

// ============ SAVE / LOAD ============
function saveState() {
  const data = {
    hunger: pet.hunger,
    happiness: pet.happiness,
    energy: pet.energy,
    age: pet.age,
    ts: Date.now(),
  };
  try { localStorage.setItem('pixelTabby', JSON.stringify(data)); } catch(e) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem('pixelTabby');
    if (!raw) return;
    const data = JSON.parse(raw);
    pet.hunger = data.hunger;
    pet.happiness = data.happiness;
    pet.energy = data.energy;
    pet.age = data.age || 0;

    const away = (Date.now() - data.ts) / 1000;
    const decayTicks = Math.floor(away / 3);
    pet.hunger = Math.max(0, pet.hunger - decayTicks * 1.5);
    pet.happiness = Math.max(0, pet.happiness - decayTicks * 1.2);
    pet.energy = Math.max(0, pet.energy - decayTicks * 0.8);
    pet.age += away;

    if (decayTicks > 5) {
      showNotif("Your kitty missed you!");
    }
  } catch(e) {}
}

loadState();
setInterval(saveState, 5000);
window.addEventListener('beforeunload', saveState);

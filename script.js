/**
 * Konfigurasi Prank Jumpscare
 * Ubah nilai di bawah ini jika ingin menyesuaikan jeda atau memakai aset lokal sendiri.
 */
const CONFIG = {
  // Jeda loading palsu sebelum jumpscare muncul (milidetik)
  delayMs: 2500,

  // Teks status saat loading palsu
  statusInitial: "Menghubungkan ulang...",
  statusMid: "Memuat konten...",

  // Opsional: isi dengan path file lokal (misal "assets/scare.gif" dan "assets/scream.mp3")
  // Jika kosong (""), akan menggunakan visual SVG & audio sintetis Web Audio API.
  customImageUrl: "assets/scare.png?v=3",
  customAudioUrl: "",

  // Efek tambahan
  enableFullscreen: true,
  enableVibrate: true,
};

const baitScreen = document.getElementById("bait-screen");
const loadingScreen = document.getElementById("loading-screen");
const loadingStatus = document.getElementById("loading-status");
const scareScreen = document.getElementById("scare-screen");
const reloadBtn = document.getElementById("reload-btn");
const customScareImg = document.getElementById("custom-scare-img");
const svgScare = document.getElementById("svg-scare");

let audioCtx = null;
let customAudio = null;
let hasTriggered = false;

// Load optional local image (fallback to SVG only if loading fails)
if (CONFIG.customImageUrl) {
  customScareImg.hidden = false;
  svgScare.style.display = "none";
  customScareImg.addEventListener("error", () => {
    customScareImg.hidden = true;
    svgScare.style.display = "";
  });
  customScareImg.src = CONFIG.customImageUrl;
}

if (CONFIG.customAudioUrl) {
  customAudio = new Audio(CONFIG.customAudioUrl);
  customAudio.preload = "auto";
}

/**
 * Membuka kunci Web Audio API dan Fullscreen pada klik pertama user.
 */
function unlockAudioAndFullscreen() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (AudioContextClass && !audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }

  if (CONFIG.enableFullscreen && document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {
      // Abaikan jika browser/perangkat menolak permintaan fullscreen
    });
  }
}

/**
 * Membuat kurva distorsi untuk suara teriakan agar terdengar tajam dan mengagetkan.
 */
function makeDistortionCurve(amount = 180) {
  const samples = 44100;
  const curve = new Float32Array(samples);
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

/**
 * Memainkan suara teriakan sintetis secara instan tanpa bergantung file audio eksternal.
 */
function playSynthesizedScream() {
  if (!audioCtx) return;

  const now = audioCtx.currentTime;
  const duration = 2.8;

  // Master gain & distortion
  const masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.95, now + 0.02);
  masterGain.gain.setValueAtTime(0.95, now + 1.6);
  masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  const shaper = audioCtx.createWaveShaper();
  shaper.curve = makeDistortionCurve(220);
  shaper.oversample = "4x";

  shaper.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  // Layer 1 & 2: Oscillators dengan frekuensi melengking tidak harmonis
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  osc1.type = "sawtooth";
  osc2.type = "square";

  osc1.frequency.setValueAtTime(520, now);
  osc1.frequency.exponentialRampToValueAtTime(1180, now + 0.15);
  osc1.frequency.linearRampToValueAtTime(780, now + 0.9);
  osc1.frequency.exponentialRampToValueAtTime(430, now + duration);

  osc2.frequency.setValueAtTime(547, now);
  osc2.frequency.exponentialRampToValueAtTime(1290, now + 0.18);
  osc2.frequency.linearRampToValueAtTime(845, now + 1.1);
  osc2.frequency.exponentialRampToValueAtTime(390, now + duration);

  // LFO untuk efek getar/serak
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.frequency.setValueAtTime(38, now);
  lfoGain.gain.setValueAtTime(85, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc1.frequency);
  lfoGain.connect(osc2.frequency);

  osc1.connect(shaper);
  osc2.connect(shaper);

  // Layer 3: White noise burst (desisan tajam)
  const bufferSize = Math.floor(audioCtx.sampleRate * duration);
  const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const whiteNoise = audioCtx.createBufferSource();
  whiteNoise.buffer = noiseBuffer;

  const bandpass = audioCtx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(1800, now);
  bandpass.Q.setValueAtTime(1.4, now);

  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.65, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.05, now + duration);

  whiteNoise.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(shaper);

  osc1.start(now);
  osc2.start(now);
  lfo.start(now);
  whiteNoise.start(now);

  osc1.stop(now + duration);
  osc2.stop(now + duration);
  lfo.stop(now + duration);
  whiteNoise.stop(now + duration);
}

function playScareAudio() {
  if (customAudio && CONFIG.customAudioUrl) {
    customAudio.currentTime = 0;
    customAudio.volume = 1.0;
    customAudio.play().catch(() => {
      playSynthesizedScream();
    });
    return;
  }
  playSynthesizedScream();
}

function triggerScare() {
  loadingScreen.hidden = true;
  scareScreen.hidden = false;
  scareScreen.setAttribute("aria-hidden", "false");

  document.body.classList.add("scare-active");
  scareScreen.classList.add("scare-active");

  playScareAudio();

  if (CONFIG.enableVibrate && typeof navigator.vibrate === "function") {
    navigator.vibrate([300, 80, 400, 80, 500, 80, 600]);
  }
}

reloadBtn.addEventListener("click", () => {
  if (hasTriggered) return;
  hasTriggered = true;

  unlockAudioAndFullscreen();

  baitScreen.hidden = true;
  loadingScreen.hidden = false;
  loadingStatus.textContent = CONFIG.statusInitial;

  setTimeout(() => {
    loadingStatus.textContent = CONFIG.statusMid;
  }, Math.floor(CONFIG.delayMs * 0.45));

  setTimeout(() => {
    triggerScare();
  }, CONFIG.delayMs);
});

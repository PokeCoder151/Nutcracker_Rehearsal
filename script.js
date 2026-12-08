const intro = document.getElementById('intro');
const note = document.getElementById('note');
const openButton = document.getElementById('openButton');
const againButton = document.getElementById('againButton');

let audioContext;
let musicTimer;
let musicStarted = false;
let step = 0;

// A soft, original music-box / orchestral-style loop made with Web Audio.
// No external audio file is needed.
const melody = [
  659.25, 783.99, 880.00, 783.99,
  698.46, 659.25, 587.33, 659.25,
  523.25, 659.25, 783.99, 659.25,
  587.33, 523.25, 493.88, 523.25
];

function playNote(frequency, startTime, duration, volume = 0.045, type = 'sine') {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.04);
}

function scheduleMusicStep() {
  if (!audioContext || audioContext.state !== 'running') return;

  const now = audioContext.currentTime;
  const noteIndex = step % melody.length;
  const noteFrequency = melody[noteIndex];

  // Bright music-box note with a gentle lower supporting tone.
  playNote(noteFrequency, now, 0.48, 0.035, 'sine');
  playNote(noteFrequency * 2, now + 0.015, 0.28, 0.012, 'sine');

  if (step % 4 === 0) {
    const chords = [
      [261.63, 329.63, 392.00],
      [293.66, 349.23, 440.00],
      [220.00, 261.63, 329.63],
      [246.94, 293.66, 369.99]
    ];
    const chord = chords[Math.floor(step / 4) % chords.length];
    chord.forEach((frequency, index) => {
      playNote(frequency, now + index * 0.018, 1.25, 0.009, 'triangle');
    });
  }

  step += 1;
}

async function startMusic() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === 'suspended') await audioContext.resume();

    if (audioContext.state === 'running' && !musicStarted) {
      musicStarted = true;
      scheduleMusicStep();
      musicTimer = window.setInterval(scheduleMusicStep, 420);
    }
  } catch (error) {
    // Some browsers require a tap before they allow audio.
  }
}

// Try to begin as soon as the page opens. Browsers may block sound
// until the visitor taps, so the Open button also starts it.
window.addEventListener('load', startMusic);
openButton.addEventListener('click', () => {
  startMusic();
  intro.classList.add('hidden');
  note.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

againButton.addEventListener('click', () => {
  startMusic();
  note.classList.add('hidden');
  intro.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

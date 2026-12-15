/**
 * Zero-dependency Web Audio API Lo-Fi Ambient Chord Player
 * Plays gentle Rhodes-like Major-7th chords on user toggle.
 */

export function createVinylAudio() {
  let audioCtx = null;
  let masterGain = null;
  let playing = false;
  let chordTimer = null;
  let chordIndex = 0;

  // Warm Major-7th / Add9 chord voicings (in Hz)
  const chords = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 349.23]  // G6 / gentle resolve
  ];

  function ensureContext() {
    if (audioCtx) return true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.0001;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 820;
    filter.Q.value = 0.7;

    filter.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    masterGain._filterNode = filter;
    return true;
  }

  function playChord(frequencies) {
    if (!audioCtx || !masterGain || !playing) return;
    const now = audioCtx.currentTime;
    const dest = masterGain._filterNode;

    frequencies.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();

      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 4, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.018, now + 0.45);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

      osc.connect(noteGain);
      noteGain.connect(dest);

      osc.start(now + idx * 0.04);
      osc.stop(now + 3.55);
    });
  }

  function start() {
    if (!ensureContext()) return false;
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    playing = true;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.linearRampToValueAtTime(0.75, now + 0.35);

    playChord(chords[chordIndex % chords.length]);
    chordIndex += 1;

    chordTimer = window.setInterval(() => {
      if (!playing) return;
      playChord(chords[chordIndex % chords.length]);
      chordIndex += 1;
    }, 3100);

    return true;
  }

  function stop() {
    playing = false;
    if (chordTimer !== null) {
      window.clearInterval(chordTimer);
      chordTimer = null;
    }
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
    }
  }

  function toggle() {
    if (playing) {
      stop();
    } else {
      start();
    }
    return playing;
  }

  function isPlaying() {
    return playing;
  }

  return { toggle, stop, isPlaying };
}

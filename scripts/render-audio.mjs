#!/usr/bin/env node
/* ================================================================
   Offline audio renderer for Soundboard.

   Renders every play() function in assets/catalog.js to a real
   MP3 at assets/audio/<id>.mp3, using Node equivalents of the
   browser T()/N() synthesis helpers in scripts/soundboard.js:

   - T(): oscillator (sine/square/sawtooth/triangle) with an
     exponential (or linear, curve:'lin') frequency glide and an
     exponential gain envelope: 0.0001 -> vol over the attack,
     then exponential decay back to 0.0001 at the note end.
   - N(): white noise through an RBJ biquad filter
     (bandpass/lowpass/highpass) with an exponential frequency
     sweep, same gain envelope.

   Each sound is mixed to mono PCM at 44.1 kHz, peak-normalized
   only when it would clip, written as a 16-bit WAV, then encoded
   to 128 kbps MP3 with ffmpeg. Randomness (noise, and any
   Math.random() inside play functions) is seeded per sound id,
   so re-running this script reproduces the same files.

   Usage: node scripts/render-audio.mjs [--only <id>]
   Requires: node, ffmpeg and ffprobe on PATH.
   ================================================================ */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CATALOG = path.join(ROOT, 'assets', 'catalog.js');
const AUDIO_DIR = path.join(ROOT, 'assets', 'audio');
const SAMPLE_RATE = 44100;
const TAIL = 0.15; // seconds of decay tail after the last note

const onlyIdx = process.argv.indexOf('--only');
const only = onlyIdx !== -1 ? process.argv[onlyIdx + 1] : null;

/* Deterministic RNG (mulberry32), seeded from the sound id. */
function seedFrom(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Exponential ramp value, matching Web Audio
   exponentialRampToValueAtTime between (t0, v0) and (t1, v1). */
function expRamp(t, t0, v0, t1, v1) {
  if (t <= t0) return v0;
  if (t >= t1) return v1;
  return v0 * Math.pow(v1 / v0, (t - t0) / (t1 - t0));
}

/* Gain envelope shared by T() and N(): attack to vol, decay to floor. */
function envelope(t, at, dur, vol, attack) {
  if (t < at || t > at + dur) return 0;
  if (t < at + attack) return expRamp(t, at, 0.0001, at + attack, vol);
  return expRamp(t, at + attack, vol, at + dur, 0.0001);
}

function waveform(type, phase) {
  const p = phase - Math.floor(phase);
  switch (type) {
    case 'square': return p < 0.5 ? 1 : -1;
    case 'sawtooth': return 2 * p - 1;
    case 'triangle': return p < 0.5 ? 4 * p - 1 : 3 - 4 * p;
    default: return Math.sin(2 * Math.PI * p); // sine
  }
}

/* RBJ biquad coefficients for one sample instant. */
function biquadCoeffs(type, freq, q) {
  const w = 2 * Math.PI * Math.min(freq, SAMPLE_RATE * 0.49) / SAMPLE_RATE;
  const alpha = Math.sin(w) / (2 * q);
  const cos = Math.cos(w);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lowpass') {
    b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2;
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
  } else if (type === 'highpass') {
    b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2;
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
  } else { // bandpass, constant 0 dB peak gain (Web Audio default form)
    b0 = alpha; b1 = 0; b2 = -alpha;
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}

/* Render one sound: collect T()/N() events, then mix to PCM. */
function renderSound(sound) {
  const events = [];
  const rng = mulberry32(seedFrom(sound.id));

  const T = (c, o, opts) => events.push({ kind: 'tone', opts });
  const N = (c, o, opts) => events.push({ kind: 'noise', opts });

  const ctx = { T, N, console, __rng: rng };
  ctx.window = ctx;
  vm.createContext(ctx);
  /* Seed Math.random inside the vm realm (it has its own Math) so
     play functions using it (e.g. applause) render identically on
     every run. */
  vm.runInContext('Math.random = __rng', ctx);
  vm.runInContext(fs.readFileSync(CATALOG, 'utf8'), ctx);
  const entry = ctx.SOUNDS.find(s => s.id === sound.id);
  if (!entry) throw new Error('sound not in catalog: ' + sound.id);
  entry.play(null, null);

  let end = Number(sound.dur) || 0;
  for (const ev of events) {
    end = Math.max(end, (ev.opts.at || 0) + (ev.opts.dur || 0));
  }
  const total = Math.max(0.4, end + TAIL);
  const frames = Math.ceil(total * SAMPLE_RATE);
  const mix = new Float64Array(frames);

  for (const ev of events) {
    const opts = ev.opts;
    const at = opts.at || 0;
    const dur = opts.dur;
    const vol = opts.vol == null ? (ev.kind === 'tone' ? 0.3 : 0.3) : opts.vol;
    const attack = opts.a == null ? (ev.kind === 'tone' ? 0.008 : 0.01) : opts.a;
    const start = Math.floor(at * SAMPLE_RATE);
    const count = Math.ceil(dur * SAMPLE_RATE);

    if (ev.kind === 'tone') {
      const f0 = Math.max(1, opts.f);
      const f1 = opts.f2 ? Math.max(1, opts.f2) : null;
      let phase = 0;
      for (let i = 0; i < count; i++) {
        const idx = start + i;
        if (idx >= frames) break;
        const t = i / SAMPLE_RATE;
        let freq = f0;
        if (f1) {
          freq = opts.curve === 'lin'
            ? f0 + (f1 - f0) * (t / dur)
            : expRamp(t, 0, f0, dur, f1);
        }
        phase += freq / SAMPLE_RATE;
        mix[idx] += waveform(opts.type || 'sine', phase) *
          envelope(at + t, at, dur, vol, attack);
      }
    } else {
      const type = opts.ft || 'bandpass';
      const f0 = Math.max(1, opts.f || 1000);
      const f1 = opts.f2 ? Math.max(1, opts.f2) : null;
      const q = opts.q || 1;
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < count; i++) {
        const idx = start + i;
        if (idx >= frames) break;
        const t = i / SAMPLE_RATE;
        const freq = f1 ? expRamp(t, 0, f0, dur, f1) : f0;
        const [b0, b1, b2, a1, a2] = biquadCoeffs(type, freq, q);
        const x = rng() * 2 - 1;
        const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x; y2 = y1; y1 = y;
        mix[idx] += y * envelope(at + t, at, dur, vol, attack);
      }
    }
  }

  /* Peak-normalize only when the mix would clip. */
  let peak = 0;
  for (const v of mix) peak = Math.max(peak, Math.abs(v));
  const gain = peak > 0.89 ? 0.89 / peak : 1;

  const pcm = new Int16Array(frames);
  for (let i = 0; i < frames; i++) {
    const v = Math.max(-1, Math.min(1, mix[i] * gain));
    pcm[i] = Math.round(v * 32767);
  }
  return { pcm, peak, seconds: total };
}

function wavBuffer(pcm) {
  const dataBytes = pcm.length * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);          // fmt chunk size
  buf.writeUInt16LE(1, 20);           // PCM
  buf.writeUInt16LE(1, 22);           // mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buf.writeUInt16LE(2, 32);           // block align
  buf.writeUInt16LE(16, 34);          // bits per sample
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < pcm.length; i++) buf.writeInt16LE(pcm[i], 44 + i * 2);
  return buf;
}

function main() {
  const ctx = { T() {}, N() {}, console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(CATALOG, 'utf8'), ctx);
  const sounds = ctx.SOUNDS.filter(s => !only || s.id === only);
  if (!sounds.length) throw new Error('no sounds matched' + (only ? ' --only ' + only : ''));

  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'soundboard-render-'));
  let failures = 0;

  for (const sound of sounds) {
    const { pcm, peak, seconds } = renderSound(sound);
    const wav = path.join(tmp, sound.id + '.wav');
    const mp3 = path.join(AUDIO_DIR, sound.id + '.mp3');
    fs.writeFileSync(wav, wavBuffer(pcm));
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error',
      '-i', wav,
      '-codec:a', 'libmp3lame', '-b:a', '128k', '-ar', String(SAMPLE_RATE),
      '-metadata', 'title=' + sound.name,
      '-metadata', 'artist=Soundboard (soundboard.guru)',
      mp3
    ], { stdio: 'inherit' });

    const size = fs.statSync(mp3).size;
    const probe = execFileSync('ffprobe', [
      '-v', 'error', '-show_entries', 'format=duration',
      '-of', 'csv=p=0', mp3
    ], { encoding: 'utf8' }).trim();
    const probed = parseFloat(probe);
    const ok = size > 2048 && probed > 0;
    if (!ok) failures++;
    console.log(
      (ok ? 'OK  ' : 'FAIL') + ' ' + sound.id.padEnd(18) +
      ' rendered ' + seconds.toFixed(2) + 's' +
      ' peak ' + peak.toFixed(2) +
      ' mp3 ' + size + ' bytes' +
      ' ffprobe ' + probed.toFixed(2) + 's'
    );
  }

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('rendered ' + sounds.length + ' sounds, ' + failures + ' failures');
  if (failures) process.exit(1);
}

main();

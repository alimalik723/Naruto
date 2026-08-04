/**
 * soundEffects.js — Web Audio API synthesized sound effects
 * No external files, no copyrighted audio.
 * All sounds are procedurally generated.
 */

let ctx = null;

function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
}

function resumeCtx() {
    const c = getCtx();
    if (c.state === 'suspended') c.resume();
    return c;
}

// ─── Primitive builders ────────────────────────────────────────────────────

function playTone(freq, type = 'sine', duration = 0.3, gain = 0.3, detune = 0) {
    const c = resumeCtx();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    osc.detune.setValueAtTime(detune, c.currentTime);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + duration);
}

function playNoise(duration = 0.3, gainVal = 0.15, filterFreq = 2000) {
    const c = resumeCtx();
    const bufSize = c.sampleRate * duration;
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const out = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) out[i] = Math.random() * 2 - 1;

    const src = c.createBufferSource();
    src.buffer = buf;

    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, c.currentTime);

    const g = c.createGain();
    g.gain.setValueAtTime(gainVal, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(c.currentTime);
}

// ─── Effect sounds ─────────────────────────────────────────────────────────

export function playShadowCloneSound() {
    // Smoke poof: layered noise + low thud
    playNoise(0.4, 0.2, 800);
    setTimeout(() => playTone(80, 'sine', 0.2, 0.4), 50);
    setTimeout(() => playNoise(0.15, 0.1, 400), 100);
}

export function playFireballSound() {
    const c = resumeCtx();
    // Explosion: noise burst + rumble
    playNoise(0.6, 0.35, 3000);
    for (let i = 0; i < 4; i++) {
        setTimeout(() => {
            playTone(60 - i * 10, 'sawtooth', 0.15, 0.2);
        }, i * 80);
    }
    setTimeout(() => playNoise(0.3, 0.15, 500), 200);
}

export function playLightningSound() {
    // Electric crack: high-freq noise burst
    playNoise(0.08, 0.4, 8000);
    setTimeout(() => playNoise(0.06, 0.3, 6000), 40);
    setTimeout(() => playTone(1200, 'sawtooth', 0.05, 0.15), 0);
    setTimeout(() => playNoise(0.3, 0.12, 2000), 80);
}

export function playWaterSound() {
    // Splash: band-passed noise with pitch sweep
    const c = resumeCtx();
    playNoise(0.5, 0.18, 1500);
    for (let i = 0; i < 3; i++) {
        setTimeout(() => playTone(300 + i * 100, 'sine', 0.12, 0.08), i * 60);
    }
}

export function playSummoningSound() {
    // Smoke + dramatic
    playNoise(0.5, 0.2, 600);
    playTone(120, 'sawtooth', 0.4, 0.3);
    setTimeout(() => playTone(80, 'sine', 0.3, 0.4), 200);
    setTimeout(() => playNoise(0.3, 0.15, 300), 300);
}

export function playMedicalSound() {
    // Gentle healing chime
    const freqs = [523, 659, 784, 1047];
    freqs.forEach((f, i) => {
        setTimeout(() => playTone(f, 'sine', 0.4, 0.12), i * 80);
    });
}

export function playRasensganSound() {
    // Spinning sphere: wobbling tone
    const c = resumeCtx();
    const osc = c.createOscillator();
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    const g = c.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, c.currentTime);
    lfo.frequency.setValueAtTime(8, c.currentTime);
    lfoGain.gain.setValueAtTime(60, c.currentTime);
    g.gain.setValueAtTime(0.15, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 1.5);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(g);
    g.connect(c.destination);
    lfo.start(); osc.start();
    lfo.stop(c.currentTime + 1.5);
    osc.stop(c.currentTime + 1.5);
}

export function playChidoriSound() {
    // Same as lightning but sustained
    playNoise(0.1, 0.5, 9000);
    for (let i = 0; i < 6; i++) {
        setTimeout(() => playNoise(0.05, 0.2, 7000 - i * 500), i * 50);
    }
}

export function playGenericChakraSound() {
    playTone(220, 'sine', 0.5, 0.1);
    playTone(330, 'sine', 0.4, 0.08);
}

// ─── Sound map by effect type ──────────────────────────────────────────────

export function playEffectSound(effectType) {
    try {
        switch (effectType) {
            case 'clone':
            case 'multiclone': return playShadowCloneSound();
            case 'fire':
            case 'fire_multi':
            case 'fire_small': return playFireballSound();
            case 'lightning':
            case 'lightning_small': return playLightningSound();
            case 'water':
            case 'water_small': return playWaterSound();
            case 'smoke':
            case 'dark_smoke': return playSummoningSound();
            case 'healing': return playMedicalSound();
            case 'rasengan': return playRasensganSound();
            default: return playGenericChakraSound();
        }
    } catch (e) {
        // silence errors — audio is optional
    }
}

import { useState, useEffect, useRef, useCallback } from 'react';
import { JUTSU_SEQUENCES } from '../data/jutsuSequences';
import { playEffectSound } from '../utils/soundEffects';

const HOLD_DURATION = 500;   // ms seal must be held to register
const SEAL_TIMEOUT = 4500;  // ms before sequence resets
const DISPLAY_DURATION = 5000;  // ms display period after jutsu fires

/**
 * useJutsuSequence — tracks sequences → fires jutsu with sound
 * Takes the recognition result directly each frame
 */
export function useJutsuSequence() {
    const [state, setState] = useState({ jutsu: null, effect: null, progress: [] });

    const bufRef = useRef([]);
    const holdRef = useRef({ sealId: null, startTime: 0, registered: false });
    const lastSealRef = useRef(null);
    const jutsuTimerRef = useRef(null);
    const seqTimerRef = useRef(null);

    const clearJutsu = useCallback(() => setState(s => ({ ...s, jutsu: null, effect: null })), []);
    const resetBuffer = useCallback(() => {
        bufRef.current = [];
        lastSealRef.current = null;
        setState(s => ({ ...s, progress: [] }));
    }, []);

    const feed = useCallback((topSeal) => {
        const sealId = topSeal?.id ?? null;
        const now = Date.now();
        const hold = holdRef.current;

        if (sealId !== hold.sealId) {
            hold.sealId = sealId;
            hold.startTime = now;
            hold.registered = false;
        }

        if (!sealId || hold.registered || (now - hold.startTime) < HOLD_DURATION) return;

        hold.registered = true;
        if (lastSealRef.current === sealId) return;              // no consecutive dupes
        lastSealRef.current = sealId;

        bufRef.current = [...bufRef.current, sealId];

        // Reset sequence timeout
        if (seqTimerRef.current) clearTimeout(seqTimerRef.current);
        seqTimerRef.current = setTimeout(resetBuffer, SEAL_TIMEOUT);

        // Check match
        const buf = bufRef.current;
        const match = JUTSU_SEQUENCES.find(j => {
            const seals = j.seals;
            if (seals.length > buf.length) return false;
            const tail = buf.slice(-seals.length);
            return seals.every((s, i) => s === tail[i]);
        });

        if (match) {
            bufRef.current = [];
            lastSealRef.current = null;
            if (seqTimerRef.current) clearTimeout(seqTimerRef.current);

            // Voice
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(match.voice || match.name);
                u.rate = 0.85; u.pitch = 0.8;
                window.speechSynthesis.speak(u);
            }

            // Sound
            playEffectSound(match.effect);

            setState({ jutsu: match, effect: match.effect, progress: [] });

            if (jutsuTimerRef.current) clearTimeout(jutsuTimerRef.current);
            jutsuTimerRef.current = setTimeout(clearJutsu, DISPLAY_DURATION);
        } else {
            setState(s => ({ ...s, progress: buf }));
        }
    }, [resetBuffer, clearJutsu]);

    useEffect(() => () => {
        if (jutsuTimerRef.current) clearTimeout(jutsuTimerRef.current);
        if (seqTimerRef.current) clearTimeout(seqTimerRef.current);
    }, []);

    return { ...state, feed };
}

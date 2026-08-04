import { useRef, useCallback } from 'react';
import { HAND_SIGNS } from '../data/handSigns';

// MediaPipe landmark indices
const THUMB_TIP = 4, THUMB_IP = 3, THUMB_MCP = 2;
const INDEX_MCP = 5, INDEX_PIP = 6, INDEX_TIP = 8;
const MIDDLE_MCP = 9, MIDDLE_PIP = 10, MIDDLE_TIP = 12;
const RING_MCP = 13, RING_PIP = 14, RING_TIP = 16;
const PINKY_MCP = 17, PINKY_PIP = 18, PINKY_TIP = 20;
const WRIST = 0;

// ─── Geometric helpers ─────────────────────────────────────────────────────

function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
}

function dot(a, b) {
    return a.x * b.x + a.y * b.y;
}

/**
 * Improved finger extension check using both y-delta (image coords)
 * and the actual joint distances for better accuracy
 */
function isExtended(lm, tipIdx, pipIdx, mcpIdx) {
    if (!lm || lm.length < 21) return false;
    const tip = lm[tipIdx], pip = lm[pipIdx], mcp = lm[mcpIdx];
    // Primary: tip is above PIP which is above MCP  
    const yExtended = tip.y < pip.y && pip.y < mcp.y;
    // Secondary: tip is far from wrist vs MCP
    const tipDist = dist(lm[WRIST], tip);
    const mcpDist = dist(lm[WRIST], mcp);
    return yExtended || (tipDist > mcpDist * 1.25);
}

/**
 * Thumb: lateral check using angle from index finger base
 */
function isThumbExtended(lm) {
    if (!lm || lm.length < 21) return false;
    const thumb = lm[THUMB_TIP];
    const indexMcp = lm[INDEX_MCP];
    const wrist = lm[WRIST];
    // Distance based: thumb tip must be further from wrist than thumb mcp
    const tipDist = dist(wrist, thumb);
    const mcpDist = dist(wrist, lm[THUMB_MCP]);
    // X lateral spread
    const xSpread = Math.abs(thumb.x - indexMcp.x);
    return tipDist > mcpDist * 1.1 || xSpread > 0.07;
}

/**
 * Get curl ratio for a finger: 0 = fully extended, 1 = fully curled
 */
function getCurl(lm, tipIdx, pipIdx, mcpIdx) {
    if (!lm || lm.length < 21) return 1;
    const tipDist = dist(lm[WRIST], lm[tipIdx]);
    const mcpDist = dist(lm[WRIST], lm[mcpIdx]);
    const ratio = tipDist / (mcpDist + 0.001);
    return Math.max(0, Math.min(1, 2 - ratio));
}

function getFingerState(lm) {
    return {
        thumb: isThumbExtended(lm),
        index: isExtended(lm, INDEX_TIP, INDEX_PIP, INDEX_MCP),
        middle: isExtended(lm, MIDDLE_TIP, MIDDLE_PIP, MIDDLE_MCP),
        ring: isExtended(lm, RING_TIP, RING_PIP, RING_MCP),
        pinky: isExtended(lm, PINKY_TIP, PINKY_PIP, PINKY_MCP),
        // curl values 0-1
        indexCurl: getCurl(lm, INDEX_TIP, INDEX_PIP, INDEX_MCP),
        middleCurl: getCurl(lm, MIDDLE_TIP, MIDDLE_PIP, MIDDLE_MCP),
        ringCurl: getCurl(lm, RING_TIP, RING_PIP, RING_MCP),
        pinkyCurl: getCurl(lm, PINKY_TIP, PINKY_PIP, PINKY_MCP),
    };
}

/**
 * Scoring function for a single hand against a seal
 * Returns 0-1 confidence
 */
function scoreSeal(lm, sealId) {
    if (!lm || lm.length < 21) return 0;
    const p = getFingerState(lm);

    // Helper: score for boolean finger pattern
    function boolScore(expected, actual) {
        return expected === actual ? 1 : 0;
    }
    function boolScoreAll(fingers) {
        // fingers is array of [expected, actual] pairs
        const correct = fingers.filter(([e, a]) => e === a).length;
        return correct / fingers.length;
    }

    const rules = {
        // ─── 12 Basic Seals ─────────────────────────────────────────────────
        rat: () => boolScoreAll([[true, p.index], [false, p.middle], [false, p.ring], [false, p.pinky], [false, p.thumb]]),
        ox: () => boolScoreAll([[true, p.index], [true, p.middle], [false, p.ring], [false, p.pinky]]) * 0.95,
        tiger: () => boolScoreAll([[false, p.index], [false, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]),
        rabbit: () => boolScoreAll([[true, p.index], [true, p.middle], [false, p.ring], [false, p.pinky], [false, p.thumb]]) * 0.92,
        dragon: () => boolScoreAll([[true, p.index], [false, p.middle], [false, p.ring], [true, p.pinky], [true, p.thumb]]),
        snake: () => {
            // All curled — fist
            const allCurled = !p.index && !p.middle && !p.ring && !p.pinky && !p.thumb;
            return allCurled ? 0.78 : 0;
        },
        horse: () => {
            const allCurled = !p.index && !p.middle && !p.ring && !p.pinky;
            return allCurled ? 0.72 : 0;
        },
        ram: () => boolScoreAll([[true, p.index], [true, p.middle], [false, p.ring], [false, p.pinky]]) * 0.95,
        monkey: () => boolScoreAll([[false, p.index], [true, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]),
        bird: () => boolScoreAll([[false, p.index], [true, p.middle], [false, p.ring], [false, p.pinky], [false, p.thumb]]),
        dog: () => boolScoreAll([[false, p.index], [false, p.middle], [false, p.ring], [true, p.pinky]]) * 0.9,
        boar: () => {
            const allCurled = !p.index && !p.middle && !p.ring && !p.pinky && !p.thumb;
            return allCurled ? 0.7 : 0;
        },

        // ─── Jutsu-specific ─────────────────────────────────────────────────
        shadow_clone: () => boolScoreAll([[true, p.index], [true, p.middle], [false, p.ring], [false, p.pinky]]) * 0.93,
        rasengan: () => boolScoreAll([[true, p.index], [true, p.middle], [true, p.ring], [true, p.pinky], [true, p.thumb]]),
        eight_trigrams: () => boolScoreAll([[true, p.index], [true, p.middle], [true, p.ring], [true, p.pinky], [true, p.thumb]]) * 0.9,
        chidori: () => boolScoreAll([[true, p.index], [true, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]) * 0.88,
        fireball: () => boolScoreAll([[false, p.index], [false, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]) * 0.85,
        reanimation: () => boolScoreAll([[true, p.index], [false, p.middle], [false, p.ring], [true, p.pinky], [false, p.thumb]]),
        medical_ninjutsu: () => boolScoreAll([[false, p.index], [false, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]) * 0.82,
        earth_spear: () => boolScoreAll([[true, p.index], [false, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]) * 0.82,
        yin_release: () => boolScoreAll([[true, p.index], [false, p.middle], [false, p.ring], [true, p.pinky], [false, p.thumb]]) * 0.8,
        yang_release: () => boolScoreAll([[true, p.index], [true, p.middle], [true, p.ring], [true, p.pinky], [false, p.thumb]]) * 0.8,
        yin_yang_release: () => boolScoreAll([[true, p.index], [false, p.middle], [false, p.ring], [true, p.pinky], [true, p.thumb]]) * 0.82,
        wood_release: () => boolScoreAll([[false, p.index], [false, p.middle], [false, p.ring], [false, p.pinky], [false, p.thumb]]) * 0.65,
        lightning_clone: () => boolScoreAll([[true, p.index], [true, p.middle], [false, p.ring], [false, p.pinky]]) * 0.82,
        water_clone: () => boolScoreAll([[false, p.index], [true, p.middle], [false, p.ring], [false, p.pinky]]) * 0.83,
        ice_release: () => boolScoreAll([[false, p.index], [true, p.middle], [false, p.ring], [false, p.pinky]]) * 0.78,
        byakugou: () => {
            const allCurled = !p.index && !p.middle && !p.ring && !p.pinky && !p.thumb;
            return allCurled ? 0.75 : 0;
        },
        flying_thunder_god: () => boolScoreAll([[true, p.index], [true, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]) * 0.80,
        crystal_release: () => boolScoreAll([[false, p.index], [false, p.middle], [true, p.ring], [false, p.pinky]]) * 0.76,
        lava_release: () => boolScoreAll([[false, p.index], [false, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]) * 0.75,
        dust_release: () => boolScoreAll([[false, p.index], [false, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]) * 0.72,
        truth_seeking_orb: () => boolScoreAll([[true, p.index], [true, p.middle], [true, p.ring], [true, p.pinky], [true, p.thumb]]) * 0.78,
        summoning: () => boolScoreAll([[true, p.index], [true, p.middle], [false, p.ring], [false, p.pinky]]) * 0.78,
        phoenix_flower: () => boolScoreAll([[false, p.index], [false, p.middle], [false, p.ring], [false, p.pinky], [true, p.thumb]]) * 0.80,
        water_dragon: () => {
            const allCurled = !p.index && !p.middle && !p.ring && !p.pinky;
            return allCurled ? 0.7 : 0;
        },
    };

    const rule = rules[sealId];
    return rule ? Math.min(1, rule()) : 0;
}

// ─── Temporal smoothing ─────────────────────────────────────────────────────

const HISTORY_LEN = 6;       // frames of history to smooth over
const STABILITY_FRAMES = 4;  // min consecutive frames holding same seal before registering
const MIN_SCORE = 0.68;      // minimum score to consider

/**
 * useGestureRecognition — smoothed, both-hands, ring-buffer approach
 * Uses a useRef ring buffer so it runs outside React's render cycle
 */
export function useGestureRecognition() {
    const historyRef = useRef([]); // ring buffer of { sealId, score } per frame
    const stableRef = useRef({ sealId: null, count: 0 });
    const resultRef = useRef({ topSeal: null, confidence: 0, allMatches: [] });

    /**
     * process — called every frame from the detection loop
     * landmarks: array of landmark arrays (one per hand)
     * Returns { topSeal, confidence, allMatches }
     */
    const process = useCallback((landmarks) => {
        if (!landmarks || landmarks.length === 0) {
            stableRef.current = { sealId: null, count: 0 };
            resultRef.current = { topSeal: null, confidence: 0, allMatches: [] };
            return resultRef.current;
        }

        // Score ALL hand signs against ALL detected hands, take best per sign
        const aggregated = HAND_SIGNS.map(sign => {
            let best = 0;
            for (const hand of landmarks) {
                const s = scoreSeal(hand, sign.id);
                if (s > best) best = s;
            }
            return { sign, score: best };
        });

        const topCandidates = aggregated
            .filter(m => m.score >= MIN_SCORE)
            .sort((a, b) => b.score - a.score)
            .slice(0, 8);

        // Add this frame's top to history ring buffer
        const frameTop = topCandidates[0] || null;
        historyRef.current.push(frameTop ? frameTop.sign.id : null);
        if (historyRef.current.length > HISTORY_LEN) {
            historyRef.current.shift();
        }

        // Count majority vote of last HISTORY_LEN frames
        const votes = {};
        historyRef.current.forEach(id => {
            if (id) votes[id] = (votes[id] || 0) + 1;
        });
        const majorityId = Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0];

        // Stability gate: require STABILITY_FRAMES consecutive frames
        const st = stableRef.current;
        if (majorityId === st.sealId) {
            st.count++;
        } else {
            st.sealId = majorityId;
            st.count = 1;
        }

        // Only emit if stable enough
        if (!majorityId || st.count < STABILITY_FRAMES) {
            // Still show transitional result (lower confidence)
            if (topCandidates[0]) {
                resultRef.current = {
                    topSeal: topCandidates[0].sign,
                    confidence: Math.round(topCandidates[0].score * 70), // reduced
                    allMatches: topCandidates,
                    stable: false,
                };
            } else {
                resultRef.current = { topSeal: null, confidence: 0, allMatches: [], stable: false };
            }
            return resultRef.current;
        }

        // Stable result: use averaged score from candidates
        const stableSign = HAND_SIGNS.find(s => s.id === majorityId);
        const avgScore = topCandidates.find(m => m.sign.id === majorityId)?.score ?? 0.7;

        resultRef.current = {
            topSeal: stableSign || null,
            confidence: Math.round(Math.min(99, avgScore * 100)),
            allMatches: topCandidates,
            stable: true,
        };
        return resultRef.current;
    }, []);

    return { process, resultRef };
}

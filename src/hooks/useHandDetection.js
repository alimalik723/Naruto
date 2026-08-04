import { useRef, useEffect, useState, useCallback } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

const MEDIAPIPE_WASM = '/wasm';

/**
 * useHandDetection — Runs MediaPipe HandLandmarker on a video element
 * Returns: { landmarks, handedness, fps, latency, isReady, error }
 */
export function useHandDetection(videoRef, enabled = true) {
    const [state, setState] = useState({
        landmarks: [],
        handedness: [],
        fps: 0,
        latency: 0,
        isReady: false,
        error: null,
    });

    const landmarkerRef = useRef(null);
    const rafRef = useRef(null);
    const lastTimeRef = useRef(0);
    const fpsCountRef = useRef({ count: 0, time: 0, fps: 0 });

    // Initialize landmarker
    useEffect(() => {
        let cancelled = false;

        async function init() {
            try {
                const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
                const landmarker = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath:
                            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
                        delegate: 'GPU',
                    },
                    runningMode: 'VIDEO',
                    numHands: 2,
                    minHandDetectionConfidence: 0.5,
                    minHandPresenceConfidence: 0.5,
                    minTrackingConfidence: 0.5,
                });

                if (!cancelled) {
                    landmarkerRef.current = landmarker;
                    setState(s => ({ ...s, isReady: true }));
                }
            } catch (err) {
                if (!cancelled) {
                    setState(s => ({ ...s, error: err.message }));
                }
            }
        }

        init();
        return () => {
            cancelled = true;
        };
    }, []);

    // Detection loop
    const detect = useCallback(() => {
        if (!enabled) return;

        const video = videoRef.current;
        const landmarker = landmarkerRef.current;

        if (
            !video ||
            !landmarker ||
            video.readyState < 2 ||
            video.paused
        ) {
            rafRef.current = requestAnimationFrame(detect);
            return;
        }

        const now = performance.now();

        // FPS tracking
        const fps = fpsCountRef.current;
        fps.count++;
        if (now - fps.time > 1000) {
            fps.fps = fps.count;
            fps.count = 0;
            fps.time = now;
        }

        if (now - lastTimeRef.current < 16) {
            // Cap at ~60fps to avoid excessive calls
            rafRef.current = requestAnimationFrame(detect);
            return;
        }
        lastTimeRef.current = now;

        const t0 = performance.now();
        let result;
        try {
            result = landmarker.detectForVideo(video, now);
        } catch (_) {
            rafRef.current = requestAnimationFrame(detect);
            return;
        }
        const latency = Math.round(performance.now() - t0);

        setState(s => ({
            ...s,
            landmarks: result.landmarks || [],
            handedness: result.handedness || [],
            fps: fps.fps,
            latency,
        }));

        rafRef.current = requestAnimationFrame(detect);
    }, [videoRef, enabled]);

    useEffect(() => {
        if (state.isReady && enabled) {
            rafRef.current = requestAnimationFrame(detect);
        }
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [state.isReady, enabled, detect]);

    return state;
}

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { useWebcam } from '../hooks/useWebcam';
import { useGestureRecognition } from '../hooks/useGestureRecognition';
import { useJutsuSequence } from '../hooks/useJutsuSequence';
import MainOutputCanvas from '../components/MainOutputCanvas';
import CameraPreview from '../components/CameraPreview';
import SealInfoPanel from '../components/SealInfoPanel';
import AIStatusPanel from '../components/AIStatusPanel';

const MEDIAPIPE_WASM = '/wasm';

export default function RecognitionPage() {
    const [camActive, setCamActive] = useState(false);
    const [loading, setLoading] = useState(false);
    const [mpReady, setMpReady] = useState(false);
    const [mpError, setMpError] = useState(null);
    const [mpStatus, setMpStatus] = useState('Idle');

    const [landmarks, setLandmarks] = useState([]);
    const [handedness, setHandedness] = useState([]);
    const [fps, setFps] = useState(0);
    const [latency, setLatency] = useState(0);

    // Gesture recognition state (driven imperatively)
    const [gResult, setGResult] = useState({ topSeal: null, confidence: 0, stable: false });

    const { videoRef, startCamera, stopCamera } = useWebcam();
    const { process: gestureProcess } = useGestureRecognition();
    const { jutsu, effect, progress, feed } = useJutsuSequence();

    const landmarkerRef = useRef(null);
    const rafRef = useRef(null);
    const fpsRef = useRef({ count: 0, time: 0, fps: 0 });
    const lastTimeRef = useRef(0);

    // ── Initialize MediaPipe ─────────────────────────────────────────────────
    useEffect(() => {
        let cancelled = false;
        setMpStatus('Loading AI model…');

        async function init() {
            try {
                const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
                const lm = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath:
                            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
                        delegate: 'GPU',
                    },
                    runningMode: 'VIDEO',
                    numHands: 2,
                    minHandDetectionConfidence: 0.45,
                    minHandPresenceConfidence: 0.45,
                    minTrackingConfidence: 0.45,
                });
                if (!cancelled) {
                    landmarkerRef.current = lm;
                    setMpReady(true);
                    setMpStatus('Ready');
                }
            } catch (e) {
                if (!cancelled) {
                    setMpError(e.message);
                    setMpStatus('Error');
                }
            }
        }
        init();
        return () => { cancelled = true; };
    }, []);

    // ── Detection loop ────────────────────────────────────────────────────────
    const detectionLoop = useCallback(() => {
        if (!camActive) return;
        const video = videoRef.current;
        const lm = landmarkerRef.current;

        if (!video || !lm || video.readyState < 2 || video.paused) {
            rafRef.current = requestAnimationFrame(detectionLoop);
            return;
        }

        const now = performance.now();

        // FPS
        const fc = fpsRef.current;
        fc.count++;
        if (now - fc.time > 1000) {
            setFps(fc.count);
            fc.count = 0;
            fc.time = now;
        }

        // Cap: ~60fps
        if (now - lastTimeRef.current < 15) {
            rafRef.current = requestAnimationFrame(detectionLoop);
            return;
        }
        lastTimeRef.current = now;

        const t0 = performance.now();
        let result;
        try { result = lm.detectForVideo(video, now); }
        catch (_) {
            rafRef.current = requestAnimationFrame(detectionLoop);
            return;
        }
        setLatency(Math.round(performance.now() - t0));

        const lmks = result.landmarks || [];
        const hd = result.handedness || [];
        setLandmarks(lmks);
        setHandedness(hd);

        // Run gesture recognition imperatively (no React re-render latency)
        const gRes = gestureProcess(lmks);
        setGResult(gRes);
        if (gRes.stable && gRes.topSeal) feed(gRes.topSeal);

        rafRef.current = requestAnimationFrame(detectionLoop);
    }, [camActive, videoRef, gestureProcess, feed]);

    useEffect(() => {
        if (camActive && mpReady) {
            fpsRef.current = { count: 0, time: performance.now(), fps: 0 };
            rafRef.current = requestAnimationFrame(detectionLoop);
        }
        return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
    }, [camActive, mpReady, detectionLoop]);

    // ── Camera control ────────────────────────────────────────────────────────
    async function handleStartCamera() {
        setLoading(true);
        const ok = await startCamera();
        setLoading(false);
        if (ok) { setCamActive(true); setMpStatus('Detecting…'); }
    }
    function handleStopCamera() {
        stopCamera();
        setCamActive(false);
        setMpStatus('Ready');
        setLandmarks([]); setHandedness([]);
        setFps(0); setLatency(0);
        setGResult({ topSeal: null, confidence: 0, stable: false });
    }

    return (
        <div className="recognition-page bg-dark-950 pt-16">
            {/* Background glow blobs */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/4 left-1/3 w-[700px] h-[500px] rounded-full bg-brand-blue/5 blur-[140px]" />
                <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[400px] rounded-full bg-brand-sky/4 blur-[120px]" />
            </div>

            <div className="relative z-10 h-full flex flex-col px-4 py-3 max-w-[1600px] mx-auto gap-3">

                {/* ── Top row: title strip ─────────────────────────────────────── */}
                <div className="flex items-center justify-between flex-shrink-0">
                    <div>
                        <h1 className="font-display font-bold text-white text-xl leading-none tracking-tight">
                            Jutsu Vision <span className="text-brand-sky">AI</span>
                        </h1>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Real-time hand sign recognition · MediaPipe · Both Hands
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {camActive && (
                            <button
                                onClick={handleStopCamera}
                                className="text-xs px-3 py-1.5 rounded-lg border border-red-900/50 text-red-400 hover:bg-red-950/40 transition-all"
                            >
                                Stop Camera
                            </button>
                        )}
                        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium ${camActive
                                ? 'border-emerald-700/40 bg-emerald-950/50 text-emerald-400'
                                : mpReady
                                    ? 'border-brand-blue/30 bg-brand-blue/10 text-brand-sky'
                                    : 'border-slate-700/40 bg-slate-900/50 text-slate-500'
                            }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${camActive ? 'bg-emerald-400 animate-pulse' : mpReady ? 'bg-brand-sky' : 'bg-slate-600'
                                }`} />
                            {camActive ? 'Live' : mpReady ? 'Model Ready' : 'Loading…'}
                        </div>
                    </div>
                </div>

                {/* ── Main layout: canvas + side panels ────────────────────────── */}
                <div className="flex-1 flex gap-3 min-h-0">

                    {/* Left panel: Seal Info */}
                    <div className="hidden xl:flex flex-col w-64 flex-shrink-0 gap-3">
                        <SealInfoPanel
                            seal={gResult.topSeal}
                            confidence={gResult.confidence}
                            jutsu={jutsu}
                            seqProgress={progress}
                            stable={gResult.stable}
                        />
                    </div>

                    {/* Center: Main canvas */}
                    <div className="flex-1 flex flex-col gap-3 min-w-0">
                        <div className="flex-1 relative glass-card rounded-2xl overflow-hidden min-h-0 glow-blue">
                            <MainOutputCanvas
                                videoRef={videoRef}
                                landmarks={landmarks}
                                handedness={handedness}
                                jutsu={jutsu}
                                fps={fps}
                                latency={latency}
                                handsCount={landmarks.length}
                                confidence={gResult.confidence}
                                sealName={gResult.topSeal?.name}
                            />

                            {/* Camera preview */}
                            <CameraPreview videoRef={videoRef} isActive={camActive} />

                            {/* Mobile: inline info panel */}
                            <div className="xl:hidden absolute top-4 left-4 w-56">
                                <SealInfoPanel
                                    seal={gResult.topSeal}
                                    confidence={gResult.confidence}
                                    jutsu={jutsu}
                                    seqProgress={progress}
                                    stable={gResult.stable}
                                    compact
                                />
                            </div>

                            {/* Camera activation overlay */}
                            <AnimatePresence>
                                {!camActive && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0, transition: { duration: 0.3 } }}
                                        className="absolute inset-0 flex items-center justify-center z-30"
                                        style={{ background: 'rgba(5, 7, 13, 0.88)', backdropFilter: 'blur(8px)' }}
                                    >
                                        <div className="text-center max-w-xs px-6">
                                            {/* Animated ring */}
                                            <div className="relative w-24 h-24 mx-auto mb-6">
                                                <div className="absolute inset-0 rounded-full border border-brand-blue/20 pulse-ring" />
                                                <div className="absolute inset-2 rounded-full border border-brand-sky/30" />
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <svg className="w-9 h-9 text-brand-sky" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                                                    </svg>
                                                </div>
                                            </div>

                                            <h2 className="font-display font-bold text-xl text-white mb-2">Enable Camera</h2>
                                            <p className="text-sm text-slate-400 mb-2 leading-relaxed">
                                                AI hand sign recognition requires camera access. Your video never leaves your device.
                                            </p>
                                            {!mpReady && !mpError && (
                                                <p className="text-xs text-brand-sky mb-4 flex items-center justify-center gap-1.5">
                                                    <span className="inline-block w-3 h-3 border border-brand-sky border-t-transparent rounded-full animate-spin" />
                                                    Loading AI model…
                                                </p>
                                            )}
                                            {mpError && (
                                                <p className="text-xs text-red-400 mb-4 bg-red-950/40 border border-red-800/40 rounded-lg px-3 py-2">
                                                    ⚠ {mpError}
                                                </p>
                                            )}
                                            <motion.button
                                                whileHover={{ scale: 1.03 }}
                                                whileTap={{ scale: 0.97 }}
                                                onClick={handleStartCamera}
                                                disabled={loading || !!mpError}
                                                className="w-full py-3 rounded-xl font-semibold text-sm text-white transition-all disabled:opacity-40"
                                                style={{ background: 'linear-gradient(135deg, #2563eb, #0ea5e9)' }}
                                                id="start-camera-btn"
                                            >
                                                {loading ? (
                                                    <span className="flex items-center justify-center gap-2">
                                                        <span className="w-3.5 h-3.5 border border-white border-t-transparent rounded-full animate-spin" />
                                                        Initializing…
                                                    </span>
                                                ) : 'Start Camera'}
                                            </motion.button>
                                            <p className="text-[10px] text-slate-600 mt-3">
                                                Hold any Naruto seal for 0.5s to register · Chain seals for jutsu
                                            </p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Bottom info strip */}
                        <div className="flex gap-2 flex-shrink-0">
                            {[
                                { icon: '⚡', label: `${fps || '—'} FPS`, sub: 'Detection rate' },
                                { icon: '🤙', label: `${landmarks.length}`, sub: 'Hands detected' },
                                { icon: '⏱', label: `${latency || '—'} ms`, sub: 'AI latency' },
                                { icon: '🎯', label: `${gResult.confidence || '—'}%`, sub: 'Confidence' },
                            ].map(f => (
                                <div key={f.label} className="flex-1 glass-card rounded-xl px-3 py-2 text-center">
                                    <div className="text-sm mb-0.5">{f.icon}</div>
                                    <div className="text-xs font-bold text-white font-mono">{f.label}</div>
                                    <div className="text-[9px] text-slate-600">{f.sub}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right panel: AI Status */}
                    <div className="hidden lg:flex flex-col w-52 xl:w-60 flex-shrink-0">
                        <AIStatusPanel
                            fps={fps}
                            latency={latency}
                            handsCount={landmarks.length}
                            confidence={gResult.confidence}
                            topSeal={gResult.topSeal}
                            jutsu={jutsu}
                            mpStatus={mpStatus}
                            camActive={camActive}
                            stable={gResult.stable}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

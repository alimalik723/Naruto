import { useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { drawHandLandmarks, clearCanvas } from '../utils/drawLandmarks';
import { createEffect } from '../effects/jutsuEffects';

const FPS_COLOR = fps => fps >= 24 ? '#22c55e' : fps >= 15 ? '#fbbf24' : '#ef4444';
const LAT_COLOR = lat => lat < 50 ? '#22c55e' : '#fbbf24';

export default function MainOutputCanvas({
    videoRef, landmarks, handedness, jutsu,
    fps = 0, latency = 0, handsCount = 0, confidence = 0, sealName,
}) {
    const canvasRef = useRef(null);
    const effectRef = useRef(null);
    const animRef = useRef(null);

    // Swap effect when jutsu changes
    useEffect(() => {
        if (jutsu?.effect) {
            const canvas = canvasRef.current;
            if (canvas) effectRef.current = createEffect(jutsu.effect, canvas.width, canvas.height);
        } else {
            effectRef.current = null;
        }
    }, [jutsu]);

    const render = useCallback(() => {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        if (!canvas) { animRef.current = requestAnimationFrame(render); return; }

        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        clearCanvas(ctx, W, H);

        // Draw mirrored webcam
        if (video && video.readyState >= 2) {
            ctx.save();
            ctx.translate(W, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(video, 0, 0, W, H);
            ctx.restore();
        } else {
            // Dark placeholder
            ctx.fillStyle = '#080e1a';
            ctx.fillRect(0, 0, W, H);
            // Grid lines for a techy look
            ctx.strokeStyle = 'rgba(37,99,235,0.06)';
            ctx.lineWidth = 1;
            for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
            for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
            // Center text
            ctx.font = '400 13px Inter, sans-serif';
            ctx.fillStyle = 'rgba(100,116,139,0.5)';
            ctx.textAlign = 'center';
            ctx.fillText('Camera not active', W / 2, H / 2);
            ctx.textAlign = 'left';
        }

        // Draw jutsu effect
        if (effectRef.current && jutsu) {
            const type = jutsu.effect;
            if (type === 'clone' || type === 'multiclone') {
                effectRef.current.update(ctx, video);
            } else {
                effectRef.current.update(ctx);
            }
        }

        // Draw hand landmarks (mirrored)
        if (landmarks?.length > 0) {
            const mirrored = landmarks.map(hand =>
                hand.map(pt => ({ ...pt, x: 1 - pt.x }))
            );
            drawHandLandmarks(ctx, mirrored, handedness, W, H);
        }

        animRef.current = requestAnimationFrame(render);
    }, [videoRef, landmarks, handedness, jutsu]);

    useEffect(() => {
        animRef.current = requestAnimationFrame(render);
        return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
    }, [render]);

    return (
        <div className="relative w-full h-full">
            <canvas
                ref={canvasRef}
                width={1280}
                height={720}
                className="w-full h-full object-cover"
                style={{ display: 'block' }}
            />

            {/* HUD overlay – top left */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
                <div className="flex gap-1.5 flex-wrap">
                    <Badge label="FPS" val={fps} col={FPS_COLOR(fps)} />
                    <Badge label="MS" val={latency} col={LAT_COLOR(latency)} />
                    <Badge label="HANDS" val={handsCount} col={handsCount > 0 ? '#38bdf8' : '#475569'} />
                </div>
                {/* Confidence bar */}
                {confidence > 0 && sealName && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass rounded-lg px-2.5 py-1.5 min-w-28"
                    >
                        <div className="flex justify-between text-[9px] mb-1">
                            <span className="text-slate-500 uppercase tracking-wider">Match</span>
                            <span className="text-brand-sky font-bold font-mono">{confidence}%</span>
                        </div>
                        <div className="h-0.5 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full rounded-full bg-brand-sky"
                                animate={{ width: `${confidence}%` }}
                                transition={{ type: 'spring', stiffness: 80 }}
                            />
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Jutsu name overlay */}
            <AnimatePresence>
                {jutsu && (
                    <motion.div
                        key={jutsu.id}
                        initial={{ opacity: 0, y: 24, scale: 0.88 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -16, scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                        className="absolute top-4 left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none"
                    >
                        <div
                            className="glass-strong rounded-2xl px-6 py-3"
                            style={{
                                borderColor: `${jutsu.color}40`,
                                boxShadow: `0 0 40px ${jutsu.color}25, 0 0 80px ${jutsu.color}10`,
                            }}
                        >
                            <div className="text-[9px] uppercase tracking-[0.3em] font-bold mb-1" style={{ color: jutsu.color }}>
                                Jutsu Recognized
                            </div>
                            <div className="font-display font-black text-xl text-white tracking-tight leading-none mb-0.5">
                                {jutsu.name}
                            </div>
                            <div className="font-jp text-sm" style={{ color: `${jutsu.color}cc` }}>{jutsu.nameJp}</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Corner accent lines */}
            {['top-3 left-3 border-l-2 border-t-2', 'top-3 right-3 border-r-2 border-t-2',
                'bottom-3 left-3 border-l-2 border-b-2', 'bottom-3 right-3 border-r-2 border-b-2']
                .map((cls, i) => (
                    <div key={i} className={`absolute w-6 h-6 ${cls} border-brand-blue/40 rounded-sm pointer-events-none`} />
                ))
            }
        </div>
    );
}

function Badge({ label, val, col }) {
    return (
        <div
            className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium border"
            style={{
                color: col,
                borderColor: `${col}30`,
                backgroundColor: `${col}10`,
            }}
        >
            <span className="text-xs">{val}</span>
            <span className="opacity-50 text-[9px]">{label}</span>
        </div>
    );
}

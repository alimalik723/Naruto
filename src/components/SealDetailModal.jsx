import { useState } from 'react';
import { motion } from 'framer-motion';
import { AnimatePresence } from 'framer-motion';
import { ELEMENT_COLORS } from '../data/handSigns';
import { useWebcam } from '../hooks/useWebcam';
import { useHandDetection } from '../hooks/useHandDetection';
import { useGestureRecognition } from '../hooks/useGestureRecognition';

const DIFFICULTY_LABELS = ['', 'Beginner', 'Easy', 'Medium', 'Hard', 'Master'];

export default function SealDetailModal({ seal, onClose }) {
    const [practiceMode, setPracticeMode] = useState(false);
    const color = ELEMENT_COLORS[seal.element] || '#64748b';

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={`${seal.name} detail`}
        >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

            <motion.div
                initial={{ scale: 0.9, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 30 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                onClick={e => e.stopPropagation()}
                className="relative glass-strong rounded-3xl border max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                style={{ borderColor: `${color}30` }}
            >
                {/* Header */}
                <div className="p-6 border-b border-slate-800/60">
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="text-[10px] uppercase tracking-widest font-semibold mb-1" style={{ color }}>
                                {seal.category} · {seal.element}
                            </div>
                            <h2 className="text-3xl font-display font-black text-white tracking-tight mb-1">
                                {seal.name}
                            </h2>
                            <div className="flex items-center gap-3">
                                <span className="font-jp text-2xl" style={{ color }}>{seal.japanese}</span>
                                <span className="text-slate-400 text-sm italic">{seal.romaji}</span>
                            </div>
                        </div>

                        {/* Difficulty */}
                        <div className="text-center ml-4">
                            <div className="text-3xl font-jp mb-1" style={{ color: `${color}60` }}>
                                {seal.japanese}
                            </div>
                            <div className="text-[10px] text-slate-500">{DIFFICULTY_LABELS[seal.difficulty]}</div>
                            <div className="text-xs" style={{ color }}>
                                {'★'.repeat(seal.difficulty)}{'☆'.repeat(5 - seal.difficulty)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 flex flex-col gap-5">
                    {/* Description */}
                    <p className="text-slate-300 text-sm leading-relaxed">{seal.description}</p>

                    {/* Two column */}
                    <div className="grid grid-cols-2 gap-4">
                        <InfoBlock title="How to Perform" items={seal.fingerPositions} color={color} />
                        <InfoBlock title="Common Mistakes" items={seal.commonMistakes} color="#ef4444" />
                    </div>

                    {/* Used by */}
                    <div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-2 font-semibold">Used By</div>
                        <div className="flex flex-wrap gap-1.5">
                            {seal.usedBy.map(u => (
                                <span
                                    key={u}
                                    className="text-xs px-2 py-0.5 rounded-full border"
                                    style={{ borderColor: `${color}30`, color: `${color}cc`, backgroundColor: `${color}10` }}
                                >
                                    {u}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Jutsu examples */}
                    <div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-2 font-semibold">Jutsu Examples</div>
                        <div className="flex flex-wrap gap-1.5">
                            {seal.jutsuExamples.map(j => (
                                <span key={j} className="text-xs px-2 py-0.5 rounded-lg bg-dark-700 text-slate-300 border border-dark-600">
                                    {j}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Series */}
                    <div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-2 font-semibold">Appears In</div>
                        <div className="flex gap-2">
                            {seal.series.map(s => (
                                <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-chakra-950/60 border border-chakra-800/40 text-chakra-400">
                                    {s}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Practice mode */}
                    <div className="border-t border-slate-800/60 pt-4">
                        <button
                            onClick={() => setPracticeMode(!practiceMode)}
                            className="w-full py-3 rounded-xl font-semibold text-sm transition-all border"
                            style={{
                                backgroundColor: practiceMode ? `${color}15` : `${color}20`,
                                borderColor: `${color}40`,
                                color,
                            }}
                            id="practice-mode-btn"
                        >
                            {practiceMode ? '× Close Practice Mode' : '🤙 Practice This Seal'}
                        </button>

                        <AnimatePresence>
                            {practiceMode && <PracticeMode seal={seal} color={color} />}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all"
                    aria-label="Close modal"
                >
                    ×
                </button>
            </motion.div>
        </motion.div>
    );
}

function InfoBlock({ title, items, color }) {
    return (
        <div>
            <div className="text-[10px] uppercase tracking-wider font-semibold mb-2" style={{ color }}>
                {title}
            </div>
            <ul className="space-y-1">
                {items?.map((item, i) => (
                    <li key={i} className="text-xs text-slate-400 flex gap-2">
                        <span style={{ color }} className="flex-shrink-0">·</span>
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}

function PracticeMode({ seal, color }) {
    const { videoRef, startCamera, stopCamera } = useWebcam();
    const [camActive, setCamActive] = useState(false);
    const { landmarks, isReady } = useHandDetection(videoRef, camActive);
    const { topSeal, confidence } = useGestureRecognition(landmarks);

    const handleToggle = async () => {
        if (camActive) { stopCamera(); setCamActive(false); }
        else { const ok = await startCamera(); if (ok) setCamActive(true); }
    };

    const isMatch = topSeal?.id === seal.id;
    const isClose = topSeal && confidence > 55 && !isMatch;

    return (
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 overflow-hidden"
        >
            <div className="rounded-xl bg-dark-800/60 border border-dark-600 p-4">
                {/* Camera feed */}
                <div className="relative aspect-video rounded-lg overflow-hidden bg-dark-900 mb-3">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        style={{ transform: 'scaleX(-1)', width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {!camActive && (
                        <div className="absolute inset-0 flex items-center justify-center text-slate-600 text-xs">
                            Camera not active
                        </div>
                    )}

                    {/* Feedback overlay */}
                    {camActive && topSeal && (
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
                            <div
                                className="px-4 py-1 rounded-full text-xs font-bold border backdrop-blur-sm"
                                style={{
                                    backgroundColor: isMatch ? '#05140a' : isClose ? '#140a00' : '#14000a',
                                    borderColor: isMatch ? '#4ade80' : isClose ? '#fbbf24' : '#ef4444',
                                    color: isMatch ? '#4ade80' : isClose ? '#fbbf24' : '#ef4444',
                                }}
                            >
                                {isMatch ? `✓ Correct! ${confidence}%` : isClose ? `~ Almost — ${topSeal.name}` : `✗ Try again — ${confidence}%`}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between">
                    <div className="text-xs text-slate-500">
                        Showing: <span className="text-chakra-400">{seal.name}</span>
                    </div>
                    <button
                        onClick={handleToggle}
                        className="text-xs px-3 py-1.5 rounded-lg transition-all border"
                        style={{
                            backgroundColor: camActive ? '#1c0808' : `${color}15`,
                            borderColor: camActive ? '#7f1d1d' : `${color}40`,
                            color: camActive ? '#f87171' : color,
                        }}
                    >
                        {camActive ? 'Stop' : 'Start Camera'}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

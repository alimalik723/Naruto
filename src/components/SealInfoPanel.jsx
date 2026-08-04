import { motion, AnimatePresence } from 'framer-motion';
import { ELEMENT_COLORS } from '../data/handSigns';

// Scanning animation states
const SCAN_STATES = ['idle', 'scanning', 'matching', 'recognized'];

export default function SealInfoPanel({ seal, confidence, jutsu, seqProgress, stable, compact = false }) {
    const hasContent = seal || jutsu;

    return (
        <div className={`flex flex-col gap-2 ${compact ? 'pointer-events-none' : ''}`}>
            <AnimatePresence mode="popLayout">

                {/* ── Jutsu Activated Banner ────────────────────────────────────── */}
                {jutsu && (
                    <motion.div
                        key={`jutsu-${jutsu.id}`}
                        initial={{ opacity: 0, scale: 0.88, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -12 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                        className="glass-strong rounded-2xl p-4"
                        style={{
                            borderColor: `${jutsu.color}35`,
                            boxShadow: `0 0 32px ${jutsu.color}20`,
                        }}
                    >
                        <div className="text-[9px] font-bold uppercase tracking-[0.25em] mb-1.5"
                            style={{ color: jutsu.color }}>
                            ⚡ Jutsu Activated
                        </div>
                        <div className="font-display font-bold text-white text-base leading-tight mb-0.5">
                            {jutsu.name}
                        </div>
                        <div className="font-jp text-sm mb-1" style={{ color: `${jutsu.color}cc` }}>
                            {jutsu.nameJp}
                        </div>
                        <div className="text-[10px] text-slate-500 italic">{jutsu.romanji}</div>
                        <div className="mt-2.5 flex items-center gap-2">
                            <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: jutsu.color, boxShadow: `0 0 6px ${jutsu.color}` }}
                            />
                            <span className="text-[10px] text-slate-400">{jutsu.element}</span>
                            <span className="text-[10px] text-slate-600">·</span>
                            <span className="text-[10px] text-slate-400">{jutsu.user}</span>
                        </div>
                    </motion.div>
                )}

                {/* ── Recognized Seal ──────────────────────────────────────────── */}
                {seal && !jutsu && (
                    <motion.div
                        key={`seal-${seal.id}`}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                        transition={{ duration: 0.25 }}
                        className="glass-card rounded-2xl p-4"
                    >
                        {/* Stability indicator */}
                        {stable && (
                            <div className="flex items-center gap-1.5 mb-2">
                                <div className="w-1 h-1 rounded-full bg-emerald-400" />
                                <span className="text-[9px] font-semibold text-emerald-400 uppercase tracking-wider">Stable lock</span>
                            </div>
                        )}

                        {/* Top */}
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0 mr-2">
                                <div className="text-[9px] uppercase tracking-widest text-slate-600 mb-0.5">Seal</div>
                                <div className="font-display font-bold text-white text-lg leading-tight truncate">
                                    {seal.name}
                                </div>
                            </div>
                            <div
                                className="text-3xl font-jp leading-none flex-shrink-0"
                                style={{ color: `${ELEMENT_COLORS[seal.element] || '#38bdf8'}70` }}
                            >
                                {seal.japanese}
                            </div>
                        </div>

                        <div className="text-[10px] text-brand-sky italic mb-3">{seal.romaji}</div>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-1 mb-3">
                            <Tag label={seal.element} color={ELEMENT_COLORS[seal.element]} />
                            <Tag label={seal.category} color="#334155" />
                        </div>

                        {/* Confidence */}
                        <ConfidenceBar confidence={confidence} />

                        {/* Description (not in compact mode) */}
                        {!compact && (
                            <p className="text-[10px] text-slate-500 leading-relaxed mt-3 line-clamp-2">
                                {seal.description}
                            </p>
                        )}
                    </motion.div>
                )}

                {/* ── Sequence Progress ─────────────────────────────────────────── */}
                {seqProgress?.length > 0 && !jutsu && (
                    <motion.div
                        key="seq"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="glass-card rounded-xl p-3"
                    >
                        <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1.5">Sequence</div>
                        <div className="flex flex-wrap gap-1">
                            {seqProgress.map((id, i) => (
                                <span
                                    key={i}
                                    className="text-[10px] bg-brand-blue/15 border border-brand-blue/25 text-brand-sky px-2 py-0.5 rounded"
                                >
                                    {id}
                                </span>
                            ))}
                            <span className="text-[10px] text-slate-700 px-1">…</span>
                        </div>
                    </motion.div>
                )}

                {/* ── Idle ─────────────────────────────────────────────────────── */}
                {!hasContent && !compact && (
                    <motion.div
                        key="idle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="glass-card rounded-2xl p-4"
                    >
                        <div className="scan-line" style={{ top: '0%' }} />
                        <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-600 mb-2">
                            Awaiting Seal
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-brand-sky animate-pulse" />
                            <span className="text-[10px] text-slate-500">AI scanning…</span>
                        </div>
                        <p className="text-[10px] text-slate-600 leading-relaxed">
                            Hold a hand seal for 0.5s to register. Chain seals to trigger jutsu.
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function Tag({ label, color }) {
    return (
        <span
            className="text-[9px] font-medium px-1.5 py-0.5 rounded-full"
            style={{
                color: color || '#94a3b8',
                borderColor: `${color || '#94a3b8'}30`,
                backgroundColor: `${color || '#94a3b8'}12`,
                border: '1px solid',
            }}
        >
            {label}
        </span>
    );
}

function ConfidenceBar({ confidence }) {
    const pct = confidence || 0;
    const col = pct > 80 ? '#22c55e' : pct > 60 ? '#38bdf8' : '#fbbf24';
    return (
        <div>
            <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] text-slate-600 uppercase tracking-wider">Confidence</span>
                <span className="text-[10px] font-bold font-mono" style={{ color: col }}>{pct}%</span>
            </div>
            <div className="h-0.5 bg-dark-600 rounded-full overflow-hidden">
                <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: col }}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                />
            </div>
        </div>
    );
}

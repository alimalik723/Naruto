import { motion, AnimatePresence } from 'framer-motion';

const STATUS_COLOR = {
    'Ready': { dot: '#22c55e', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)' },
    'Detecting…': { dot: '#38bdf8', bg: 'rgba(56,189,248,0.06)', border: 'rgba(56,189,248,0.15)' },
    'Loading AI model…': { dot: '#fbbf24', bg: 'rgba(251,191,36,0.06)', border: 'rgba(251,191,36,0.15)' },
    'Error': { dot: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
    'Idle': { dot: '#475569', bg: 'rgba(71,85,105,0.08)', border: 'rgba(71,85,105,0.2)' },
};

function LiveRow({ label, value, color = '#94a3b8', mono = false }) {
    return (
        <div className="flex items-center justify-between py-1.5 border-b border-white/5">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</span>
            <span className={`text-xs font-semibold ${mono ? 'font-mono' : ''}`} style={{ color }}>
                {value ?? '—'}
            </span>
        </div>
    );
}

function QualityBar({ value }) {
    const pct = Math.min(100, Math.max(0, value));
    const col = pct > 75 ? '#22c55e' : pct > 50 ? '#38bdf8' : pct > 30 ? '#fbbf24' : '#ef4444';
    return (
        <div>
            <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">Confidence</span>
                <span className="text-xs font-bold font-mono" style={{ color: col }}>{pct}%</span>
            </div>
            <div className="h-1 bg-dark-700 rounded-full overflow-hidden">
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

export default function AIStatusPanel({ fps, latency, handsCount, confidence, topSeal, jutsu, mpStatus, camActive, stable }) {
    const sc = STATUS_COLOR[mpStatus] || STATUS_COLOR['Idle'];

    return (
        <div className="glass-card rounded-2xl overflow-hidden h-full flex flex-col">
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 mb-1">AI Status Panel</div>
                <div
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5"
                    style={{ backgroundColor: sc.bg, border: `1px solid ${sc.border}` }}
                >
                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: sc.dot }} />
                    <span className="text-[11px] font-medium" style={{ color: sc.dot }}>{mpStatus}</span>
                </div>
            </div>

            <div className="flex-1 px-4 py-3 overflow-y-auto flex flex-col gap-4">

                {/* Detection metrics */}
                <div>
                    <div className="text-[9px] font-semibold uppercase tracking-widest text-slate-600 mb-2">
                        Performance
                    </div>
                    <LiveRow label="FPS" value={fps || 0} color={fps >= 24 ? '#22c55e' : '#fbbf24'} mono />
                    <LiveRow label="Latency" value={`${latency || 0}ms`} color={latency < 50 ? '#22c55e' : '#fbbf24'} mono />
                    <LiveRow label="Hands" value={handsCount} color={handsCount > 0 ? '#38bdf8' : '#475569'} />
                    <LiveRow label="Camera" value={camActive ? 'Active' : 'Off'} color={camActive ? '#22c55e' : '#475569'} />
                    <LiveRow label="Model" value="float16" color="#475569" />
                </div>

                {/* Confidence */}
                <QualityBar value={confidence} />

                {/* Current seal */}
                <div>
                    <div className="text-[9px] font-semibold uppercase tracking-widest text-slate-600 mb-2">
                        Recognition
                    </div>
                    <AnimatePresence mode="popLayout">
                        {topSeal ? (
                            <motion.div
                                key={topSeal.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="glass rounded-xl p-3"
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-display font-bold text-white text-sm">{topSeal.name}</span>
                                    {stable && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                                </div>
                                <div className="font-jp text-[10px] text-brand-sky mb-1">{topSeal.japanese} · {topSeal.romaji}</div>
                                <div className="text-[10px] text-slate-500">{topSeal.element} · {topSeal.category}</div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="no-seal"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="text-[10px] text-slate-600 italic py-1"
                            >
                                No seal detected
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Active jutsu */}
                {jutsu && (
                    <div>
                        <div className="text-[9px] font-semibold uppercase tracking-widest text-slate-600 mb-2">
                            Active Jutsu
                        </div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="rounded-xl p-3 border"
                            style={{
                                backgroundColor: `${jutsu.color}12`,
                                borderColor: `${jutsu.color}30`,
                            }}
                        >
                            <div className="font-display font-bold text-white text-xs leading-tight mb-1">{jutsu.name}</div>
                            <div className="font-jp text-[10px]" style={{ color: jutsu.color }}>{jutsu.nameJp}</div>
                        </motion.div>
                    </div>
                )}

                {/* Tracking quality */}
                <div>
                    <div className="text-[9px] font-semibold uppercase tracking-widest text-slate-600 mb-2">
                        Tracking Quality
                    </div>
                    <div className="text-[10px] text-slate-400 leading-relaxed">
                        {!camActive
                            ? 'Camera inactive'
                            : handsCount === 0
                                ? 'No hands in frame'
                                : handsCount === 1
                                    ? `Tracking 1 hand`
                                    : `Tracking both hands`
                        }
                    </div>
                    {stable && topSeal && (
                        <div className="mt-1 text-[10px] text-emerald-400">✓ Stable detection</div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 border-t border-white/5">
                <p className="text-[9px] text-slate-700 text-center">
                    MediaPipe HandLandmarker · GPU delegate
                </p>
            </div>
        </div>
    );
}

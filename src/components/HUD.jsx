import { motion, AnimatePresence } from 'framer-motion';

export default function HUD({ fps, latency, confidence, handsDetected, sealName }) {
    return (
        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10" aria-label="HUD overlay">
            {/* Performance metrics */}
            <div className="flex gap-2 flex-wrap">
                <MetricBadge
                    label="FPS"
                    value={fps}
                    color={fps >= 24 ? 'emerald' : fps >= 15 ? 'yellow' : 'red'}
                />
                <MetricBadge label="MS" value={latency} color={latency < 50 ? 'emerald' : 'yellow'} />
                <MetricBadge label="HANDS" value={handsDetected} color={handsDetected > 0 ? 'blue' : 'slate'} />
            </div>

            {/* Confidence bar */}
            <AnimatePresence>
                {confidence > 0 && sealName && (
                    <motion.div
                        key="confidence"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="glass rounded-lg px-3 py-2 min-w-32"
                    >
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Confidence</span>
                            <span className="text-xs font-bold text-chakra-300">{confidence}%</span>
                        </div>
                        <div className="w-full h-1 bg-dark-700 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full rounded-full bg-gradient-to-r from-chakra-600 to-chakra-400"
                                initial={{ width: 0 }}
                                animate={{ width: `${confidence}%` }}
                                transition={{ type: 'spring', stiffness: 80 }}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function MetricBadge({ label, value, color }) {
    const colors = {
        emerald: 'text-emerald-400 border-emerald-700/40 bg-emerald-950/60',
        yellow: 'text-yellow-400 border-yellow-700/40 bg-yellow-950/60',
        red: 'text-red-400 border-red-700/40 bg-red-950/60',
        blue: 'text-chakra-400 border-chakra-700/40 bg-chakra-950/60',
        slate: 'text-slate-500 border-slate-700/40 bg-slate-950/60',
    };
    return (
        <div className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-mono font-medium ${colors[color]}`}>
            <span className="text-xs">{value}</span>
            <span className="opacity-60">{label}</span>
        </div>
    );
}

export default function CameraPreview({ videoRef, isActive }) {
    return (
        <div className="absolute bottom-6 right-6 z-20 w-[22%] max-w-[260px]">
            <div className="relative rounded-xl overflow-hidden glow-blue-sm border border-chakra-700/40 bg-dark-900">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ transform: 'scaleX(-1)', display: 'block', width: '100%' }}
                    className="rounded-xl aspect-video object-cover"
                />
                {/* Label */}
                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                    <span className="text-[9px] font-semibold text-white/70 uppercase tracking-wider">Input</span>
                </div>
            </div>
        </div>
    );
}

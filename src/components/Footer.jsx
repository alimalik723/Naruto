import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="relative z-10 border-t border-dark-700/60 mt-auto">
            <div className="max-w-7xl mx-auto px-4 py-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    {/* Brand */}
                    <div>
                        <div className="font-display font-bold text-white text-lg mb-2">Jutsu Vision AI</div>
                        <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
                            Real-time Naruto hand sign recognition powered by MediaPipe and TensorFlow.js.
                            A professional computer vision showcase.
                        </p>
                    </div>

                    {/* Navigation */}
                    <div>
                        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">Navigation</div>
                        <div className="flex flex-col gap-2">
                            <Link to="/" className="text-sm text-slate-400 hover:text-chakra-300 transition-colors">AI Recognition</Link>
                            <Link to="/library" className="text-sm text-slate-400 hover:text-chakra-300 transition-colors">Hand Sign Library</Link>
                        </div>
                    </div>

                    {/* Tech stack */}
                    <div>
                        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">Built With</div>
                        <div className="flex flex-wrap gap-1.5">
                            {['React', 'Vite', 'MediaPipe', 'TensorFlow.js', 'Framer Motion', 'Tailwind CSS'].map(t => (
                                <span key={t} className="text-[10px] px-2 py-0.5 rounded bg-dark-800 border border-dark-600 text-slate-400">
                                    {t}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="border-t border-dark-700/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-xs text-slate-600">
                        © 2024 Jutsu Vision AI · Naruto is owned by Masashi Kishimoto
                    </p>
                    <p className="text-xs text-slate-600">
                        All AI processing happens locally in your browser · No data is sent to any server
                    </p>
                </div>
            </div>
        </footer>
    );
}

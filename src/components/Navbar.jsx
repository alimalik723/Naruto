import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState } from 'react';

const NavLink = ({ to, children }) => {
    const { pathname } = useLocation();
    const isActive = pathname === to;
    return (
        <Link to={to}>
            <motion.span
                className={`relative text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${isActive
                    ? 'text-brand-sky bg-brand-blue/15'
                    : 'text-slate-400 hover:text-slate-200'
                    }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
            >
                {children}
                {isActive && (
                    <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-lg border border-brand-blue/30 bg-brand-blue/10"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                )}
            </motion.span>
        </Link>
    );
};

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-chakra-900/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="relative w-8 h-8">
                        <div className="absolute inset-0 rounded-full bg-chakra-500/20 group-hover:bg-chakra-500/40 transition-all" />
                        <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8 relative">
                            <circle cx="16" cy="16" r="14" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="3 2" />
                            <polygon points="16,4 19,13 28,13 21,19 24,28 16,22 8,28 11,19 4,13 13,13" fill="none" stroke="#60a5fa" strokeWidth="1.2" />
                            <circle cx="16" cy="16" r="3" fill="#3b82f6" />
                        </svg>
                    </div>
                    <div>
                        <div className="font-display font-bold text-sm leading-none text-white">Jutsu Vision</div>
                        <div className="text-[10px] text-chakra-400 leading-none mt-0.5">AI · NARUTO</div>
                    </div>
                </Link>

                {/* Desktop nav */}
                <div className="hidden md:flex items-center gap-1">
                    <NavLink to="/">Recognition</NavLink>
                    <NavLink to="/library">Library</NavLink>
                    <a
                        href="https://github.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-slate-400 hover:text-chakra-300 px-3 py-1.5 transition-colors"
                    >
                        GitHub ↗
                    </a>
                </div>

                {/* Status badge */}
                <div className="hidden md:flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-emerald-950/60 border border-emerald-700/40 rounded-full px-3 py-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-xs text-emerald-400 font-medium">AI Active</span>
                    </div>
                </div>

                {/* Mobile hamburger */}
                <button
                    className="md:hidden p-2 text-slate-400 hover:text-white transition-colors"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle menu"
                >
                    <svg className="w-5 h-5" fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
                        {menuOpen
                            ? <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
                            : <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
                        }
                    </svg>
                </button>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="md:hidden glass-strong border-t border-chakra-900/50 px-4 py-3 flex flex-col gap-2"
                >
                    <Link to="/" onClick={() => setMenuOpen(false)} className="text-sm text-slate-300 hover:text-chakra-300 py-2">Recognition</Link>
                    <Link to="/library" onClick={() => setMenuOpen(false)} className="text-sm text-slate-300 hover:text-chakra-300 py-2">Library</Link>
                    <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-300 hover:text-chakra-300 py-2">GitHub ↗</a>
                </motion.div>
            )}
        </nav>
    );
}

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HAND_SIGNS, ELEMENTS, CATEGORIES, ELEMENT_COLORS } from '../data/handSigns';
import SealDetailModal from '../components/SealDetailModal';

// Which image sheet each seal comes from and its approximate position
// basic_12.png = 4 cols × 3 rows grid
// jutsu_special.png = 4 cols × 2 rows grid
const SEAL_IMAGE_MAP = {
    rat: { sheet: '/seals/basic_12.png', label: '子' },
    ox: { sheet: '/seals/basic_12.png', label: '丑' },
    tiger: { sheet: '/seals/basic_12.png', label: '寅' },
    rabbit: { sheet: '/seals/basic_12.png', label: '卯' },
    dragon: { sheet: '/seals/basic_12.png', label: '辰' },
    snake: { sheet: '/seals/basic_12.png', label: '巳' },
    horse: { sheet: '/seals/basic_12.png', label: '午' },
    ram: { sheet: '/seals/basic_12.png', label: '未' },
    monkey: { sheet: '/seals/basic_12.png', label: '申' },
    bird: { sheet: '/seals/basic_12.png', label: '酉' },
    dog: { sheet: '/seals/basic_12.png', label: '戌' },
    boar: { sheet: '/seals/basic_12.png', label: '亥' },
    shadow_clone: { sheet: '/seals/jutsu_special.png', label: '影' },
    fireball: { sheet: '/seals/jutsu_special.png', label: '火' },
    chidori: { sheet: '/seals/jutsu_special.png', label: '千' },
    summoning: { sheet: '/seals/jutsu_special.png', label: '寄' },
    water_dragon: { sheet: '/seals/jutsu_special.png', label: '龍' },
    rasengan: { sheet: '/seals/jutsu_special.png', label: '螺' },
    medical_ninjutsu: { sheet: '/seals/jutsu_special.png', label: '医' },
};

const DIFFICULTY_LABELS = ['', 'Beginner', 'Easy', 'Medium', 'Hard', 'Master'];

export default function LibraryPage() {
    const [search, setSearch] = useState('');
    const [filterEl, setFilterEl] = useState('');
    const [filterCat, setFilterCat] = useState('');
    const [filterDiff, setFilterDiff] = useState('');
    const [selected, setSelected] = useState(null);

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return HAND_SIGNS.filter(s => {
            const matchQ = !q || s.name.toLowerCase().includes(q) || s.romaji.toLowerCase().includes(q) || s.element.toLowerCase().includes(q);
            const matchEl = !filterEl || s.element === filterEl;
            const matchCat = !filterCat || s.category === filterCat;
            const matchD = !filterDiff || s.difficulty === Number(filterDiff);
            return matchQ && matchEl && matchCat && matchD;
        });
    }, [search, filterEl, filterCat, filterDiff]);

    const hasFilter = search || filterEl || filterCat || filterDiff;

    return (
        <main className="min-h-screen bg-dark-950 pt-16">
            {/* Ambient glow */}
            <div className="fixed top-0 right-0 w-[600px] h-[400px] bg-brand-blue/5 blur-[160px] pointer-events-none" />

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10">
                {/* ── Header ─────────────────────────────────────────────────────── */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 border border-brand-blue/20 bg-brand-blue/8 rounded-full px-4 py-1.5 mb-4">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-sky" />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-sky">Encyclopedia</span>
                    </div>
                    <h1 className="font-display font-bold text-4xl md:text-5xl text-white tracking-tight mb-3">
                        Hand Sign <span className="text-brand-sky">Library</span>
                    </h1>
                    <p className="text-slate-400 text-sm max-w-md mx-auto">
                        Every Naruto hand seal across the original series, Shippuden, and Boruto — with visual references.
                    </p>
                </div>

                {/* ── Search & Filters ────────────────────────────────────────────── */}
                <div className="glass-card rounded-2xl p-4 mb-8">
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Search */}
                        <div className="relative flex-1">
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                            </svg>
                            <input
                                id="library-search"
                                type="text"
                                placeholder="Search seals, elements, techniques…"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full bg-dark-900 border border-white/8 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-slate-700 focus:outline-none focus:border-brand-blue/50 transition-colors"
                            />
                        </div>

                        <SelectFilter id="filter-element" value={filterEl} onChange={setFilterEl}
                            placeholder="All Elements" options={ELEMENTS} />
                        <SelectFilter id="filter-category" value={filterCat} onChange={setFilterCat}
                            placeholder="All Categories" options={CATEGORIES} />
                        <SelectFilter id="filter-difficulty" value={filterDiff} onChange={setFilterDiff}
                            placeholder="All Levels"
                            options={[1, 2, 3, 4, 5].map(d => ({ value: d, label: DIFFICULTY_LABELS[d] }))}
                        />
                    </div>

                    <div className="flex items-center justify-between mt-3">
                        <span className="text-[11px] text-slate-600">
                            {filtered.length} seal{filtered.length !== 1 ? 's' : ''} found
                        </span>
                        {hasFilter && (
                            <button
                                onClick={() => { setSearch(''); setFilterEl(''); setFilterCat(''); setFilterDiff(''); }}
                                className="text-[11px] text-slate-600 hover:text-brand-sky transition-colors"
                            >
                                Clear ×
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Grid ─────────────────────────────────────────────────────────── */}
                <motion.div
                    layout
                    className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
                >
                    <AnimatePresence>
                        {filtered.map((seal, i) => (
                            <SealCard
                                key={seal.id}
                                seal={seal}
                                index={i}
                                imageInfo={SEAL_IMAGE_MAP[seal.id]}
                                onClick={() => setSelected(seal)}
                            />
                        ))}
                    </AnimatePresence>
                </motion.div>

                {filtered.length === 0 && (
                    <div className="text-center py-20">
                        <div className="text-3xl mb-3 opacity-30">🤙</div>
                        <div className="text-sm text-slate-600">No seals match your search</div>
                    </div>
                )}
            </div>

            <AnimatePresence>
                {selected && (
                    <SealDetailModal seal={selected} onClose={() => setSelected(null)} />
                )}
            </AnimatePresence>
        </main>
    );
}

// ─── Seal Card ─────────────────────────────────────────────────────────────

function SealCard({ seal, index, imageInfo, onClick }) {
    const color = ELEMENT_COLORS[seal.element] || '#38bdf8';
    const hasImage = !!imageInfo;

    return (
        <motion.button
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ delay: index * 0.025, duration: 0.3 }}
            whileHover={{ y: -4 }}
            onClick={onClick}
            className="seal-card group relative glass-card rounded-2xl overflow-hidden text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-blue/60 border border-transparent transition-all duration-300 hover:border-white/10"
            style={{ '--seal-color': color }}
            id={`seal-${seal.id}`}
            aria-label={`${seal.name} hand sign`}
        >
            {/* Hover glow (top border only) */}
            <div
                className="absolute top-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: `linear-gradient(90deg, transparent, ${color}60, transparent)` }}
            />

            {/* ── Image area (≈80% of card height) ─────────────────────────── */}
            <div
                className="relative overflow-hidden"
                style={{ aspectRatio: '1/1', background: '#080e1a' }}
            >
                {hasImage ? (
                    <img
                        src={imageInfo.sheet}
                        alt={seal.name}
                        className="w-full h-full object-cover seal-card-img opacity-90 group-hover:opacity-100 transition-opacity"
                        loading="lazy"
                        style={{ imageRendering: 'crisp-edges' }}
                    />
                ) : (
                    /* Fallback: large Japanese character */
                    <div
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ background: `radial-gradient(ellipse at center, ${color}12 0%, transparent 70%)` }}
                    >
                        <span
                            className="font-jp font-bold select-none"
                            style={{
                                fontSize: 'clamp(2.5rem, 8vw, 4rem)',
                                color: `${color}70`,
                                textShadow: `0 0 40px ${color}30`,
                            }}
                        >
                            {seal.japanese}
                        </span>
                    </div>
                )}

                {/* Element badge over image */}
                <div className="absolute top-2 right-2">
                    <span
                        className="text-[9px] font-bold px-1.5 py-0.5 rounded-full backdrop-blur-sm"
                        style={{
                            backgroundColor: `${color}25`,
                            color,
                            border: `1px solid ${color}40`,
                        }}
                    >
                        {seal.element}
                    </span>
                </div>
            </div>

            {/* ── Info area ─────────────────────────────────────────────────── */}
            <div className="p-3">
                <div className="font-display font-bold text-white text-sm leading-tight mb-0.5 truncate">
                    {seal.name}
                </div>
                <div className="text-[10px] text-slate-500 italic mb-1.5 truncate">
                    {seal.japanese} · {seal.romaji}
                </div>
                {/* Stars */}
                <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(s => (
                        <div
                            key={s}
                            className="h-0.5 flex-1 rounded-full transition-all"
                            style={{
                                backgroundColor: s <= seal.difficulty
                                    ? `${color}80`
                                    : 'rgba(255,255,255,0.07)',
                            }}
                        />
                    ))}
                </div>
                <div className="text-[9px] text-slate-600 mt-1">{DIFFICULTY_LABELS[seal.difficulty]}</div>
            </div>
        </motion.button>
    );
}

// ─── Filter Select ─────────────────────────────────────────────────────────

function SelectFilter({ id, value, onChange, placeholder, options }) {
    return (
        <select
            id={id}
            value={value}
            onChange={e => onChange(e.target.value)}
            className="bg-dark-900 border border-white/8 rounded-xl px-3 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-brand-blue/50 transition-colors min-w-0"
            aria-label={placeholder}
        >
            <option value="">{placeholder}</option>
            {options.map(o => {
                const val = typeof o === 'object' ? o.value : o;
                const lbl = typeof o === 'object' ? o.label : o;
                return <option key={val} value={val}>{lbl}</option>;
            })}
        </select>
    );
}

/**
 * Jutsu visual effects — all canvas-based particle / overlay systems
 * Used by MainOutputCanvas when a jutsu is activated
 */

// ─── Shared utilities ──────────────────────────────────────────────────────

function rand(min, max) { return Math.random() * (max - min) + min; }

// ─── Fire Effect ──────────────────────────────────────────────────────────

export class FireEffect {
    constructor(w, h) {
        this.w = w; this.h = h;
        this.particles = [];
        this.time = 0;
    }
    reset() { this.particles = []; this.time = 0; }
    update(ctx) {
        this.time++;
        // Emit particles from bottom center
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x: this.w / 2 + rand(-80, 80),
                y: this.h * 0.75,
                vx: rand(-1.5, 1.5),
                vy: rand(-6, -2),
                life: 1,
                decay: rand(0.015, 0.03),
                size: rand(10, 40),
                hue: rand(0, 40),
            });
        }
        ctx.save();
        this.particles = this.particles.filter(p => {
            p.x += p.vx + Math.sin(this.time * 0.05) * 0.5;
            p.y += p.vy;
            p.vy *= 0.98;
            p.vx *= 0.99;
            p.life -= p.decay;
            p.size *= 0.98;

            if (p.life <= 0) return false;

            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            grad.addColorStop(0, `hsla(${p.hue}, 100%, 75%, ${p.life * 0.9})`);
            grad.addColorStop(0.4, `hsla(${p.hue + 15}, 100%, 55%, ${p.life * 0.6})`);
            grad.addColorStop(1, `hsla(${p.hue + 30}, 100%, 35%, 0)`);
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.globalCompositeOperation = 'lighter';
            ctx.fill();
            return true;
        });
        ctx.restore();
    }
}

// ─── Lightning Effect ─────────────────────────────────────────────────────

function drawBolt(ctx, x1, y1, x2, y2, depth = 0) {
    if (depth > 4) return;
    const mx = (x1 + x2) / 2 + rand(-30, 30) * (1 - depth * 0.2);
    const my = (y1 + y2) / 2 + rand(-20, 20) * (1 - depth * 0.2);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(mx, my);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (depth < 3) {
        drawBolt(ctx, x1, y1, mx, my, depth + 1);
        drawBolt(ctx, mx, my, x2, y2, depth + 1);
    }
}

export class LightningEffect {
    constructor(w, h) { this.w = w; this.h = h; this.time = 0; this.sparks = []; }
    reset() { this.time = 0; this.sparks = []; }
    update(ctx) {
        this.time++;
        // Emit small spark particles
        for (let i = 0; i < 3; i++) {
            this.sparks.push({
                x: rand(this.w * 0.2, this.w * 0.8),
                y: rand(0, this.h),
                vx: rand(-3, 3), vy: rand(-3, 3),
                life: 1, size: rand(2, 5),
            });
        }

        if (this.time % 3 !== 0) {
            // Still draw sparks on off frames
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            this.sparks = this.sparks.filter(s => {
                s.x += s.vx; s.y += s.vy; s.life -= 0.08;
                if (s.life <= 0) return false;
                ctx.beginPath(); ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(103,232,249,${s.life * 0.8})`; // cyan-300
                ctx.fill();
                return true;
            });
            ctx.restore();
            return;
        }

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
            const alpha = rand(0.4, 0.95);
            // Cycle between electric blue and cyan (no purple)
            const colors = ['34,211,238', '56,189,248', '147,219,254', '103,232,249'];
            ctx.strokeStyle = `rgba(${colors[i % colors.length]}, ${alpha})`;
            ctx.lineWidth = rand(1, 2.5);
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = 12;
            const startX = rand(this.w * 0.15, this.w * 0.85);
            drawBolt(ctx, startX, 0, startX + rand(-60, 60), this.h);
        }
        // Centre hand glow
        const cx = this.w / 2;
        const cy = this.h * 0.6;
        const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, 120);
        gr.addColorStop(0, `rgba(56,189,248,${0.2 + 0.1 * Math.sin(this.time * 0.2)})`);
        gr.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(cx, cy, 120, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Update sparks
        this.sparks = this.sparks.filter(s => {
            s.x += s.vx; s.y += s.vy; s.life -= 0.08;
            return s.life > 0;
        });
    }
}


// ─── Clone Effect ─────────────────────────────────────────────────────────

export class CloneEffect {
    constructor(w, h) { this.w = w; this.h = h; this.time = 0; }
    reset() { this.time = 0; }
    update(ctx, videoEl) {
        this.time++;
        if (!videoEl) return;
        ctx.save();

        // Draw ghost clones offset left and right
        const offsets = [-this.w * 0.15, -this.w * 0.3, this.w * 0.15, this.w * 0.3];
        const pulse = 0.2 + 0.1 * Math.sin(this.time * 0.05);

        offsets.forEach((offsetX, i) => {
            ctx.globalAlpha = pulse - i * 0.03;
            ctx.filter = 'hue-rotate(180deg) saturate(2) brightness(1.5)';
            ctx.drawImage(videoEl, offsetX, 0, this.w, this.h);
        });

        // Blue aura glow
        ctx.globalAlpha = 0.15 + 0.05 * Math.sin(this.time * 0.08);
        ctx.filter = 'none';
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(0, 0, this.w, this.h);

        ctx.restore();
    }
}

// ─── Water Effect ─────────────────────────────────────────────────────────

export class WaterEffect {
    constructor(w, h) { this.w = w; this.h = h; this.time = 0; this.drops = []; }
    reset() { this.drops = []; this.time = 0; }
    update(ctx) {
        this.time++;
        for (let i = 0; i < 3; i++) {
            this.drops.push({
                x: rand(0, this.w), y: -20,
                vx: rand(-1, 1), vy: rand(2, 5),
                r: rand(5, 20), life: 1,
            });
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Wave overlay
        ctx.strokeStyle = `rgba(56, 189, 248, 0.4)`;
        ctx.lineWidth = 2;
        for (let wave = 0; wave < 3; wave++) {
            ctx.beginPath();
            for (let x = 0; x <= this.w; x += 10) {
                const y = this.h * 0.5 + Math.sin((x * 0.02) + this.time * 0.05 + wave * 2) * 30 + wave * 15;
                wave === 0 && x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        this.drops = this.drops.filter(d => {
            d.x += d.vx; d.y += d.vy; d.life -= 0.02;
            if (d.life <= 0) return false;
            const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
            g.addColorStop(0, `rgba(56,189,248,${d.life * 0.8})`);
            g.addColorStop(1, 'rgba(56,189,248,0)');
            ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
            ctx.fillStyle = g; ctx.fill();
            return true;
        });
        ctx.restore();
    }
}

// ─── Wind Effect ──────────────────────────────────────────────────────────

export class WindEffect {
    constructor(w, h) { this.w = w; this.h = h; this.leaves = []; this.time = 0; }
    reset() { this.leaves = []; this.time = 0; }
    update(ctx) {
        this.time++;
        if (Math.random() < 0.3) {
            this.leaves.push({
                x: rand(0, this.w), y: rand(0, this.h * 0.5),
                vx: rand(2, 6), vy: rand(-1, 1),
                r: rand(4, 10), life: 1, angle: rand(0, Math.PI * 2),
            });
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        this.leaves = this.leaves.filter(l => {
            l.x += l.vx + Math.sin(l.angle) * 0.5;
            l.y += l.vy + Math.cos(this.time * 0.02) * 1;
            l.angle += 0.05;
            l.life -= 0.008;
            if (l.life <= 0 || l.x > this.w) return false;
            ctx.save();
            ctx.translate(l.x, l.y);
            ctx.rotate(l.angle);
            ctx.fillStyle = `rgba(74, 222, 128, ${l.life * 0.8})`;
            ctx.beginPath();
            ctx.ellipse(0, 0, l.r * 1.5, l.r * 0.6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return true;
        });
        ctx.restore();
    }
}

// ─── Rasengan Effect ──────────────────────────────────────────────────────

export class RasensganEffect {
    constructor(w, h) { this.w = w; this.h = h; this.time = 0; }
    reset() { this.time = 0; }
    update(ctx) {
        this.time++;
        const cx = this.w / 2;
        const cy = this.h / 2;
        const pulse = 1 + 0.05 * Math.sin(this.time * 0.1);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Core
        const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 80 * pulse);
        core.addColorStop(0, 'rgba(147,197,253,0.9)');
        core.addColorStop(0.4, 'rgba(59,130,246,0.6)');
        core.addColorStop(1, 'rgba(59,130, 246,0)');
        ctx.beginPath(); ctx.arc(cx, cy, 100 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = core; ctx.fill();
        // Rotating rings
        for (let ring = 0; ring < 3; ring++) {
            const angle = this.time * (0.06 + ring * 0.02) + ring * (Math.PI * 2 / 3);
            const r = (60 + ring * 30) * pulse;
            for (let dot = 0; dot < 8; dot++) {
                const a = angle + dot * (Math.PI * 2 / 8);
                const dx = cx + Math.cos(a) * r;
                const dy = cy + Math.sin(a) * r;
                ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(147,197,253,${0.8 - ring * 0.2})`;
                ctx.fill();
            }
        }
        ctx.restore();
    }
}

// ─── Smoke Effect ─────────────────────────────────────────────────────────

export class SmokeEffect {
    constructor(w, h) { this.w = w; this.h = h; this.puffs = []; this.time = 0; }
    reset() { this.puffs = []; this.time = 0; }
    update(ctx) {
        this.time++;
        if (this.time < 20) {
            for (let i = 0; i < 5; i++) {
                this.puffs.push({
                    x: this.w / 2 + rand(-50, 50),
                    y: this.h * 0.6 + rand(-30, 30),
                    r: rand(20, 40), life: 1,
                    vx: rand(-1.5, 1.5), vy: rand(-2, -0.5),
                });
            }
        }
        ctx.save();
        this.puffs = this.puffs.filter(p => {
            p.x += p.vx; p.y += p.vy; p.r += 1.5; p.life -= 0.015;
            if (p.life <= 0) return false;
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            g.addColorStop(0, `rgba(200,200,220,${p.life * 0.5})`);
            g.addColorStop(1, 'rgba(200,200,220,0)');
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = g; ctx.fill();
            return true;
        });
        ctx.restore();
    }
}

// ─── Healing Effect ───────────────────────────────────────────────────────

export class HealingEffect {
    constructor(w, h) { this.w = w; this.h = h; this.particles = []; this.time = 0; }
    reset() { this.particles = []; this.time = 0; }
    update(ctx) {
        this.time++;
        for (let i = 0; i < 3; i++) {
            this.particles.push({
                x: this.w / 2 + rand(-100, 100),
                y: this.h * 0.7 + rand(-20, 20),
                vy: rand(-3, -1), life: 1,
                size: rand(3, 8),
            });
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Green aura pulse
        const aura = ctx.createRadialGradient(this.w / 2, this.h / 2, 0, this.w / 2, this.h / 2, 200);
        const alpha = 0.05 + 0.03 * Math.sin(this.time * 0.1);
        aura.addColorStop(0, `rgba(74,222,128,${alpha})`);
        aura.addColorStop(1, 'rgba(74,222,128,0)');
        ctx.fillStyle = aura; ctx.fillRect(0, 0, this.w, this.h);

        this.particles = this.particles.filter(p => {
            p.y += p.vy; p.life -= 0.02;
            if (p.life <= 0) return false;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(74,222,128,${p.life})`;
            ctx.fill();
            return true;
        });
        ctx.restore();
    }
}

// ─── Chakra Effect ────────────────────────────────────────────────────────

export class ChakraEffect {
    constructor(w, h) { this.w = w; this.h = h; this.particles = []; this.time = 0; }
    reset() { this.particles = []; this.time = 0; }
    update(ctx) {
        this.time++;
        for (let i = 0; i < 4; i++) {
            const a = rand(0, Math.PI * 2);
            const r = rand(50, 180);
            this.particles.push({
                x: this.w / 2 + Math.cos(a) * r,
                y: this.h / 2 + Math.sin(a) * r,
                vx: (this.w / 2 - (this.w / 2 + Math.cos(a) * r)) * 0.03,
                vy: (this.h / 2 - (this.h / 2 + Math.sin(a) * r)) * 0.03,
                life: 1, size: rand(2, 6),
            });
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        this.particles = this.particles.filter(p => {
            p.x += p.vx; p.y += p.vy; p.life -= 0.025;
            if (p.life <= 0) return false;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(59,130,246,${p.life * 0.8})`;
            ctx.fill();
            return true;
        });
        ctx.restore();
    }
}

// ─── Effect Factory ───────────────────────────────────────────────────────

export function createEffect(type, w, h) {
    switch (type) {
        case 'fire': case 'fire_multi': case 'fire_small': return new FireEffect(w, h);
        case 'lightning': case 'lightning_small': return new LightningEffect(w, h);
        case 'clone': case 'multiclone': return new CloneEffect(w, h);
        case 'water': case 'water_small': return new WaterEffect(w, h);
        case 'wind': return new WindEffect(w, h);
        case 'rasengan': return new RasensganEffect(w, h);
        case 'smoke': case 'dark_smoke': return new SmokeEffect(w, h);
        case 'healing': return new HealingEffect(w, h);
        default: return new ChakraEffect(w, h);
    }
}

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { projects } from '../services/api';
import toast from 'react-hot-toast';
import {
    Sparkles, Globe, Cpu, Smartphone, Shield, Link2, Wifi,
    ChevronRight, Check
} from 'lucide-react';

/* ─── config ─── */
const DOMAINS = [
    { label: 'Web Development', icon: Globe, grad: 'linear-gradient(135deg,#3b82f6,#06b6d4)', shadow: 'rgba(59,130,246,0.45)' },
    { label: 'Machine Learning', icon: Cpu, grad: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', shadow: 'rgba(139,92,246,0.45)' },
    { label: 'App Development', icon: Smartphone, grad: 'linear-gradient(135deg,#22c55e,#10b981)', shadow: 'rgba(34,197,94,0.40)' },
    { label: 'Cyber Security', icon: Shield, grad: 'linear-gradient(135deg,#ef4444,#f97316)', shadow: 'rgba(239,68,68,0.40)' },
    { label: 'Blockchain', icon: Link2, grad: 'linear-gradient(135deg,#f59e0b,#eab308)', shadow: 'rgba(245,158,11,0.40)' },
    { label: 'IoT', icon: Wifi, grad: 'linear-gradient(135deg,#14b8a6,#06b6d4)', shadow: 'rgba(20,184,166,0.40)' },
];
const DIFFICULTIES = [
    { label: 'Beginner', dot: 'bg-green-400', desc: 'Easy to build' },
    { label: 'Intermediate', dot: 'bg-yellow-400', desc: 'Some experience' },
    { label: 'Advanced', dot: 'bg-red-400', desc: 'Expert level' },
];
const LANGUAGES = [
    { label: 'Python', emoji: '🐍' },
    { label: 'JavaScript', emoji: '⚡' },
    { label: 'Java', emoji: '☕' },
    { label: 'C++', emoji: '⚙️' },
    { label: 'Go', emoji: '🐹' },
    { label: 'Rust', emoji: '🦀' },
];

/* ─── helper ─── */
function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r},${g},${b}`;
}

/* ─── Particle canvas background ─── */
const COLORS = ['#818cf8', '#a78bfa', '#22d3ee', '#c084fc', '#38bdf8', '#f472b6'];
const N = 110;
const DIST = 150;

function makeParticles(w, h) {
    return Array.from({ length: N }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        r: Math.random() * 2.2 + 1.4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
}

const ParticleBackground = () => {
    const canvasRef = useRef(null);
    const pts = useRef([]);
    const mouse = useRef({ x: -9999, y: -9999 });
    const raf = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            pts.current = makeParticles(canvas.width, canvas.height);
        };
        resize();
        window.addEventListener('resize', resize);

        const onMove = (e) => { mouse.current = { x: e.clientX, y: e.clientY }; };
        window.addEventListener('mousemove', onMove);

        let frameCount = 0;
        const tick = () => {
            const W = canvas.width, H = canvas.height;
            frameCount++;

            // Semi-transparent fill → motion trail
            ctx.fillStyle = 'rgba(4, 4, 14, 0.20)';
            ctx.fillRect(0, 0, W, H);

            const arr = pts.current;
            const mx = mouse.current.x, my = mouse.current.y;

            for (let i = 0; i < arr.length; i++) {
                const p = arr[i];

                // Mouse repulsion
                const dx = p.x - mx, dy = p.y - my;
                const d2 = dx * dx + dy * dy;
                if (d2 < 130 * 130 && d2 > 0) {
                    const d = Math.sqrt(d2);
                    const f = ((130 - d) / 130) * 0.5;
                    p.vx += (dx / d) * f;
                    p.vy += (dy / d) * f;
                }

                // Velocity damping + cap
                p.vx *= 0.995;
                p.vy *= 0.995;
                const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
                if (spd > 2.8) { p.vx = p.vx / spd * 2.8; p.vy = p.vy / spd * 2.8; }

                p.x += p.vx;
                p.y += p.vy;

                // Wrap edges
                if (p.x < 0) p.x = W;
                if (p.x > W) p.x = 0;
                if (p.y < 0) p.y = H;
                if (p.y > H) p.y = 0;

                // Connecting lines
                for (let j = i + 1; j < arr.length; j++) {
                    const q = arr[j];
                    const ex = p.x - q.x, ey = p.y - q.y;
                    const ed = Math.sqrt(ex * ex + ey * ey);
                    if (ed < DIST) {
                        const alpha = (1 - ed / DIST) * 0.6;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(${hexToRgb(p.color)},${alpha})`;
                        ctx.lineWidth = (1 - ed / DIST) * 1.4;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }

                // Glow aura
                const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
                grd.addColorStop(0, p.color + 'cc');
                grd.addColorStop(1, p.color + '00');
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
                ctx.fillStyle = grd;
                ctx.fill();

                // Solid core
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();
            }

            raf.current = requestAnimationFrame(tick);
        };

        // Solid black first frame
        ctx.fillStyle = '#04040e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        tick();

        return () => {
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMove);
            cancelAnimationFrame(raf.current);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}
        />
    );
};

/* ─── Generating overlay ─── */
const GeneratingOverlay = () => (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(4,4,14,0.82)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
            <div style={{ position: 'relative', width: 80, height: 80 }}>
                {[0, 1, 2].map(i => (
                    <div key={i} style={{
                        position: 'absolute', inset: 0, borderRadius: '50%',
                        border: '2px solid rgba(129,140,248,0.4)',
                        animation: `pulseRing 2s ease-out ${i * 0.55}s infinite`,
                    }} />
                ))}
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Sparkles size={34} color="#818cf8" />
                </div>
            </div>
            <div style={{ textAlign: 'center' }}>
                <p style={{ color: 'white', fontWeight: 800, fontSize: 20, marginBottom: 6 }}>Crafting your project…</p>
                <p style={{ color: '#a78bfa', fontSize: 14 }}>AI is generating a unique idea just for you ✨</p>
            </div>
        </div>
        <style>{`
            @keyframes pulseRing {
                0%   { transform: scale(1);    opacity: 0.7; }
                100% { transform: scale(1.8);  opacity: 0;   }
            }
        `}</style>
    </div>
);

/* ─── Main ─── */
const Generator = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ domain: '', difficulty: 'Intermediate', language: 'Python' });

    useEffect(() => {
        const prev = document.body.style.background;
        document.body.style.background = '#04040e';
        return () => { document.body.style.background = prev; };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.domain) { toast.error('Please select a domain first'); return; }
        setLoading(true);
        try {
            const res = await projects.generate(formData);
            toast.success('Project Generated!');
            navigate(`/project/${res.data.id}`);
        } catch (error) {
            const status = error.response?.status;
            const detail = error.response?.data?.detail || 'Generation failed. Please try again.';
            if (status === 401) {
                toast.error('Session expired. Please log in again.');
                localStorage.removeItem('token');
                navigate('/auth');
            } else {
                toast.error(detail);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <ParticleBackground />
            {loading && <GeneratingOverlay />}

            {/* Page content — sits above canvas (z-index: 10+) */}
            <div style={{ position: 'relative', zIndex: 10, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 16px' }}>

                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 36, animation: 'fadeUp 0.5s ease both' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 999, padding: '6px 16px', marginBottom: 16 }}>
                        <Sparkles size={13} color="#818cf8" />
                        <span style={{ color: '#a5b4fc', fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>AI Project Generator</span>
                    </div>
                    <h1 style={{ color: 'white', fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 900, lineHeight: 1.1, margin: 0, marginBottom: 12 }}>
                        Build Something{' '}
                        <span style={{ background: 'linear-gradient(135deg,#818cf8,#c084fc,#f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Amazing</span>
                    </h1>
                    <p style={{ color: '#94a3b8', fontSize: 16, maxWidth: 440, margin: '0 auto' }}>
                        Pick your domain, difficulty, and language — AI does the rest.
                    </p>
                </div>

                {/* Glass card */}
                <div style={{
                    width: '100%', maxWidth: 660,
                    background: 'rgba(8,8,22,0.95)',
                    border: '1.5px solid rgba(255,255,255,0.18)',
                    borderRadius: 28,
                    backdropFilter: 'blur(32px)',
                    boxShadow: '0 0 80px rgba(99,102,241,0.25), 0 40px 80px rgba(0,0,0,0.7)',
                    overflow: 'hidden',
                    animation: 'fadeUp 0.6s 0.1s ease both',
                }}>
                    {/* Progress line */}
                    <div style={{ height: 2, background: 'rgba(255,255,255,0.05)' }}>
                        <div style={{ height: '100%', background: 'linear-gradient(90deg,#6366f1,#a855f7)', transition: 'width 0.6s ease', width: formData.domain ? '100%' : '25%' }} />
                    </div>

                    <form onSubmit={handleSubmit} style={{ padding: 36, display: 'flex', flexDirection: 'column', gap: 32 }}>

                        {/* Domain */}
                        <div>
                            <p style={{ color: '#818cf8', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>01 — Choose Domain</p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                                {DOMAINS.map(({ label, icon: Icon, grad, shadow }) => {
                                    const sel = formData.domain === label;
                                    return (
                                        <button
                                            key={label}
                                            type="button"
                                            onClick={() => setFormData(f => ({ ...f, domain: label }))}
                                            style={{
                                                position: 'relative',
                                                padding: '16px 12px',
                                                borderRadius: 16,
                                                border: sel ? `2px solid rgba(255,255,255,0.5)` : '2px solid rgba(255,255,255,0.14)',
                                                background: sel ? grad : 'rgba(255,255,255,0.09)',
                                                cursor: 'pointer',
                                                textAlign: 'left',
                                                transition: 'all 0.22s ease',
                                                boxShadow: sel ? `0 6px 28px ${shadow}, 0 0 0 1px rgba(255,255,255,0.1)` : 'none',
                                                transform: sel ? 'scale(1.04)' : 'scale(1)',
                                            }}
                                            onMouseEnter={e => { if (!sel) e.currentTarget.style.background = 'rgba(255,255,255,0.16)'; }}
                                            onMouseLeave={e => { if (!sel) e.currentTarget.style.background = 'rgba(255,255,255,0.09)'; }}
                                        >
                                            {sel && (
                                                <div style={{ position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: '50%', background: 'rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <Check size={11} color="white" />
                                                </div>
                                            )}
                                            <div style={{ width: 38, height: 38, borderRadius: 12, background: sel ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                                                <Icon size={19} color="white" />
                                            </div>
                                            <p style={{ color: 'white', fontSize: 12, fontWeight: 700, lineHeight: 1.3, margin: 0 }}>{label}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Difficulty */}
                        <div>
                            <p style={{ color: '#818cf8', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>02 — Difficulty Level</p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                                {DIFFICULTIES.map(({ label, dot, desc }) => {
                                    const sel = formData.difficulty === label;
                                    const dotColor = dot.includes('green') ? '#4ade80' : dot.includes('yellow') ? '#facc15' : '#f87171';
                                    return (
                                        <button
                                            key={label}
                                            type="button"
                                            onClick={() => setFormData(f => ({ ...f, difficulty: label }))}
                                            style={{
                                                padding: '16px 10px',
                                                borderRadius: 16,
                                                border: sel ? `2px solid ${dotColor}` : '2px solid rgba(255,255,255,0.14)',
                                                background: sel ? `rgba(${dot.includes('green') ? '74,222,128' : dot.includes('yellow') ? '250,204,21' : '248,113,113'},0.15)` : 'rgba(255,255,255,0.08)',
                                                cursor: 'pointer',
                                                textAlign: 'center',
                                                transition: 'all 0.2s ease',
                                                boxShadow: sel ? `0 4px 20px ${dotColor}44` : 'none',
                                            }}
                                            onMouseEnter={e => { if (!sel) e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; }}
                                            onMouseLeave={e => { if (!sel) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                                        >
                                            <div style={{
                                                width: 14, height: 14, borderRadius: '50%', margin: '0 auto 10px',
                                                background: dotColor,
                                                boxShadow: sel ? `0 0 10px ${dotColor}` : 'none',
                                                transform: sel ? 'scale(1.4)' : 'scale(1)',
                                                transition: 'all 0.2s ease',
                                            }} />
                                            <p style={{ color: 'white', fontSize: 13, fontWeight: 700, margin: '0 0 3px' }}>{label}</p>
                                            <p style={{ color: '#94a3b8', fontSize: 10, margin: 0 }}>{desc}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Language */}
                        <div>
                            <p style={{ color: '#818cf8', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>03 — Programming Language</p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
                                {LANGUAGES.map(({ label, emoji }) => {
                                    const sel = formData.language === label;
                                    return (
                                        <button
                                            key={label}
                                            type="button"
                                            onClick={() => setFormData(f => ({ ...f, language: label }))}
                                            style={{
                                                padding: '14px 6px',
                                                borderRadius: 14,
                                                border: sel ? '2px solid #818cf8' : '2px solid rgba(255,255,255,0.14)',
                                                background: sel ? 'rgba(99,102,241,0.35)' : 'rgba(255,255,255,0.09)',
                                                cursor: 'pointer',
                                                textAlign: 'center',
                                                transition: 'all 0.2s ease',
                                                boxShadow: sel ? '0 4px 18px rgba(99,102,241,0.4)' : 'none',
                                                transform: sel ? 'scale(1.06)' : 'scale(1)',
                                            }}
                                            onMouseEnter={e => { if (!sel) e.currentTarget.style.background = 'rgba(255,255,255,0.16)'; }}
                                            onMouseLeave={e => { if (!sel) e.currentTarget.style.background = 'rgba(255,255,255,0.09)'; }}
                                        >
                                            <div style={{ fontSize: 22, marginBottom: 5 }}>{emoji}</div>
                                            <p style={{ color: sel ? '#c7d2fe' : '#cbd5e1', fontSize: 10, fontWeight: 700, margin: 0 }}>{label}</p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Generate button */}
                        <button
                            type="submit"
                            disabled={loading || !formData.domain}
                            style={{
                                width: '100%',
                                padding: '18px 24px',
                                borderRadius: 18,
                                border: 'none',
                                background: formData.domain
                                    ? 'linear-gradient(135deg,#4f46e5,#7c3aed,#be185d)'
                                    : 'rgba(255,255,255,0.05)',
                                color: formData.domain ? 'white' : '#475569',
                                fontSize: 17,
                                fontWeight: 800,
                                cursor: formData.domain ? 'pointer' : 'not-allowed',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 10,
                                transition: 'all 0.3s ease',
                                boxShadow: formData.domain ? '0 8px 32px rgba(99,102,241,0.4), 0 0 0 1px rgba(255,255,255,0.05)' : 'none',
                                transform: formData.domain ? 'translateY(0)' : 'none',
                            }}
                            onMouseEnter={(e) => { if (formData.domain) e.currentTarget.style.transform = 'translateY(-2px)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
                        >
                            <Sparkles size={20} color={formData.domain ? '#fde68a' : '#475569'} />
                            Generate Magic ✨
                            {formData.domain && <ChevronRight size={20} />}
                        </button>
                    </form>
                </div>


            </div>

            <style>{`
                @keyframes fadeUp {
                    from { opacity:0; transform:translateY(20px); }
                    to   { opacity:1; transform:translateY(0);    }
                }
            `}</style>
        </>
    );
};

export default Generator;

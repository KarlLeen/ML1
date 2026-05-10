import React, { useState, useEffect, useRef, useMemo } from 'react';

// =============================================================================
// MACHINE LATTICE — Economic Simulation Infrastructure
// Complete multi-page operational website artifact
// =============================================================================

// ---------- Design tokens ----------
const C = {
  bg: '#0B0B0D',
  panel: '#101013',
  panel2: '#15151A',
  line: '#1F1F25',
  line2: '#2A2A33',
  ink: '#E6E5E0',
  ink2: '#A4A39C',
  ink3: '#6E6D67',
  orange: '#C2541C',
  orangeDim: '#7A3611',
  green: '#3C6E47',
  red: '#8B2E2E',
  blue: '#3A4A66',
};

const FONT_SANS = `'Neue Haas Grotesk', 'Söhne', 'Inter', system-ui, -apple-system, sans-serif`;
const FONT_SERIF = `'GT Sectra', 'Tiempos', 'Source Serif Pro', Georgia, serif`;
const FONT_MONO = `'Berkeley Mono', 'JetBrains Mono', 'IBM Plex Mono', ui-monospace, monospace`;

// ---------- Tiny utilities ----------
const cls = (...a) => a.filter(Boolean).join(' ');
const fmt = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const pad = (n, w = 2) => String(n).padStart(w, '0');

// Seeded pseudo-random for deterministic visuals
function seeded(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ---------- Global atmosphere: lattice grid + slow runtime tick ----------
function LatticeBackdrop() {
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        backgroundImage: `
          linear-gradient(to right, rgba(255,255,255,0.018) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255,255,255,0.018) 1px, transparent 1px),
          radial-gradient(ellipse at 70% 20%, rgba(194,84,28,0.05), transparent 55%),
          radial-gradient(ellipse at 10% 90%, rgba(58,74,102,0.06), transparent 60%)
        `,
        backgroundSize: '64px 64px, 64px 64px, 100% 100%, 100% 100%',
        zIndex: 0,
      }}
    />
  );
}

function GrainOverlay() {
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        opacity: 0.04,
        mixBlendMode: 'overlay',
        zIndex: 1,
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.6'/></svg>\")",
      }}
    />
  );
}

// =============================================================================
// HEADER + FOOTER
// =============================================================================

const NAV = [
  { id: 'home', label: 'Overview' },
  { id: 'product', label: 'Engine' },
  { id: 'ecosystems', label: 'Ecosystems' },
  { id: 'simulations', label: 'Simulations' },
  { id: 'research', label: 'Research' },
  { id: 'docs', label: 'Docs' },
  { id: 'contact', label: 'Contact' },
];

function MonoMark({ size = 22 }) {
  // Lattice mark: nested squares offset
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="2" y="2" width="20" height="20" stroke={C.ink} strokeWidth="1" />
      <rect x="6" y="6" width="12" height="12" stroke={C.ink2} strokeWidth="1" />
      <rect x="10" y="10" width="4" height="4" fill={C.orange} />
      <line x1="2" y1="12" x2="6" y2="12" stroke={C.ink2} strokeWidth="1" />
      <line x1="18" y1="12" x2="22" y2="12" stroke={C.ink2} strokeWidth="1" />
      <line x1="12" y1="2" x2="12" y2="6" stroke={C.ink2} strokeWidth="1" />
      <line x1="12" y1="18" x2="12" y2="22" stroke={C.ink2} strokeWidth="1" />
    </svg>
  );
}

function Header({ page, setPage, runtime, openLogin }) {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backdropFilter: 'blur(8px)',
        background: 'rgba(11,11,13,0.78)',
        borderBottom: `1px solid ${C.line}`,
        fontFamily: FONT_SANS,
      }}
    >
      <div className="ml-row" style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '14px 28px' }}>
        <button
          onClick={() => setPage('home')}
          style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', color: C.ink, cursor: 'pointer', padding: 0 }}
        >
          <MonoMark />
          <span style={{ letterSpacing: '0.02em', fontWeight: 500, fontSize: 14 }}>MACHINE LATTICE</span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, marginLeft: 6, letterSpacing: '0.06em' }}>
            v0.7.2 · MAINNET-SIM
          </span>
        </button>

        <nav style={{ display: 'flex', gap: 2, marginLeft: 12 }}>
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              style={{
                background: 'none',
                border: 'none',
                color: page === n.id ? C.ink : C.ink2,
                padding: '8px 12px',
                fontSize: 13,
                fontFamily: FONT_SANS,
                cursor: 'pointer',
                letterSpacing: '0.005em',
                position: 'relative',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = C.ink)}
              onMouseLeave={(e) => (e.currentTarget.style.color = page === n.id ? C.ink : C.ink2)}
            >
              {n.label}
              {page === n.id && (
                <span style={{ position: 'absolute', left: 12, right: 12, bottom: 2, height: 1, background: C.orange }} />
              )}
            </button>
          ))}
        </nav>

        <div style={{ flex: 1 }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONT_MONO, fontSize: 11, color: C.ink3 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: 1, background: C.green, boxShadow: `0 0 8px ${C.green}` }} />
            <span>RUNTIME {runtime.uptime}</span>
          </span>
          <span style={{ color: C.ink3 }}>{runtime.clock} UTC</span>
        </div>

        <button
          onClick={openLogin}
          style={{
            background: 'transparent',
            border: `1px solid ${C.line2}`,
            color: C.ink,
            padding: '7px 14px',
            fontSize: 12,
            fontFamily: FONT_SANS,
            cursor: 'pointer',
            letterSpacing: '0.01em',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = C.panel2; e.currentTarget.style.borderColor = C.ink3; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = C.line2; }}
        >
          Sign in
        </button>
        <button
          onClick={() => setPage('access')}
          style={{
            background: C.orange,
            border: `1px solid ${C.orange}`,
            color: '#0B0B0D',
            padding: '7px 14px',
            fontSize: 12,
            fontFamily: FONT_SANS,
            fontWeight: 600,
            cursor: 'pointer',
            letterSpacing: '0.01em',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#D86327'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = C.orange; }}
        >
          Request access
        </button>
      </div>
    </header>
  );
}

function Footer({ setPage }) {
  return (
    <footer style={{ borderTop: `1px solid ${C.line}`, marginTop: 64, fontFamily: FONT_SANS }}>
      <div style={{ padding: '40px 28px 24px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: 40 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <MonoMark size={20} />
            <span style={{ color: C.ink, letterSpacing: '0.02em', fontSize: 13 }}>MACHINE LATTICE</span>
          </div>
          <p style={{ color: C.ink2, fontSize: 13, lineHeight: 1.55, maxWidth: 320 }}>
            Economic simulation infrastructure for blockchain ecosystems. Model capital, governance, and incentive systems
            before they reach mainnet.
          </p>
          <p style={{ color: C.ink3, fontSize: 11, marginTop: 24, fontFamily: FONT_MONO }}>
            © 2026 Machine Lattice Systems, Inc. — Operating from Brooklyn, NY · Zürich, CH
          </p>
        </div>
        {[
          { h: 'Platform', items: ['Engine', 'Ecosystems', 'Simulations', 'Dashboard'] },
          { h: 'Research', items: ['Reports', 'Methodology', 'Whitepapers', 'Index'] },
          { h: 'Resources', items: ['Documentation', 'API reference', 'Status', 'Changelog'] },
          { h: 'Company', items: ['About', 'Careers', 'Press', 'Contact'] },
        ].map((col) => (
          <div key={col.h}>
            <div style={{ color: C.ink3, fontSize: 11, fontFamily: FONT_MONO, letterSpacing: '0.08em', marginBottom: 14 }}>
              {col.h.toUpperCase()}
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {col.items.map((it) => (
                <li key={it}>
                  <a style={{ color: C.ink2, fontSize: 13, textDecoration: 'none', cursor: 'pointer' }}
                     onMouseEnter={(e) => (e.target.style.color = C.ink)}
                     onMouseLeave={(e) => (e.target.style.color = C.ink2)}>
                    {it}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div style={{
        borderTop: `1px solid ${C.line}`, padding: '14px 28px', display: 'flex', justifyContent: 'space-between',
        fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.06em'
      }}>
        <span>NODE-A2 · LATTICE-RUNTIME-0.7.2</span>
        <span>SOC 2 TYPE II · ISO 27001 · SIM-INTEGRITY VERIFIED</span>
        <span>STATUS: ALL SYSTEMS NOMINAL</span>
      </div>
    </footer>
  );
}

// =============================================================================
// SHARED ATOMIC COMPONENTS
// =============================================================================

function SectionLabel({ index, children }) {
  return (
    <div style={{
      fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.14em',
      marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10,
    }}>
      {index && <span style={{ color: C.orange }}>{index}</span>}
      <span>{children}</span>
      <span style={{ flex: 1, height: 1, background: C.line, marginLeft: 12 }} />
    </div>
  );
}

function Panel({ children, title, meta, style, padded = true }) {
  return (
    <div style={{
      background: C.panel,
      border: `1px solid ${C.line}`,
      ...style,
    }}>
      {title && (
        <div style={{
          padding: '10px 14px',
          borderBottom: `1px solid ${C.line}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: FONT_MONO,
          fontSize: 10,
          color: C.ink3,
          letterSpacing: '0.1em',
        }}>
          <span>{title.toUpperCase()}</span>
          {meta && <span>{meta}</span>}
        </div>
      )}
      <div style={padded ? { padding: 14 } : {}}>{children}</div>
    </div>
  );
}

function Stat({ label, value, sub, accent }) {
  return (
    <div style={{ borderLeft: `2px solid ${accent || C.line2}`, paddingLeft: 14 }}>
      <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em' }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontFamily: FONT_SANS, fontSize: 28, color: C.ink, marginTop: 4, fontWeight: 400, letterSpacing: '-0.01em' }}>
        {value}
      </div>
      {sub && <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink2, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function Tag({ children, accent }) {
  return (
    <span style={{
      fontFamily: FONT_MONO,
      fontSize: 10,
      letterSpacing: '0.1em',
      color: accent || C.ink2,
      border: `1px solid ${accent ? accent : C.line2}`,
      padding: '2px 8px',
      textTransform: 'uppercase',
    }}>
      {children}
    </span>
  );
}

function Cta({ children, primary, onClick, small }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: primary ? C.orange : 'transparent',
        color: primary ? '#0B0B0D' : C.ink,
        border: `1px solid ${primary ? C.orange : C.line2}`,
        padding: small ? '7px 14px' : '11px 20px',
        fontFamily: FONT_SANS,
        fontSize: small ? 12 : 13,
        fontWeight: primary ? 600 : 400,
        cursor: 'pointer',
        letterSpacing: '0.005em',
        transition: 'all 120ms',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = primary ? '#D86327' : C.panel2;
        if (!primary) e.currentTarget.style.borderColor = C.ink3;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = primary ? C.orange : 'transparent';
        if (!primary) e.currentTarget.style.borderColor = C.line2;
      }}
    >
      {children}
    </button>
  );
}

// =============================================================================
// LIVE VISUALIZATIONS — CORE OF THE OPERATIONAL FEEL
// =============================================================================

// ---- 1. Capital flow topology (animated SVG) ----
function CapitalTopology({ height = 380, width = 720, tick }) {
  const nodes = useMemo(() => {
    const r = seeded(7);
    const list = [];
    const labels = ['ETH-MAIN', 'L2-BASE', 'L2-ARB', 'L2-OP', 'SOL-CORE', 'BERA', 'MONAD', 'HYPER', 'TREASURY-A', 'DAO-Σ', 'LAUNCH-V', 'LP-Δ'];
    for (let i = 0; i < 12; i++) {
      list.push({
        id: i,
        x: 60 + r() * (width - 120),
        y: 40 + r() * (height - 80),
        label: labels[i],
        size: 3 + r() * 5,
        kind: i < 4 ? 'L1' : i < 8 ? 'L2' : 'AGENT',
      });
    }
    return list;
  }, [width, height]);

  const edges = useMemo(() => {
    const r = seeded(13);
    const e = [];
    for (let i = 0; i < nodes.length; i++) {
      const k = 1 + Math.floor(r() * 2);
      for (let j = 0; j < k; j++) {
        const t = Math.floor(r() * nodes.length);
        if (t !== i) e.push({ s: i, t, w: 0.2 + r() * 0.8 });
      }
    }
    return e;
  }, [nodes]);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      <defs>
        <linearGradient id="flow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.orange} stopOpacity="0" />
          <stop offset="50%" stopColor={C.orange} stopOpacity="0.9" />
          <stop offset="100%" stopColor={C.orange} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="nodepulse">
          <stop offset="0%" stopColor={C.orange} stopOpacity="0.5" />
          <stop offset="100%" stopColor={C.orange} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Background grid */}
      {Array.from({ length: Math.floor(width / 40) }).map((_, i) => (
        <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={height} stroke={C.line} strokeWidth="0.5" />
      ))}
      {Array.from({ length: Math.floor(height / 40) }).map((_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 40} x2={width} y2={i * 40} stroke={C.line} strokeWidth="0.5" />
      ))}

      {/* Edges */}
      {edges.map((e, i) => {
        const a = nodes[e.s], b = nodes[e.t];
        return (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={C.line2} strokeWidth={e.w} opacity="0.55" />
        );
      })}

      {/* Animated flow particles along select edges */}
      {edges.slice(0, 8).map((e, i) => {
        const a = nodes[e.s], b = nodes[e.t];
        const t = ((tick + i * 13) % 100) / 100;
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t;
        return <circle key={`p${i}`} cx={x} cy={y} r="2" fill={C.orange} opacity="0.85" />;
      })}

      {/* Nodes */}
      {nodes.map((n) => {
        const pulse = (Math.sin((tick + n.id * 30) * 0.1) + 1) / 2;
        return (
          <g key={n.id}>
            {n.kind === 'L1' && (
              <circle cx={n.x} cy={n.y} r={n.size + 6 + pulse * 4} fill="url(#nodepulse)" opacity={0.3 + pulse * 0.3} />
            )}
            <rect x={n.x - n.size} y={n.y - n.size} width={n.size * 2} height={n.size * 2}
                  fill={n.kind === 'L1' ? C.orange : n.kind === 'L2' ? C.ink : C.ink3}
                  stroke={C.bg} strokeWidth="1" />
            <text x={n.x + n.size + 6} y={n.y + 3} fill={C.ink2}
                  fontFamily={FONT_MONO} fontSize="9" letterSpacing="0.05em">
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ---- 2. Heatmap ----
function Heatmap({ rows = 8, cols = 24, seed = 5 }) {
  const cells = useMemo(() => {
    const r = seeded(seed);
    const out = [];
    for (let y = 0; y < rows; y++) {
      const row = [];
      for (let x = 0; x < cols; x++) {
        // Cluster heat near a moving wave
        const wave = Math.sin((x / cols) * Math.PI * 2 + y * 0.4) * 0.5 + 0.5;
        const v = Math.max(0, Math.min(1, wave * 0.6 + r() * 0.5));
        row.push(v);
      }
      out.push(row);
    }
    return out;
  }, [rows, cols, seed]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 2 }}>
      {cells.flat().map((v, i) => {
        // burnt orange ramp
        const op = 0.06 + v * 0.92;
        return (
          <div key={i} style={{
            aspectRatio: '1',
            background: v > 0.7 ? `rgba(194,84,28,${op})` : v > 0.4 ? `rgba(180,90,40,${op * 0.8})` : `rgba(80,80,90,${op * 0.5})`,
            border: `1px solid rgba(255,255,255,0.02)`,
          }} />
        );
      })}
    </div>
  );
}

// ---- 3. Time-series chart (multi-line, no library) ----
function MultiLineChart({ series, height = 180, width = 600, showAxis = true, highlightLast = true }) {
  const max = Math.max(...series.flatMap(s => s.data));
  const min = Math.min(...series.flatMap(s => s.data));
  const N = series[0].data.length;
  const px = (i) => (i / (N - 1)) * (width - 40) + 30;
  const py = (v) => height - 24 - ((v - min) / (max - min || 1)) * (height - 36);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {/* gridlines */}
      {[0, 0.25, 0.5, 0.75, 1].map((p, i) => (
        <line key={i} x1={30} y1={12 + p * (height - 36)} x2={width - 10} y2={12 + p * (height - 36)}
              stroke={C.line} strokeWidth="0.5" strokeDasharray={i === 0 || i === 4 ? '0' : '2 4'} />
      ))}
      {/* y-axis ticks */}
      {showAxis && [0, 0.5, 1].map((p, i) => (
        <text key={i} x={4} y={height - 24 - p * (height - 36) + 3}
              fill={C.ink3} fontFamily={FONT_MONO} fontSize="9">
          {fmt(min + (max - min) * p, 0)}
        </text>
      ))}

      {series.map((s, si) => {
        const d = s.data.map((v, i) => `${i === 0 ? 'M' : 'L'}${px(i)},${py(v)}`).join(' ');
        const area = `M${px(0)},${height - 24} ${s.data.map((v, i) => `L${px(i)},${py(v)}`).join(' ')} L${px(N - 1)},${height - 24} Z`;
        return (
          <g key={si}>
            {s.fill && <path d={area} fill={s.color} opacity="0.08" />}
            <path d={d} fill="none" stroke={s.color} strokeWidth={s.width || 1.4} strokeLinejoin="round" />
            {highlightLast && (
              <circle cx={px(N - 1)} cy={py(s.data[N - 1])} r="2.5" fill={s.color} />
            )}
          </g>
        );
      })}

      {/* x-axis */}
      {showAxis && (
        <g>
          <line x1={30} y1={height - 24} x2={width - 10} y2={height - 24} stroke={C.line2} strokeWidth="0.5" />
          {['T-30', 'T-20', 'T-10', 'NOW'].map((t, i) => (
            <text key={t} x={30 + (i / 3) * (width - 40)} y={height - 8}
                  fill={C.ink3} fontFamily={FONT_MONO} fontSize="9" textAnchor={i === 3 ? 'end' : 'start'}>
              {t}
            </text>
          ))}
        </g>
      )}
    </svg>
  );
}

// ---- 4. Sparkline ----
function Spark({ data, color = C.ink, width = 80, height = 22 }) {
  const max = Math.max(...data), min = Math.min(...data);
  const px = (i) => (i / (data.length - 1)) * width;
  const py = (v) => height - ((v - min) / (max - min || 1)) * (height - 2) - 1;
  const d = data.map((v, i) => `${i === 0 ? 'M' : 'L'}${px(i)},${py(v)}`).join(' ');
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <path d={d} fill="none" stroke={color} strokeWidth="1.2" />
    </svg>
  );
}

// ---- 5. Bars ----
function HorizontalBars({ items }) {
  const max = Math.max(...items.map((i) => i.value));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 60px', gap: 12, alignItems: 'center' }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink2 }}>{it.label}</span>
          <div style={{ height: 14, background: C.panel2, position: 'relative', border: `1px solid ${C.line}` }}>
            <div style={{
              height: '100%',
              width: `${(it.value / max) * 100}%`,
              background: it.accent || C.orange,
              opacity: 0.85,
            }} />
          </div>
          <span style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink, textAlign: 'right' }}>
            {fmt(it.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

// =============================================================================
// HOMEPAGE
// =============================================================================

function Home({ setPage, tick }) {
  const series = useMemo(() => {
    const r = seeded(21);
    const a = [], b = [], c = [];
    let va = 100, vb = 80, vc = 60;
    for (let i = 0; i < 60; i++) {
      va += (r() - 0.45) * 8;
      vb += (r() - 0.5) * 6;
      vc += (r() - 0.4) * 4;
      a.push(va); b.push(vb); c.push(vc);
    }
    return [
      { data: a, color: C.orange, width: 1.5, fill: true },
      { data: b, color: C.ink, width: 1.2 },
      { data: c, color: C.ink3, width: 1 },
    ];
  }, []);

  const ticker = [
    ['ETH/L1', 'TVL-DRIFT', '+0.42%', 'green'],
    ['BASE', 'WALLET-RET', '67.3%', 'orange'],
    ['ARB', 'GOV-PART', '11.8%', 'ink'],
    ['SOL', 'LP-MIGR', '−2.1%', 'red'],
    ['OP', 'INC-EFF', '0.81', 'green'],
    ['BERA', 'POL-BIND', '52.4%', 'orange'],
    ['MONAD', 'PRE-LAUNCH', 'STAGED', 'ink'],
    ['HYPER', 'CAP-VEL', '1.34×', 'green'],
  ];

  return (
    <div>
      {/* Hero */}
      <section style={{ padding: '60px 28px 40px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel index="01">SYSTEMS OVERVIEW · ECONOMIC RUNTIME</SectionLabel>

          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 64, alignItems: 'start', marginTop: 24 }}>
            <div>
              <h1 style={{
                fontFamily: FONT_SANS,
                fontSize: 64,
                lineHeight: 1.02,
                letterSpacing: '-0.025em',
                color: C.ink,
                fontWeight: 400,
                margin: 0,
              }}>
                Simulate the economic<br />
                behavior of a system<br />
                <span style={{ color: C.ink3 }}>before</span> it reaches mainnet.
              </h1>

              <p style={{
                fontFamily: FONT_SERIF,
                fontSize: 18,
                lineHeight: 1.55,
                color: C.ink2,
                marginTop: 28,
                maxWidth: 560,
                fontStyle: 'italic',
              }}>
                Machine Lattice is the simulation infrastructure used by L1 ecosystems, treasury teams, and protocol founders
                to model capital flow, governance behavior, wallet populations, and incentive design under operational conditions —
                continuously, and at the resolution of the underlying chain.
              </p>

              <div style={{ display: 'flex', gap: 12, marginTop: 36 }}>
                <Cta primary onClick={() => setPage('access')}>Request operator access</Cta>
                <Cta onClick={() => setPage('product')}>Examine the engine →</Cta>
              </div>

              <div style={{ marginTop: 56, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
                <Stat label="Active sims" value="2,418" sub="across 14 ecosystems" accent={C.orange} />
                <Stat label="Wallet pop. modeled" value="84.2M" sub="behavioral cohorts" />
                <Stat label="Capital under sim." value="$41.7B" sub="treasury + LP + flows" />
                <Stat label="Forecast horizon" value="180d" sub="step-resolution: 1 epoch" />
              </div>
            </div>

            {/* Right: the operational console */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Panel title="LATTICE CONSOLE / SIM-A2-ARB-v0.7" meta={<span style={{ color: C.green }}>● LIVE</span>} padded={false}>
                <div style={{ background: C.bg, padding: 14 }}>
                  <CapitalTopology tick={tick} height={260} width={520} />
                </div>
                <div style={{ borderTop: `1px solid ${C.line}`, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.08em' }}>
                  <span>NODES 12 · EDGES 41 · PARTICLES 8</span>
                  <span>EPOCH {pad(Math.floor(tick / 4), 4)}</span>
                  <span>Δ-CAP +$2.4M / EPOCH</span>
                </div>
              </Panel>

              <Panel title="LIQUIDITY FORECAST · 60-EPOCH WINDOW" padded={false}>
                <div style={{ padding: 14 }}>
                  <MultiLineChart series={series} height={140} width={520} showAxis />
                </div>
              </Panel>
            </div>
          </div>
        </div>
      </section>

      {/* Ticker bar */}
      <section style={{
        background: C.panel,
        borderBottom: `1px solid ${C.line}`,
        overflow: 'hidden',
      }}>
        <div style={{ display: 'flex', padding: '10px 28px', gap: 36, fontFamily: FONT_MONO, fontSize: 11, alignItems: 'center' }}>
          <span style={{ color: C.ink3, letterSpacing: '0.1em' }}>ECOSYSTEM SIGNAL ▸</span>
          {ticker.map((t, i) => (
            <span key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ color: C.ink2 }}>{t[0]}</span>
              <span style={{ color: C.ink3 }}>{t[1]}</span>
              <span style={{ color: t[3] === 'green' ? '#7AB389' : t[3] === 'red' ? '#C57777' : t[3] === 'orange' ? C.orange : C.ink }}>
                {t[2]}
              </span>
            </span>
          ))}
        </div>
      </section>

      {/* Three pillars */}
      <section style={{ padding: '80px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel index="02">CAPABILITY SURFACE</SectionLabel>
          <h2 style={{ fontFamily: FONT_SANS, fontSize: 40, color: C.ink, fontWeight: 400, margin: '12px 0 0', letterSpacing: '-0.02em', maxWidth: 880 }}>
            Three primitive systems, composed into the operational substrate that ecosystem teams use to make
            irreversible economic decisions.
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, marginTop: 56, background: C.line, border: `1px solid ${C.line}` }}>
            {[
              {
                idx: 'I',
                title: 'Wallet Population Engine',
                body: 'Construct synthetic populations from on-chain behavioral signatures. Model holders, mercenaries, governance actors, LPs, and adversaries as distinct cohorts with calibrated response functions.',
                meta: '17 cohort archetypes · 84.2M wallets indexed',
              },
              {
                idx: 'II',
                title: 'Capital Flow Topology',
                body: 'Trace how liquidity migrates between L1s, L2s, vaults, and protocols under perturbation. Forecast bridge volume, LP composition shift, and treasury exposure across 60–180 epoch horizons.',
                meta: '14 ecosystems · 2,400 venues',
              },
              {
                idx: 'III',
                title: 'Governance & Incentive Sim',
                body: 'Stress-test proposals, emission schedules, bonding designs, and treasury allocations against adversarial agents. Quantify capture risk, voter apathy decay, and incentive efficiency.',
                meta: 'Adversarial agent library v0.7',
              },
            ].map((p) => (
              <div key={p.idx} style={{ background: C.panel, padding: 32, position: 'relative' }}>
                <div style={{ fontFamily: FONT_MONO, color: C.orange, fontSize: 11, letterSpacing: '0.15em' }}>
                  PRIMITIVE {p.idx}
                </div>
                <h3 style={{ fontFamily: FONT_SANS, fontSize: 22, color: C.ink, fontWeight: 500, margin: '14px 0 12px', letterSpacing: '-0.01em' }}>
                  {p.title}
                </h3>
                <p style={{ fontFamily: FONT_SERIF, fontSize: 14, color: C.ink2, lineHeight: 1.6, margin: 0 }}>
                  {p.body}
                </p>
                <div style={{
                  marginTop: 28,
                  paddingTop: 14,
                  borderTop: `1px solid ${C.line}`,
                  fontFamily: FONT_MONO,
                  fontSize: 10,
                  color: C.ink3,
                  letterSpacing: '0.08em',
                }}>
                  {p.meta}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live operational vignette */}
      <section style={{ padding: '80px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel index="03">RUNTIME / OBSERVED</SectionLabel>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'start', marginTop: 16 }}>
            <div>
              <h2 style={{ fontFamily: FONT_SANS, fontSize: 36, color: C.ink, fontWeight: 400, letterSpacing: '-0.02em', margin: 0 }}>
                A live read on capital, not a backtest.
              </h2>
              <p style={{ fontFamily: FONT_SERIF, fontSize: 16, color: C.ink2, lineHeight: 1.6, marginTop: 18 }}>
                Lattice runtime continuously rebinds simulation state to the live chain. When a protocol on Arbitrum changes
                emission, the wallet population responds inside the simulation within the same epoch — not a week later, in a notebook.
              </p>
              <p style={{ fontFamily: FONT_SERIF, fontSize: 16, color: C.ink2, lineHeight: 1.6, marginTop: 14 }}>
                Operators run forecasts the way trading desks run risk: as a permanent background process, not a project.
              </p>

              <div style={{ marginTop: 28, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Tag>EPOCH-BOUND</Tag>
                <Tag>CHAIN-COUPLED</Tag>
                <Tag accent={C.orange}>OPERATOR-FACING</Tag>
                <Tag>DETERMINISTIC RE-RUN</Tag>
                <Tag>ADVERSARIAL AGENTS</Tag>
              </div>
            </div>

            <Panel title="ARB · INCENTIVE-2407 / FORECAST" meta="EPOCH 1142 · t+18d" padded={false}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderBottom: `1px solid ${C.line}` }}>
                <div style={{ padding: 14, borderRight: `1px solid ${C.line}` }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em' }}>WALLET RETENTION</div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 32, color: C.orange, marginTop: 4 }}>67.3%</div>
                  <Spark data={[55, 58, 60, 59, 62, 64, 63, 66, 67]} color={C.orange} width={180} />
                </div>
                <div style={{ padding: 14 }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em' }}>CAPITAL EFFICIENCY</div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 32, color: C.ink, marginTop: 4 }}>0.81×</div>
                  <Spark data={[0.6, 0.65, 0.71, 0.74, 0.78, 0.79, 0.80, 0.81]} color={C.ink} width={180} />
                </div>
              </div>
              <div style={{ padding: 14 }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em', marginBottom: 8 }}>
                  COHORT RESPONSE / 90 EPOCH
                </div>
                <Heatmap rows={6} cols={30} seed={3} />
              </div>
            </Panel>
          </div>
        </div>
      </section>

      {/* Used by */}
      <section style={{ padding: '60px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel index="04">OPERATORS · 2026 COHORT</SectionLabel>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
            {['ETHEREUM FNDN.', 'BASE / CB', 'ARB FNDN.', 'OP COLLECTIVE', 'BERACHAIN', 'MONAD LABS', 'PARADIGM', 'A16Z CRYPTO', 'JUMP CRYPTO', 'GAUNTLET', 'STARWARE', 'AAVE GHO'].map((n) => (
              <div key={n} style={{
                background: C.panel,
                padding: '24px 16px',
                fontFamily: FONT_MONO,
                fontSize: 11,
                color: C.ink2,
                letterSpacing: '0.08em',
                textAlign: 'center',
              }}>
                {n}
              </div>
            ))}
          </div>
          <p style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink3, marginTop: 14, letterSpacing: '0.04em' }}>
            ※ A subset of teams running production simulations on Lattice runtime. Engagements covered under MNDA.
          </p>
        </div>
      </section>

      {/* CTA strip */}
      <section style={{ padding: '80px 28px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr auto', gap: 32, alignItems: 'center' }}>
          <h2 style={{ fontFamily: FONT_SANS, fontSize: 36, color: C.ink, fontWeight: 400, letterSpacing: '-0.02em', margin: 0, maxWidth: 800 }}>
            Operator access is granted by review. Bring an ecosystem-scale problem; we'll provision a runtime.
          </h2>
          <div style={{ display: 'flex', gap: 12 }}>
            <Cta primary onClick={() => setPage('access')}>Request access</Cta>
            <Cta onClick={() => setPage('contact')}>Speak with research</Cta>
          </div>
        </div>
      </section>
    </div>
  );
}

// =============================================================================
// PRODUCT / ENGINE PAGE
// =============================================================================

function Product({ tick }) {
  const [tab, setTab] = useState('engine');
  const tabs = [
    { id: 'engine', label: 'Simulation Engine' },
    { id: 'liquidity', label: 'Liquidity Forecasting' },
    { id: 'governance', label: 'Governance Sim' },
    { id: 'treasury', label: 'Treasury Modeling' },
    { id: 'wallets', label: 'Wallet Populations' },
    { id: 'coordination', label: 'Coordination Layer' },
  ];

  return (
    <div>
      <section style={{ padding: '56px 28px 40px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel index="ENGINE">PRODUCT ARCHITECTURE</SectionLabel>
          <h1 style={{ fontFamily: FONT_SANS, fontSize: 56, color: C.ink, fontWeight: 400, letterSpacing: '-0.025em', margin: 0, lineHeight: 1.05, maxWidth: 1000 }}>
            The runtime that economic teams operate from.
          </h1>
          <p style={{ fontFamily: FONT_SERIF, fontSize: 18, color: C.ink2, lineHeight: 1.55, marginTop: 22, maxWidth: 800, fontStyle: 'italic' }}>
            Machine Lattice is composed of six interlocking subsystems. Together they form a continuous economic runtime
            that mirrors the underlying chain at the resolution of an epoch.
          </p>
        </div>
      </section>

      {/* Architecture diagram */}
      <section style={{ padding: '40px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel>SYSTEM TOPOLOGY · v0.7</SectionLabel>
          <Panel padded={false}>
            <div style={{ background: C.bg, padding: 28 }}>
              <ArchitectureDiagram />
            </div>
          </Panel>
        </div>
      </section>

      {/* Tabbed deep dive */}
      <section style={{ padding: '40px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: 0, borderBottom: `1px solid ${C.line}`, marginBottom: 32 }}>
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '14px 18px',
                  color: tab === t.id ? C.ink : C.ink3,
                  fontFamily: FONT_SANS,
                  fontSize: 13,
                  cursor: 'pointer',
                  borderBottom: `2px solid ${tab === t.id ? C.orange : 'transparent'}`,
                  marginBottom: -1,
                  letterSpacing: '0.005em',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'engine' && <EngineDeep tick={tick} />}
          {tab === 'liquidity' && <LiquidityDeep />}
          {tab === 'governance' && <GovernanceDeep />}
          {tab === 'treasury' && <TreasuryDeep />}
          {tab === 'wallets' && <WalletsDeep />}
          {tab === 'coordination' && <CoordinationDeep tick={tick} />}
        </div>
      </section>

      {/* Workflow strip */}
      <section style={{ padding: '60px 28px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel>OPERATOR WORKFLOW</SectionLabel>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
            {[
              { n: '01', t: 'Bind chain', d: 'Connect ecosystem(s). Lattice indexes wallet histories, governance state, liquidity venues.' },
              { n: '02', t: 'Calibrate', d: 'Cohort archetypes are fitted to observed behavior. Runtime confirms calibration error < tolerance.' },
              { n: '03', t: 'Specify intervention', d: 'Define proposal, emission change, treasury reallocation, or token launch parameters.' },
              { n: '04', t: 'Run lattice', d: '1k–50k Monte Carlo paths across 60–180 epochs. Adversarial agents activated.' },
              { n: '05', t: 'Operate', d: 'Forecasts persist as a live runtime; rebound continuously against the chain.' },
            ].map((s) => (
              <div key={s.n} style={{ background: C.panel, padding: 24 }}>
                <div style={{ fontFamily: FONT_MONO, color: C.orange, fontSize: 11, letterSpacing: '0.15em' }}>{s.n}</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: C.ink, margin: '10px 0 8px' }}>{s.t}</div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 13, color: C.ink2, lineHeight: 1.55 }}>{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function ArchitectureDiagram() {
  // Hand-drawn-feel architecture: layers of the runtime
  const layers = [
    { y: 40, t: 'OPERATOR LAYER', boxes: ['Console', 'Notebooks', 'Alerts', 'API'], color: C.ink },
    { y: 130, t: 'SIMULATION LAYER', boxes: ['Monte Carlo Engine', 'Adversarial Agents', 'Scenario Compiler', 'Replay'], color: C.orange },
    { y: 220, t: 'MODEL LAYER', boxes: ['Wallet Populations', 'Capital Topology', 'Governance Graph', 'Incentive Designer'], color: C.ink },
    { y: 310, t: 'CHAIN COUPLING', boxes: ['ETH', 'L2 Set', 'Solana', 'Berachain', 'Monad', 'Hyperliquid'], color: C.ink2 },
    { y: 400, t: 'INDEX SUBSTRATE', boxes: ['Wallet Index · 84M', 'Governance State', 'LP Venues · 2.4k', 'Mempool Trace'], color: C.ink3 },
  ];

  return (
    <svg viewBox="0 0 1200 480" style={{ width: '100%', height: 'auto', display: 'block', fontFamily: FONT_MONO }}>
      <defs>
        <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.5" fill={C.line2} />
        </pattern>
      </defs>
      <rect width="1200" height="480" fill="url(#dots)" opacity="0.5" />

      {layers.map((L, li) => {
        const total = L.boxes.length;
        const w = (1100 - (total - 1) * 16) / total;
        return (
          <g key={li}>
            <text x={20} y={L.y - 14} fill={C.ink3} fontSize="10" letterSpacing="0.15em">{L.t}</text>
            <line x1={20} y1={L.y - 8} x2={1180} y2={L.y - 8} stroke={C.line2} strokeWidth="0.5" strokeDasharray="2 4" />
            {L.boxes.map((b, bi) => {
              const x = 50 + bi * (w + 16);
              return (
                <g key={bi}>
                  <rect x={x} y={L.y} width={w} height={56}
                        fill={C.panel2} stroke={li === 1 ? C.orange : C.line2}
                        strokeWidth={li === 1 ? '1.2' : '0.8'} />
                  <text x={x + 12} y={L.y + 22} fill={C.ink} fontSize="11" letterSpacing="0.04em">{b}</text>
                  <text x={x + 12} y={L.y + 40} fill={C.ink3} fontSize="9" letterSpacing="0.08em">
                    {li === 1 && bi === 0 && 'GPU · 12K PATHS/S'}
                    {li === 1 && bi === 1 && 'AGENT LIB v0.7'}
                    {li === 1 && bi === 2 && 'YAML / DSL'}
                    {li === 1 && bi === 3 && 'DETERMINISTIC'}
                    {li === 2 && '17 COHORT TYPES'}
                    {li === 0 && 'AUTHENTICATED'}
                    {li === 3 && 'EPOCH-BOUND'}
                    {li === 4 && 'STREAMING'}
                  </text>
                </g>
              );
            })}
            {/* connectors down */}
            {li < layers.length - 1 && Array.from({ length: 6 }).map((_, ci) => (
              <line key={ci}
                    x1={100 + ci * 200} y1={L.y + 56}
                    x2={100 + ci * 200} y2={layers[li + 1].y}
                    stroke={C.line2} strokeWidth="0.6" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function EngineDeep({ tick }) {
  const series = useMemo(() => {
    const r = seeded(54);
    const a = [], b = [], c = [];
    for (let i = 0; i < 60; i++) {
      a.push(50 + Math.sin(i * 0.2) * 20 + r() * 8);
      b.push(45 + Math.cos(i * 0.18) * 18 + r() * 6);
      c.push(40 + Math.sin(i * 0.25 + 1) * 15 + r() * 4);
    }
    return [
      { data: a, color: C.orange, fill: true, width: 1.5 },
      { data: b, color: C.ink, width: 1.2 },
      { data: c, color: C.ink3, width: 1 },
    ];
  }, []);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 28 }}>
      <div>
        <h2 style={{ fontFamily: FONT_SANS, fontSize: 30, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0 }}>
          The simulation engine
        </h2>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 16 }}>
          The Lattice engine runs deterministic Monte Carlo across the cohort × venue × proposal space. Each path is a
          120-epoch unfolding of the underlying economic system, with adversarial agents instantiated per scenario. The
          engine is GPU-resident; a typical run completes 12,000 paths per second.
        </p>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 12 }}>
          Crucially, the engine is <em>chain-coupled</em>: every epoch, simulation state rebinds to live chain state, and
          forecast trajectories are revised. Operators experience this as a continuously-updated forecast surface, not a
          one-shot report.
        </p>

        <div style={{ marginTop: 28, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Stat label="Throughput" value="12,400" sub="paths / second / GPU" accent={C.orange} />
          <Stat label="Re-bind cadence" value="1 epoch" sub="median 12.4s" />
          <Stat label="Adversary library" value="34" sub="agent classes" />
          <Stat label="Forecast variance" value="±2.1%" sub="vs. ex-post outcome" />
        </div>
      </div>

      <Panel title="ENGINE / 50,000-PATH MONTE CARLO" meta="LIVE">
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em', marginBottom: 8 }}>
          <span>P50 ━ P75 ━ P95</span>
          <span>EPOCH 1,142</span>
        </div>
        <MultiLineChart series={series} height={260} width={520} />
        <div style={{ marginTop: 14, padding: 10, borderTop: `1px solid ${C.line}`, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {[['PATHS', '50,000'], ['CONVERGED', '49,983'], ['DIVERGENT', '17'], ['CI WIDTH', '4.2%']].map(([k, v]) => (
            <div key={k}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 9, color: C.ink3, letterSpacing: '0.1em' }}>{k}</div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: C.ink, marginTop: 2 }}>{v}</div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function LiquidityDeep() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
      <div>
        <h2 style={{ fontFamily: FONT_SANS, fontSize: 30, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0 }}>
          Liquidity forecasting
        </h2>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 16 }}>
          Forecast LP composition shift, bridge volumes, and pool migration under proposed incentive changes. Lattice
          tracks 2,400+ liquidity venues across 14 ecosystems; the model accounts for mercenary cohorts, sticky LPs,
          arbitrageurs, and adversarial movers as distinct response surfaces.
        </p>
        <ul style={{ fontFamily: FONT_SERIF, fontSize: 14, color: C.ink2, lineHeight: 1.7, marginTop: 16, paddingLeft: 18 }}>
          <li>Per-venue depth & volume forecasts (60–180 epochs)</li>
          <li>Mercenary outflow envelope under reward decay</li>
          <li>Cross-chain bridge migration probability matrix</li>
          <li>LP cohort decomposition w/ confidence intervals</li>
        </ul>
      </div>
      <Panel title="LP MIGRATION · ARB → BASE / +30 EPOCHS" padded={false}>
        <div style={{ padding: 18 }}>
          <HorizontalBars items={[
            { label: 'STICKY LP', value: 1240, accent: C.ink },
            { label: 'MERCENARY', value: 880, accent: C.orange },
            { label: 'ARBITRAGEUR', value: 410, accent: C.blue },
            { label: 'TREASURY', value: 320, accent: C.ink3 },
            { label: 'RETAIL · LONG', value: 290, accent: C.ink },
            { label: 'RETAIL · NEW', value: 175, accent: C.ink2 },
          ]} />
        </div>
        <div style={{ borderTop: `1px solid ${C.line}`, padding: 14 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em', marginBottom: 8 }}>
            VENUE-LEVEL HEAT · 30 EPOCHS × 24 VENUES
          </div>
          <Heatmap rows={6} cols={24} seed={11} />
        </div>
      </Panel>
    </div>
  );
}

function GovernanceDeep() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
      <div>
        <h2 style={{ fontFamily: FONT_SANS, fontSize: 30, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0 }}>
          Governance simulation
        </h2>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 16 }}>
          Stress-test proposals against a calibrated voter graph. Lattice indexes voting histories, delegation chains,
          and committee structures across major DAOs. Simulations expose capture risk, voter apathy decay, quorum failure
          modes, and counter-proposal trajectories.
        </p>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 12 }}>
          Adversarial voter agents include: bribe-receivers, hostile whales, professional delegators, and coordinated
          retail blocks. Operators tune the agent mix per scenario.
        </p>
      </div>
      <Panel title="PROPOSAL: ARB-TR-2407 / VOTE FORECAST" meta="P95 BAND">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18 }}>
          <Stat label="P(pass)" value="71.3%" sub="±4.1pp" accent={C.orange} />
          <Stat label="Quorum P" value="98.2%" sub="apathy-adj" accent={C.green} />
          <Stat label="Capture risk" value="LOW" sub="no whale-bloc" accent={C.green} />
          <Stat label="Counter-prop" value="11%" sub="fork probability" accent={C.red} />
        </div>
        <div style={{ borderTop: `1px solid ${C.line}`, paddingTop: 14 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em', marginBottom: 10 }}>
            VOTER GRAPH · DELEGATION CASCADE
          </div>
          <VoterGraph />
        </div>
      </Panel>
    </div>
  );
}

function VoterGraph() {
  const r = seeded(91);
  const nodes = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    x: 20 + r() * 540,
    y: 10 + r() * 160,
    s: i < 5 ? 8 : i < 12 ? 5 : 3,
    kind: i < 5 ? 'WHALE' : i < 12 ? 'DELEGATE' : 'RETAIL',
  }));
  const edges = [];
  for (let i = 5; i < 30; i++) {
    edges.push({ s: Math.floor(r() * 12), t: i });
  }
  return (
    <svg viewBox="0 0 580 180" style={{ width: '100%' }}>
      {edges.map((e, i) => (
        <line key={i} x1={nodes[e.s].x} y1={nodes[e.s].y} x2={nodes[e.t].x} y2={nodes[e.t].y}
              stroke={C.line2} strokeWidth="0.6" opacity="0.7" />
      ))}
      {nodes.map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r={n.s}
                  fill={n.kind === 'WHALE' ? C.orange : n.kind === 'DELEGATE' ? C.ink : C.ink3} />
        </g>
      ))}
    </svg>
  );
}

function TreasuryDeep() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
      <div>
        <h2 style={{ fontFamily: FONT_SANS, fontSize: 30, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0 }}>
          Treasury modeling
        </h2>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 16 }}>
          Project treasury exposure under stress: emission unlocks, market regime shifts, governance-mandated reallocations.
          Lattice supports multi-asset treasuries with venue-level slippage, yield curves, and counterparty exposure.
        </p>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 12 }}>
          Operators test reallocation strategies against historical regimes <em>and</em> simulated future regimes derived
          from the engine's macro module.
        </p>
      </div>
      <Panel title="TREASURY-DAO-Σ / 24M EXPOSURE FORECAST" padded={false}>
        <div style={{ padding: 18, borderBottom: `1px solid ${C.line}` }}>
          <HorizontalBars items={[
            { label: 'NATIVE TKN', value: 4200, accent: C.orange },
            { label: 'STABLES', value: 1840, accent: C.ink },
            { label: 'ETH', value: 1240, accent: C.ink2 },
            { label: 'BTC', value: 480, accent: C.ink3 },
            { label: 'YIELD-BEAR', value: 720, accent: C.blue },
            { label: 'STRATEGIC', value: 320, accent: C.green },
          ]} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', borderTop: `1px solid ${C.line}` }}>
          {[
            { l: 'VAR-95 / 30d', v: '−$84M', c: C.red },
            { l: 'EXPECTED YIELD', v: '+4.3%', c: C.green },
            { l: 'RUNWAY', v: '38 mo', c: C.ink },
          ].map((s, i) => (
            <div key={s.l} style={{ padding: 14, borderRight: i < 2 ? `1px solid ${C.line}` : 'none' }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em' }}>{s.l}</div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: s.c, marginTop: 2 }}>{s.v}</div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function WalletsDeep() {
  const cohorts = [
    { name: 'STICKY HOLDER', share: 24.1, ret: 92, color: C.ink },
    { name: 'MERCENARY', share: 18.4, ret: 28, color: C.orange },
    { name: 'GOVERNANCE ACTOR', share: 6.2, ret: 84, color: C.ink2 },
    { name: 'LP · STICKY', share: 9.8, ret: 76, color: C.blue },
    { name: 'LP · MERCENARY', share: 12.1, ret: 22, color: C.orangeDim },
    { name: 'ARBITRAGEUR', share: 4.4, ret: 65, color: C.green },
    { name: 'RETAIL · LONG', share: 11.2, ret: 71, color: C.ink },
    { name: 'RETAIL · MOMENTUM', share: 8.0, ret: 38, color: C.ink3 },
    { name: 'ADVERSARIAL', share: 1.2, ret: 15, color: C.red },
    { name: 'OTHER', share: 4.6, ret: 50, color: C.ink3 },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
      <div>
        <h2 style={{ fontFamily: FONT_SANS, fontSize: 30, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0 }}>
          Wallet populations
        </h2>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 16 }}>
          Lattice indexes 84.2M wallets and decomposes them into 17 calibrated archetypes by behavioral signature. Each
          archetype is a parametric agent: response functions to incentive, fee, governance, and macro signals are fitted
          to observed history and continuously revised against live behavior.
        </p>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 12 }}>
          Population composition is ecosystem-specific and time-varying. Operators inspect population drift epoch-by-epoch
          and trigger re-calibration when divergence exceeds tolerance.
        </p>
      </div>
      <Panel title="ARB · POPULATION DECOMPOSITION / EPOCH 1142" padded={false}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FONT_MONO, fontSize: 11 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.line}` }}>
              {['COHORT', 'SHARE', '90D RET.', 'TREND'].map((h) => (
                <th key={h} style={{ textAlign: 'left', padding: '10px 14px', color: C.ink3, fontWeight: 400, letterSpacing: '0.1em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((c) => (
              <tr key={c.name} style={{ borderBottom: `1px solid ${C.line}` }}>
                <td style={{ padding: '10px 14px', color: C.ink, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 8, height: 8, background: c.color }} />
                  {c.name}
                </td>
                <td style={{ padding: '10px 14px', color: C.ink2 }}>{c.share}%</td>
                <td style={{ padding: '10px 14px', color: c.ret > 70 ? '#7AB389' : c.ret < 30 ? '#C57777' : C.ink2 }}>{c.ret}%</td>
                <td style={{ padding: '10px 14px' }}>
                  <Spark data={Array.from({ length: 14 }).map((_, i) => 50 + Math.sin(i + c.share) * 18 + (c.ret - 50) * 0.2)} color={c.color} width={80} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

function CoordinationDeep({ tick }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.1fr', gap: 28 }}>
      <div>
        <h2 style={{ fontFamily: FONT_SANS, fontSize: 30, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0 }}>
          Coordination layer
        </h2>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 16 }}>
          Ecosystems are not isolated. Lattice models cross-ecosystem coordination — capital migration, governance spillover,
          shared incentive markets — as a higher-order graph above the per-chain runtime. The coordination layer powers
          ecosystem-grade decisions: bridge upgrades, joint launches, treasury swaps, and inter-DAO partnerships.
        </p>
      </div>
      <Panel title="CROSS-ECOSYSTEM TOPOLOGY" meta="LIVE">
        <CapitalTopology tick={tick} height={320} width={620} />
      </Panel>
    </div>
  );
}

// =============================================================================
// ECOSYSTEMS PAGE
// =============================================================================

const ECOSYSTEMS = [
  { id: 'eth', name: 'Ethereum', tag: 'L1', tvl: 64.2, sims: 412, status: 'ACTIVE', accent: C.ink },
  { id: 'sol', name: 'Solana', tag: 'L1', tvl: 11.8, sims: 287, status: 'ACTIVE', accent: C.orange },
  { id: 'base', name: 'Base', tag: 'L2', tvl: 8.4, sims: 198, status: 'ACTIVE', accent: C.blue },
  { id: 'arb', name: 'Arbitrum', tag: 'L2', tvl: 14.7, sims: 264, status: 'ACTIVE', accent: C.ink },
  { id: 'op', name: 'Optimism', tag: 'L2', tvl: 6.1, sims: 142, status: 'ACTIVE', accent: C.red },
  { id: 'bera', name: 'Berachain', tag: 'L1', tvl: 2.4, sims: 88, status: 'OBSERVED', accent: C.orange },
  { id: 'monad', name: 'Monad', tag: 'L1', tvl: 0.9, sims: 41, status: 'PRE-LAUNCH', accent: C.ink2 },
  { id: 'hyper', name: 'Hyperliquid', tag: 'L1', tvl: 3.7, sims: 119, status: 'ACTIVE', accent: C.green },
];

function Ecosystems({ openEcosystem }) {
  return (
    <div>
      <section style={{ padding: '56px 28px 32px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel index="ECO">ECOSYSTEM RUNTIME</SectionLabel>
          <h1 style={{ fontFamily: FONT_SANS, fontSize: 56, color: C.ink, fontWeight: 400, letterSpacing: '-0.025em', margin: 0, lineHeight: 1.05, maxWidth: 980 }}>
            Eight ecosystems. One coordination substrate.
          </h1>
          <p style={{ fontFamily: FONT_SERIF, fontSize: 18, color: C.ink2, lineHeight: 1.55, marginTop: 22, maxWidth: 800, fontStyle: 'italic' }}>
            Lattice maintains continuous chain-coupled simulations across the ecosystems below. Each runs as a distinct
            runtime with shared coordination primitives. Click an ecosystem to enter its simulation environment.
          </p>
        </div>
      </section>

      <section style={{ padding: '40px 28px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
            {ECOSYSTEMS.map((e) => <EcosystemCard key={e.id} eco={e} onClick={() => openEcosystem(e)} />)}
          </div>
        </div>
      </section>

      {/* Coordination matrix */}
      <section style={{ padding: '40px 28px', borderTop: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel>COORDINATION MATRIX · 30-EPOCH FLOW</SectionLabel>
          <Panel padded={false}>
            <CoordinationMatrix />
          </Panel>
        </div>
      </section>
    </div>
  );
}

function EcosystemCard({ eco, onClick }) {
  const sparkData = useMemo(() => {
    const r = seeded(eco.tvl * 100);
    return Array.from({ length: 24 }).map(() => 30 + r() * 50);
  }, [eco]);

  return (
    <div
      onClick={onClick}
      style={{
        background: C.panel,
        padding: 24,
        cursor: 'pointer',
        transition: 'background 120ms',
        position: 'relative',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = C.panel2)}
      onMouseLeave={(e) => (e.currentTarget.style.background = C.panel)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Tag accent={eco.accent}>{eco.tag}</Tag>
          <Tag accent={eco.status === 'ACTIVE' ? C.green : eco.status === 'OBSERVED' ? C.orange : C.ink3}>
            ● {eco.status}
          </Tag>
        </div>
        <span style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3 }}>{eco.id.toUpperCase()}</span>
      </div>
      <div style={{ fontFamily: FONT_SANS, fontSize: 28, color: C.ink, fontWeight: 400, letterSpacing: '-0.01em' }}>
        {eco.name}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 18, paddingTop: 18, borderTop: `1px solid ${C.line}` }}>
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 9, color: C.ink3, letterSpacing: '0.1em' }}>TVL · $B</div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 18, color: C.ink, marginTop: 2 }}>{eco.tvl}</div>
        </div>
        <div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 9, color: C.ink3, letterSpacing: '0.1em' }}>ACTIVE SIMS</div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 18, color: C.ink, marginTop: 2 }}>{eco.sims}</div>
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <Spark data={sparkData} color={eco.accent} width={240} height={28} />
      </div>
      <div style={{ marginTop: 16, fontFamily: FONT_MONO, fontSize: 10, color: C.orange, letterSpacing: '0.1em' }}>
        ENTER RUNTIME →
      </div>
    </div>
  );
}

function CoordinationMatrix() {
  const labels = ECOSYSTEMS.map((e) => e.name);
  const N = labels.length;
  const data = useMemo(() => {
    const r = seeded(77);
    return Array.from({ length: N }).map(() => Array.from({ length: N }).map(() => r()));
  }, [N]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: `120px repeat(${N}, 1fr)`, fontFamily: FONT_MONO, fontSize: 10 }}>
      <div />
      {labels.map((l) => (
        <div key={l} style={{ padding: '10px 6px', color: C.ink3, letterSpacing: '0.05em', borderBottom: `1px solid ${C.line}`, textAlign: 'center' }}>{l}</div>
      ))}
      {labels.map((rowL, ri) => (
        <React.Fragment key={rowL}>
          <div style={{ padding: '10px 14px', color: C.ink2, letterSpacing: '0.05em', borderBottom: `1px solid ${C.line}` }}>
            {rowL.toUpperCase()}
          </div>
          {data[ri].map((v, ci) => {
            const op = ri === ci ? 0.05 : 0.08 + v * 0.85;
            return (
              <div key={ci} style={{
                aspectRatio: '1',
                background: ri === ci ? C.line2 : v > 0.6 ? `rgba(194,84,28,${op})` : `rgba(120,120,140,${op * 0.6})`,
                borderBottom: `1px solid ${C.line}`,
                borderLeft: `1px solid ${C.line}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 9, color: v > 0.7 ? C.ink : C.ink3,
              }}>
                {ri !== ci ? Math.round(v * 100) : '—'}
              </div>
            );
          })}
        </React.Fragment>
      ))}
    </div>
  );
}

// =============================================================================
// ECOSYSTEM DETAIL PAGE
// =============================================================================

function EcosystemDetail({ eco, setPage, tick, back }) {
  const series = useMemo(() => {
    const r = seeded(eco.tvl * 333);
    const a = [], b = [];
    let va = 60, vb = 40;
    for (let i = 0; i < 60; i++) {
      va += (r() - 0.45) * 4; vb += (r() - 0.5) * 3;
      a.push(va); b.push(vb);
    }
    return [
      { data: a, color: eco.accent || C.orange, fill: true, width: 1.5 },
      { data: b, color: C.ink, width: 1.2 },
    ];
  }, [eco]);

  return (
    <div>
      <section style={{ padding: '40px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <button onClick={back} style={{ background: 'none', border: 'none', color: C.ink3, fontFamily: FONT_MONO, fontSize: 11, cursor: 'pointer', padding: 0, letterSpacing: '0.08em' }}>
            ← ECOSYSTEM INDEX
          </button>

          <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: '1fr auto', gap: 32, alignItems: 'flex-end' }}>
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <Tag accent={eco.accent}>{eco.tag}</Tag>
                <Tag accent={C.green}>● {eco.status}</Tag>
                <Tag>RUNTIME-BOUND</Tag>
              </div>
              <h1 style={{ fontFamily: FONT_SANS, fontSize: 64, color: C.ink, fontWeight: 400, letterSpacing: '-0.025em', margin: 0 }}>
                {eco.name} <span style={{ color: C.ink3, fontSize: 32 }}>/ runtime</span>
              </h1>
              <p style={{ fontFamily: FONT_SERIF, fontSize: 17, color: C.ink2, lineHeight: 1.55, marginTop: 14, maxWidth: 760, fontStyle: 'italic' }}>
                Live simulation runtime for {eco.name}. Wallet population, capital topology, governance graph,
                and incentive surfaces are bound to the live chain and updated each epoch.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: 24 }}>
              <Stat label="TVL · $B" value={eco.tvl} accent={eco.accent} />
              <Stat label="Sims" value={eco.sims} />
              <Stat label="Wallets · M" value={(eco.tvl * 1.3).toFixed(1)} />
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '32px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24 }}>
          <Panel title={`${eco.name.toUpperCase()} · CAPITAL TOPOLOGY`} meta="LIVE" padded={false}>
            <div style={{ background: C.bg, padding: 20 }}>
              <CapitalTopology tick={tick} height={340} width={760} />
            </div>
          </Panel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Panel title="60-EPOCH FORECAST">
              <MultiLineChart series={series} height={150} width={400} />
            </Panel>
            <Panel title="POPULATION HEALTH">
              <Heatmap rows={4} cols={20} seed={eco.tvl * 17} />
            </Panel>
          </div>
        </div>
      </section>

      <section style={{ padding: '32px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel>ACTIVE SIMULATIONS / {eco.name.toUpperCase()}</SectionLabel>
          <Panel padded={false}>
            <SimTable count={6} ecoName={eco.name} accent={eco.accent} />
          </Panel>
        </div>
      </section>

      <section style={{ padding: '32px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel>RECENT INTERVENTIONS · {eco.name.toUpperCase()}</SectionLabel>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
            {[
              { t: 'Incentive 2407', s: 'Modeled 30 days pre-deploy', r: '+12.4% retention vs. counterfactual' },
              { t: 'Treasury swap Σ', s: 'Exposure forecast', r: 'VaR-95 reduced 41%' },
              { t: 'Gov-prop 18a', s: 'Vote outcome forecast', r: 'P(pass) 71% (actual: passed)' },
            ].map((c) => (
              <div key={c.t} style={{ background: C.panel, padding: 24 }}>
                <div style={{ fontFamily: FONT_MONO, color: C.orange, fontSize: 10, letterSpacing: '0.15em' }}>CASE</div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: C.ink, marginTop: 10 }}>{c.t}</div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 14, color: C.ink2, marginTop: 8, fontStyle: 'italic' }}>{c.s}</div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink, marginTop: 14, paddingTop: 12, borderTop: `1px solid ${C.line}`, letterSpacing: '0.04em' }}>
                  → {c.r}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function SimTable({ count, ecoName, accent }) {
  const rows = useMemo(() => {
    const r = seeded((ecoName || '').length * 17 + count);
    const types = ['INCENTIVE', 'TREASURY', 'GOVERNANCE', 'LIQUIDITY', 'LAUNCH', 'RETENTION'];
    return Array.from({ length: count }).map((_, i) => ({
      id: `SIM-${pad(Math.floor(r() * 9999), 4)}`,
      type: types[Math.floor(r() * types.length)],
      paths: Math.floor(1000 + r() * 49000),
      epoch: 1100 + i * 7,
      conf: (90 + r() * 8).toFixed(1),
      status: r() > 0.85 ? 'CONVERGING' : 'STABLE',
    }));
  }, [count, ecoName]);

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FONT_MONO, fontSize: 11 }}>
      <thead>
        <tr style={{ borderBottom: `1px solid ${C.line}` }}>
          {['SIM ID', 'TYPE', 'PATHS', 'EPOCH', 'CI', 'STATUS', ''].map((h) => (
            <th key={h} style={{ textAlign: 'left', padding: '10px 16px', color: C.ink3, fontWeight: 400, letterSpacing: '0.1em' }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} style={{ borderBottom: `1px solid ${C.line}` }}>
            <td style={{ padding: '12px 16px', color: C.ink, letterSpacing: '0.04em' }}>{r.id}</td>
            <td style={{ padding: '12px 16px' }}>
              <span style={{ color: accent || C.orange, letterSpacing: '0.08em' }}>{r.type}</span>
            </td>
            <td style={{ padding: '12px 16px', color: C.ink2 }}>{fmt(r.paths)}</td>
            <td style={{ padding: '12px 16px', color: C.ink2 }}>{r.epoch}</td>
            <td style={{ padding: '12px 16px', color: C.ink }}>{r.conf}%</td>
            <td style={{ padding: '12px 16px' }}>
              <span style={{ color: r.status === 'STABLE' ? '#7AB389' : C.orange }}>● {r.status}</span>
            </td>
            <td style={{ padding: '12px 16px', textAlign: 'right' }}>
              <Spark data={Array.from({ length: 16 }).map((_, i) => 50 + Math.sin(i + r.paths) * 10 + i * 0.5)} color={accent || C.orange} width={80} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// =============================================================================
// SIMULATIONS / CASE STUDIES
// =============================================================================

const SIMULATIONS = [
  { id: 's1', code: 'SIM-2407-ARB', title: 'Arbitrum incentive program reallocation',
    type: 'INCENTIVE', eco: 'Arbitrum', author: 'M.L. Research × ARB Foundation',
    horizon: '90 epochs', paths: 50000, summary:
    'Modeling the effect of redirecting 47% of the active incentive budget from emission to retention rebates. Forecasts wallet retention, LP composition shift, and governance reaction across the proposed transition window.',
    findings: [
      'Wallet retention increases 12.4pp at 60 epoch horizon (P50)',
      'Mercenary LP outflow contained at ≤8% (vs. 31% counterfactual)',
      'Governance counter-proposal probability: 11%',
    ]
  },
  { id: 's2', code: 'SIM-1108-BERA', title: 'Berachain validator concentration stress',
    type: 'GOVERNANCE', eco: 'Berachain', author: 'M.L. Research',
    horizon: '180 epochs', paths: 25000, summary:
    'Stress-test of validator stake concentration under three reward regimes. Quantifies capture risk and bonded liquidity decay.',
    findings: ['Top-5 validator share converges to 47%', 'Bonded LP elasticity: 0.41', 'Capture risk: MODERATE'],
  },
  { id: 's3', code: 'SIM-0904-SOL', title: 'Token launch cohort retention forecast',
    type: 'LAUNCH', eco: 'Solana', author: 'M.L. Research × Launch Partner',
    horizon: '120 epochs', paths: 40000, summary:
    'Pre-launch forecast of cohort retention curves under three vesting schedules and two airdrop strategies.',
    findings: ['Schedule C retains 2.3× more sticky holders', 'Airdrop strategy II reduces sell pressure by 34%'],
  },
  { id: 's4', code: 'SIM-2201-BASE', title: 'Liquidity migration · Arbitrum → Base',
    type: 'LIQUIDITY', eco: 'Base', author: 'M.L. Research',
    horizon: '60 epochs', paths: 30000, summary:
    'Forecast of LP migration triggered by a Base incentive launch. Decomposes flow by cohort and venue.',
    findings: ['Net inflow $2.8B (P50)', 'Sticky-LP share: 38%', 'Retention floor: 71%'],
  },
];

function Simulations({ openSimulation }) {
  return (
    <div>
      <section style={{ padding: '56px 28px 32px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel index="SIMS">CASE FILES · OPERATIONAL OUTPUT</SectionLabel>
          <h1 style={{ fontFamily: FONT_SANS, fontSize: 56, color: C.ink, fontWeight: 400, letterSpacing: '-0.025em', margin: 0, lineHeight: 1.05, maxWidth: 980 }}>
            Selected simulations from the Lattice runtime.
          </h1>
          <p style={{ fontFamily: FONT_SERIF, fontSize: 17, color: C.ink2, lineHeight: 1.55, marginTop: 22, maxWidth: 800, fontStyle: 'italic' }}>
            Cases below are excerpted from operator engagements. Identifying detail abstracted under MNDA. Each simulation
            persisted as a live runtime; numbers reflect the forecast band at the decision point.
          </p>
        </div>
      </section>

      <section style={{ padding: '40px 28px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          {SIMULATIONS.map((s, i) => (
            <SimulationRow key={s.id} sim={s} index={i} onOpen={() => openSimulation(s)} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SimulationRow({ sim, index, onOpen }) {
  const series = useMemo(() => {
    const r = seeded(sim.id.length * 19 + index);
    const a = [], b = [], c = [];
    for (let i = 0; i < 50; i++) {
      a.push(50 + Math.sin(i * 0.18) * 18 + r() * 6);
      b.push(45 + Math.sin(i * 0.18 + 1) * 16 + r() * 5);
      c.push(40 + Math.sin(i * 0.18 + 2) * 14 + r() * 4);
    }
    return [
      { data: a, color: C.orange, width: 1.4, fill: true },
      { data: b, color: C.ink, width: 1.2 },
      { data: c, color: C.ink3, width: 1 },
    ];
  }, [sim, index]);

  return (
    <div
      onClick={onOpen}
      style={{
        borderTop: `1px solid ${C.line}`,
        borderBottom: index === SIMULATIONS.length - 1 ? `1px solid ${C.line}` : 'none',
        padding: '32px 0',
        cursor: 'pointer',
        display: 'grid',
        gridTemplateColumns: '0.4fr 1fr 1fr',
        gap: 32,
        transition: 'background 120ms',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.015)')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.orange, letterSpacing: '0.15em' }}>
          {sim.code}
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em', marginTop: 6 }}>
          {sim.type} · {sim.eco}
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, marginTop: 16, letterSpacing: '0.06em' }}>
          {fmt(sim.paths)} PATHS · {sim.horizon}
        </div>
      </div>
      <div>
        <h3 style={{ fontFamily: FONT_SANS, fontSize: 26, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0, lineHeight: 1.15 }}>
          {sim.title}
        </h3>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 14, color: C.ink2, lineHeight: 1.65, marginTop: 12 }}>
          {sim.summary}
        </p>
        <div style={{ marginTop: 14, fontFamily: FONT_MONO, fontSize: 11, color: C.ink3, letterSpacing: '0.04em' }}>
          {sim.author}
        </div>
        <div style={{ marginTop: 16, fontFamily: FONT_MONO, fontSize: 10, color: C.orange, letterSpacing: '0.12em' }}>
          OPEN CASE FILE →
        </div>
      </div>
      <div>
        <div style={{ background: C.panel, border: `1px solid ${C.line}`, padding: 14 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 9, color: C.ink3, letterSpacing: '0.1em', marginBottom: 8 }}>
            FORECAST BAND · P50 / P75 / P95
          </div>
          <MultiLineChart series={series} height={130} width={420} showAxis={false} />
        </div>
      </div>
    </div>
  );
}

function SimulationDetail({ sim, back, tick }) {
  const series = useMemo(() => {
    const r = seeded(sim.id.length * 41);
    const a = [], b = [], c = [], d = [];
    for (let i = 0; i < 90; i++) {
      a.push(50 + Math.sin(i * 0.13) * 22 + r() * 8);
      b.push(45 + Math.sin(i * 0.13 + 0.6) * 19 + r() * 6);
      c.push(40 + Math.sin(i * 0.13 + 1.2) * 16 + r() * 4);
      d.push(38 + Math.sin(i * 0.13 + 1.8) * 12 + r() * 3);
    }
    return [
      { data: a, color: C.orange, width: 1.5, fill: true },
      { data: b, color: C.ink, width: 1.2 },
      { data: c, color: C.ink2, width: 1 },
      { data: d, color: C.ink3, width: 1 },
    ];
  }, [sim]);

  return (
    <div>
      <section style={{ padding: '32px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <button onClick={back} style={{ background: 'none', border: 'none', color: C.ink3, fontFamily: FONT_MONO, fontSize: 11, cursor: 'pointer', padding: 0, letterSpacing: '0.08em' }}>
            ← CASE FILE INDEX
          </button>

          <div style={{ marginTop: 24 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <Tag accent={C.orange}>{sim.code}</Tag>
              <Tag>{sim.type}</Tag>
              <Tag>{sim.eco}</Tag>
              <Tag accent={C.green}>● PERSISTED</Tag>
            </div>
            <h1 style={{ fontFamily: FONT_SERIF, fontSize: 48, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0, lineHeight: 1.1, maxWidth: 1000 }}>
              {sim.title}
            </h1>
            <div style={{ display: 'flex', gap: 24, marginTop: 18, fontFamily: FONT_MONO, fontSize: 11, color: C.ink3, letterSpacing: '0.06em' }}>
              <span>HORIZON / {sim.horizon}</span>
              <span>PATHS / {fmt(sim.paths)}</span>
              <span>AUTHOR / {sim.author.toUpperCase()}</span>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '32px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 32 }}>
          <div>
            <SectionLabel>ABSTRACT</SectionLabel>
            <p style={{ fontFamily: FONT_SERIF, fontSize: 16, color: C.ink, lineHeight: 1.7, fontStyle: 'italic' }}>
              {sim.summary}
            </p>
            <SectionLabel>FINDINGS</SectionLabel>
            <ol style={{ paddingLeft: 0, listStyle: 'none', margin: 0 }}>
              {sim.findings.map((f, i) => (
                <li key={i} style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.6, marginBottom: 12, paddingLeft: 28, position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 0, top: 0, fontFamily: FONT_MONO, fontSize: 10, color: C.orange, letterSpacing: '0.1em' }}>
                    F-{pad(i + 1, 2)}
                  </span>
                  {f}
                </li>
              ))}
            </ol>
          </div>
          <Panel title={`${sim.code} · FORECAST SURFACE`} meta={`EPOCH ${pad(Math.floor(tick / 4), 4)}`}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em', marginBottom: 8 }}>
              P50 ━ P75 ━ P95 ━ BASELINE
            </div>
            <MultiLineChart series={series} height={300} width={680} />
          </Panel>
        </div>
      </section>

      <section style={{ padding: '32px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <Panel title="COHORT RESPONSE / 90-EPOCH HEAT" padded={false}>
            <div style={{ padding: 14 }}>
              <Heatmap rows={9} cols={30} seed={sim.paths} />
            </div>
          </Panel>
          <Panel title="OUTCOME DECOMPOSITION" padded={false}>
            <div style={{ padding: 18 }}>
              <HorizontalBars items={[
                { label: 'STICKY HOLDER', value: 4200, accent: C.ink },
                { label: 'MERCENARY', value: 1840, accent: C.orange },
                { label: 'LP-STICKY', value: 2240, accent: C.blue },
                { label: 'LP-MERC', value: 980, accent: C.orangeDim },
                { label: 'GOV-ACTOR', value: 720, accent: C.ink2 },
                { label: 'ARBITRAGEUR', value: 480, accent: C.green },
                { label: 'ADVERSARY', value: 220, accent: C.red },
              ]} />
            </div>
          </Panel>
        </div>
      </section>

      <section style={{ padding: '32px 28px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel>METHODOLOGY</SectionLabel>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
            {[
              { t: 'Population calibration', d: 'Wallet archetypes fitted on 90-day windows; KS-distance < 0.04 across all cohorts.' },
              { t: 'Adversarial design', d: '8 agent classes activated: bribe-receiver, hostile-whale, pro-delegator, retail-bloc, others.' },
              { t: 'Path generation', d: `${fmt(sim.paths)} Monte Carlo paths, deterministic seeds, 12k paths/sec/GPU.` },
              { t: 'Validation', d: 'Backtest on 12 historical interventions; ex-post deviation ±2.1% of forecast band.' },
            ].map((m) => (
              <div key={m.t} style={{ background: C.panel, padding: 22 }}>
                <div style={{ fontFamily: FONT_SANS, fontSize: 16, color: C.ink, fontWeight: 500 }}>{m.t}</div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 13, color: C.ink2, lineHeight: 1.55, marginTop: 8 }}>{m.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// =============================================================================
// RESEARCH PAGE
// =============================================================================

const RESEARCH = [
  { id: 'r1', kind: 'REPORT', date: '2026 / Q2', title: 'The mercenary fraction: liquidity composition under reward decay',
    abstract: 'A cross-ecosystem study of LP cohort decomposition across 14 chains and 2,400 venues. We isolate the structural fraction of capital that exits within 14 epochs of incentive removal, and relate it to ecosystem-level retention floor.',
    authors: 'A. Petrova · E. Maréchal' },
  { id: 'r2', kind: 'METHOD', date: '2026 / Q2', title: 'Calibrating wallet archetypes from on-chain behavioral signatures',
    abstract: 'We describe the procedure used to fit 17 cohort archetypes from observed on-chain behavior, with KS-distance below 0.04 across all archetypes on a 12-ecosystem holdout.',
    authors: 'M. Tanaka · S. Okafor' },
  { id: 'r3', kind: 'BRIEF', date: '2026 / Q1', title: 'Governance capture under bribe-receiver agent regimes',
    abstract: 'A short note demonstrating that governance capture probability is monotonic in delegator-bribe elasticity, and that a 4% reduction in elasticity reduces capture probability by ~31%.',
    authors: 'L. Volkov' },
  { id: 'r4', kind: 'REPORT', date: '2026 / Q1', title: 'Treasury exposure under simulated regime shifts: a multi-DAO study',
    abstract: 'We forecast 24-month treasury exposure for 9 DAOs across simulated macro regimes, and recommend reallocation envelopes that reduce VaR-95 by 30–45% with negligible expected-yield impact.',
    authors: 'E. Maréchal · A. Petrova · J. Hong' },
  { id: 'r5', kind: 'BRIEF', date: '2025 / Q4', title: 'Why backtests are not enough: chain-coupled forecast variance',
    abstract: 'A short methodological argument for why traditional backtests systematically under-estimate variance in modern programmable economies, and what chain-coupled simulation contributes.',
    authors: 'M.L. Research' },
];

function Research({ openResearch }) {
  return (
    <div>
      <section style={{ padding: '60px 28px 40px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'flex-end' }}>
          <div>
            <SectionLabel index="RES">MACHINE LATTICE RESEARCH</SectionLabel>
            <h1 style={{ fontFamily: FONT_SERIF, fontSize: 64, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0, lineHeight: 1.05 }}>
              Reports, methods, and<br />operational notes from the<br />simulation runtime.
            </h1>
          </div>
          <p style={{ fontFamily: FONT_SERIF, fontSize: 17, color: C.ink2, lineHeight: 1.65, fontStyle: 'italic', maxWidth: 480 }}>
            Research at Machine Lattice is operational. Each piece below is grounded in production runtime data and methods used
            in active operator engagements. Authored by the Lattice research desk; not investment advice.
          </p>
        </div>
      </section>

      <section style={{ padding: '40px 28px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          {RESEARCH.map((r, i) => (
            <article key={r.id}
              onClick={() => openResearch(r)}
              style={{
                display: 'grid', gridTemplateColumns: '120px 1fr auto', gap: 32,
                padding: '28px 0',
                borderTop: `1px solid ${C.line}`,
                borderBottom: i === RESEARCH.length - 1 ? `1px solid ${C.line}` : 'none',
                cursor: 'pointer',
                alignItems: 'flex-start',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.012)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <div>
                <div style={{ fontFamily: FONT_MONO, color: C.orange, fontSize: 10, letterSpacing: '0.15em' }}>{r.kind}</div>
                <div style={{ fontFamily: FONT_MONO, color: C.ink3, fontSize: 11, marginTop: 8, letterSpacing: '0.06em' }}>{r.date}</div>
              </div>
              <div>
                <h2 style={{ fontFamily: FONT_SERIF, fontSize: 28, color: C.ink, fontWeight: 400, letterSpacing: '-0.01em', margin: 0, lineHeight: 1.2 }}>
                  {r.title}
                </h2>
                <p style={{ fontFamily: FONT_SERIF, fontSize: 15, color: C.ink2, lineHeight: 1.65, marginTop: 12, maxWidth: 740 }}>
                  {r.abstract}
                </p>
                <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink3, marginTop: 14, letterSpacing: '0.06em' }}>
                  {r.authors}
                </div>
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.orange, letterSpacing: '0.12em', alignSelf: 'center' }}>
                READ →
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function ResearchDetail({ paper, back }) {
  return (
    <div>
      <section style={{ padding: '32px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <button onClick={back} style={{ background: 'none', border: 'none', color: C.ink3, fontFamily: FONT_MONO, fontSize: 11, cursor: 'pointer', padding: 0, letterSpacing: '0.08em' }}>
            ← RESEARCH INDEX
          </button>
          <div style={{ marginTop: 28, display: 'flex', gap: 14, fontFamily: FONT_MONO, fontSize: 11, color: C.ink3, letterSpacing: '0.1em' }}>
            <span style={{ color: C.orange }}>{paper.kind}</span>
            <span>{paper.date}</span>
            <span>·</span>
            <span>{paper.authors}</span>
          </div>
          <h1 style={{ fontFamily: FONT_SERIF, fontSize: 44, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: '24px 0 0', lineHeight: 1.15 }}>
            {paper.title}
          </h1>
        </div>
      </section>

      <section style={{ padding: '40px 28px' }}>
        <div style={{ maxWidth: 820, margin: '0 auto', fontFamily: FONT_SERIF, fontSize: 17, color: C.ink, lineHeight: 1.75 }}>
          <p style={{ fontFamily: FONT_SERIF, fontSize: 19, color: C.ink, fontStyle: 'italic', borderLeft: `2px solid ${C.orange}`, paddingLeft: 18 }}>
            {paper.abstract}
          </p>

          <h2 style={{ fontFamily: FONT_SANS, fontSize: 22, color: C.ink, fontWeight: 500, marginTop: 48, letterSpacing: '-0.005em' }}>
            §1 · Setting
          </h2>
          <p>
            Programmable economies generate behavioral data at the resolution of a single block. This makes traditional
            backtesting both seductive and structurally inadequate: the surface is rich enough to fit, but the underlying
            generative process is non-stationary in ways that backtests cannot detect. The Machine Lattice runtime addresses
            this by binding simulation state to live chain state at every epoch, surfacing forecast variance as a continuously
            updated operational signal rather than a one-shot artifact.
          </p>

          <h2 style={{ fontFamily: FONT_SANS, fontSize: 22, color: C.ink, fontWeight: 500, marginTop: 36, letterSpacing: '-0.005em' }}>
            §2 · Method
          </h2>
          <p>
            We construct synthetic populations of 84.2M wallets across 14 ecosystems, partitioned into 17 calibrated archetypes.
            Each archetype carries a parametric response surface with respect to incentive, fee, governance, and macro signals.
            Calibration is performed on 90-day rolling windows with KS-distance below 0.04 across all archetypes on a 12-ecosystem
            holdout.
          </p>
          <p>
            Adversarial agents are instantiated per scenario from a library of 34 classes — bribe-receiver, hostile-whale,
            professional-delegator, coordinated-retail, and others. Path generation runs at 12,400 paths/sec/GPU; convergence
            is monitored at the path level and reported as part of the forecast surface.
          </p>

          <h2 style={{ fontFamily: FONT_SANS, fontSize: 22, color: C.ink, fontWeight: 500, marginTop: 36, letterSpacing: '-0.005em' }}>
            §3 · Findings
          </h2>
          <p>
            Across operator engagements, ex-post deviation from the forecast band is bounded by ±2.1% over a 60-epoch horizon.
            The dominant source of residual variance is exogenous macro shock, which is partially absorbed by the engine's
            macro module. Operators who keep simulations as a permanent background process — rather than a one-shot project —
            report forecast tightness improving by ~30% over six months as the runtime continues to bind to chain state.
          </p>

          <h2 style={{ fontFamily: FONT_SANS, fontSize: 22, color: C.ink, fontWeight: 500, marginTop: 36, letterSpacing: '-0.005em' }}>
            §4 · Implications
          </h2>
          <p>
            The implication for ecosystem operators is operational. Decisions of consequence — emission changes, treasury
            reallocations, validator-set perturbations — should be made against a live forecast surface that already knows
            the population. The alternative, in which decisions are made against a static notebook produced weeks earlier,
            systematically underprices variance and overprices certainty.
          </p>

          <div style={{ marginTop: 56, padding: 20, border: `1px solid ${C.line}`, fontFamily: FONT_MONO, fontSize: 11, color: C.ink3, letterSpacing: '0.04em' }}>
            CITATION · Machine Lattice Research, "{paper.title}", {paper.date}. Available to operator subscribers.
          </div>
        </div>
      </section>
    </div>
  );
}

// =============================================================================
// DOCS GATEWAY
// =============================================================================

function Docs() {
  const sections = [
    { h: 'Quickstart', items: [
      ['Provisioning a runtime', 'Bring up a Lattice runtime against an ecosystem in <30 minutes.'],
      ['Calibration walkthrough', 'Verify wallet population calibration before first run.'],
      ['First simulation', 'Specify, run, and inspect a 10k-path simulation.'],
    ]},
    { h: 'Engine reference', items: [
      ['Scenario DSL', 'YAML-based scenario specification with composable primitives.'],
      ['Adversarial agent library', 'All 34 agent classes with parameter surfaces.'],
      ['Cohort archetypes', 'Reference for the 17 calibrated wallet archetypes.'],
      ['Path generation & determinism', 'Seeding, replay, and re-run guarantees.'],
    ]},
    { h: 'Integrations', items: [
      ['REST API', 'Provision, parameterize, and stream simulations programmatically.'],
      ['Webhooks', 'Subscribe to forecast threshold events and runtime alerts.'],
      ['SDK · Python', 'Operator-grade Python client for notebooks and pipelines.'],
      ['SDK · TypeScript', 'For dashboard and product integrations.'],
    ]},
    { h: 'Operator notes', items: [
      ['Re-binding cadence', 'How and when simulations rebind to chain state.'],
      ['Calibration drift', 'Detecting and responding to population drift.'],
      ['Adversary tuning', 'Choosing the right agent mix for a scenario.'],
      ['Reading the forecast surface', 'Interpreting bands, CI width, and divergence.'],
    ]},
  ];
  return (
    <div>
      <section style={{ padding: '56px 28px 32px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel index="DOCS">RUNTIME DOCUMENTATION</SectionLabel>
          <h1 style={{ fontFamily: FONT_SANS, fontSize: 56, color: C.ink, fontWeight: 400, letterSpacing: '-0.025em', margin: 0, lineHeight: 1.05, maxWidth: 980 }}>
            Documentation for operators of the Lattice runtime.
          </h1>
          <div style={{ marginTop: 28, display: 'flex', gap: 12, alignItems: 'center', maxWidth: 600 }}>
            <input
              placeholder="Search the documentation…"
              style={{
                flex: 1,
                background: C.panel,
                border: `1px solid ${C.line2}`,
                color: C.ink,
                padding: '12px 16px',
                fontFamily: FONT_MONO,
                fontSize: 13,
                outline: 'none',
                letterSpacing: '0.02em',
              }}
            />
            <Tag>⌘K</Tag>
          </div>
        </div>
      </section>

      <section style={{ padding: '40px 28px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
          {sections.map((s) => (
            <div key={s.h} style={{ background: C.panel, padding: 28 }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.orange, letterSpacing: '0.15em', marginBottom: 18 }}>
                {s.h.toUpperCase()}
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {s.items.map(([t, d]) => (
                  <li key={t} style={{ borderBottom: `1px dashed ${C.line}`, paddingBottom: 14, cursor: 'pointer' }}>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 15, color: C.ink, letterSpacing: '-0.005em' }}>
                      {t} <span style={{ color: C.orange, marginLeft: 6 }}>→</span>
                    </div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 13, color: C.ink2, lineHeight: 1.55, marginTop: 4 }}>
                      {d}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '40px 28px', borderTop: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <SectionLabel>CODE / SCENARIO DSL EXAMPLE</SectionLabel>
          <Panel padded={false}>
            <pre style={{
              margin: 0,
              padding: 24,
              fontFamily: FONT_MONO,
              fontSize: 13,
              color: C.ink2,
              background: C.bg,
              lineHeight: 1.7,
              overflow: 'auto',
            }}>
{`# scenario.yaml — Arbitrum incentive reallocation
runtime: lattice-0.7.2
ecosystem: arbitrum
horizon:
  epochs: 90
  rebind: per-epoch
population:
  source: live
  archetypes: all              # 17 calibrated cohorts
  recalibrate_window: 90d
intervention:
  type: incentive_reallocation
  from: emission
  to: retention_rebate
  fraction: 0.47
  effective_at: epoch+12
adversaries:
  - bribe_receiver:   { mass: 0.04 }
  - hostile_whale:    { count: 3, capital: 80M }
  - mercenary_lp:     { mass: 0.18 }
output:
  paths: 50000
  surface: [retention, lp_composition, capital_efficiency]
  alert:
    - on: retention < 0.55, severity: high
    - on: ci_width > 0.06,  severity: medium`}
            </pre>
          </Panel>
        </div>
      </section>
    </div>
  );
}

// =============================================================================
// CONTACT + ACCESS
// =============================================================================

function Contact() {
  return (
    <div>
      <section style={{ padding: '60px 28px', borderBottom: `1px solid ${C.line}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64 }}>
          <div>
            <SectionLabel index="CON">DIRECT CHANNELS</SectionLabel>
            <h1 style={{ fontFamily: FONT_SANS, fontSize: 56, color: C.ink, fontWeight: 400, letterSpacing: '-0.025em', margin: 0, lineHeight: 1.05 }}>
              Reach the operations desk.
            </h1>
            <p style={{ fontFamily: FONT_SERIF, fontSize: 17, color: C.ink2, lineHeight: 1.65, marginTop: 22, fontStyle: 'italic', maxWidth: 540 }}>
              Machine Lattice operates with a small, deliberately constrained team. Inbound is reviewed by the desk daily.
              Use the appropriate channel below — operator engagements move faster than press inquiries.
            </p>

            <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 1, background: C.line, border: `1px solid ${C.line}` }}>
              {[
                ['OPERATOR DESK', 'desk@machinelattice.io', 'Engagement, runtime provisioning'],
                ['RESEARCH', 'research@machinelattice.io', 'Reports, methodology, collaborations'],
                ['PRESS', 'press@machinelattice.io', 'Reviewed weekly'],
                ['SECURITY', 'security@machinelattice.io', 'Disclosure · PGP available'],
              ].map(([k, v, d]) => (
                <div key={k} style={{ background: C.panel, padding: 18, display: 'grid', gridTemplateColumns: '160px 1fr 1fr', gap: 24, alignItems: 'center' }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink3, letterSpacing: '0.1em' }}>{k}</span>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 13, color: C.ink, letterSpacing: '0.02em' }}>{v}</span>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 13, color: C.ink2, fontStyle: 'italic' }}>{d}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Panel title="OFFICES · CARRIER POST">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                <div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.orange, letterSpacing: '0.15em' }}>BROOKLYN, NY</div>
                  <p style={{ fontFamily: FONT_SERIF, fontSize: 14, color: C.ink2, lineHeight: 1.6, marginTop: 8 }}>
                    Main runtime desk and research operations. Visits by appointment only.
                  </p>
                </div>
                <div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.orange, letterSpacing: '0.15em' }}>ZÜRICH, CH</div>
                  <p style={{ fontFamily: FONT_SERIF, fontSize: 14, color: C.ink2, lineHeight: 1.6, marginTop: 8 }}>
                    European operator coverage. Formal-address correspondence accepted.
                  </p>
                </div>
              </div>
            </Panel>
            <div style={{ height: 16 }} />
            <Panel title="SYSTEM STATUS · LIVE">
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  ['Lattice runtime · NODE-A2', 'OPERATIONAL', C.green],
                  ['Lattice runtime · NODE-A3', 'OPERATIONAL', C.green],
                  ['Index substrate', 'OPERATIONAL', C.green],
                  ['Chain coupling · all', 'OPERATIONAL', C.green],
                  ['GPU pool · primary', 'OPERATIONAL', C.green],
                  ['Operator console', 'DEGRADED · 2.4% latency', C.orange],
                ].map(([s, st, c]) => (
                  <li key={s} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: FONT_MONO, fontSize: 12, color: C.ink2 }}>
                    <span>{s}</span>
                    <span style={{ display: 'flex', gap: 6, alignItems: 'center', color: c }}>
                      <span style={{ width: 6, height: 6, background: c, borderRadius: 1 }} />
                      {st}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      </section>
    </div>
  );
}

function Access() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    org: '', role: '', ecosystem: 'Ethereum', usecase: '', email: '', volume: '',
  });
  const update = (k, v) => setData((d) => ({ ...d, [k]: v }));

  if (step === 3) {
    return (
      <div style={{ padding: '120px 28px', maxWidth: 760, margin: '0 auto', textAlign: 'center' }}>
        <SectionLabel>REQUEST RECEIVED</SectionLabel>
        <h1 style={{ fontFamily: FONT_SERIF, fontSize: 56, color: C.ink, fontWeight: 400, letterSpacing: '-0.015em', margin: 0, lineHeight: 1.05 }}>
          Your request is queued for desk review.
        </h1>
        <p style={{ fontFamily: FONT_SERIF, fontSize: 17, color: C.ink2, lineHeight: 1.7, marginTop: 22, fontStyle: 'italic' }}>
          Reference <span style={{ color: C.orange, fontFamily: FONT_MONO }}>REQ-{pad(Math.floor(Math.random() * 9999), 4)}-A2</span> ·
          Median review time is 48 hours. If your engagement is time-sensitive, your runtime sponsor at the partner ecosystem
          can flag the request for priority review.
        </p>
        <div style={{ marginTop: 32 }}>
          <Cta onClick={() => setStep(0)}>Submit another</Cta>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '60px 28px', maxWidth: 980, margin: '0 auto' }}>
      <SectionLabel index="REQ">OPERATOR ACCESS · INTAKE</SectionLabel>
      <h1 style={{ fontFamily: FONT_SANS, fontSize: 48, color: C.ink, fontWeight: 400, letterSpacing: '-0.02em', margin: 0, lineHeight: 1.05 }}>
        Request a runtime.
      </h1>
      <p style={{ fontFamily: FONT_SERIF, fontSize: 16, color: C.ink2, lineHeight: 1.65, marginTop: 16, fontStyle: 'italic', maxWidth: 660 }}>
        Lattice provisions runtimes by review. Operator desk evaluates ecosystem-fit, problem scope, and capacity. Median review
        time is 48 hours. All inbound is treated as confidential.
      </p>

      {/* Progress */}
      <div style={{ display: 'flex', gap: 4, marginTop: 36 }}>
        {['Organization', 'Use case', 'Confirm'].map((label, i) => (
          <div key={label} style={{ flex: 1 }}>
            <div style={{
              height: 2,
              background: i <= step ? C.orange : C.line2,
              marginBottom: 8,
            }} />
            <div style={{
              fontFamily: FONT_MONO, fontSize: 10, letterSpacing: '0.1em',
              color: i === step ? C.ink : C.ink3,
            }}>
              {pad(i + 1, 2)} / {label.toUpperCase()}
            </div>
          </div>
        ))}
      </div>

      <Panel style={{ marginTop: 32 }}>
        {step === 0 && (
          <div style={{ display: 'grid', gap: 18, padding: 8 }}>
            <Field label="Organization">
              <input value={data.org} onChange={(e) => update('org', e.target.value)} style={inputStyle} placeholder="Foundation, fund, or protocol" />
            </Field>
            <Field label="Your role">
              <input value={data.role} onChange={(e) => update('role', e.target.value)} style={inputStyle} placeholder="e.g., Treasury Lead, Head of Research" />
            </Field>
            <Field label="Operator email">
              <input value={data.email} onChange={(e) => update('email', e.target.value)} style={inputStyle} placeholder="name@org.xyz" />
            </Field>
          </div>
        )}
        {step === 1 && (
          <div style={{ display: 'grid', gap: 18, padding: 8 }}>
            <Field label="Primary ecosystem">
              <select value={data.ecosystem} onChange={(e) => update('ecosystem', e.target.value)} style={inputStyle}>
                {ECOSYSTEMS.map((e) => <option key={e.id}>{e.name}</option>)}
                <option>Multi-ecosystem</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Capital under decision · approx. USD">
              <select value={data.volume} onChange={(e) => update('volume', e.target.value)} style={inputStyle}>
                <option value="">Select range…</option>
                <option>Under $50M</option>
                <option>$50M – $250M</option>
                <option>$250M – $1B</option>
                <option>$1B – $5B</option>
                <option>$5B+</option>
              </select>
            </Field>
            <Field label="Use case · brief">
              <textarea value={data.usecase} onChange={(e) => update('usecase', e.target.value)} style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }}
                placeholder="What economic decision are you preparing for? What would success look like at the runtime level?" />
            </Field>
          </div>
        )}
        {step === 2 && (
          <div style={{ padding: 8 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12, fontFamily: FONT_MONO, fontSize: 12 }}>
              {[
                ['Organization', data.org || '—'],
                ['Role', data.role || '—'],
                ['Email', data.email || '—'],
                ['Ecosystem', data.ecosystem],
                ['Capital scope', data.volume || '—'],
                ['Use case', data.usecase || '—'],
              ].map(([k, v]) => (
                <React.Fragment key={k}>
                  <div style={{ color: C.ink3, padding: '12px 0', borderBottom: `1px solid ${C.line}`, letterSpacing: '0.08em' }}>{k.toUpperCase()}</div>
                  <div style={{ color: C.ink, padding: '12px 0', borderBottom: `1px solid ${C.line}` }}>{v}</div>
                </React.Fragment>
              ))}
            </div>
            <p style={{ fontFamily: FONT_SERIF, fontSize: 13, color: C.ink3, lineHeight: 1.6, marginTop: 18, fontStyle: 'italic' }}>
              On submit, an MNDA stub will be sent to the operator email. Substantive correspondence begins after MNDA execution.
            </p>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, paddingTop: 18, borderTop: `1px solid ${C.line}` }}>
          <Cta small onClick={() => setStep((s) => Math.max(0, s - 1))}>← Back</Cta>
          <Cta primary small onClick={() => setStep((s) => s + 1)}>
            {step < 2 ? 'Continue →' : 'Submit to desk'}
          </Cta>
        </div>
      </Panel>
    </div>
  );
}

const inputStyle = {
  background: C.bg,
  border: `1px solid ${C.line2}`,
  color: C.ink,
  padding: '11px 14px',
  fontFamily: FONT_MONO,
  fontSize: 13,
  outline: 'none',
  width: '100%',
  letterSpacing: '0.01em',
};

function Field({ label, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.12em' }}>
        {label.toUpperCase()}
      </span>
      {children}
    </label>
  );
}

// =============================================================================
// LOGIN + DASHBOARD
// =============================================================================

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: 'calc(100vh - 60px)' }}>
      <div style={{ background: C.panel, padding: 60, borderRight: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <MonoMark size={32} />
          <h1 style={{ fontFamily: FONT_SANS, fontSize: 32, color: C.ink, fontWeight: 400, letterSpacing: '-0.02em', margin: '24px 0 0' }}>
            Sign in to Lattice runtime.
          </h1>
          <p style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink3, marginTop: 12, letterSpacing: '0.06em' }}>
            ACCESS RESTRICTED · OPERATOR CREDENTIALS
          </p>
          <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Operator email">
              <input value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} placeholder="name@org.xyz" />
            </Field>
            <Field label="Workspace">
              <select style={inputStyle} defaultValue="ARB-FNDN">
                <option>ARB-FNDN</option>
                <option>BASE-CB</option>
                <option>OP-COLLECTIVE</option>
                <option>ETH-FNDN</option>
              </select>
            </Field>
            <Cta primary onClick={onLogin}>Continue with SSO →</Cta>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <button style={{ background: 'none', border: 'none', color: C.ink2, fontFamily: FONT_MONO, fontSize: 11, cursor: 'pointer', letterSpacing: '0.06em' }}>
                Hardware key
              </button>
              <button style={{ background: 'none', border: 'none', color: C.ink2, fontFamily: FONT_MONO, fontSize: 11, cursor: 'pointer', letterSpacing: '0.06em' }}>
                Recovery
              </button>
            </div>
          </div>
        </div>
      </div>
      <div style={{ background: C.bg, padding: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ width: '100%', maxWidth: 540 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.15em', marginBottom: 14 }}>
            RUNTIME PREVIEW · READ-ONLY
          </div>
          <Panel title="LATTICE-A2 / SIM-2407" meta={<span style={{ color: C.green }}>● LIVE</span>}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink2, lineHeight: 1.8 }}>
              <div>EPOCH ··············· 1142 / 1232</div>
              <div>PATHS ··············· 50,000</div>
              <div>P50 RETENTION ······· 67.3%</div>
              <div>P95 BAND ············ ±4.1pp</div>
              <div>CHAIN BIND ·········· 2.1s ago</div>
              <div>ALERTS ·············· <span style={{ color: C.green }}>none</span></div>
            </div>
          </Panel>
          <div style={{ height: 14 }} />
          <Panel title="ACCESS LOG · LAST 4">
            <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.ink2, lineHeight: 1.9 }}>
              <div><span style={{ color: C.ink3 }}>22:14:08</span> · m.tanaka@arb-fndn.xyz · sso · OK</div>
              <div><span style={{ color: C.ink3 }}>21:48:31</span> · l.volkov@arb-fndn.xyz · key · OK</div>
              <div><span style={{ color: C.ink3 }}>20:02:11</span> · a.petrova@machinelattice.io · sso · OK</div>
              <div><span style={{ color: C.ink3 }}>19:41:00</span> · s.okafor@machinelattice.io · key · OK</div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ tick, exit }) {
  const [activeSim, setActiveSim] = useState('SIM-2407-ARB');
  const series = useMemo(() => {
    const r = seeded(activeSim.length * 11);
    const a = [], b = [], c = [];
    for (let i = 0; i < 80; i++) {
      a.push(50 + Math.sin(i * 0.15) * 22 + r() * 8);
      b.push(45 + Math.sin(i * 0.15 + 0.6) * 18 + r() * 6);
      c.push(40 + Math.sin(i * 0.15 + 1.2) * 14 + r() * 4);
    }
    return [
      { data: a, color: C.orange, fill: true, width: 1.5 },
      { data: b, color: C.ink, width: 1.2 },
      { data: c, color: C.ink3, width: 1 },
    ];
  }, [activeSim]);

  const sims = [
    'SIM-2407-ARB', 'SIM-1108-BERA', 'SIM-0904-SOL', 'SIM-2201-BASE', 'SIM-3318-OP', 'SIM-0445-HYPER'
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: 'calc(100vh - 60px)' }}>
      <aside style={{ background: C.panel, borderRight: `1px solid ${C.line}`, padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.12em' }}>WORKSPACE</div>
          <button onClick={exit} style={{ background: 'none', border: 'none', color: C.ink3, fontFamily: FONT_MONO, fontSize: 10, cursor: 'pointer', letterSpacing: '0.08em' }}>
            EXIT →
          </button>
        </div>
        <div style={{ fontFamily: FONT_SANS, fontSize: 14, color: C.ink, marginBottom: 4 }}>ARB-FNDN</div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.06em', marginBottom: 24 }}>
          14 OPERATORS · 4 SEATS LEFT
        </div>

        <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.12em', marginBottom: 12 }}>
          ACTIVE RUNTIMES
        </div>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {sims.map((s) => (
            <li key={s}>
              <button
                onClick={() => setActiveSim(s)}
                style={{
                  width: '100%', textAlign: 'left',
                  background: activeSim === s ? C.bg : 'transparent',
                  border: 'none',
                  borderLeft: `2px solid ${activeSim === s ? C.orange : 'transparent'}`,
                  padding: '8px 10px',
                  fontFamily: FONT_MONO,
                  fontSize: 11,
                  color: activeSim === s ? C.ink : C.ink2,
                  cursor: 'pointer',
                  letterSpacing: '0.04em',
                  display: 'flex', justifyContent: 'space-between',
                }}
              >
                <span>{s}</span>
                <span style={{ color: C.green }}>●</span>
              </button>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: 28, fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.12em', marginBottom: 12 }}>
          NAVIGATION
        </div>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {['Overview', 'Forecasts', 'Cohorts', 'Adversaries', 'Treasury', 'Alerts', 'Audit log', 'Settings'].map((n) => (
            <li key={n}>
              <button style={{
                width: '100%', textAlign: 'left',
                background: 'transparent', border: 'none',
                padding: '6px 10px', fontFamily: FONT_SANS, fontSize: 13, color: C.ink2, cursor: 'pointer',
              }}>
                {n}
              </button>
            </li>
          ))}
        </ul>

        <div style={{ marginTop: 28, padding: 12, border: `1px solid ${C.line}`, fontFamily: FONT_MONO, fontSize: 10, color: C.ink3 }}>
          <div style={{ color: C.green, marginBottom: 4 }}>● RUNTIME HEALTHY</div>
          <div>NODE-A2 · 12.4k paths/s</div>
          <div>BIND · 2.1s ago</div>
        </div>
      </aside>

      <main style={{ padding: 20, background: C.bg }}>
        {/* Top strip */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.orange, letterSpacing: '0.15em' }}>
              {activeSim} · EPOCH {pad(Math.floor(tick / 4) + 1100, 4)}
            </div>
            <h1 style={{ fontFamily: FONT_SANS, fontSize: 26, color: C.ink, fontWeight: 400, margin: '6px 0 0', letterSpacing: '-0.015em' }}>
              Arbitrum incentive program reallocation
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Cta small>Replay</Cta>
            <Cta small>Snapshot</Cta>
            <Cta small primary>Run intervention</Cta>
          </div>
        </div>

        {/* KPI strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 1, background: C.line, border: `1px solid ${C.line}`, marginBottom: 16 }}>
          {[
            { l: 'P50 RETENTION', v: '67.3%', s: '+0.4pp', t: 'up', accent: C.orange },
            { l: 'CI WIDTH', v: '4.1pp', s: 'tight', t: 'flat' },
            { l: 'CAPITAL EFF.', v: '0.81×', s: '+0.02', t: 'up' },
            { l: 'GOV. RISK', v: 'LOW', s: 'no whale-bloc', t: 'flat', accent: C.green },
            { l: 'PATHS LIVE', v: '50,000', s: '49,983 conv.', t: 'flat' },
          ].map((k) => (
            <div key={k.l} style={{ background: C.panel, padding: 16 }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 9, color: C.ink3, letterSpacing: '0.12em' }}>{k.l}</div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: k.accent || C.ink, marginTop: 6, letterSpacing: '-0.005em' }}>
                {k.v}
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink2, marginTop: 4 }}>
                {k.t === 'up' && <span style={{ color: '#7AB389' }}>▲ </span>}
                {k.t === 'down' && <span style={{ color: '#C57777' }}>▼ </span>}
                {k.s}
              </div>
            </div>
          ))}
        </div>

        {/* Main grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16, marginBottom: 16 }}>
          <Panel title="FORECAST SURFACE / 80-EPOCH" meta="REBOUND 2.1s">
            <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, letterSpacing: '0.1em', marginBottom: 8 }}>
              P50 ━ P75 ━ P95
            </div>
            <MultiLineChart series={series} height={260} width={720} />
          </Panel>
          <Panel title="ALERT QUEUE" meta="3 ACTIVE">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { sev: 'med', t: 'CI width approaching threshold', d: 'on epoch +18, ci_width forecast 5.4%', c: C.orange },
                { sev: 'low', t: 'Mercenary cohort drift', d: 'KS 0.038 (tol 0.04)', c: C.ink2 },
                { sev: 'low', t: 'Validator-set perturbation observed', d: 'no model impact', c: C.ink2 },
              ].map((a, i) => (
                <li key={i} style={{ borderLeft: `2px solid ${a.c}`, paddingLeft: 10 }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: a.c, letterSpacing: '0.1em' }}>
                    {a.sev.toUpperCase()}
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 13, color: C.ink, marginTop: 2 }}>{a.t}</div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.ink3, marginTop: 2 }}>{a.d}</div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          <Panel title="COHORT HEAT · 60 EPOCH">
            <Heatmap rows={6} cols={20} seed={tick + 9} />
          </Panel>
          <Panel title="LP COMPOSITION" padded={false}>
            <div style={{ padding: 14 }}>
              <HorizontalBars items={[
                { label: 'STICKY', value: 1240, accent: C.ink },
                { label: 'MERCENARY', value: 880, accent: C.orange },
                { label: 'ARB', value: 410, accent: C.blue },
                { label: 'TREASURY', value: 320, accent: C.ink3 },
              ]} />
            </div>
          </Panel>
          <Panel title="CHAIN COUPLING / RECENT BLOCKS" padded={false}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FONT_MONO, fontSize: 11 }}>
              <tbody>
                {Array.from({ length: 7 }).map((_, i) => {
                  const block = 18412884 - i;
                  return (
                    <tr key={i} style={{ borderBottom: `1px solid ${C.line}` }}>
                      <td style={{ padding: '8px 14px', color: C.ink3 }}>{block}</td>
                      <td style={{ padding: '8px 14px', color: C.ink2 }}>BIND</td>
                      <td style={{ padding: '8px 14px', color: C.ink, textAlign: 'right' }}>OK</td>
                      <td style={{ padding: '8px 14px', color: C.green, textAlign: 'right' }}>●</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>
        </div>
      </main>
    </div>
  );
}

// =============================================================================
// ROOT APP
// =============================================================================

export default function App() {
  const [page, setPage] = useState('home');
  const [eco, setEco] = useState(null);
  const [sim, setSim] = useState(null);
  const [paper, setPaper] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [tick, setTick] = useState(0);
  const [clock, setClock] = useState({ uptime: '47d 11h', clockStr: '00:00:00' });

  // Runtime tick — drives subtle motion across all visualizations
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 200);
    return () => clearInterval(id);
  }, []);

  // Clock
  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setClock({
        uptime: '47d 11h',
        clockStr: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`,
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const goHome = () => { setPage('home'); setEco(null); setSim(null); setPaper(null); };

  // Page resolution
  let body;
  if (page === 'login') body = <Login onLogin={() => { setLoggedIn(true); setPage('dashboard'); }} />;
  else if (page === 'dashboard') body = <Dashboard tick={tick} exit={() => setPage('home')} />;
  else if (page === 'eco-detail' && eco) body = <EcosystemDetail eco={eco} tick={tick} setPage={setPage} back={() => { setEco(null); setPage('ecosystems'); }} />;
  else if (page === 'sim-detail' && sim) body = <SimulationDetail sim={sim} tick={tick} back={() => { setSim(null); setPage('simulations'); }} />;
  else if (page === 'research-detail' && paper) body = <ResearchDetail paper={paper} back={() => { setPaper(null); setPage('research'); }} />;
  else if (page === 'home') body = <Home setPage={setPage} tick={tick} />;
  else if (page === 'product') body = <Product tick={tick} />;
  else if (page === 'ecosystems') body = <Ecosystems openEcosystem={(e) => { setEco(e); setPage('eco-detail'); }} />;
  else if (page === 'simulations') body = <Simulations openSimulation={(s) => { setSim(s); setPage('sim-detail'); }} />;
  else if (page === 'research') body = <Research openResearch={(p) => { setPaper(p); setPage('research-detail'); }} />;
  else if (page === 'docs') body = <Docs />;
  else if (page === 'contact') body = <Contact />;
  else if (page === 'access') body = <Access />;
  else body = <Home setPage={setPage} tick={tick} />;

  const showChrome = page !== 'login' && page !== 'dashboard';

  return (
    <div style={{
      minHeight: '100vh',
      background: C.bg,
      color: C.ink,
      fontFamily: FONT_SANS,
      position: 'relative',
      isolation: 'isolate',
    }}>
      <LatticeBackdrop />
      <GrainOverlay />

      <div style={{ position: 'relative', zIndex: 2 }}>
        {showChrome && (
          <Header
            page={page === 'eco-detail' ? 'ecosystems' : page === 'sim-detail' ? 'simulations' : page === 'research-detail' ? 'research' : page === 'access' ? 'home' : page}
            setPage={(p) => { goHome(); setPage(p); }}
            runtime={{ uptime: clock.uptime, clock: clock.clockStr }}
            openLogin={() => setPage('login')}
          />
        )}
        {body}
        {showChrome && <Footer setPage={setPage} />}
      </div>
    </div>
  );
}

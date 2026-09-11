import React from 'react';

/* ─────────────────────────────────────────────────────────────────
   THE GLASSINE INTERLEAF · the sheet's margin specimen

   A herbarium sheet is stored under glassine: a translucent archival
   interleaf laid over the mount so the pressed specimen never rubs
   the sheet above it. Turn the interleaf back and the specimen reads
   crisp; leave it down and the specimen goes soft without going away.

   Every register carries one specimen fragment in the margin, drawn
   in pressed-leaf ink, with a band of glassine laid across it. No two
   registers carry the same fragment in the same place — the margin is
   how you know, before reading a word, which sheet you are on.

   The fragments are constructed rather than guessed: a rachis is a
   real curve and its leaflets are set on it by tangent, so the botany
   reads as botany and not as an arrangement of hopeful control points.
   ───────────────────────────────────────────────────────────────── */

const HALF_PI = Math.PI / 2;
const r = (v) => Math.round(v * 10) / 10;
const p = (x, y) => `${r(x)},${r(y)}`;

/** Point and tangent angle on a quadratic Bézier a → c → b. */
function onQuad(a, c, b, t) {
  const u = 1 - t;
  return {
    x: u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    y: u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    a: Math.atan2(
      2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]),
      2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]),
    ),
  };
}

/** A closed blade — the lens every leaflet, spikelet and cotyledon is cut from. */
function blade(x, y, ang, len, bow = 0.22) {
  const c = Math.cos(ang) * len;
  const s = Math.sin(ang) * len;
  const mx = x + c * 0.5;
  const my = y + s * 0.5;
  const ox = Math.cos(ang + HALF_PI) * len * bow;
  const oy = Math.sin(ang + HALF_PI) * len * bow;
  return `M${p(x, y)}Q${p(mx + ox, my + oy)} ${p(x + c, y + s)}Q${p(mx - ox, my - oy)} ${p(x, y)}`;
}

/** An open bowed stroke — veins, rays, roots, awns. */
function arc(x, y, ang, len, bow = 0.18) {
  const c = Math.cos(ang) * len;
  const s = Math.sin(ang) * len;
  return `M${p(x, y)}Q${p(
    x + c * 0.5 + Math.cos(ang + HALF_PI) * len * bow,
    y + s * 0.5 + Math.sin(ang + HALF_PI) * len * bow,
  )} ${p(x + c, y + s)}`;
}

const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, n === 1 ? 0 : i / (n - 1)));

/* ── The fragments ──────────────────────────────────────────────── */

/** Pinnate frond — leaflets set by tangent along a rachis, tapering to the tip. */
function Frond() {
  const A = [16, 110];
  const C = [34, 40];
  const B = [104, 18];
  return (
    <>
      <path d={`M${p(...A)}Q${p(...C)} ${p(...B)}`} strokeWidth="1.6" />
      <g strokeWidth="1">
        {range(14, (i, u) => {
          const t = 0.08 + u * 0.86;
          const q = onQuad(A, C, B, t);
          const len = 5 + 27 * Math.pow(1 - t, 0.62);
          const sweep = 1.02 - 0.3 * t;
          return (
            <React.Fragment key={i}>
              <path d={blade(q.x, q.y, q.a - sweep, len, 0.26)} />
              <path d={blade(q.x, q.y, q.a + sweep, len, -0.26)} />
            </React.Fragment>
          );
        })}
      </g>
    </>
  );
}

/** Broad ovate leaf — midrib, secondaries branching toward the apex. */
function Venation() {
  const half = (y) => 42 * Math.sin(Math.PI * Math.pow((114 - y) / 102, 0.82));
  return (
    <>
      <path d="M60,114C22,90 17,44 60,10C103,44 98,90 60,114Z" strokeWidth="1.5" />
      <path d="M60,114C59,80 60,44 60,12" strokeWidth="1.4" />
      <g strokeWidth="0.9">
        {range(9, (i, u) => {
          const y = 102 - u * 74;
          const right = i % 2 === 1;
          return (
            <path
              key={i}
              d={arc(60, y, right ? -0.52 : Math.PI + 0.52, half(y) * 0.94, right ? 0.2 : -0.2)}
            />
          );
        })}
      </g>
      <path d="M60,114C58,119 57,122 56,126" strokeWidth="1.5" />
    </>
  );
}

/** Germinating seed — cotyledons opened, plumule showing, radicle in hair. */
function Seedling() {
  return (
    <>
      <path d="M58,98C56,80 62,70 60,52" strokeWidth="1.6" />
      <path d={blade(60, 52, Math.PI - 0.34, 34, 0.34)} strokeWidth="1.3" />
      <path d={blade(60, 52, 0.34, 34, -0.34)} strokeWidth="1.3" />
      <path d={blade(60, 46, -HALF_PI - 0.42, 20, 0.3)} strokeWidth="1.1" />
      <path d={blade(60, 46, -HALF_PI + 0.42, 20, -0.3)} strokeWidth="1.1" />
      <path d="M58,98C57,108 60,116 57,128" strokeWidth="1.4" />
      <g strokeWidth="0.85">
        {range(7, (i, u) => {
          const right = i % 2 === 1;
          return (
            <path
              key={i}
              d={arc(58, 96 + u * 26, right ? 0.5 : Math.PI - 0.5, 9 - u * 3, right ? 0.3 : -0.3)}
            />
          );
        })}
      </g>
    </>
  );
}

/** Compound umbel — primary rays to secondary heads, bracts at the node. */
function Umbel() {
  return (
    <>
      <path d="M60,124C61,108 59,92 60,76" strokeWidth="1.6" />
      {range(9, (i, u) => {
        const ang = Math.PI + 0.28 + u * (Math.PI - 0.56);
        const len = 30 + 12 * Math.sin(Math.PI * u);
        const x = 60 + Math.cos(ang) * len;
        const y = 76 + Math.sin(ang) * len;
        return (
          <React.Fragment key={i}>
            <path d={arc(60, 76, ang, len, 0.06)} strokeWidth="1.1" />
            <g strokeWidth="0.8">
              {range(5, (j, v) => (
                <path key={j} d={arc(x, y, ang - 0.72 + v * 0.36, 7, 0)} />
              ))}
            </g>
            <circle cx={r(x + Math.cos(ang) * 7)} cy={r(y + Math.sin(ang) * 7)} r="1.8" strokeWidth="0.8" />
          </React.Fragment>
        );
      })}
      <path d={arc(60, 76, Math.PI + 0.5, 14, 0.5)} strokeWidth="0.9" />
      <path d={arc(60, 76, -0.5, 14, -0.5)} strokeWidth="0.9" />
    </>
  );
}

/** Drooping panicle — spikelets hung from an arching rachis. */
function Panicle() {
  const A = [62, 58];
  const C = [70, 22];
  const B = [104, 34];
  return (
    <>
      <path d="M60,126C58,102 56,80 62,58" strokeWidth="1.7" />
      <path d={`M${p(...A)}Q${p(...C)} ${p(...B)}`} strokeWidth="1.4" />
      {range(9, (i, u) => {
        const q = onQuad(A, C, B, 0.12 + u * 0.84);
        const drop = 16 + 12 * Math.sin(Math.PI * u);
        const ang = HALF_PI + 0.5 - u * 0.75;
        const ex = q.x + Math.cos(ang) * drop;
        const ey = q.y + Math.sin(ang) * drop;
        return (
          <React.Fragment key={i}>
            <path d={arc(q.x, q.y, ang, drop, 0.16)} strokeWidth="0.9" />
            <path d={blade(ex, ey, ang, 13, 0.3)} strokeWidth="1" />
            <path
              d={arc(ex + Math.cos(ang) * 13, ey + Math.sin(ang) * 13, ang - 0.2, 12, 0.1)}
              strokeWidth="0.7"
            />
          </React.Fragment>
        );
      })}
    </>
  );
}

/** Two-ranked spike — paired spikelets on a rachis, awns past the tip. */
function Spike() {
  const cos = Math.cos(0.62);
  const sin = Math.sin(0.62);
  return (
    <>
      <path d="M60,126L60,24" strokeWidth="1.6" />
      {range(8, (i, u) => {
        const y = 78 - u * 50;
        const len = 15 - u * 3;
        const awn = 34 - u * 2;
        return (
          <React.Fragment key={i}>
            <path d={blade(60, y, Math.PI + 0.62, len, 0.3)} strokeWidth="1" />
            <path d={blade(60, y, -0.62, len, -0.3)} strokeWidth="1" />
            <path d={arc(60 - cos * len, y - sin * len, -HALF_PI - 0.34, awn, 0.1)} strokeWidth="0.7" />
            <path d={arc(60 + cos * len, y - sin * len, -HALF_PI + 0.34, awn, -0.1)} strokeWidth="0.7" />
          </React.Fragment>
        );
      })}
      <path d={arc(60, 24, -HALF_PI, 18, 0)} strokeWidth="0.8" />
    </>
  );
}

/** Taproot — laterals alternating down a tapering axis, hair at the tips. */
function Rootstock() {
  const A = [60, 10];
  const C = [66, 62];
  const B = [54, 122];
  return (
    <>
      <path d={`M${p(...A)}Q${p(...C)} ${p(...B)}`} strokeWidth="1.8" />
      <path d="M46,12C52,17 68,17 74,12" strokeWidth="1.3" />
      {range(10, (i, u) => {
        const t = 0.12 + u * 0.82;
        const q = onQuad(A, C, B, t);
        const side = i % 2 ? 1 : -1;
        const len = 34 * Math.pow(1 - t, 0.5) + 6;
        const ang = side > 0 ? 0.62 + u * 0.34 : Math.PI - 0.62 - u * 0.34;
        const ex = q.x + Math.cos(ang) * len;
        const ey = q.y + Math.sin(ang) * len;
        return (
          <React.Fragment key={i}>
            <path d={arc(q.x, q.y, ang, len, side * 0.22)} strokeWidth="1" />
            <path d={arc(ex, ey, ang + side * 0.5, len * 0.34, side * 0.3)} strokeWidth="0.7" />
            <path d={arc(ex, ey, ang - side * 0.4, len * 0.26, -side * 0.3)} strokeWidth="0.7" />
          </React.Fragment>
        );
      })}
    </>
  );
}

/** Dehisced pod — one valve turned back off the placenta, seeds in the suture. */
function Pod() {
  const A = [22, 96];
  const C = [52, 22];
  const B = [102, 20];
  return (
    <>
      <path d="M22,96C40,32 66,10 102,20C94,52 62,88 22,96Z" strokeWidth="1.5" />
      <path d={`M${p(...A)}Q${p(...C)} ${p(...B)}`} strokeWidth="1.1" />
      {range(5, (i, u) => {
        const q = onQuad(A, C, B, 0.14 + u * 0.72);
        return (
          <circle
            key={i}
            cx={r(q.x + Math.cos(q.a - HALF_PI) * 7)}
            cy={r(q.y + Math.sin(q.a - HALF_PI) * 7)}
            r={r(5.4 - u * 0.5)}
            strokeWidth="0.9"
          />
        );
      })}
      <path d="M22,96C16,102 12,110 10,120" strokeWidth="1.4" />
    </>
  );
}

/** Coiling tendril off a stipulate stem — the sheet's one loose gesture. */
function Tendril() {
  const coil = range(46, (i, u) => {
    const th = u * 9.4;
    const rad = 26 * Math.pow(1 - u, 1.15) + 1.5;
    return `${i ? 'L' : 'M'}${p(76 + Math.cos(th) * rad, 62 + Math.sin(th) * rad * 0.86)}`;
  }).join('');
  return (
    <>
      <path d="M8,116C28,106 42,92 50,74C56,62 64,58 76,62" strokeWidth="1.6" />
      <path d={coil} strokeWidth="1.2" />
      <path d={blade(50, 74, Math.PI - 0.5, 26, 0.32)} strokeWidth="1.2" />
      <path d={arc(50, 74, Math.PI - 0.5, 24, 0)} strokeWidth="0.7" />
      <path d={blade(30, 100, Math.PI + 0.42, 18, -0.3)} strokeWidth="1.1" />
    </>
  );
}

/** Stem transverse section — cortex, stele, bundles ringed round the pith. */
function Section() {
  return (
    <>
      <circle cx="60" cy="60" r="48" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="35" strokeWidth="1" />
      <circle cx="60" cy="60" r="14" strokeWidth="1.1" />
      {range(12, (i) => {
        const ang = (i / 12) * Math.PI * 2;
        return (
          <React.Fragment key={i}>
            <circle
              cx={r(60 + Math.cos(ang) * 27)}
              cy={r(60 + Math.sin(ang) * 27)}
              r="4.6"
              strokeWidth="0.9"
            />
            <path d={arc(60 + Math.cos(ang) * 34, 60 + Math.sin(ang) * 34, ang, 10, 0)} strokeWidth="0.7" />
          </React.Fragment>
        );
      })}
    </>
  );
}

const MARKS = {
  frond: Frond,
  venation: Venation,
  seedling: Seedling,
  umbel: Umbel,
  panicle: Panicle,
  spike: Spike,
  rootstock: Rootstock,
  pod: Pod,
  tendril: Tendril,
  section: Section,
};

/* ── Where each register keeps its fragment ─────────────────────────
   One per sheet: a different fragment, a different margin, a different
   angle of glassine across it. `band` gives the interleaf's top edge and
   depth as a fraction of the fragment's own box, so the sheet always
   lands across the specimen rather than beside it.
   ───────────────────────────────────────────────────────────────── */

const SHEETS = {
  dashboard: {
    mark: 'frond',
    at: { top: '-3rem', right: '-7rem' },
    size: 'clamp(17rem, 34vw, 32rem)',
    turn: -13,
    band: { top: 0.34, height: 0.3, turn: -8 },
  },
  'crop-recommendation': {
    mark: 'seedling',
    at: { top: '5rem', left: '-6rem' },
    size: 'clamp(14rem, 27vw, 25rem)',
    turn: 9,
    band: { top: 0.46, height: 0.26, turn: 6 },
  },
  'crop-health': {
    mark: 'venation',
    at: { bottom: '-5rem', right: '-5rem' },
    size: 'clamp(16rem, 31vw, 29rem)',
    turn: 24,
    band: { top: 0.2, height: 0.32, turn: 15 },
  },
  production: {
    mark: 'spike',
    at: { top: '-4rem', left: '-4rem' },
    size: 'clamp(15rem, 29vw, 27rem)',
    turn: -21,
    band: { top: 0.5, height: 0.28, turn: -12 },
  },
  yield: {
    mark: 'panicle',
    at: { top: '9rem', right: '-6rem' },
    size: 'clamp(15rem, 30vw, 28rem)',
    turn: 12,
    band: { top: 0.3, height: 0.3, turn: 8 },
  },
  advisor: {
    mark: 'tendril',
    at: { top: '-2rem', right: '4%' },
    size: 'clamp(12rem, 23vw, 21rem)',
    turn: -6,
    band: { top: 0.42, height: 0.24, turn: -4 },
  },
  'farm-analysis': {
    mark: 'rootstock',
    at: { bottom: '-6rem', left: '-5rem' },
    size: 'clamp(18rem, 35vw, 33rem)',
    turn: 16,
    band: { top: 0.26, height: 0.3, turn: 11 },
  },
  'ai-models': {
    mark: 'section',
    at: { top: '2rem', right: '-8rem' },
    size: 'clamp(16rem, 32vw, 30rem)',
    turn: 0,
    band: { top: 0.38, height: 0.28, turn: -18 },
  },
  'data-sources': {
    mark: 'pod',
    at: { bottom: '-3rem', left: '3%' },
    size: 'clamp(13rem, 26vw, 24rem)',
    turn: -17,
    band: { top: 0.34, height: 0.26, turn: -10 },
  },
  about: {
    mark: 'umbel',
    at: { top: '-6rem', right: '-4rem' },
    size: 'clamp(17rem, 33vw, 31rem)',
    turn: 7,
    band: { top: 0.52, height: 0.3, turn: 5 },
  },
};

/**
 * The margin specimen for one register sheet, with its glassine laid across.
 * Decorative and inert: it sits behind everything, takes no pointer, and is
 * hidden from assistive technology. The page it mounts on needs its own
 * stacking context — `relative z-0` — so the fragment rides above the sheet
 * ground and below the type.
 */
export default function Glassine({ sheet }) {
  const spec = SHEETS[sheet];
  if (!spec) return null;
  const Mark = MARKS[spec.mark];

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute" style={{ ...spec.at, width: spec.size, height: spec.size }}>
        <svg
          viewBox="0 0 120 120"
          className="specimen-fragment absolute inset-0 h-full w-full"
          style={{ transform: `rotate(${spec.turn}deg)` }}
          focusable="false"
        >
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <Mark />
          </g>
        </svg>
        <div
          className="glassine"
          style={{
            top: `${spec.band.top * 100}%`,
            height: `${spec.band.height * 100}%`,
            transform: `rotate(${spec.band.turn}deg)`,
          }}
        />
      </div>
    </div>
  );
}

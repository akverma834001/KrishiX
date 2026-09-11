import React from 'react';

/* ?????????????????????????????????????????????????????????????????
   THE BLOOM ? bold live green ambient field (#18ff56)

   Every register is grounded in paper, rule, and ink. The bloom is
   the sheet's living presence: an ambient field of #18ff56 with a
   deep, dark emerald core, engineered to be bold, dark, and clearly
   visible to the human eye on both light and dark boards.

   Each page has a unique placement of blobs across different corners
   and depths, creating an organic, distinct spatial feel without
   ever obstructing interactions (pointer-events-none and -z-10).
   ????????????????????????????????????????????????????????????????? */

/** A blob's extent ? small on a phone, generous once there is board to fill. */
const span = (min, vw, max) => `clamp(${min}rem, ${vw}vw, ${max}rem)`;

/* ?? Where each register blooms ?????????????????????????????????????
   Unique placements for every page at different places:
   `at`: coordinates (top, left, right, bottom)
   `w`/`h`: clamp dimensions
   `weight`: relative weight of the theme's peak opacity
   ????????????????????????????????????????????????????????????????? */

const SHEETS = {
  // Specimen rides top-right; bloom opens boldly from top-left, mid-right, and bottom-left
  dashboard: [
    { at: { top: '-4rem', left: '-5rem' }, w: span(24, 48, 46), h: span(18, 36, 34), weight: 1.0 },
    { at: { top: '50%', right: '-6rem' }, w: span(18, 34, 32), h: span(18, 34, 32), weight: 0.85 },
    { at: { bottom: '2rem', left: '15%' }, w: span(14, 26, 26), h: span(14, 26, 26), weight: 0.70 },
  ],

  // Crop Recommendation: high-right behind header/presets, mid-left behind inputs, lower-right behind results
  'crop-recommendation': [
    { at: { top: '-4rem', right: '-4rem' }, w: span(24, 48, 46), h: span(18, 36, 34), weight: 1.0 },
    { at: { top: '42%', left: '-5rem' }, w: span(18, 34, 32), h: span(18, 34, 32), weight: 0.85 },
    { at: { bottom: '6rem', right: '12%' }, w: span(16, 28, 28), h: span(16, 28, 28), weight: 0.75 },
  ],

  // Crop Health: specimen bottom-right; bloom opens top-left, mid-right, and bottom-center
  'crop-health': [
    { at: { top: '-3rem', left: '-4rem' }, w: span(24, 46, 44), h: span(18, 34, 32), weight: 1.0 },
    { at: { top: '38%', right: '-5rem' }, w: span(18, 32, 32), h: span(18, 32, 32), weight: 0.82 },
    { at: { bottom: '4rem', left: '25%' }, w: span(14, 26, 26), h: span(14, 26, 26), weight: 0.70 },
  ],

  // Production: top-right, bottom-left, and center-right
  production: [
    { at: { top: '-3rem', right: '-5rem' }, w: span(22, 44, 42), h: span(18, 34, 32), weight: 1.0 },
    { at: { bottom: '-3rem', left: '10%' }, w: span(18, 34, 34), h: span(16, 28, 28), weight: 0.80 },
    { at: { top: '48%', right: '18%' }, w: span(13, 24, 24), h: span(13, 24, 24), weight: 0.65 },
  ],

  // Yield: top-left, mid-right, and bottom-right
  yield: [
    { at: { top: '1rem', left: '-5rem' }, w: span(24, 46, 44), h: span(18, 34, 32), weight: 1.0 },
    { at: { top: '45%', right: '-4rem' }, w: span(18, 32, 32), h: span(18, 32, 32), weight: 0.85 },
    { at: { bottom: '2rem', right: '10%' }, w: span(15, 28, 28), h: span(14, 24, 24), weight: 0.70 },
  ],

  // Advisor: center-left, bottom-right, top-right
  advisor: [
    { at: { top: '22%', left: '-5rem' }, w: span(22, 42, 40), h: span(22, 42, 40), weight: 1.0 },
    { at: { bottom: '-4rem', right: '-3rem' }, w: span(20, 38, 38), h: span(16, 30, 30), weight: 0.85 },
    { at: { top: '-3rem', right: '15%' }, w: span(14, 26, 26), h: span(14, 26, 26), weight: 0.70 },
  ],

  // Farm Analysis: top-right, mid-left, lower-center
  'farm-analysis': [
    { at: { top: '-4rem', right: '-3rem' }, w: span(25, 48, 46), h: span(18, 35, 34), weight: 1.0 },
    { at: { top: '40%', left: '-5rem' }, w: span(19, 36, 36), h: span(19, 36, 36), weight: 0.85 },
    { at: { bottom: '6rem', right: '20%' }, w: span(16, 28, 28), h: span(16, 28, 28), weight: 0.72 },
  ],

  // AI Models: top-center, bottom-left, mid-right
  'ai-models': [
    { at: { top: '-3rem', left: '15%' }, w: span(22, 42, 40), h: span(16, 30, 28), weight: 1.0 },
    { at: { bottom: '-4rem', left: '-4rem' }, w: span(22, 44, 42), h: span(18, 34, 32), weight: 0.85 },
    { at: { top: '48%', right: '-4rem' }, w: span(16, 30, 30), h: span(16, 30, 30), weight: 0.72 },
  ],

  // Data Sources: top-left-center, center-right, bottom-left
  'data-sources': [
    { at: { top: '-4rem', left: '12%' }, w: span(24, 46, 44), h: span(16, 30, 30), weight: 1.0 },
    { at: { top: '45%', right: '-5rem' }, w: span(18, 32, 32), h: span(18, 32, 32), weight: 0.85 },
    { at: { bottom: '2rem', left: '4%' }, w: span(14, 26, 26), h: span(14, 26, 26), weight: 0.70 },
  ],

  // About: mid-left, bottom-right, top-right
  about: [
    { at: { top: '15%', left: '-5rem' }, w: span(24, 44, 42), h: span(24, 44, 42), weight: 1.0 },
    { at: { bottom: '-3rem', right: '8%' }, w: span(18, 34, 34), h: span(16, 28, 28), weight: 0.80 },
    { at: { top: '-3rem', right: '20%' }, w: span(13, 24, 24), h: span(13, 24, 24), weight: 0.65 },
  ],

  // Landing: hero top-right, mid-section left, lower-section right
  landing: [
    { at: { top: '2rem', right: '-4rem' }, w: span(26, 50, 48), h: span(20, 38, 36), weight: 1.0 },
    { at: { top: '36%', left: '-5rem' }, w: span(20, 38, 38), h: span(20, 38, 38), weight: 0.85 },
    { at: { top: '68%', right: '6%' }, w: span(18, 32, 32), h: span(18, 32, 32), weight: 0.75 },
    { at: { bottom: '4rem', left: '10%' }, w: span(16, 28, 28), h: span(16, 28, 28), weight: 0.70 },
  ],
};

/**
 * The live green blob for one register sheet.
 * Decorative and inert: it sits behind everything, takes no pointer events,
 * and is hidden from assistive technology. Mount it inside the page's
 * own stacking context (`relative z-0`), ahead of the Glassine.
 */
export default function Bloom({ sheet }) {
  const blobs = SHEETS[sheet];
  if (!blobs) return null;

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {blobs.map((b, i) => (
        <div
          key={i}
          className="bloom"
          style={{
            ...b.at,
            width: b.w,
            height: b.h,
            '--bloom-a': `calc(var(--bloom-peak) * ${b.weight})`,
          }}
        />
      ))}
    </div>
  );
}

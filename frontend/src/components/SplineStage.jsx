import React, { Suspense, lazy, useState } from 'react';

const Spline = lazy(() => import('@splinetool/react-spline'));
const SCENE = 'https://prod.spline.design/9xXFfLraU7B5PS0n/scene.splinecode';

// The decorative scene must never prevent the determination sheet from rendering.
function canRenderScene() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2', {
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

class SceneBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function SplineStage() {
  const [allowed] = useState(canRenderScene);

  return (
    <div className="spline-stage" aria-hidden="true">
      <div className="spline-static-fallback" />
      {allowed ? (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Spline scene={SCENE} className="spline-canvas" />
          </Suspense>
        </SceneBoundary>
      ) : null}
      <div className="spline-scrim" />
    </div>
  );
}

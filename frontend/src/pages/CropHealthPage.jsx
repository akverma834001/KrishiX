import React, { useState, useRef } from 'react';
import { UploadCloud, AlertTriangle, X, Camera, ArrowRight } from 'lucide-react';
import { analyzeCropHealth, analyzeSampleLeaf } from '../services/api';
import { useFarm } from '../context/FarmContext';
import { SheetHeader, SheetBody, Panel, Marginal } from '../components/Sheet';
import Bloom from '../components/Bloom';
import Glassine from '../components/Glassine';

/* ─────────────────────────────────────────────────────────────────
   SHEET 03 · FOLIAR DETERMINATION
   One pressed specimen, read under the lens. The engine names a
 pathogen only when it is confident enough to; below the threshold
 it says so rather than forcing a diagnosis.
   ───────────────────────────────────────────────────────────────── */

export default function CropHealthPage({ onNavigate }) {
  const { setLatestHealth, setFarmInfo } = useFarm();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [activeSampleId, setActiveSampleId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const sampleLeaves = [
    {
      id: 'potato_early_blight',
      name: 'Potato (Early Blight)',
      image: '/samples/potato_early_blight.jpg',
    },
    { id: 'potato_healthy', name: 'Potato (Healthy)', image: '/samples/potato_healthy.jpg' },
    { id: 'apple_scab', name: 'Apple (Apple Scab)', image: '/samples/apple_scab.jpg' },
    {
      id: 'corn_common_rust',
      name: 'Corn (Common Rust)',
      image: '/samples/corn_common_rust.jpg',
    },
    {
      id: 'bell_pepper_bacterial_spot',
      name: 'Bell Pepper (Bacterial Spot)',
      image: '/samples/bell_pepper_bacterial_spot.jpg',
    },
    { id: 'corn_healthy', name: 'Corn (Healthy)', image: '/samples/corn_healthy.jpg' },
  ];

  const runAnalysis = async (fileToAnalyze) => {
    const file = fileToAnalyze || selectedFile;
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const data = await analyzeCropHealth(file);
      setResult(data);
      if (data.confident) {
        setLatestHealth(data);
        setFarmInfo((prev) => ({ ...prev, currentCrop: data.crop }));
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze leaf image');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a JPG, JPEG or PNG image.');
      return;
    }
    setSelectedFile(file);
    setActiveSampleId(null);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
    setError(null);
    // Automatically trigger pathological analysis upon specimen mounting
    runAnalysis(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSelectSample = async (sample) => {
    setActiveSampleId(sample.id);
    setSelectedFile(null);
    setPreviewUrl(sample.image);
    setLoading(true);
    setError(null);

    try {
      const data = await analyzeSampleLeaf(sample.id);
      setResult(data);
      if (data.confident) {
        setLatestHealth(data);
        setFarmInfo((prev) => ({ ...prev, currentCrop: data.crop }));
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze sample leaf');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = () => {
    runAnalysis(selectedFile);
  };

  const clearImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setActiveSampleId(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="relative z-0 w-full">
      <Bloom sheet="crop-health" />
      <Glassine sheet="crop-health" />
      <SheetHeader
        accession="Plant pathology vision engine · KX-03"
        title="Scan your crop"
        summary="Photograph one affected leaf, standing in the field. The engine returns a named condition, the symptoms it read it from, and cultural steps that are safe to take without a laboratory."
        stamp="38 classes"
      />

      <SheetBody>
        {/* ══ The prepared specimens ═════════════════════════════ */}
        <Panel
          title="PlantVillage reference specimens"
          note="One click · instant determination"
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {sampleLeaves.map((sample) => {
              const active = activeSampleId === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleSelectSample(sample)}
                  aria-pressed={active}
                  className="flex cursor-pointer flex-col gap-2 p-2 text-left transition-colors duration-200"
                  style={{
                    border: `1px solid ${active ? 'var(--determ)' : 'var(--rule)'}`,
                    background: active ? 'var(--sheet-sunk)' : 'transparent',
                    boxShadow: active
                      ? '0 0 0 2px color-mix(in oklab, var(--determ) 18%, transparent)'
                      : undefined,
                  }}
                >
                  <img
                    src={sample.image}
                    alt={sample.name}
                    className="h-16 w-full object-cover"
                    style={{ border: '1px solid var(--rule)' }}
                  />
                  <span
                    className="label-typed-sm block leading-[1.35]"
                    style={{ color: active ? 'var(--ink)' : 'var(--ink-faint)' }}
                  >
                    {sample.name}
                  </span>
                </button>
              );
            })}
          </div>
        </Panel>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* ══ The mounting board ═══════════════════════════════ */}
          <div className="lg:col-span-5">
            <Panel title="Mount the specimen" note={previewUrl ? 'Mounted' : 'Empty'}>
              {!previewUrl ? (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className="grain-sunk cursor-pointer p-6 text-center transition-colors duration-200 sm:p-10"
                  style={{
                    border: '1px dashed var(--rule-strong)',
                    background: 'var(--sheet-sunk)',
                  }}
                >
                  <UploadCloud
                    width={30}
                    height={30}
                    className="mx-auto"
                    style={{ color: 'var(--specimen)' }}
                  />
                  <p className="label-typed mt-5 mb-0" style={{ color: 'var(--ink)' }}>
                    Drop a leaf photograph, or click to browse
                  </p>
                  <p
                    className="label-typed-sm mt-2.5 mb-0"
                    style={{ color: 'var(--ink-faint)' }}
                  >
                    JPG · JPEG · PNG · up to 10MB
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/jpg"
                    className="hidden"
                    onChange={(e) => handleFileSelect(e.target.files[0])}
                  />
                </div>
              ) : (
                <div>
                  <div
                    className="relative flex max-h-80 items-center justify-center overflow-hidden"
                    style={{
                      border: '1px solid var(--rule-strong)',
                      background: 'var(--sheet-sunk)',
                    }}
                  >
                    <img
                      src={previewUrl}
                      alt="Mounted leaf specimen"
                      className="h-auto max-h-72 w-full object-contain"
                    />
                    {activeSampleId && (
                      <span
                        className="label-typed-sm absolute top-2 left-2 px-2 py-1"
                        style={{ background: 'var(--ink)', color: 'var(--sheet-raised)' }}
                      >
                        {sampleLeaves.find((s) => s.id === activeSampleId)?.name}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={clearImage}
                      aria-label="Remove specimen"
                      className="absolute top-2 right-2 flex h-7 w-7 cursor-pointer items-center justify-center"
                      style={{
                        background: 'var(--sheet-raised)',
                        border: '1px solid var(--rule-strong)',
                        color: 'var(--stamp)',
                      }}
                    >
                      <X width={14} height={14} />
                    </button>
                  </div>

                  {selectedFile && !result && (
                    <button
                      type="button"
                      onClick={handleAnalyze}
                      disabled={loading}
                      className="btn btn-ink mt-5 w-full"
                    >
                      {loading ? 'Classifying with MobileNetV2…' : 'Determine the specimen'}
                      {!loading && <ArrowRight width={15} height={15} />}
                    </button>
                  )}
                </div>
              )}

              {/* ── Capture in the field ─────────────────────── */}
              <div
                className="mt-6 flex items-center justify-between gap-3 border-t pt-5"
                style={{ borderColor: 'var(--rule)' }}
              >
                <span className="label-typed-sm" style={{ color: 'var(--ink-faint)' }}>
                  Standing in the field?
                </span>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="btn btn-outline btn-sm"
                >
                  <Camera width={14} height={14} />
                  Capture photo
                </button>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files[0])}
                />
              </div>

              {error && (
                <div
                  className="mt-5 flex items-start gap-2.5 border-l-2 py-2 pl-4"
                  style={{ borderColor: 'var(--stamp)' }}
                  role="alert"
                >
                  <AlertTriangle
                    width={15}
                    height={15}
                    className="mt-0.5 shrink-0"
                    style={{ color: 'var(--stamp)' }}
                  />
                  <span
                    className="text-[0.8125rem] leading-[1.55]"
                    style={{ color: 'var(--stamp)' }}
                  >
                    {error}
                  </span>
                </div>
              )}
            </Panel>
          </div>

          {/* ══ The determination ════════════════════════════════ */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {!result && !loading && (
              selectedFile || previewUrl ? (
                <div
                  className="grain-sunk border p-6 text-center sm:p-14"
                  style={{ borderColor: 'var(--determ)', background: 'var(--sheet-sunk)' }}
                >
                  <p className="label-typed-sm m-0" style={{ color: 'var(--determ)' }}>
                    Specimen mounted · Ready for determination
                  </p>
                  <h3 className="determination-xs mt-4 mb-0" style={{ color: 'var(--ink)' }}>
                    Leaf photograph registered on sheet.
                  </h3>
                  <p
                    className="mx-auto mt-4 mb-0 text-[0.875rem] leading-[1.65]"
                    style={{ color: 'var(--ink-soft)', maxWidth: '46ch' }}
                  >
                    Click the button below to run MobileNetV2 neural network classification across 38 plant pathology classes.
                  </p>
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    className="btn btn-ink mt-6 inline-flex items-center gap-2"
                  >
                    Determine the specimen
                    <ArrowRight width={15} height={15} />
                  </button>
                </div>
              ) : (
                <div
                  className="grain-sunk border p-6 text-center sm:p-14"
                  style={{ borderColor: 'var(--rule-strong)', background: 'var(--sheet-sunk)' }}
                >
                  <p className="label-typed-sm m-0" style={{ color: 'var(--ink-faint)' }}>
                    Awaiting specimen
                  </p>
                  <h3 className="determination-xs mt-4 mb-0" style={{ color: 'var(--ink)' }}>
                    No leaf photograph mounted yet.
                  </h3>
                  <p
                    className="mx-auto mt-4 mb-0 text-[0.875rem] leading-[1.65]"
                    style={{ color: 'var(--ink-soft)', maxWidth: '46ch' }}
                  >
                    Mount your own leaf photograph, or select one of the PlantVillage reference
                    specimens above for an instant pathological determination.
                  </p>
                </div>
              )
            )}

            {loading && (
              <div className="mount p-6 text-center sm:p-14" role="status" aria-live="polite">
                <p className="label-typed-sm m-0" style={{ color: 'var(--determ)' }}>
                  Reading under the lens
                </p>
                <h3 className="determination-xs mt-4 mb-0" style={{ color: 'var(--ink)' }}>
                  Running neural network inference…
                </h3>
                <p
                  className="mx-auto mt-4 mb-0 text-[0.875rem] leading-[1.65]"
                  style={{ color: 'var(--ink-soft)', maxWidth: '48ch' }}
                >
                  Evaluating against 38 plant pathology classes trained on 54,303 PlantVillage
                  photographs.
                </p>
              </div>
            )}

            {result && (
              <>
                {/* ── Below the threshold: it says so ─────────── */}
                {!result.confident ? (
                  <section
                    className="mount"
                    style={{ borderColor: 'var(--stamp)' }}
                    role="status"
                  >
                    <div className="mount-head" style={{ borderColor: 'var(--stamp)' }}>
                      <h2 className="label-typed m-0" style={{ color: 'var(--stamp)' }}>
                        Determination withheld
                      </h2>
                      <span className="stamp shrink-0">
                        {result.confidence}% &lt; {result.threshold}%
                      </span>
                    </div>
                    <div className="p-5 sm:p-6">
                      <h3 className="determination-xs m-0" style={{ color: 'var(--ink)' }}>
                        {result.message}
                      </h3>
                      <p
                        className="mt-3.5 mb-0 text-[0.9375rem] leading-[1.65]"
                        style={{ color: 'var(--ink-soft)' }}
                      >
                        {result.guidance}
                      </p>
                      <div
                        className="mt-6 border-l-2 py-1 pl-4"
                        style={{ borderColor: 'var(--stamp)' }}
                      >
                        <p className="label-typed-sm m-0" style={{ color: 'var(--stamp)' }}>
                          Responsible AI safety check
                        </p>
                        <Marginal>
                          The top candidate probability ({result.confidence}%) fell below the{' '}
                          {result.threshold}% threshold. Krishi360 does not force a potentially
                          erroneous disease diagnosis.
                        </Marginal>
                      </div>
                    </div>
                  </section>
                ) : (
                  <>
                    {/* ── The determination line ──────────────── */}
                    <section className="field-ink p-6 sm:p-8">
                      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
                        <div className="min-w-0">
                          <p
                            className="label-typed-sm m-0 mb-3"
                            style={{
                              color: result.is_healthy ? 'var(--specimen-hi)' : 'var(--stamp)',
                            }}
                          >
                            {result.status}
                          </p>
                          <p
                            className="label-typed-sm m-0 mb-2.5"
                            style={{ color: 'var(--on-ink-soft)' }}
                          >
                            Crop · {result.crop}
                          </p>
                          <h2
                            className="determination m-0"
                            style={{
                              color: 'var(--on-ink)',
                              fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
                            }}
                          >
                            {result.condition}
                          </h2>
                          {result.pathogen !== 'None' && (
                            <p
                              className="accession mt-4 mb-0 text-[0.8125rem]"
                              style={{ color: 'var(--specimen-hi)' }}
                            >
                              Pathogen · {result.pathogen}
                            </p>
                          )}
                        </div>

                        <dl
                          className="m-0 shrink-0 border-l pl-6"
                          style={{ borderColor: 'var(--on-ink-rule)' }}
                        >
                          <dt
                            className="label-typed-sm m-0"
                            style={{ color: 'var(--on-ink-soft)' }}
                          >
                            Confidence
                          </dt>
                          <dd
                            className="accession m-0 mt-2 text-[2.5rem] leading-none"
                            style={{ color: 'var(--specimen-hi)' }}
                          >
                            {result.confidence}%
                          </dd>
                          <dd
                            className="label-typed-sm mt-4 mb-0"
                            style={{ color: 'var(--on-ink-rule)' }}
                          >
                            MobileNetV2
                          </dd>
                        </dl>
                      </div>
                    </section>

                    {/* ── What was read ─────────────────────────── */}
                    <Panel
                      title="What was read"
                      note={`${result.symptoms?.length ?? 0} symptoms`}
                    >
                      <ul className="m-0 list-none p-0">
                        {result.symptoms?.map((symptom, idx) => (
                          <li
                            key={idx}
                            className="grid grid-cols-[2rem_1fr] items-baseline gap-x-3 border-b py-3 first:pt-0 last:border-b-0 last:pb-0"
                            style={{ borderColor: 'var(--rule)' }}
                          >
                            <span
                              className="label-typed-sm"
                              style={{ color: 'var(--rule-strong)' }}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span
                              className="text-[0.9375rem] leading-[1.6]"
                              style={{ color: 'var(--ink-soft)' }}
                            >
                              {symptom}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </Panel>

                    {/* ── What to do about it ───────────────────── */}
                    <Panel title="Recommended next steps" note="Cultural & safe guidance">
                      <ol className="m-0 list-none p-0">
                        {result.next_steps?.map((step, idx) => (
                          <li
                            key={idx}
                            className="grid grid-cols-[2rem_1fr] items-baseline gap-x-3 border-b py-3.5 first:pt-0 last:border-b-0 last:pb-0"
                            style={{ borderColor: 'var(--rule)' }}
                          >
                            <span className="label-typed-sm" style={{ color: 'var(--determ)' }}>
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span
                              className="text-[0.9375rem] leading-[1.6]"
                              style={{ color: 'var(--ink-soft)' }}
                            >
                              {step}
                            </span>
                          </li>
                        ))}
                      </ol>

                      <div
                        className="mt-6 border-l-2 py-1 pl-4"
                        style={{ borderColor: 'var(--stamp)' }}
                      >
                        <p className="label-typed-sm m-0" style={{ color: 'var(--stamp)' }}>
                          Agronomic safety rule
                        </p>
                        <Marginal>
                          Krishi360 does not provide unsupported chemical pesticide dosages.
                          Consult your nearest Krishi Vigyan Kendra (KVK) or block agriculture
                          officer for certified site-specific spray recommendations.
                        </Marginal>
                      </div>
                    </Panel>

                    {/* ── What else it considered ───────────────── */}
                    {result.alternative_candidates?.length > 1 && (
                      <Panel
                        title="Other classes evaluated"
                        note="Ranked below the determination"
                        bodyClassName="p-px"
                      >
                        <div style={{ background: 'var(--sheet-raised)' }}>
                          {result.alternative_candidates.slice(1, 4).map((alt, i) => (
                            <div
                              key={i}
                              className="flex items-baseline justify-between gap-4 border-b px-5 py-3 last:border-b-0"
                              style={{ borderColor: 'var(--rule)' }}
                            >
                              <span
                                className="text-[0.8125rem]"
                                style={{ color: 'var(--ink-soft)' }}
                              >
                                {alt.condition}
                              </span>
                              <span
                                className="accession text-[0.8125rem]"
                                style={{ color: 'var(--ink-faint)' }}
                              >
                                {alt.confidence}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </Panel>
                    )}

                    {/* ── Onward ────────────────────────────────── */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-4 border-t pt-6"
                      style={{ borderColor: 'var(--rule-strong)' }}
                    >
                      <span className="label-typed-sm" style={{ color: 'var(--ink-faint)' }}>
                        Next · the district's own production history
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('production')}
                        className="btn btn-ink btn-sm"
                      >
                        Proceed to production intelligence
                        <ArrowRight width={14} height={14} />
                      </button>
                    </div>
                  </>
                )}

                {/* ── The caveat that travels with the reading ─── */}
                <div
                  className="border-l-2 py-1 pl-4"
                  style={{ borderColor: 'var(--rule-strong)' }}
                  role="note"
                >
                  <p className="label-typed-sm m-0" style={{ color: 'var(--ink-faint)' }}>
                    Determination caveat
                  </p>
                  <Marginal>{result.disclaimer}</Marginal>
                </div>
              </>
            )}
          </div>
        </div>
      </SheetBody>
    </div>
  );
}

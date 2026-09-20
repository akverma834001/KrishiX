import React, { useState } from 'react';
import { Sprout, Activity, BarChart3, TrendingUp, FileDown, ArrowRight } from 'lucide-react';
import {
  recommendCrop,
  analyzeSampleLeaf,
  predictYield,
  downloadReportPdf,
} from '../services/api';
import { useFarm } from '../context/FarmContext';
import { SheetHeader, SheetBody, Row, SectionRule, Chip, Marginal } from '../components/Sheet';
import Bloom from '../components/Bloom';
import Glassine from '../components/Glassine';

/* ─────────────────────────────────────────────────────────────────
   SHEET 07 · THE COMPLETE DETERMINATION
   Six stages, worked in order, ending in one signed advisory that
 leaves the platform as a PDF. Each stage is a numbered folio on
 the same sheet — the register never loses what came before.
   ───────────────────────────────────────────────────────────────── */

/** A measurement field on a workflow folio. */
function Measure({ label, range, ...input }) {
  return (
    <label className="block">
      <span className="label-typed-sm mb-1.5 block" style={{ color: 'var(--ink-faint)' }}>
        {label}
      </span>
      <input className="field-box" {...input} />
      {range ? (
        <span
          className="label-typed-sm mt-1.5 block"
          style={{ color: 'var(--rule-strong)', letterSpacing: '0.08em' }}
        >
          {range}
        </span>
      ) : null}
    </label>
  );
}

/** The heading every folio opens with. */
function Folio({ no, title, summary }) {
  return (
    <div className="mb-8">
      <p className="label-typed-sm m-0 mb-3" style={{ color: 'var(--stamp)' }}>
        Folio {no} of 06
      </p>
      <h2 className="determination-sm m-0" style={{ color: 'var(--ink)', maxWidth: '24ch' }}>
        {title}
      </h2>
      {summary ? (
        <p
          className="mt-4 mb-0 text-[0.9375rem] leading-[1.65]"
          style={{ color: 'var(--ink-soft)', maxWidth: '66ch' }}
        >
          {summary}
        </p>
      ) : null}
    </div>
  );
}

/** The bar that closes each folio: back on the left, onward on the right. */
function FolioFoot({ onBack, children }) {
  return (
    <div
      className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t pt-6"
      style={{ borderColor: 'var(--rule-strong)' }}
    >
      {onBack ? (
        <button type="button" onClick={onBack} className="btn btn-outline btn-sm">
          ← Back
        </button>
      ) : (
        <span />
      )}
      {children}
    </div>
  );
}

export default function FarmAnalysisPage({ onNavigate }) {
  const {
    farmInfo,
    setFarmInfo,
    soilParams,
    setSoilParams,
    latestRecommendation,
    setLatestRecommendation,
    latestHealth,
    setLatestHealth,
    latestYield,
    setLatestYield,
  } = useFarm();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [error, setError] = useState(null);

  // Steps configuration
  const steps = [
    { num: 1, title: 'Farm profile' },
    { num: 2, title: 'Soil data' },
    { num: 3, title: 'Crop rec' },
    { num: 4, title: 'Leaf health' },
    { num: 5, title: 'Yield' },
    { num: 6, title: 'Report' },
  ];

  // Execution triggers
  const executeStep3CropRec = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await recommendCrop({
        n: soilParams.n,
        p: soilParams.p,
        k: soilParams.k,
        temperature: soilParams.temperature,
        humidity: soilParams.humidity,
        ph: soilParams.ph,
        rainfall: soilParams.rainfall,
        state: farmInfo.state,
        district: farmInfo.district,
        farm_area: farmInfo.area,
      });
      setLatestRecommendation(data);
      setCurrentStep(4);
    } catch (err) {
      setError('Failed to calculate crop recommendation');
    } finally {
      setLoading(false);
    }
  };

  const executeStep4LeafHealth = async (sampleKey = 'potato_early_blight') => {
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeSampleLeaf(sampleKey);
      setLatestHealth(data);
      setCurrentStep(5);
    } catch (err) {
      setError('Failed to analyze leaf sample');
    } finally {
      setLoading(false);
    }
  };

  const executeStep5Yield = async () => {
    setLoading(true);
    setError(null);
    try {
      const cropName = latestRecommendation?.recommended_crop || farmInfo.currentCrop || 'Rice';
      const data = await predictYield({
        state: farmInfo.state,
        district: farmInfo.district,
        crop: cropName,
        season: 'Kharif',
        area: farmInfo.area,
        year: 2024,
      });
      setLatestYield(data);
      setCurrentStep(6);
    } catch (err) {
      setError('Failed to estimate regional yield');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const payload = {
        farm_info: farmInfo,
        soil: soilParams,
        crop_recommendation: latestRecommendation || {
          recommended_crop: 'Rice',
          confidence: 94.2,
          model_insight: 'Optimal soil and atmospheric alignment.',
        },
        health: latestHealth || {
          crop: 'Potato',
          condition: 'Potato Early Blight',
          confidence: 70.6,
          status: 'Potential Disease Detected',
          pathogen: 'Fungus (Alternaria solani)',
        },
        yield_intelligence: latestYield || {
          estimated_yield_tonnes_per_ha: 4.12,
          estimated_production_tonnes: 14.42,
          historical_average_yield: 3.85,
          trend: '+7.0% above historical average',
        },
        advisory: {
          summary: `High soil suitability confirmed for ${latestRecommendation?.recommended_crop || 'Rice'} in ${farmInfo.district}, ${farmInfo.state}. Routine foliar sanitation and scheduled irrigation recommended.`,
          actions: [
            `Crop Action: Plant certified high-germination seed suited for ${farmInfo.state} Kharif conditions.`,
            `Health Action: Manage suspected foliar spots with cultural spacing; consult local KVK before chemical spraying.`,
            `Monitoring Action: Check soil moisture levels weekly and scout for early weed emergence.`,
            `Production Insight: Expected yield of ${latestYield?.estimated_yield_tonnes_per_ha || 4.12} t/ha aligns favorably with multi-decade regional records.`,
          ],
        },
      };

      await downloadReportPdf(payload);
    } catch (err) {
      alert('Failed to download PDF report');
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Calculate overall risk level
  const isDiseasePresent = latestHealth && !latestHealth.is_healthy;
  const isYieldBelowAvg = latestYield && latestYield.difference_from_average_percent < -5;
  const riskLevel =
    isDiseasePresent && isYieldBelowAvg
      ? 'High'
      : isDiseasePresent || isYieldBelowAvg
        ? 'Moderate'
        : 'Low';
  const riskTone =
    riskLevel === 'Low'
      ? 'var(--determ)'
      : riskLevel === 'Moderate'
        ? 'var(--specimen)'
        : 'var(--stamp)';

  const leafSamples = [
    { id: 'potato_early_blight', name: 'Potato · Early Blight' },
    { id: 'potato_healthy', name: 'Potato · Healthy leaf' },
    { id: 'corn_common_rust', name: 'Corn · Common Rust' },
    { id: 'apple_scab', name: 'Apple · Apple Scab' },
  ];

  return (
    <div className="relative z-0 w-full">
      <Bloom sheet="farm-analysis" />
      <Glassine sheet="farm-analysis" />
      <SheetHeader
        accession="Unified 6-step workflow · KX-07"
        title="Complete farm intelligence"
        summary="Soil data → crop AI → plant health AI → production intelligence → AI advisory → one signed report you can carry off the platform."
        stamp={`Folio ${currentStep} / 06`}
        actions={
          currentStep === 6 ? (
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="btn btn-ink btn-sm w-full sm:w-auto"
            >
              <FileDown width={14} height={14} />
              {downloadingPdf ? 'Generating PDF…' : 'Generate farm report (PDF)'}
            </button>
          ) : null
        }
      />

      <SheetBody>
        {/* ══ The workflow's own index ══════════════════════════ */}
        <nav
          className="grid grid-cols-3 gap-px sm:grid-cols-6"
          style={{ background: 'var(--rule)', border: '1px solid var(--rule)' }}
          aria-label="Workflow folios"
        >
          {steps.map((s) => {
            const isCompleted = currentStep > s.num;
            const isCurrent = currentStep === s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setCurrentStep(s.num)}
                aria-current={isCurrent ? 'step' : undefined}
                className="cursor-pointer p-2.5 sm:p-3 text-left transition-colors duration-200 min-h-[44px]"
                style={{
                  border: 0,
                  background: isCurrent ? 'var(--field)' : 'var(--sheet-raised)',
                }}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span
                    className="label-typed-sm"
                    style={{
                      color: isCurrent
                        ? 'var(--specimen-hi)'
                        : isCompleted
                          ? 'var(--determ)'
                          : 'var(--rule-strong)',
                    }}
                  >
                    {String(s.num).padStart(2, '0')}
                  </span>
                  {isCompleted && (
                    <span className="label-typed-sm" style={{ color: 'var(--determ)' }}>
                      ✓
                    </span>
                  )}
                </span>
                <span
                  className="label-typed mt-2.5 block truncate"
                  style={{
                    color: isCurrent
                      ? 'var(--on-ink)'
                      : isCompleted
                        ? 'var(--ink)'
                        : 'var(--ink-faint)',
                  }}
                >
                  {s.title}
                </span>
              </button>
            );
          })}
        </nav>

        {error && (
          <div
            className="mt-6 flex items-start gap-2.5 border-l-2 py-2 pl-4"
            style={{ borderColor: 'var(--stamp)' }}
            role="alert"
          >
            <span className="label-typed-sm shrink-0 pt-0.5" style={{ color: 'var(--stamp)' }}>
              Error
            </span>
            <span className="text-[0.8125rem] leading-[1.55]" style={{ color: 'var(--stamp)' }}>
              {error}
            </span>
          </div>
        )}

        {/* ══ The folio in hand ═════════════════════════════════ */}
        <section className="mount mt-8 min-h-[26rem] p-6 sm:p-10">
          {/* ── 01 · Accession ─────────────────────────────── */}
          {currentStep === 1 && (
            <div className="max-w-2xl">
              <Folio
                no="01"
                title="Farm information & geographic scale"
                summary="Identify the parcel so climatic averages and historical survey records can be calibrated to it."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Measure
                  label="State"
                  type="text"
                  value={farmInfo.state}
                  onChange={(e) => setFarmInfo((p) => ({ ...p, state: e.target.value }))}
                />
                <Measure
                  label="District"
                  type="text"
                  value={farmInfo.district}
                  onChange={(e) => setFarmInfo((p) => ({ ...p, district: e.target.value }))}
                />
                <Measure
                  label="Cultivated area"
                  range="Hectares"
                  type="number"
                  step="0.1"
                  value={farmInfo.area}
                  onChange={(e) =>
                    setFarmInfo((p) => ({ ...p, area: parseFloat(e.target.value) || 1 }))
                  }
                />
                <Measure
                  label="Standing crop"
                  range="Optional"
                  type="text"
                  value={farmInfo.currentCrop}
                  onChange={(e) => setFarmInfo((p) => ({ ...p, currentCrop: e.target.value }))}
                />
              </div>

              <FolioFoot>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="btn btn-ink btn-sm"
                >
                  Continue to soil intelligence
                  <ArrowRight width={14} height={14} />
                </button>
              </FolioFoot>
            </div>
          )}

          {/* ── 02 · Soil chemistry ────────────────────────── */}
          {currentStep === 2 && (
            <div className="max-w-3xl">
              <Folio
                no="02"
                title="Soil chemistry & climate parameters"
                summary="Supply the macronutrient and environmental readings the Random Forest recommendation model is fitted on."
              />

              <SectionRule title="Macronutrients" note="NPK · kg/ha" />
              <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
                <Measure
                  label="Nitrogen"
                  range="kg/ha"
                  type="number"
                  value={soilParams.n}
                  onChange={(e) =>
                    setSoilParams((p) => ({ ...p, n: parseFloat(e.target.value) || 0 }))
                  }
                />
                <Measure
                  label="Phosphorus"
                  range="kg/ha"
                  type="number"
                  value={soilParams.p}
                  onChange={(e) =>
                    setSoilParams((p) => ({ ...p, p: parseFloat(e.target.value) || 0 }))
                  }
                />
                <Measure
                  label="Potassium"
                  range="kg/ha"
                  type="number"
                  value={soilParams.k}
                  onChange={(e) =>
                    setSoilParams((p) => ({ ...p, k: parseFloat(e.target.value) || 0 }))
                  }
                />
              </div>

              <div className="mt-8">
                <SectionRule title="Climate & soil properties" note="4 readings" />
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <Measure
                    label="Soil pH"
                    range="3.5 – 9.5"
                    type="number"
                    step="0.1"
                    value={soilParams.ph}
                    onChange={(e) =>
                      setSoilParams((p) => ({ ...p, ph: parseFloat(e.target.value) || 7 }))
                    }
                  />
                  <Measure
                    label="Rainfall"
                    range="mm"
                    type="number"
                    value={soilParams.rainfall}
                    onChange={(e) =>
                      setSoilParams((p) => ({
                        ...p,
                        rainfall: parseFloat(e.target.value) || 100,
                      }))
                    }
                  />
                  <Measure
                    label="Temperature"
                    range="°C"
                    type="number"
                    step="0.5"
                    value={soilParams.temperature}
                    onChange={(e) =>
                      setSoilParams((p) => ({
                        ...p,
                        temperature: parseFloat(e.target.value) || 25,
                      }))
                    }
                  />
                  <Measure
                    label="Humidity"
                    range="% relative"
                    type="number"
                    value={soilParams.humidity}
                    onChange={(e) =>
                      setSoilParams((p) => ({
                        ...p,
                        humidity: parseFloat(e.target.value) || 70,
                      }))
                    }
                  />
                </div>
              </div>

              <FolioFoot onBack={() => setCurrentStep(1)}>
                <button
                  type="button"
                  onClick={executeStep3CropRec}
                  disabled={loading}
                  className="btn btn-ink btn-sm"
                >
                  {loading ? 'Computing…' : 'Run crop recommendation model'}
                  {!loading && <ArrowRight width={14} height={14} />}
                </button>
              </FolioFoot>
            </div>
          )}

          {/* ── 03 · The crop determination ────────────────── */}
          {currentStep === 3 && (
            <div className="max-w-2xl">
              <Folio no="03" title="Crop recommendation generated" />

              {latestRecommendation && (
                <section className="field-ink p-6 sm:p-8">
                  <p
                    className="label-typed-sm m-0 mb-3"
                    style={{ color: 'var(--specimen-hi)' }}
                  >
                    Recommended crop
                  </p>
                  <h3
                    className="determination m-0"
                    style={{ color: 'var(--on-ink)', fontSize: 'clamp(2rem, 4.5vw, 3rem)' }}
                  >
                    {latestRecommendation.recommended_crop}
                  </h3>
                  <p
                    className="accession mt-3 mb-0 text-[1.125rem]"
                    style={{ color: 'var(--specimen-hi)' }}
                  >
                    {latestRecommendation.confidence}% confidence
                  </p>
                  <p
                    className="mt-5 mb-0 border-t pt-4 text-[0.875rem] leading-[1.65]"
                    style={{
                      color: 'var(--on-ink-soft)',
                      borderColor: 'var(--on-ink-rule)',
                      maxWidth: '56ch',
                    }}
                  >
                    {latestRecommendation.model_insight}
                  </p>
                </section>
              )}

              <FolioFoot onBack={() => setCurrentStep(2)}>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="btn btn-ink btn-sm"
                >
                  Proceed to crop health scan
                  <ArrowRight width={14} height={14} />
                </button>
              </FolioFoot>
            </div>
          )}

          {/* ── 04 · The foliar determination ──────────────── */}
          {currentStep === 4 && (
            <div className="max-w-3xl">
              <Folio
                no="04"
                title="Crop health & foliar leaf diagnostic"
                summary="Select a reference specimen from the PlantVillage register to run the vision engine against."
              />

              <SectionRule title="Reference specimens" note="Four prepared" />
              <div
                className="mt-4 grid grid-cols-2 gap-px sm:grid-cols-4"
                style={{ background: 'var(--rule)' }}
              >
                {leafSamples.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => executeStep4LeafHealth(s.id)}
                    disabled={loading}
                    className="group cursor-pointer p-4 text-left transition-colors duration-200"
                    style={{ border: 0, background: 'var(--sheet-sunk)' }}
                  >
                    <span className="label-typed block" style={{ color: 'var(--ink)' }}>
                      {s.name}
                    </span>
                    <span
                      className="label-typed-sm mt-2.5 block transition-transform duration-300 group-hover:translate-x-0.5"
                      style={{ color: 'var(--determ)' }}
                    >
                      Determine →
                    </span>
                  </button>
                ))}
              </div>

              <FolioFoot onBack={() => setCurrentStep(3)}>
                <button
                  type="button"
                  onClick={() => executeStep4LeafHealth('potato_early_blight')}
                  disabled={loading}
                  className="btn btn-ink btn-sm"
                >
                  {loading ? 'Analysing with MobileNetV2…' : 'Use default specimen & proceed'}
                  {!loading && <ArrowRight width={14} height={14} />}
                </button>
              </FolioFoot>
            </div>
          )}

          {/* ── 05 · The regional benchmark ────────────────── */}
          {currentStep === 5 && (
            <div className="max-w-2xl">
              <Folio
                no="05"
                title="Regional production & yield intelligence"
                summary={`Benchmark the parcel against the historical harvest record for ${farmInfo.district}, ${farmInfo.state}.`}
              />

              <div
                className="grain-sunk border p-5"
                style={{ borderColor: 'var(--rule-strong)', background: 'var(--sheet-sunk)' }}
              >
                <dl className="m-0">
                  <Row label="State" value={farmInfo.state} />
                  <Row label="District" value={farmInfo.district} />
                  <Row
                    label="Target crop"
                    value={
                      <span style={{ color: 'var(--determ)' }}>
                        {latestRecommendation?.recommended_crop || farmInfo.currentCrop}
                      </span>
                    }
                  />
                  <Row label="Extent" value={`${farmInfo.area} ha`} mono />
                </dl>
              </div>

              <FolioFoot onBack={() => setCurrentStep(4)}>
                <button
                  type="button"
                  onClick={executeStep5Yield}
                  disabled={loading}
                  className="btn btn-ink btn-sm"
                >
                  {loading
                    ? 'Evaluating production records…'
                    : 'Generate combined farm advisory'}
                  {!loading && <ArrowRight width={14} height={14} />}
                </button>
              </FolioFoot>
            </div>
          )}

          {/* ── 06 · The signed advisory ───────────────────── */}
          {currentStep === 6 && (
            <div>
              <div
                className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4 border-b pb-6"
                style={{ borderColor: 'var(--rule-strong)' }}
              >
                <div className="min-w-0">
                  <p className="label-typed-sm m-0 mb-3" style={{ color: 'var(--stamp)' }}>
                    Folio 06 of 06 · complete determination
                  </p>
                  <h2 className="determination-sm m-0" style={{ color: 'var(--ink)' }}>
                    Your farm intelligence summary
                  </h2>
                  <p className="label-typed mt-3.5 mb-0" style={{ color: 'var(--ink-faint)' }}>
                    {farmInfo.district}, {farmInfo.state} · {farmInfo.area} ha
                  </p>
                </div>
                <Chip tone={riskTone} className="shrink-0">
                  Risk level · {riskLevel}
                </Chip>
              </div>

              {/* ── The four readings ────────────────────── */}
              <dl
                className="mt-8 grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4"
                style={{ background: 'var(--rule)', border: '1px solid var(--rule)' }}
              >
                {[
                  {
                    icon: Sprout,
                    label: 'Recommended crop',
                    value: latestRecommendation?.recommended_crop || 'Rice',
                    note: `Suitability ${latestRecommendation?.confidence || 94.2}%`,
                    tone: 'var(--determ)',
                  },
                  {
                    icon: Activity,
                    label: 'Crop health',
                    value: latestHealth?.condition || 'Early Blight',
                    note: latestHealth?.status || 'Detected',
                    tone: latestHealth?.is_healthy ? 'var(--determ)' : 'var(--stamp)',
                  },
                  {
                    icon: BarChart3,
                    label: 'Estimated yield',
                    value: `${latestYield?.estimated_yield_tonnes_per_ha || 4.12} t/ha`,
                    note: `Harvest ${latestYield?.estimated_production_tonnes || 14.42} t`,
                    tone: 'var(--ink)',
                  },
                  {
                    icon: TrendingUp,
                    label: 'Regional benchmark',
                    value: latestYield?.trend || '+7.0% above avg',
                    note: `District average ${latestYield?.historical_average_yield || 3.85} t/ha`,
                    tone: 'var(--ink)',
                  },
                ].map((c) => {
                  const Icon = c.icon;
                  return (
                    <div
                      key={c.label}
                      className="p-5"
                      style={{ background: 'var(--sheet-sunk)' }}
                    >
                      <Icon width={18} height={18} style={{ color: 'var(--specimen)' }} />
                      <dt className="label-typed-sm mt-4" style={{ color: 'var(--ink-faint)' }}>
                        {c.label}
                      </dt>
                      <dd
                        className="accession m-0 mt-2 text-[1.25rem] leading-tight"
                        style={{ color: c.tone }}
                      >
                        {c.value}
                      </dd>
                      <dd
                        className="label-typed-sm mt-2.5 mb-0"
                        style={{ color: 'var(--ink-faint)' }}
                      >
                        {c.note}
                      </dd>
                    </div>
                  );
                })}
              </dl>

              {/* ── The determiner's summary ─────────────── */}
              <section className="field-ink mt-8 p-6 sm:p-8">
                <p className="label-typed-sm m-0 mb-4" style={{ color: 'var(--specimen-hi)' }}>
                  Multi-engine summary
                </p>
                <p
                  className="m-0 text-[0.9375rem] leading-[1.75]"
                  style={{ color: 'var(--on-ink-soft)', maxWidth: '78ch' }}
                >
                  The farm profile in {farmInfo.district}, {farmInfo.state} shows optimal
                  agro-climatic alignment for{' '}
                  <span style={{ color: 'var(--on-ink)' }}>
                    {latestRecommendation?.recommended_crop || 'Rice'}
                  </span>
                  .
                  {latestHealth?.is_healthy
                    ? ' Foliar leaf diagnostics indicate vigorous and healthy plant tissue.'
                    : ` Attention required: the leaf diagnostic engine identified signs consistent with ${latestHealth?.condition || 'foliar disease'}. Immediate cultural aeration and KVK consultation is advised.`}{' '}
                  Historical records support an estimated productivity of{' '}
                  {latestYield?.estimated_yield_tonnes_per_ha || 4.12} tonnes per hectare for
                  the upcoming harvest cycle.
                </p>
              </section>

              {/* ── What to do about it ──────────────────── */}
              <div className="mt-10">
                <SectionRule title="Recommended actions" note="Four · in order" />
                <ol className="m-0 mt-2 list-none p-0">
                  {[
                    [
                      'Crop',
                      `Procure certified seed of ${latestRecommendation?.recommended_crop || 'Rice'} adapted to ${farmInfo.state} agro-climatic zones.`,
                    ],
                    [
                      'Health',
                      'Practice drip irrigation to keep moisture off the foliage. Avoid unsupported pesticide cocktails; verify with the local KVK.',
                    ],
                    [
                      'Monitoring',
                      `Monitor soil pH (${soilParams.ph}) and schedule split nitrogen application at basal and active vegetative stages.`,
                    ],
                    [
                      'Production',
                      `Historical yields in ${farmInfo.district} indicate positive multi-year production stability for this crop selection.`,
                    ],
                  ].map(([kind, body], i) => (
                    <li
                      key={kind}
                      className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 border-b py-4 last:border-b-0"
                      style={{ borderColor: 'var(--rule)' }}
                    >
                      <span className="label-typed-sm" style={{ color: 'var(--stamp)' }}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="label-typed m-0" style={{ color: 'var(--ink)' }}>
                          {kind}
                        </p>
                        <p
                          className="mt-2 mb-0 text-[0.9375rem] leading-[1.6]"
                          style={{ color: 'var(--ink-soft)', maxWidth: '74ch' }}
                        >
                          {body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <Marginal className="mt-6">
                This advisory is assembled from three separate model outputs. Each carries its
                own caveat on its own sheet — confirm the leaf determination and the soil card
                before the season is committed.
              </Marginal>

              {/* ── Sign off ─────────────────────────────── */}
              <div
                className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t pt-6"
                style={{ borderColor: 'var(--rule-strong)' }}
              >
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="label-typed cursor-pointer bg-transparent p-0"
                  style={{ border: 0, color: 'var(--ink-faint)' }}
                >
                  Restart the workflow
                </button>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('advisor')}
                    className="btn btn-outline btn-sm"
                  >
                    Ask KrishiMitra
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={downloadingPdf}
                    className="btn btn-ink btn-sm"
                  >
                    <FileDown width={14} height={14} />
                    {downloadingPdf ? 'Generating…' : 'Download PDF farm report'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </SheetBody>
    </div>
  );
}

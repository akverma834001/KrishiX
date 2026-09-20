import React, { useState, useEffect } from 'react';
import { TrendingUp, AlertCircle, ArrowRight } from 'lucide-react';
import {
  predictYield,
  getProductionStates,
  getProductionDistricts,
  getProductionCrops,
} from '../services/api';
import { useFarm } from '../context/FarmContext';
import { SheetHeader, SheetBody, Panel, SectionRule, Marginal } from '../components/Sheet';
import Bloom from '../components/Bloom';
import Glassine from '../components/Glassine';

/* ─────────────────────────────────────────────────────────────────
   SHEET 05 · YIELD ESTIMATION
   The regressor answers with a figure and, next to it, the district's
 own multi-decade average — so the estimate can be argued with.
   ───────────────────────────────────────────────────────────────── */

const SEASONS = ['Kharif', 'Rabi', 'Whole Year', 'Summer', 'Winter', 'Autumn'];

function Selector({ label, value, options, onChange }) {
  const opts = Array.isArray(options) ? options : [];
  return (
    <label className="block">
      <span className="label-typed-sm mb-1.5 block" style={{ color: 'var(--ink-faint)' }}>
        {label}
      </span>
      <select className="field-box" value={value} onChange={onChange}>
        {opts.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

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

export default function YieldPage({ onNavigate }) {
  const { farmInfo, setFarmInfo, setLatestYield } = useFarm();

  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [crops, setCrops] = useState([]);

  const [formData, setFormData] = useState({
    state: farmInfo.state || 'Punjab',
    district: farmInfo.district || 'LUDHIANA',
    crop: farmInfo.currentCrop || 'Wheat',
    season: 'Rabi',
    area: farmInfo.area || 3.5,
    year: 2024,
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    getProductionStates()
      .then(setStates)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (formData.state) {
      getProductionDistricts(formData.state)
        .then((dList) => {
          setDistricts(dList);
          if (!dList.includes(formData.district)) {
            setFormData((prev) => ({ ...prev, district: dList[0] || '' }));
          }
        })
        .catch(() => {});
    }
  }, [formData.state]);

  useEffect(() => {
    if (formData.state) {
      getProductionCrops(formData.state, formData.district)
        .then((cList) => {
          setCrops(cList);
          if (!cList.includes(formData.crop)) {
            setFormData((prev) => ({ ...prev, crop: cList[0] || 'Wheat' }));
          }
        })
        .catch(() => {});
    }
  }, [formData.state, formData.district]);

  const handlePredict = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await predictYield(formData);
      setResult(data);
      setLatestYield(data);
    } catch (err) {
      setError(err.message || 'Failed to estimate yield');
    } finally {
      setLoading(false);
    }
  };

  const above = result && result.difference_from_average_percent >= 0;

  return (
    <div className="relative z-0 w-full">
      <Bloom sheet="yield" />
      <Glassine sheet="yield" />
      <SheetHeader
        accession="Statistical regression engine · KX-05"
        title="Yield intelligence & harvest estimation"
        summary="Estimate harvest yield with a Random Forest regressor fitted on 246,091 Indian agricultural survey records — reported next to the district's own historical average, never on its own."
        stamp="R² = 0.898"
      />

      <SheetBody>
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* ══ The entry register ═══════════════════════════════ */}
          <div className="lg:col-span-5">
            <Panel title="Field parameters" note="Random Forest · R² 0.898">
              <form onSubmit={handlePredict}>
                <SectionRule title="Accession" note="Location" />
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <Selector
                    label="State"
                    value={formData.state}
                    options={states}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, state: e.target.value }))
                    }
                  />
                  <Selector
                    label="District"
                    value={formData.district}
                    options={districts}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, district: e.target.value }))
                    }
                  />
                </div>

                <div className="mt-8">
                  <SectionRule title="What is standing" note="Crop & season" />
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <Selector
                      label="Target crop"
                      value={formData.crop}
                      options={crops}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, crop: e.target.value }))
                      }
                    />
                    <Selector
                      label="Season"
                      value={formData.season}
                      options={SEASONS}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, season: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="mt-8">
                  <SectionRule title="Extent" note="Area & year" />
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <Measure
                      label="Cultivated area"
                      range="Hectares"
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={formData.area}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          area: parseFloat(e.target.value) || 1,
                        }))
                      }
                    />
                    <Measure
                      label="Crop year"
                      range="1997 – 2024"
                      type="number"
                      value={formData.year}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          year: parseInt(e.target.value) || 2024,
                        }))
                      }
                    />
                  </div>
                </div>

                {error && (
                  <div
                    className="mt-7 flex items-start gap-2.5 border-l-2 py-2 pl-4"
                    style={{ borderColor: 'var(--stamp)' }}
                    role="alert"
                  >
                    <AlertCircle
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

                <button type="submit" disabled={loading} className="btn btn-ink mt-8 w-full">
                  {loading ? 'Calculating regression estimates…' : 'Estimate the harvest'}
                  {!loading && <TrendingUp width={15} height={15} />}
                </button>
              </form>
            </Panel>
          </div>

          {/* ══ The estimate ═════════════════════════════════════ */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {!result && !loading && (
              <div
                className="grain-sunk border p-6 text-center sm:p-14"
                style={{ borderColor: 'var(--rule-strong)', background: 'var(--sheet-sunk)' }}
              >
                <p className="label-typed-sm m-0" style={{ color: 'var(--stamp)' }}>
                  Awaiting estimate
                </p>
                <h3 className="determination-xs mt-4 mb-0" style={{ color: 'var(--ink)' }}>
                  No figure has been entered on this sheet.
                </h3>
                <p
                  className="mx-auto mt-4 mb-0 text-[0.875rem] leading-[1.65]"
                  style={{ color: 'var(--ink-soft)', maxWidth: '48ch' }}
                >
                  Set the state, district, crop and extent, then estimate the harvest to see the
                  model's figure against the district's own historical benchmark.
                </p>
                <button
                  type="button"
                  onClick={() => handlePredict()}
                  className="btn btn-sheet btn-sm mt-7"
                >
                  Run with current values
                </button>
              </div>
            )}

            {result && (
              <>
                {/* ── The two readings, at scale ─────────────── */}
                <section className="field-ink p-6 sm:p-8">
                  <div
                    className="mb-7 flex flex-wrap items-baseline justify-between gap-3 border-b pb-3"
                    style={{ borderColor: 'var(--on-ink-rule)' }}
                  >
                    <span className="label-typed" style={{ color: 'var(--specimen-hi)' }}>
                      Estimated production
                    </span>
                    <span className="label-typed-sm" style={{ color: 'var(--on-ink-soft)' }}>
                      {result.crop} · {result.season}
                    </span>
                  </div>

                  <dl className="m-0 grid gap-8 sm:grid-cols-2">
                    <div>
                      <dt
                        className="label-typed-sm m-0"
                        style={{ color: 'var(--on-ink-soft)' }}
                      >
                        Estimated yield
                      </dt>
                      <dd className="reading m-0 mt-3" style={{ color: 'var(--on-ink)' }}>
                        <span
                          style={{
                            fontSize: 'clamp(2.25rem, 5vw, 3rem)',
                            fontWeight: 600,
                            lineHeight: 1,
                          }}
                        >
                          {result.estimated_yield_tonnes_per_ha}
                        </span>
                        <span
                          className="label-typed-sm"
                          style={{ color: 'var(--on-ink-soft)' }}
                        >
                          t/ha
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt
                        className="label-typed-sm m-0"
                        style={{ color: 'var(--on-ink-soft)' }}
                      >
                        Estimated harvest
                      </dt>
                      <dd className="reading m-0 mt-3" style={{ color: 'var(--on-ink)' }}>
                        <span
                          style={{
                            fontSize: 'clamp(2.25rem, 5vw, 3rem)',
                            fontWeight: 600,
                            lineHeight: 1,
                          }}
                        >
                          {result.estimated_production_tonnes}
                        </span>
                        <span
                          className="label-typed-sm"
                          style={{ color: 'var(--on-ink-soft)' }}
                        >
                          tonnes
                        </span>
                      </dd>
                    </div>
                  </dl>

                  <div
                    className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-5"
                    style={{ borderColor: 'var(--on-ink-rule)' }}
                  >
                    <p className="label-typed-sm m-0" style={{ color: 'var(--on-ink-soft)' }}>
                      {result.district}, {result.state} · {result.cultivated_area_hectares} ha
                    </p>
                    <p
                      className="label-typed m-0"
                      style={{ color: above ? 'var(--specimen-hi)' : 'var(--stamp)' }}
                    >
                      {result.trend} ({result.difference_from_average_percent > 0 ? '+' : ''}
                      {result.difference_from_average_percent}%)
                    </p>
                  </div>
                </section>

                {/* ── What it is being set against ───────────── */}
                <Panel
                  title="Historical benchmark comparison"
                  note={`${result.historical_records_basis} surveyed seasons`}
                >
                  <div
                    className="grid gap-px sm:grid-cols-2"
                    style={{ background: 'var(--rule)' }}
                  >
                    <div className="p-5" style={{ background: 'var(--sheet-sunk)' }}>
                      <p className="label-typed-sm m-0" style={{ color: 'var(--ink-faint)' }}>
                        Historical state average
                      </p>
                      <p className="reading m-0 mt-2.5" style={{ color: 'var(--ink)' }}>
                        <span style={{ fontSize: '1.75rem', fontWeight: 500, lineHeight: 1 }}>
                          {result.historical_average_yield}
                        </span>
                        <span className="label-typed-sm" style={{ color: 'var(--ink-faint)' }}>
                          t/ha
                        </span>
                      </p>
                      <p
                        className="label-typed-sm mt-3 mb-0"
                        style={{ color: 'var(--ink-faint)' }}
                      >
                        {result.historical_records_basis} surveyed seasons
                      </p>
                    </div>

                    <div className="p-5" style={{ background: 'var(--sheet-sunk)' }}>
                      <p className="label-typed-sm m-0" style={{ color: 'var(--ink-faint)' }}>
                        Model performance
                      </p>
                      <p className="reading m-0 mt-2.5" style={{ color: 'var(--determ)' }}>
                        <span style={{ fontSize: '1.75rem', fontWeight: 500, lineHeight: 1 }}>
                          R² {result.model_metadata?.r2_score}
                        </span>
                      </p>
                      <p
                        className="label-typed-sm mt-3 mb-0"
                        style={{ color: 'var(--ink-faint)' }}
                      >
                        MAE {result.model_metadata?.mae} t/ha on held-out records
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-7 border-l-2 py-1 pl-4"
                    style={{ borderColor: 'var(--determ)' }}
                  >
                    <p className="label-typed-sm m-0" style={{ color: 'var(--determ)' }}>
                      Agronomic yield insight
                    </p>
                    <p
                      className="mt-2 mb-0 text-[0.875rem] leading-[1.65]"
                      style={{ color: 'var(--ink-soft)' }}
                    >
                      Expected output is {above ? 'favourable against' : 'slightly below'} the
                      regional multi-year average. Maintaining scheduled irrigation and a
                      balanced basal NPK is what closes the gap between an estimate and a
                      harvest.
                    </p>
                  </div>

                  <div
                    className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t pt-6"
                    style={{ borderColor: 'var(--rule-strong)' }}
                  >
                    <span className="label-typed-sm" style={{ color: 'var(--ink-faint)' }}>
                      Next · put the figure to the advisor
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('advisor')}
                      className="btn btn-ink btn-sm"
                    >
                      Open the AI advisor
                      <ArrowRight width={14} height={14} />
                    </button>
                  </div>
                </Panel>

                {/* ── The caveat that travels with the reading ─ */}
                <div
                  className="border-l-2 py-1 pl-4"
                  style={{ borderColor: 'var(--rule-strong)' }}
                  role="note"
                >
                  <p className="label-typed-sm m-0" style={{ color: 'var(--ink-faint)' }}>
                    Responsible AI notice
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

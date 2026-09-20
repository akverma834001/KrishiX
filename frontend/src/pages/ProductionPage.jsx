import React, { useState, useEffect } from 'react';
import { TrendingUp, RefreshCw, AlertCircle } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  getProductionStates,
  getProductionDistricts,
  getProductionCrops,
  getProductionSeasons,
  getProductionAnalytics,
} from '../services/api';
import { useFarm } from '../context/FarmContext';
import { SheetHeader, SheetBody, Panel, SheetTooltip, CHART_INKS } from '../components/Sheet';
import Bloom from '../components/Bloom';
import Glassine from '../components/Glassine';

/* ─────────────────────────────────────────────────────────────────
   SHEET 04 · THE DISTRICT'S OWN HISTORY
   246,091 Ministry of Agriculture survey records, filtered down to
 one parcel's district and read back as five plates.
   ───────────────────────────────────────────────────────────────── */

/** A filter on the register: a labelled select cut into the board. */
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

/** One plate on the sheet: its number, what it plots, and how to read it. */
function Plate({ no, title, note, children, className = '' }) {
  return (
    <Panel title={`Plate ${no} · ${title}`} note={note} className={className}>
      {children}
    </Panel>
  );
}

const AXIS = { fontSize: 10, stroke: 'var(--rule-strong)' };

export default function ProductionPage({ onNavigate }) {
  const { farmInfo, setFarmInfo } = useFarm();

  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [crops, setCrops] = useState([]);
  const [seasons, setSeasons] = useState([]);

  const [filters, setFilters] = useState({
    state: farmInfo.state || 'Punjab',
    district: farmInfo.district || 'LUDHIANA',
    crop: 'Wheat',
    season: 'All',
    start_year: 1997,
    end_year: 2015,
  });

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load initial filter dropdowns
  useEffect(() => {
    Promise.all([getProductionStates(), getProductionSeasons()])
      .then(([st, sn]) => {
        setStates(st);
        setSeasons(['All', ...sn]);
      })
      .catch(() => {});
  }, []);

  // Update districts when state changes
  useEffect(() => {
    if (filters.state && filters.state !== 'All') {
      getProductionDistricts(filters.state)
        .then((distList) => {
          setDistricts(['All', ...distList]);
          if (!distList.includes(filters.district)) {
            setFilters((prev) => ({ ...prev, district: distList[0] || 'All' }));
          }
        })
        .catch(() => {});
    } else {
      setDistricts(['All']);
    }
  }, [filters.state]);

  // Update crops when state or district changes
  useEffect(() => {
    getProductionCrops(
      filters.state !== 'All' ? filters.state : null,
      filters.district !== 'All' ? filters.district : null,
    )
      .then((cropList) => {
        setCrops(['All', ...cropList]);
      })
      .catch(() => {});
  }, [filters.state, filters.district]);

  // Fetch analytics data
  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProductionAnalytics(filters);
      setAnalytics(data);
      if (filters.state !== 'All') {
        setFarmInfo((prev) => ({
          ...prev,
          state: filters.state,
          district: filters.district !== 'All' ? filters.district : prev.district,
          currentCrop: filters.crop !== 'All' ? filters.crop : prev.currentCrop,
        }));
      }
    } catch (err) {
      setError(err.message || 'Failed to load agricultural records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [filters.state, filters.district, filters.crop, filters.season]);

  const holdings = analytics
    ? [
        {
          label: 'Total production',
          value: analytics.total_production.toLocaleString('en-IN'),
          unit: 'Metric tonnes',
          tone: 'var(--ink)',
        },
        {
          label: 'Cultivated area',
          value: analytics.total_area.toLocaleString('en-IN'),
          unit: 'Hectares',
          tone: 'var(--ink)',
        },
        {
          label: 'Calculated yield',
          value: analytics.calculated_yield,
          unit: 'Tonnes / hectare',
          tone: 'var(--determ)',
        },
        {
          label: 'Records analysed',
          value: analytics.record_count.toLocaleString('en-IN'),
          unit: 'Survey entries',
          tone: 'var(--ink)',
        },
      ]
    : [];

  return (
    <div className="relative z-0 w-full">
      <Bloom sheet="production" />
      <Glassine sheet="production" />
      <SheetHeader
        accession="Historical analytics engine · KX-04"
        title="India agricultural production intelligence"
        summary="Aggregated multi-decade readings across 246,091 official Ministry of Agriculture survey records, 1997–2015. Filter down to one district and the plates redraw against it."
        stamp="246,091 records"
        actions={
          <button
            type="button"
            onClick={() => onNavigate('yield')}
            className="btn btn-ink btn-sm"
          >
            <TrendingUp width={14} height={14} />
            Predict future yield
          </button>
        }
      />

      <SheetBody>
        {/* ══ The filter register ═══════════════════════════════ */}
        <Panel title="Filter agricultural records" note="Indexed sub-millisecond queries">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <Selector
              label="State"
              value={filters.state}
              options={states}
              onChange={(e) => setFilters((prev) => ({ ...prev, state: e.target.value }))}
            />
            <Selector
              label="District"
              value={filters.district}
              options={districts}
              onChange={(e) => setFilters((prev) => ({ ...prev, district: e.target.value }))}
            />
            <Selector
              label="Crop"
              value={filters.crop}
              options={crops}
              onChange={(e) => setFilters((prev) => ({ ...prev, crop: e.target.value }))}
            />
            <Selector
              label="Season"
              value={filters.season}
              options={seasons}
              onChange={(e) => setFilters((prev) => ({ ...prev, season: e.target.value }))}
            />
            <div className="col-span-2 flex items-end sm:col-span-1">
              <button
                type="button"
                onClick={loadAnalytics}
                disabled={loading}
                className="btn btn-ink btn-sm w-full"
              >
                <RefreshCw
                  width={14}
                  height={14}
                  className={loading ? 'animate-spin' : undefined}
                />
                Apply filters
              </button>
            </div>
          </div>

          {error && (
            <div
              className="mt-5 flex items-start gap-2.5 border-l-2 py-2 pl-4"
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
        </Panel>

        {/* ══ What the filter returned ══════════════════════════ */}
        {analytics && (
          <dl
            className="mt-8 grid grid-cols-2 gap-px lg:grid-cols-4"
            style={{ background: 'var(--rule)', border: '1px solid var(--rule)' }}
          >
            {holdings.map((h) => (
              <div key={h.label} className="p-5" style={{ background: 'var(--sheet-raised)' }}>
                <dt className="label-typed-sm m-0" style={{ color: 'var(--ink-faint)' }}>
                  {h.label}
                </dt>
                <dd
                  className="accession m-0 mt-2.5 text-[1.625rem] leading-none sm:text-[2rem]"
                  style={{ color: h.tone }}
                >
                  {h.value}
                </dd>
                <dd
                  className="label-typed-sm mt-2.5 mb-0"
                  style={{ color: 'var(--ink-faint)' }}
                >
                  {h.unit}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* ══ The five plates ═══════════════════════════════════ */}
        {analytics && !analytics.empty && (
          <div className="mt-8 flex flex-col gap-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Plate no="01" title="Production trend" note="Tonnes vs year">
                <div className="h-64 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.production_trend}>
                      <CartesianGrid strokeDasharray="2 4" vertical={false} />
                      <XAxis dataKey="year" {...AXIS} />
                      <YAxis {...AXIS} />
                      <Tooltip
                        content={<SheetTooltip unit=" t" />}
                        cursor={{ stroke: 'var(--rule-strong)' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="production"
                        name="Production"
                        stroke="var(--determ)"
                        strokeWidth={2}
                        dot={{ r: 2.5, fill: 'var(--determ)', strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: 'var(--determ)', strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p
                  className="mt-4 mb-0 border-t pt-3 text-[0.75rem] leading-[1.55]"
                  style={{ color: 'var(--ink-faint)', borderColor: 'var(--rule)' }}
                >
                  Aggregated annual harvest volume for the selection above.
                </p>
              </Plate>

              <Plate no="03" title="Historical yield" note="Tonnes / hectare">
                <div className="h-64 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.yield_trend}>
                      <CartesianGrid strokeDasharray="2 4" vertical={false} />
                      <XAxis dataKey="year" {...AXIS} />
                      <YAxis {...AXIS} />
                      <Tooltip
                        content={<SheetTooltip unit=" t/ha" />}
                        cursor={{ fill: 'color-mix(in oklab, var(--ink) 5%, transparent)' }}
                      />
                      <Bar dataKey="yield" name="Yield" fill="var(--specimen)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p
                  className="mt-4 mb-0 border-t pt-3 text-[0.75rem] leading-[1.55]"
                  style={{ color: 'var(--ink-faint)', borderColor: 'var(--rule)' }}
                >
                  Yield is derived — annual production divided by cultivated area, not a
                  separately surveyed figure.
                </p>
              </Plate>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Plate no="04" title="Top crops by production" note="Ranked · top 10">
                  <div className="h-72 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        layout="vertical"
                        data={analytics.top_crops}
                        margin={{ top: 5, right: 20, left: 30, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="2 4" horizontal={false} />
                        <XAxis type="number" {...AXIS} />
                        <YAxis type="category" dataKey="crop" {...AXIS} width={90} />
                        <Tooltip
                          content={<SheetTooltip unit=" t" />}
                          cursor={{ fill: 'color-mix(in oklab, var(--ink) 5%, transparent)' }}
                        />
                        <Bar dataKey="production" name="Production" fill="var(--determ)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Plate>
              </div>

              <div className="lg:col-span-5">
                <Plate
                  no="05"
                  title="Seasonal share"
                  note="Kharif · Rabi · Summer · Whole year"
                >
                  <div className="flex h-72 w-full min-w-0 items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.season_distribution}
                          dataKey="production"
                          nameKey="season"
                          cx="50%"
                          cy="50%"
                          outerRadius={82}
                          innerRadius={46}
                          paddingAngle={2}
                          stroke="var(--sheet-raised)"
                          strokeWidth={1}
                          label={({ season, percent }) =>
                            `${season} ${(percent * 100).toFixed(0)}%`
                          }
                          labelLine={false}
                        >
                          {analytics.season_distribution.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={CHART_INKS[index % CHART_INKS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<SheetTooltip unit=" t" />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </Plate>
              </div>
            </div>

            <Plate no="02" title="Area against production" note="Correlation · scatter">
              <div className="h-64 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 10, left: 10 }}>
                    <CartesianGrid strokeDasharray="2 4" />
                    <XAxis type="number" dataKey="area" name="Area (ha)" {...AXIS} />
                    <YAxis type="number" dataKey="production" name="Production (t)" {...AXIS} />
                    <Tooltip
                      cursor={{ strokeDasharray: '2 4', stroke: 'var(--rule-strong)' }}
                      content={<SheetTooltip />}
                    />
                    <Scatter
                      name="Survey record"
                      data={analytics.area_vs_production}
                      fill="var(--determ)"
                      fillOpacity={0.5}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <p
                className="mt-4 mb-0 border-t pt-3 text-[0.75rem] leading-[1.55]"
                style={{ color: 'var(--ink-faint)', borderColor: 'var(--rule)' }}
              >
                Each mark is one surveyed record. Density along the diagonal is the district's
                own yield band.
              </p>
            </Plate>
          </div>
        )}

        {/* ══ Nothing was accessioned for this selection ════════ */}
        {analytics?.empty && (
          <div
            className="grain-sunk mt-8 border p-10 text-center sm:p-14"
            style={{ borderColor: 'var(--rule-strong)', background: 'var(--sheet-sunk)' }}
            role="status"
          >
            <p className="label-typed-sm m-0" style={{ color: 'var(--stamp)' }}>
              No records accessioned
            </p>
            <h3 className="determination-xs mt-4 mb-0" style={{ color: 'var(--ink)' }}>
              Nothing in the register matches this selection.
            </h3>
            <p
              className="mx-auto mt-4 mb-0 text-[0.875rem] leading-[1.65]"
              style={{ color: 'var(--ink-soft)', maxWidth: '48ch' }}
            >
              Broaden the filters — choose <em>All</em> seasons, or a widely surveyed crop such
              as Rice or Wheat.
            </p>
          </div>
        )}
      </SheetBody>
    </div>
  );
}

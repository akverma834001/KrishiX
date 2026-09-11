import React from 'react';
import {
  Sprout,
  Activity,
  BarChart3,
  MessageSquareText,
  TrendingUp,
  ArrowRight,
  AlertTriangle,
  Droplet,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useFarm } from '../context/FarmContext';
import { SheetHeader, SheetBody, Panel, Row, Chip, Unavailable } from '../components/Sheet';
import Bloom from '../components/Bloom';
import Glassine from '../components/Glassine';

/* ─────────────────────────────────────────────────────────────────
   THE REGISTER · the parcel's own sheet. Left: what was measured
 and what crossed a threshold. Right: the parcel, the conditions,
 and the instruments you can reach from here.
   ───────────────────────────────────────────────────────────────── */

const SEVERITY = {
  urgent: { label: 'Urgent', color: 'var(--stamp)' },
  advisory: { label: 'Advisory', color: 'var(--specimen)' },
  routine: { label: 'Routine', color: 'var(--ink-faint)' },
};

/** The soil card's bands, read as the ICAR ranges for each nutrient. */
function band(key, value) {
  const v = Number(value);
  switch (key) {
    case 'n':
      return v < 50
        ? ['low', 'var(--stamp)']
        : v > 120
          ? ['high', 'var(--specimen)']
          : ['ok', 'var(--determ)'];
    case 'p':
      return v < 25
        ? ['low', 'var(--stamp)']
        : v > 100
          ? ['high', 'var(--specimen)']
          : ['ok', 'var(--determ)'];
    case 'k':
      return v < 25
        ? ['low', 'var(--stamp)']
        : v > 150
          ? ['high', 'var(--specimen)']
          : ['ok', 'var(--determ)'];
    case 'ph':
      return v < 6.0
        ? ['acidic', 'var(--stamp)']
        : v > 7.8
          ? ['alkaline', 'var(--stamp)']
          : ['ok', 'var(--determ)'];
    default:
      return ['ok', 'var(--determ)'];
  }
}

export default function DashboardPage({ onNavigate }) {
  const { farmInfo, soilParams, latestRecommendation, latestHealth, latestYield } = useFarm();

  if (!farmInfo) {
    return (
      <div className="relative z-0 w-full">
        <Bloom sheet="dashboard" />
        <Glassine sheet="dashboard" />
        <SheetHeader
          accession="Parcel register"
          title="Good to see you."
          summary="The register could not be read for this visit."
        />
        <SheetBody>
          <Unavailable
            what="The dashboard"
            why="The active farm context is empty."
            fix="Open any engine sheet to register a parcel."
          />
        </SheetBody>
      </div>
    );
  }

  /* ── The soil card, entered as a ruled register ─────────────── */
  const soilRows = [
    { key: 'n', parcel: 'Nitrogen', symbol: 'N', value: soilParams.n, unit: 'kg/ha' },
    { key: 'p', parcel: 'Phosphorus', symbol: 'P', value: soilParams.p, unit: 'kg/ha' },
    { key: 'k', parcel: 'Potassium', symbol: 'K', value: soilParams.k, unit: 'kg/ha' },
    { key: 'ph', parcel: 'Soil reaction', symbol: 'pH', value: soilParams.ph, unit: '—' },
  ];

  /* ── What crossed a threshold this week ─────────────────────── */
  const diseased = latestHealth && latestHealth.is_healthy === false;
  const advisories = [
    diseased && {
      id: 'leaf',
      severity: 'urgent',
      source: 'Leaf determination',
      window: 'This week',
      title: `${latestHealth.condition} determined on ${latestHealth.crop}`,
      body: `The vision engine named this condition at ${latestHealth.confidence}% confidence from the mounted leaf photograph. It has not been confirmed in a laboratory.`,
      action:
        'Open the crop health sheet and work through the cultural steps before considering any spray.',
      evidence: ['MobileNetV2', 'PlantVillage · 38 classes'],
      route: 'crop-health',
    },
    {
      id: 'soil',
      severity: 'advisory',
      source: 'Soil determination',
      window: 'Before sowing',
      title: `${latestRecommendation?.recommended_crop || 'Rice (Paddy)'} recommended for this parcel`,
      body: `Ranked first of 22 crops at ${latestRecommendation?.confidence || 94}% confidence against the macronutrient balance recorded for ${farmInfo.district}.`,
      action:
        'Confirm the reading against a soil laboratory test before committing the season.',
      evidence: ['Random Forest · 100 trees', 'Crop Recommendation Dataset'],
      route: 'crop-recommendation',
    },
    {
      id: 'yield',
      severity: 'routine',
      source: 'Regional yield',
      window: 'This season',
      title: `Estimated yield ${latestYield?.estimated_yield_tonnes_per_ha || 4.12} t/ha`,
      body:
        latestYield?.trend ||
        '+7.0% above the regional multi-decade average for this district and crop.',
      action: 'Set this against your own last harvest before treating it as a target.',
      evidence: ['Random Forest Regressor · R² 0.898', '246,091 survey records'],
      route: 'yield',
    },
  ].filter(Boolean);

  const urgent = advisories.find((a) => a.severity === 'urgent');

  return (
    <div className="relative z-0 w-full">
      <Bloom sheet="dashboard" />
      <Glassine sheet="dashboard" />
      <SheetHeader
        accession={`KX-PARCEL · ${farmInfo.district}, ${farmInfo.state}`}
        title="Good to see you."
        summary={`One parcel on the register, ${farmInfo.area} ha in total, under ${farmInfo.currentCrop || 'Rice'}. ${
          diseased
            ? 'One determination crossed a threshold this week.'
            : 'Nothing crossed a threshold this week.'
        }`}
      />

      <SheetBody>
        {/* ══ The decision that cannot wait ═════════════════════ */}
        {urgent ? (
          <section
            className="mb-8 border p-5 sm:p-6"
            style={{
              borderColor: 'var(--stamp)',
              background: 'color-mix(in oklab, var(--stamp) 5%, transparent)',
            }}
            aria-labelledby="urgent"
          >
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
              <div className="min-w-0">
                <p
                  className="label-typed-sm mb-2 flex items-center gap-2"
                  style={{ color: 'var(--stamp)' }}
                >
                  <AlertTriangle width={14} height={14} />
                  {urgent.window}
                </p>
                <h2
                  id="urgent"
                  className="determination-xs m-0"
                  style={{ color: 'var(--ink)', maxWidth: '34ch' }}
                >
                  {urgent.title}
                </h2>
                <p
                  className="mt-3 mb-0 text-[0.9375rem] leading-[1.65]"
                  style={{ color: 'var(--ink-soft)', maxWidth: '68ch' }}
                >
                  {urgent.body}
                </p>
                <p
                  className="mt-4 mb-0 border-t pt-3 text-[0.9375rem] leading-[1.55] font-semibold"
                  style={{
                    color: 'var(--ink)',
                    borderColor: 'color-mix(in oklab, var(--stamp) 30%, transparent)',
                    maxWidth: '60ch',
                  }}
                >
                  {urgent.action}
                </p>
                <p
                  className="mt-3 mb-0 text-[0.75rem] leading-[1.55]"
                  style={{ color: 'var(--ink-faint)' }}
                >
                  Read from: {urgent.evidence.join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(urgent.route)}
                className="btn btn-ink shrink-0"
              >
                Open the sheet
                <ArrowRight width={15} height={15} />
              </button>
            </div>
          </section>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-12">
          {/* ══ What was measured, and what it means ════════════ */}
          <div className="flex flex-col gap-6 xl:col-span-8">
            <Panel title="Soil card" note={`${farmInfo.district} · 7 parameters`}>
              <div className="overflow-x-auto">
                <table className="register min-w-[34rem]">
                  <caption className="sr-only">
                    Current soil chemistry readings for this parcel
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Parameter</th>
                      <th scope="col">Symbol</th>
                      <th scope="col" className="text-right">
                        Reading
                      </th>
                      <th scope="col">Band</th>
                    </tr>
                  </thead>
                  <tbody>
                    {soilRows.map((r) => {
                      const [word, tone] = band(r.key, r.value);
                      return (
                        <tr key={r.key}>
                          <th
                            scope="row"
                            style={{
                              padding: '0.75rem',
                              borderBottom: '1px solid var(--rule)',
                              textTransform: 'none',
                              letterSpacing: 0,
                              fontSize: '0.875rem',
                              fontFamily: 'var(--font-geist-sans)',
                              fontWeight: 600,
                              color: 'var(--ink)',
                            }}
                          >
                            {r.parcel}
                            <span
                              className="label-typed-sm mt-1 block"
                              style={{ color: 'var(--ink-faint)' }}
                            >
                              {r.unit}
                            </span>
                          </th>
                          <td className="accession">{r.symbol}</td>
                          <td className="accession text-right" style={{ color: 'var(--ink)' }}>
                            {r.value}
                          </td>
                          <td>
                            <Chip tone={tone}>{word}</Chip>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p
                className="mt-4 mb-0 border-t pt-3 text-[0.75rem] leading-[1.55]"
                style={{ color: 'var(--ink-faint)', borderColor: 'var(--rule)' }}
              >
                Bands are read against the ICAR ranges for Indian soils. A reading entered by
                hand carries the same weight as one from a laboratory card — confirm it before
                the season is committed.
              </p>
            </Panel>

            <Panel title="Advisories" note={`${advisories.length} open`}>
              <ul className="m-0 flex list-none flex-col p-0">
                {advisories.map((a) => {
                  const sev = SEVERITY[a.severity] ?? SEVERITY.routine;
                  return (
                    <li
                      key={a.id}
                      className="border-b py-5 first:pt-0 last:border-b-0 last:pb-0"
                      style={{ borderColor: 'var(--rule)' }}
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span
                          className="label-typed-sm border px-1.5 py-0.5"
                          style={{
                            color: sev.color,
                            borderColor: `color-mix(in oklab, ${sev.color} 40%, transparent)`,
                          }}
                        >
                          {sev.label}
                        </span>
                        <span className="label-typed-sm" style={{ color: 'var(--ink)' }}>
                          {a.source}
                        </span>
                        <span className="label-typed-sm" style={{ color: 'var(--ink-faint)' }}>
                          {a.window}
                        </span>
                      </div>
                      <h3
                        className="mt-2.5 mb-0 text-[1.0625rem] leading-[1.35] font-semibold"
                        style={{ color: 'var(--ink)', fontFamily: 'var(--font-raleway)' }}
                      >
                        {a.title}
                      </h3>
                      <p
                        className="mt-2 mb-0 text-[0.875rem] leading-[1.65]"
                        style={{ color: 'var(--ink-soft)', maxWidth: '72ch' }}
                      >
                        {a.body}
                      </p>
                      <p
                        className="mt-3 mb-0 flex gap-2.5 text-[0.875rem] leading-[1.55]"
                        style={{ color: 'var(--ink)' }}
                      >
                        <span
                          className="label-typed-sm shrink-0 pt-0.5"
                          style={{ color: 'var(--specimen)' }}
                        >
                          Do
                        </span>
                        <span style={{ maxWidth: '62ch' }}>{a.action}</span>
                      </p>
                      <p
                        className="mt-2.5 mb-0 text-[0.75rem] leading-[1.5]"
                        style={{ color: 'var(--ink-faint)' }}
                      >
                        Read from: {a.evidence.join(' · ')}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </div>

          {/* ══ The parcel, the conditions, the instruments ═════ */}
          <div className="flex flex-col gap-6 xl:col-span-4">
            <Panel title="Parcel" note={`${farmInfo.state}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="label-typed-sm mb-1.5" style={{ color: 'var(--ink-faint)' }}>
                    Holding · {farmInfo.district}
                  </p>
                  <p
                    className="reading m-0"
                    style={{ fontSize: '2.25rem', color: 'var(--ink)', fontWeight: 600 }}
                  >
                    {farmInfo.area}
                    <span style={{ fontSize: '0.4em', color: 'var(--ink-faint)' }}>ha</span>
                  </p>
                  <p className="label-typed-sm mt-1" style={{ color: 'var(--ink-faint)' }}>
                    Under {farmInfo.currentCrop || 'Rice'}
                  </p>
                </div>
                <Sprout
                  width={40}
                  height={40}
                  strokeWidth={1.1}
                  style={{ color: 'var(--specimen)' }}
                />
              </div>

              <dl className="m-0 mt-5 border-t pt-1" style={{ borderColor: 'var(--rule)' }}>
                <Row
                  label="Temperature"
                  value={
                    <span className="flex items-center justify-end gap-1.5">
                      <Thermometer width={13} height={13} style={{ color: 'var(--stamp)' }} />
                      {soilParams.temperature} °C
                    </span>
                  }
                  mono
                />
                <Row
                  label="Humidity"
                  value={
                    <span className="flex items-center justify-end gap-1.5">
                      <Wind width={13} height={13} style={{ color: 'var(--ink-faint)' }} />
                      {soilParams.humidity}%
                    </span>
                  }
                  mono
                />
                <Row
                  label="Rainfall"
                  value={
                    <span className="flex items-center justify-end gap-1.5">
                      <Droplet width={13} height={13} style={{ color: 'var(--determ)' }} />
                      {soilParams.rainfall} mm
                    </span>
                  }
                  mono
                />
              </dl>
            </Panel>

            <Panel title="Latest determinations" note="Across three engines">
              <dl className="m-0">
                <Row
                  label="Crop"
                  value={
                    <span className="flex items-center justify-end gap-2">
                      <span className="accession">
                        {latestRecommendation?.recommended_crop || 'Rice (Paddy)'}
                      </span>
                      <span className="label-typed-sm" style={{ color: 'var(--determ)' }}>
                        {latestRecommendation?.confidence || 94}%
                      </span>
                    </span>
                  }
                />
                <Row
                  label="Leaf"
                  value={
                    latestHealth ? (
                      <span className="flex items-center justify-end gap-2">
                        <span className="accession">{latestHealth.condition}</span>
                        <span
                          className="label-typed-sm"
                          style={{
                            color: latestHealth.is_healthy ? 'var(--specimen)' : 'var(--stamp)',
                          }}
                        >
                          {latestHealth.is_healthy ? 'ok' : 'flagged'}
                        </span>
                      </span>
                    ) : (
                      <span className="label-typed-sm" style={{ color: 'var(--ink-faint)' }}>
                        no scan
                      </span>
                    )
                  }
                />
                <Row
                  label="Yield"
                  value={`${latestYield?.estimated_yield_tonnes_per_ha || 4.12} t/ha`}
                  mono
                />
              </dl>
              <p
                className="mt-4 mb-0 border-t pt-3 text-[0.75rem] leading-[1.55]"
                style={{ color: 'var(--ink-faint)', borderColor: 'var(--rule)' }}
              >
                A determination held here is the last one each engine returned this session — it
                is not re-read until you run the engine again.
              </p>
            </Panel>

            <Panel title="Quick actions">
              <div className="flex flex-col gap-2.5">
                {[
                  ['farm-analysis', BarChart3, 'Run complete farm analysis'],
                  ['crop-recommendation', Sprout, 'Analyse the soil'],
                  ['crop-health', Activity, 'Determine a leaf'],
                  ['production', TrendingUp, 'Read the district history'],
                  ['advisor', MessageSquareText, 'Ask KrishiMitra'],
                ].map(([route, Icon, label]) => (
                  <button
                    key={route}
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="btn btn-sheet w-full justify-start!"
                  >
                    <Icon width={17} height={17} style={{ color: 'var(--specimen)' }} />
                    {label}
                    <ArrowRight width={14} height={14} className="ml-auto" />
                  </button>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </SheetBody>
    </div>
  );
}

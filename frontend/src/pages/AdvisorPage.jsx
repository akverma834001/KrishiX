import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { chatAdvisor } from '../services/api';
import { useFarm } from '../context/FarmContext';
import { useLanguage } from '../context/LanguageContext';
import { SheetHeader, SheetBody, Panel, Row, SheetMark } from '../components/Sheet';
import Bloom from '../components/Bloom';
import Glassine from '../components/Glassine';

/* ─────────────────────────────────────────────────────────────────
   SHEET 06 · THE DETERMINER'S CORRESPONDENCE
   Every exchange is entered on the sheet in turn: the question in
 the determiner's hand, the reply on mounted label paper, and the
 record it was grounded on named underneath.
   ───────────────────────────────────────────────────────────────── */

export default function AdvisorPage({ onNavigate }) {
  const { farmInfo, soilParams, latestRecommendation, latestHealth, latestYield } = useFarm();
  const { language } = useLanguage();

  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'bot',
      text:
        language === 'hi'
          ? `नमस्ते किसान साथी! मैं **कृषिमित्र (KrishiMitra AI)** हूँ। मैं आपके खेत के स्थान (${farmInfo.district}, ${farmInfo.state}), मिट्टी परीक्षण और पत्ती के स्वास्थ्य के आधार पर व्यावहारिक वैज्ञानिक सलाह देने के लिए तैयार हूँ। आप मुझसे क्या पूछना चाहते हैं?`
          : language === 'hinglish'
            ? `Namaste! Main **KrishiMitra AI** hoon, aapka precision farming assistant. Aapke farm location (${farmInfo.district}, ${farmInfo.state}), soil parameters, ya plant leaf diseases se related koi bhi question poochiye!`
            : `Hello. I am **KrishiMitra AI**, your precision agricultural advisor. I have the active farm profile for ${farmInfo.district}, ${farmInfo.state} on the sheet in front of me. Ask me anything regarding soil suitability, crop diseases, or regional yield benchmarks.`,
      suggested_actions: [
        'What should I grow in my soil?',
        'My leaves look unhealthy',
        'What is the yield trend in my district?',
      ],
    },
  ]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  const handleSend = async (messageText) => {
    const query = messageText || inputMessage;
    if (!query.trim() || loading) return;

    const userEntry = { sender: 'user', text: query };
    setChatHistory((prev) => [...prev, userEntry]);
    setInputMessage('');
    setLoading(true);

    try {
      const activeContext = {
        location: { state: farmInfo.state, district: farmInfo.district },
        farm_area: farmInfo.area,
        current_crop: farmInfo.currentCrop,
        soil: soilParams,
        latest_recommendation: latestRecommendation,
        latest_health: latestHealth,
        latest_yield: latestYield,
      };

      const res = await chatAdvisor(query, activeContext, language);
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.response,
          suggested_actions: res.suggested_actions || [],
          grounding: res.grounding,
        },
      ]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: 'I am temporarily having trouble reaching the advisory engine. Please verify your connection or try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickPrompts = [
    [
      'Soil pH 6.5 · 900 mm rain',
      'My soil has pH 6.5 and rainfall is 900mm. What should I grow?',
    ],
    ['Unhealthy tomato leaves', 'My tomato leaves look unhealthy with dark concentric spots.'],
    [
      `Rice in ${farmInfo.district}`,
      `What happened to rice production in ${farmInfo.district}?`,
    ],
  ];

  return (
    <div className="relative z-0 w-full">
      <Bloom sheet="advisor" />
      <Glassine sheet="advisor" />
      <SheetHeader
        accession="KrishiMitra agri-assistant · KX-06"
        title="KrishiMitra AI advisor"
        summary="The advisor reads this parcel's sheet before it answers — soil card, leaf determination and district yield record — and names the record each answer was grounded on."
        stamp="Live context"
      />

      <SheetBody>
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* ══ What the advisor is reading from ═════════════════ */}
          <div className="lg:col-span-4">
            <Panel title="Active farmer context" note="Live state">
              <dl className="m-0">
                <Row label="Parcel" value={`${farmInfo.district}, ${farmInfo.state}`} />
                <Row label="Extent" value={`${farmInfo.area} ha`} mono />
                <Row label="Standing crop" value={farmInfo.currentCrop || '—'} />
              </dl>

              <div className="mt-6">
                <p className="label-typed-sm m-0 mb-1" style={{ color: 'var(--ink-faint)' }}>
                  Soil card
                </p>
                <dl className="m-0">
                  <Row
                    label="N · P · K"
                    value={`${soilParams.n} · ${soilParams.p} · ${soilParams.k}`}
                    mono
                  />
                  <Row label="Reaction" value={`pH ${soilParams.ph}`} mono />
                  <Row label="Rainfall" value={`${soilParams.rainfall} mm`} mono />
                </dl>
              </div>

              <div className="mt-6">
                <p className="label-typed-sm m-0 mb-1" style={{ color: 'var(--ink-faint)' }}>
                  Determinations on file
                </p>
                <dl className="m-0">
                  <Row
                    label="Crop"
                    value={
                      latestRecommendation ? (
                        <span style={{ color: 'var(--determ)' }}>
                          {latestRecommendation.recommended_crop} ·{' '}
                          {latestRecommendation.confidence}%
                        </span>
                      ) : (
                        <span className="label-typed-sm" style={{ color: 'var(--ink-faint)' }}>
                          no analysis yet
                        </span>
                      )
                    }
                  />
                  <Row
                    label="Leaf"
                    value={
                      latestHealth ? (
                        <span
                          style={{
                            color: latestHealth.is_healthy ? 'var(--specimen)' : 'var(--stamp)',
                          }}
                        >
                          {latestHealth.condition} · {latestHealth.confidence}%
                        </span>
                      ) : (
                        <span className="label-typed-sm" style={{ color: 'var(--ink-faint)' }}>
                          no scan performed
                        </span>
                      )
                    }
                  />
                  <Row
                    label="Yield"
                    value={
                      latestYield ? (
                        `${latestYield.estimated_yield_tonnes_per_ha} t/ha`
                      ) : (
                        <span className="label-typed-sm" style={{ color: 'var(--ink-faint)' }}>
                          not estimated
                        </span>
                      )
                    }
                    mono
                  />
                </dl>
              </div>

              <p
                className="mt-6 mb-0 border-t pt-3 text-[0.75rem] leading-[1.55]"
                style={{ color: 'var(--ink-faint)', borderColor: 'var(--rule)' }}
              >
                Every question carries this context to the advisory engine. Update it on any
                engine sheet and the next answer is read against the new figures.
              </p>
            </Panel>
          </div>

          {/* ══ The correspondence ═══════════════════════════════ */}
          <div className="lg:col-span-8">
            <section className="mount flex h-[520px] flex-col overflow-hidden sm:h-[600px] lg:h-[650px]">
              <div className="mount-head">
                <h2 className="label-typed m-0" style={{ color: 'var(--ink)' }}>
                  Correspondence
                </h2>
                <span className="label-typed-sm shrink-0" style={{ color: 'var(--ink-faint)' }}>
                  {chatHistory.length} entries
                </span>
              </div>

              {/* ── The entries ─────────────────────────────── */}
              <div className="flex-1 overflow-y-auto px-3.5 py-5 sm:px-6 sm:py-6">
                {chatHistory.map((item, idx) => (
                  <div key={idx} className="mb-6 last:mb-0">
                    {item.sender === 'user' ? (
                      <div className="flex justify-end">
                        <div
                          className="max-w-[90%] px-3.5 py-3 sm:max-w-[80%] sm:px-4"
                          style={{ background: 'var(--field)', color: 'var(--on-ink)' }}
                        >
                          <p
                            className="label-typed-sm m-0 mb-2"
                            style={{ color: 'var(--on-ink-soft)' }}
                          >
                            Enquiry
                          </p>
                          <p
                            className="m-0 text-[0.875rem] leading-[1.65] whitespace-pre-line"
                            style={{ color: 'var(--on-ink)' }}
                          >
                            {item.text}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-3">
                        <SheetMark
                          size={24}
                          className="mt-0.5 shrink-0"
                          style={{ color: 'var(--specimen)' }}
                        />
                        <div className="min-w-0 max-w-[92%] sm:max-w-[85%]">
                          <p
                            className="label-typed-sm m-0 mb-2"
                            style={{ color: 'var(--stamp)' }}
                          >
                            KrishiMitra · determination
                          </p>
                          <p
                            className="m-0 text-[0.875rem] leading-[1.7] whitespace-pre-line"
                            style={{ color: 'var(--ink-soft)' }}
                          >
                            {item.text}
                          </p>

                          {item.grounding && (
                            <p
                              className="mt-3 mb-0 border-l-2 py-0.5 pl-3 text-[0.75rem] leading-[1.5]"
                              style={{
                                borderColor: 'var(--rule-strong)',
                                color: 'var(--ink-faint)',
                              }}
                            >
                              Read from: {item.grounding}
                            </p>
                          )}

                          {item.suggested_actions?.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {item.suggested_actions.map((act, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => handleSend(act)}
                                  className="label-typed-sm cursor-pointer border px-2 py-1.5 transition-colors duration-200"
                                  style={{
                                    borderColor: 'var(--rule-strong)',
                                    color: 'var(--determ)',
                                    background: 'transparent',
                                  }}
                                >
                                  {act}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-3" role="status" aria-live="polite">
                    <SheetMark
                      size={24}
                      className="shrink-0"
                      style={{ color: 'var(--specimen)' }}
                    />
                    <p className="label-typed-sm m-0" style={{ color: 'var(--ink-faint)' }}>
                      Reading the datasets and the farm context…
                    </p>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* ── Standing enquiries ──────────────────────── */}
              <div
                className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t px-5 py-2.5 sm:px-6"
                style={{ borderColor: 'var(--rule)', background: 'var(--sheet-sunk)' }}
              >
                <span className="label-typed-sm shrink-0" style={{ color: 'var(--ink-faint)' }}>
                  Quick
                </span>
                {quickPrompts.map(([label, query]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handleSend(query)}
                    className="label-typed-sm shrink-0 cursor-pointer border px-2 py-1.5 whitespace-nowrap"
                    style={{
                      borderColor: 'var(--rule)',
                      color: 'var(--ink-soft)',
                      background: 'var(--sheet-raised)',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* ── The writing line ────────────────────────── */}
              <div
                className="flex items-end gap-2 border-t px-3.5 py-3 sm:gap-3 sm:px-6 sm:py-4"
                style={{ borderColor: 'var(--rule-strong)', background: 'var(--sheet-raised)' }}
              >
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about soil, diseases, yields, or fertilizer…"
                  className="input-ruled flex-1"
                  aria-label="Your enquiry"
                />
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={loading || !inputMessage.trim()}
                  className="btn btn-ink btn-sm shrink-0"
                >
                  <Send width={14} height={14} />
                  Ask
                </button>
              </div>
            </section>
          </div>
        </div>
      </SheetBody>
    </div>
  );
}

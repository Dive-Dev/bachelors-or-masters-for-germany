import React, { useState } from 'react';
import { MapPin, Wallet, Briefcase, Info } from 'lucide-react';
import { GERMAN_CITIES } from '../data/cities';

const BLOCKED_ACCOUNT_MONTHLY = 992; // €11,904 / 12

export default function CostCalculatorView() {
  const [cityId, setCityId] = useState('berlin');
  const [housingType, setHousingType] = useState('wg'); // 'wg' | 'dorm' | 'studio'
  const [customRent, setCustomRent] = useState(null);
  const [food, setFood] = useState(250);
  const [healthInsurance, setHealthInsurance] = useState(130);
  const [transport, setTransport] = useState(58);
  const [misc, setMisc] = useState(160);
  const [includeTuition, setIncludeTuition] = useState(true);

  // Part-time student job offset
  const [hoursPerWeek, setHoursPerWeek] = useState(12);
  const [hourlyWage, setHourlyWage] = useState(14.5);
  const [eurToInr, setEurToInr] = useState(92);

  const city = GERMAN_CITIES.find((c) => c.id === cityId) || GERMAN_CITIES[0];

  const handleCityChange = (id) => {
    const next = GERMAN_CITIES.find((c) => c.id === id);
    setCityId(id);
    setCustomRent(null);
    if (next) {
      setFood(next.food);
      setTransport(next.transport);
      setMisc(next.misc);
    }
  };

  const defaultRent =
    housingType === 'dorm'
      ? city.rentDorm
      : housingType === 'studio'
      ? city.rentStudio
      : city.rentWG;

  const rent = customRent !== null ? Number(customRent) : defaultRent;
  const semesterFeeMonthly = Math.round(city.semesterFee / 6);
  const tuitionMonthly = includeTuition ? Math.round(city.tuitionNonEU / 6) : 0;

  const monthlyLiving =
    rent + Number(food) + Number(healthInsurance) + Number(transport) + Number(misc) + semesterFeeMonthly;
  const monthlyTotalWithTuition = monthlyLiving + tuitionMonthly;
  const annualTotal = monthlyTotalWithTuition * 12;

  const monthlyJobIncome = Math.round(Number(hoursPerWeek) * 4.33 * Number(hourlyWage));
  const netOutOfPocket = monthlyTotalWithTuition - monthlyJobIncome;
  const blockedDiff = monthlyLiving - BLOCKED_ACCOUNT_MONTHLY;

  const segments = [
    { label: 'Rent', val: rent, color: '#2563eb' },
    { label: 'Food', val: Number(food), color: '#059669' },
    { label: 'Insurance', val: Number(healthInsurance), color: '#d97706' },
    { label: 'Transport', val: Number(transport), color: '#7c3aed' },
    { label: 'Misc/Sem', val: Number(misc) + semesterFeeMonthly, color: '#64748b' },
    ...(tuitionMonthly > 0 ? [{ label: 'Tuition', val: tuitionMonthly, color: '#dc2626' }] : []),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* City Skyline Banner */}
      <div className="hero-banner" style={{ minHeight: '165px' }}>
        <img src={`${import.meta.env.BASE_URL}images/german-cities.jpg`} alt="German Cities Skyline" />
        <div className="hero-banner-overlay">
          <div>
            <span className="badge badge-green" style={{ marginBottom: '6px' }}>
              11 Major Student Cities
            </span>
            <h2 style={{ fontSize: '1.35rem', color: '#ffffff' }}>
              Germany Cost of Living & Blocked Account Calculator
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#e2e8f0', marginTop: '4px' }}>
              Compare Munich, Berlin, Frankfurt, Aachen, Dresden & more against your €992/mo Blocked Account.
            </p>
          </div>
        </div>
      </div>

      <div className="split-layout">
        {/* Controls */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <MapPin size={18} color="#2563eb" />
              Select City & Lifestyle in Germany
            </div>
            <span className="badge badge-blue">{city.tier}</span>
          </div>

          <div className="field">
            <label>German City</label>
            <select
              className="select"
              value={cityId}
              onChange={(e) => handleCityChange(e.target.value)}
            >
              {GERMAN_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.state}) — {c.tier}
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '10px 12px',
              fontSize: '0.8rem',
              color: '#475569',
              marginBottom: '14px',
              display: 'flex',
              gap: '8px',
            }}
          >
            <Info size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#2563eb' }} />
            <div>{city.notes}</div>
          </div>

          <div className="field">
            <label>Accommodation Type</label>
            <div className="tabs" style={{ marginBottom: '6px' }}>
              {[
                { id: 'dorm', label: `Student Dorm (€${city.rentDorm})` },
                { id: 'wg', label: `Shared Flat / WG (€${city.rentWG})` },
                { id: 'studio', label: `1-Room Studio (€${city.rentStudio})` },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`tab-btn ${housingType === opt.id ? 'active' : ''}`}
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                  onClick={() => {
                    setHousingType(opt.id);
                    setCustomRent(null);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2" style={{ gap: '12px' }}>
            <div className="field">
              <label>Monthly Rent (€)</label>
              <input
                type="number"
                className="input"
                value={rent}
                onChange={(e) => setCustomRent(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Groceries & Food (€/mo)</label>
              <input
                type="number"
                className="input"
                value={food}
                onChange={(e) => setFood(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Health Insurance (TK/AOK €/mo)</label>
              <input
                type="number"
                className="input"
                value={healthInsurance}
                onChange={(e) => setHealthInsurance(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Transport / Deutschlandticket (€/mo)</label>
              <input
                type="number"
                className="input"
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Phone, Leisure & Misc (€/mo)</label>
              <input
                type="number"
                className="input"
                value={misc}
                onChange={(e) => setMisc(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Non-EU Tuition (€{city.tuitionNonEU}/sem)</label>
              <select
                className="select"
                value={includeTuition ? 'yes' : 'no'}
                onChange={(e) => setIncludeTuition(e.target.value === 'yes')}
              >
                <option value="yes">Include city’s standard tuition</option>
                <option value="no">€0 (Tuition-free university / waiver)</option>
              </select>
            </div>
          </div>

          {/* Part-Time Job Offset */}
          <div
            style={{
              marginTop: '8px',
              padding: '14px',
              borderRadius: '10px',
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.88rem', color: '#065f46', marginBottom: '10px' }}>
              <Briefcase size={16} /> Part-Time Student Job (Werkstudent / HiWi) Offset
            </div>
            <div className="grid-2" style={{ gap: '10px' }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Hours / Week (Max 20 hrs in sem)</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  className="input"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(Math.min(20, Math.max(0, Number(e.target.value))))}
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Hourly Wage (€/hr)</label>
                <input
                  type="number"
                  step="0.5"
                  className="input"
                  value={hourlyWage}
                  onChange={(e) => setHourlyWage(e.target.value)}
                />
              </div>
              <div className="field" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
                <label>EUR → INR Exchange Rate (₹ per €1 for Indian Students)</label>
                <input
                  type="number"
                  step="0.5"
                  className="input"
                  value={eurToInr}
                  onChange={(e) => setEurToInr(Math.max(1, Number(e.target.value)))}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Summary & Comparison */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Wallet size={18} color="#059669" />
                Estimated Budget: {city.name}
              </div>
            </div>

            <div className="grid-2" style={{ gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af' }}>
                  MONTHLY TOTAL
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e3a8a' }}>
                  €{monthlyTotalWithTuition.toLocaleString()}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#3b82f6' }}>
                  ≈ ₹{Math.round(monthlyTotalWithTuition * eurToInr).toLocaleString('en-IN')}/mo • Living: €{monthlyLiving}
                </div>
              </div>

              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>
                  ANNUAL ESTIMATE (12 MO)
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a' }}>
                  €{annualTotal.toLocaleString()}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                  ≈ ₹{Math.round(annualTotal * eurToInr).toLocaleString('en-IN')} • Blocked A/c €11,904 ≈ ₹{Math.round(11904 * eurToInr).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Interactive Visual Expense Breakdown Bar */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                MONTHLY EXPENSE BREAKDOWN
              </div>
              <div
                style={{
                  display: 'flex',
                  height: '14px',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  background: '#e2e8f0',
                }}
              >
                {segments.map((s) => (
                  <div
                    key={s.label}
                    title={`${s.label}: €${s.val}/mo`}
                    style={{
                      width: `${(s.val / Math.max(monthlyTotalWithTuition, 1)) * 100}%`,
                      background: s.color,
                      transition: 'width 0.3s ease',
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '8px', fontSize: '0.75rem', color: '#475569' }}>
                {segments.map((s) => (
                  <span key={s.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: s.color }} />
                    {s.label}: <strong>€{s.val}</strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Blocked Account Comparison */}
            <div
              style={{
                padding: '14px',
                borderRadius: '10px',
                background: blockedDiff > 0 ? '#fffbeb' : '#ecfdf5',
                border: `1px solid ${blockedDiff > 0 ? '#fde68a' : '#a7f3d0'}`,
                marginBottom: '14px',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.86rem', color: '#0f172a' }}>
                vs. Blocked Account Payout (€{BLOCKED_ACCOUNT_MONTHLY}/month)
              </div>
              <div style={{ fontSize: '0.82rem', color: '#334155', marginTop: '4px' }}>
                {blockedDiff > 0 ? (
                  <>
                    Your estimated living cost is <strong>€{blockedDiff}/mo higher</strong> than
                    the €992/mo Blocked Account payout. Plan extra savings or part-time income.
                  </>
                ) : (
                  <>
                    Your estimated living cost fits within the €992/mo Blocked Account payout with{' '}
                    <strong>€{Math.abs(blockedDiff)}/mo surplus</strong>!
                  </>
                )}
              </div>
            </div>

            {/* With Part-time Job */}
            <div
              style={{
                padding: '14px',
                borderRadius: '10px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                <span>Est. Part-Time Income ({hoursPerWeek} hrs/wk)</span>
                <strong style={{ color: '#059669' }}>+ €{monthlyJobIncome}/mo</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', fontWeight: 700 }}>
                <span>Net Monthly Out-of-Pocket</span>
                <span style={{ color: netOutOfPocket <= 0 ? '#059669' : '#0f172a' }}>
                  {netOutOfPocket <= 0
                    ? `Self-sustaining (+€${Math.abs(netOutOfPocket)}/mo saved)`
                    : `€${netOutOfPocket}/mo`}
                </span>
              </div>
            </div>
          </div>

          {/* City Comparison Quick Table */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, fontSize: '0.92rem' }}>
              Quick City Comparison (WG Rent + Living)
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>City</th>
                    <th>WG Rent</th>
                    <th>Est. Monthly</th>
                    <th>Tier</th>
                  </tr>
                </thead>
                <tbody>
                  {GERMAN_CITIES.map((c) => {
                    const est = c.rentWG + c.food + 130 + c.transport + c.misc + Math.round(c.semesterFee / 6);
                    return (
                      <tr
                        key={c.id}
                        style={{
                          cursor: 'pointer',
                          background: c.id === cityId ? '#eff6ff' : 'transparent',
                        }}
                        onClick={() => handleCityChange(c.id)}
                      >
                        <td style={{ fontWeight: c.id === cityId ? 700 : 500 }}>{c.name}</td>
                        <td>€{c.rentWG}</td>
                        <td style={{ fontWeight: 600 }}>€{est}</td>
                        <td>
                          <span className="badge badge-slate">{c.tier}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

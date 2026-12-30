import React, { useState, useEffect } from 'react';
import TrackerHeader from '../components/TrackerHeader';
import {
  loadTrackerData,
  saveTrackerData,
  getTodayDate,
  filterRecordsByRange,
  getFilterLabel,
} from '../utils/storage';
import './SmokeTracker.css';

const STORAGE_KEY = 'smoke_tracker_data';

// Default brands: Naam, Price aur Color
const DEFAULT_BRANDS = [
  { id: 'advance', name: 'Advance', price: 15, color: '#2563eb' }, // Blue
  { id: 'shift', name: 'Shift', price: 20, color: '#d97706' },     // Orange
  { id: 'connect', name: 'Connect', price: 25, color: '#9333ea' }, // Purple
];

const OTHER_COLOR = '#0f766e'; // Teal color other brands ke liye

function SmokeTracker({ onBack }) {
  const [records, setRecords] = useState(() => loadTrackerData(STORAGE_KEY));
  const [filter, setFilter] = useState('week'); // Default: Last 1 week

  // Other Brand form ke liye state
  const [showOtherForm, setShowOtherForm] = useState(false);
  const [otherName, setOtherName] = useState('');
  const [otherPrice, setOtherPrice] = useState('');

  // LocalStorage me save karna
  useEffect(() => {
    saveTrackerData(STORAGE_KEY, records);
  }, [records]);

  // Current time (e.g., "01:30 PM")
  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Default brand add karna
  const handleAddSmoke = (brand) => {
    const newEntry = {
      id: Date.now(),
      date: getTodayDate(),
      time: getCurrentTime(),
      brandId: brand.id,
      brandName: brand.name,
      price: Number(brand.price),
      color: brand.color,
    };
    setRecords((prev) => [...prev, newEntry]);
  };

  // Custom / Other brand add karna
  const handleAddOther = (e) => {
    e.preventDefault();
    const trimmedName = otherName.trim();
    const parsedPrice = Number(otherPrice);

    if (!trimmedName || isNaN(parsedPrice) || parsedPrice <= 0) return;

    const newEntry = {
      id: Date.now(),
      date: getTodayDate(),
      time: getCurrentTime(),
      brandId: 'other',
      brandName: trimmedName,
      price: parsedPrice,
      color: OTHER_COLOR,
    };

    setRecords((prev) => [...prev, newEntry]);
    setOtherName('');
    setOtherPrice('');
    setShowOtherForm(false);
  };

  // Last entry Undo karna
  const handleUndo = () => {
    if (records.length === 0) return;
    setRecords((prev) => prev.slice(0, -1));
  };

  // Active filter ke hisaab se records
  const filteredRecords = filterRecordsByRange(records, filter);
  const totalQuantity = filteredRecords.length;
  const totalAmount = filteredRecords.reduce((sum, item) => sum + Number(item.price), 0);

  // Latest entry ka timestamp (graph me dikhane ke liye)
  const latestTimestamp =
    filteredRecords.length > 0
      ? `${filteredRecords[filteredRecords.length - 1].date} • ${filteredRecords[filteredRecords.length - 1].time || 'N/A'}`
      : null;

  // Stacked bar stats (Default brands + Other combined)
  const allGroups = [
    ...DEFAULT_BRANDS.map((b) => ({
      ...b,
      count: filteredRecords.filter((r) => r.brandId === b.id).length,
      amount: filteredRecords
        .filter((r) => r.brandId === b.id)
        .reduce((sum, r) => sum + Number(r.price), 0),
    })),
    {
      id: 'other',
      name: 'Other',
      color: OTHER_COLOR,
      count: filteredRecords.filter((r) => r.brandId === 'other').length,
      amount: filteredRecords
        .filter((r) => r.brandId === 'other')
        .reduce((sum, r) => sum + Number(r.price), 0),
    },
  ].map((group) => ({
    ...group,
    percentage: totalQuantity > 0 ? (group.count / totalQuantity) * 100 : 0,
  }));

  // Filtered records ko .txt file me download karna
  const handleDownloadTxt = () => {
    const label = getFilterLabel(filter);
    let content = `=== Smoke Tracker Report ===\n`;
    content += `Filter: ${label}\n`;
    content += `Total Quantity: ${totalQuantity}\n`;
    content += `Total Amount: Rs. ${totalAmount}\n`;
    content += `============================\n\n`;

    if (filteredRecords.length === 0) {
      content += `No data found for this period.\n`;
    } else {
      content += `Date       | Time      | Brand        | Price\n`;
      content += `----------------------------------------------\n`;
      filteredRecords.forEach((item) => {
        const bName = item.brandName || item.brandId;
        const timeStr = item.time || 'N/A';
        content += `${item.date} | ${timeStr.padEnd(9, ' ')} | ${bName.padEnd(12, ' ')} | Rs. ${item.price}\n`;
      });
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smoke-tracker-${filter}-${getTodayDate()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // History list ke liye latest entries upar
  const recentHistory = [...filteredRecords].reverse();

  return (
    <div className="smoke-tracker-wrapper">
      {/* Top Actions: Back & Undo */}
      <div className="top-bar-actions">
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>
        {records.length > 0 && (
          <button className="undo-btn" onClick={handleUndo}>
            ↩ Undo Last
          </button>
        )}
      </div>

      {/* White Card: Header, Graph & Totals */}
      <div className="tracker-card-box">
        <TrackerHeader
          title="Smoke tracker"
          selectedFilter={filter}
          onFilterChange={setFilter}
        />

        <p className="filter-subtitle">{getFilterLabel(filter)}</p>

        {/* Graph Area */}
        <div className="smoke-chart-container">
          <div className="y-axis-label">Amount (₹{totalAmount})</div>

          <div className="chart-inner-area">
            <div className="ratio-bar-wrapper">
              {totalQuantity === 0 ? (
                <div className="empty-bar-text">No data found</div>
              ) : (
                <div className="stacked-bar">
                  {allGroups.map(
                    (group) =>
                      group.count > 0 && (
                        <div
                          key={group.id}
                          className="bar-segment"
                          style={{
                            width: `${group.percentage}%`,
                            backgroundColor: group.color,
                          }}
                          title={`${group.name}: ${group.count} (₹${group.amount})`}
                        >
                          {group.count}
                        </div>
                      )
                  )}
                </div>
              )}
            </div>

            {/* Graph ke andar last timestamp */}
            <div className="graph-timestamp-pill">
              {latestTimestamp ? `Last entry: ${latestTimestamp}` : 'No data found'}
            </div>

            {/* Brand Breakdown Legend */}
            <div className="brand-legend">
              {allGroups.map((group) => (
                <div key={group.id} className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ backgroundColor: group.color }}
                  ></span>
                  <span className="legend-text">
                    {group.name}: <b>{group.count}</b> (₹{group.amount})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="x-axis-label">Quantity ({totalQuantity})</div>
      </div>

      {/* 3 Default Brand Buttons + Other Brand Button */}
      <div className="smoke-buttons-group">
        {DEFAULT_BRANDS.map((brand) => (
          <button
            key={brand.id}
            className="brand-action-btn"
            style={{ backgroundColor: brand.color }}
            onClick={() => handleAddSmoke(brand)}
          >
            <span>{brand.name}</span>
            <span className="brand-price-badge">₹{brand.price}</span>
          </button>
        ))}

        {/* Other Brand Toggle Button */}
        <button
          className="brand-action-btn other-brand-btn"
          onClick={() => setShowOtherForm(!showOtherForm)}
        >
          <span>+ Other Brand</span>
          <span className="brand-price-badge">Custom ₹</span>
        </button>

        {/* Other Brand Form */}
        {showOtherForm && (
          <form className="other-brand-form" onSubmit={handleAddOther}>
            <input
              type="text"
              placeholder="Brand ka naam (e.g. Gold Flake)"
              value={otherName}
              onChange={(e) => setOtherName(e.target.value)}
              required
            />
            <input
              type="number"
              placeholder="Price (₹)"
              value={otherPrice}
              onChange={(e) => setOtherPrice(e.target.value)}
              min="1"
              required
            />
            <button type="submit" className="save-other-btn">
              Add Entry
            </button>
          </form>
        )}
      </div>

      {/* Smoke History Card + Download .txt Button */}
      <div className="tracker-card-box history-card">
        <div className="history-header-row">
          <h3 className="history-title">Smoke History ({totalQuantity})</h3>
          <button className="download-txt-btn" onClick={handleDownloadTxt}>
            ⬇ Download .txt
          </button>
        </div>

        {recentHistory.length === 0 ? (
          <p className="empty-history-text">No data found</p>
        ) : (
          <div className="history-list">
            {recentHistory.map((item) => (
              <div key={item.id} className="history-row">
                <span
                  className="meal-badge"
                  style={{ backgroundColor: item.color || OTHER_COLOR }}
                >
                  {item.brandName || item.brandId} (₹{item.price})
                </span>
                <span className="meal-timestamp">
                  {item.date} • {item.time || 'N/A'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SmokeTracker;
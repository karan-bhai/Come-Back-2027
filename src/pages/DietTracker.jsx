import React, { useState, useEffect } from 'react';
import TrackerHeader from '../components/TrackerHeader';
import {
  loadTrackerData,
  saveTrackerData,
  getTodayDate,
  filterRecordsByRange,
  getFilterLabel,
} from '../utils/storage';
import './DietTracker.css';

const STORAGE_KEY = 'diet_tracker_data';

function DietTracker({ onBack }) {
  const [records, setRecords] = useState(() => loadTrackerData(STORAGE_KEY));
  const [filter, setFilter] = useState('week'); // Default: Last 1 week

  // Data change hone par localStorage me save karna
  useEffect(() => {
    saveTrackerData(STORAGE_KEY, records);
  }, [records]);

  // Current time (e.g., "01:30 PM") nikalne ke liye
  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Home Food ya Outside Food click karne par entry save karna
  const handleAddMeal = (type) => {
    const newEntry = {
      id: Date.now(),
      date: getTodayDate(),
      time: getCurrentTime(),
      type: type, // 'home' or 'outside'
    };
    setRecords((prev) => [...prev, newEntry]);
  };

  // Last entry hatane ke liye
  const handleUndo = () => {
    if (records.length === 0) return;
    setRecords((prev) => prev.slice(0, -1));
  };

  // Filter ke hisaab se data nikalna
  const filteredRecords = filterRecordsByRange(records, filter);
  const homeCount = filteredRecords.filter((r) => r.type === 'home').length;
  const outsideCount = filteredRecords.filter((r) => r.type === 'outside').length;
  const totalMeals = filteredRecords.length;

  // Bar ki height calculate karna (max 160px)
  const maxCount = Math.max(homeCount, outsideCount, 1);
  const homeHeight = homeCount === 0 ? 6 : (homeCount / maxCount) * 160;
  const outsideHeight = outsideCount === 0 ? 6 : (outsideCount / maxCount) * 160;

  // Latest meals upar dikhane ke liye reverse copy
  const recentMeals = [...filteredRecords].reverse();

  return (
    <div className="diet-tracker-wrapper">
      {/* Top Bar: Back aur Undo Button */}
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

      {/* White Card: Header, Legend, Graph & Quantity */}
      <div className="tracker-card-box">
        <TrackerHeader
          title="Diet Tracker"
          selectedFilter={filter}
          onFilterChange={setFilter}
        />

        <p className="filter-subtitle">{getFilterLabel(filter)}</p>

        {/* Legend (Aapke UI design jaisa) */}
        <div className="diet-legend-box">
          <div className="diet-legend-item">
            <span className="legend-square red-sq"></span>
            <span>Outside Food</span>
          </div>
          <span className="legend-divider">|</span>
          <div className="diet-legend-item">
            <span className="legend-square green-sq"></span>
            <span>Home Food</span>
          </div>
        </div>

        {/* Bar Chart Area */}
        <div className="diet-chart-area">
          {/* Home Food (Green Bar) */}
          <div className="bar-column">
            <span className="bar-count-text">
              {homeCount} {homeCount === 1 ? 'time' : 'times'}
            </span>
            <div className="bar-track diet-bar-track">
              <div
                className="bar-fill green-bar"
                style={{ height: `${homeHeight}px` }}
              ></div>
            </div>
            <span className="bar-label">Home</span>
          </div>

          {/* Outside Food (Red Bar) */}
          <div className="bar-column">
            <span className="bar-count-text">
              {outsideCount} {outsideCount === 1 ? 'time' : 'times'}
            </span>
            <div className="bar-track diet-bar-track">
              <div
                className="bar-fill red-bar"
                style={{ height: `${outsideHeight}px` }}
              ></div>
            </div>
            <span className="bar-label">Outside</span>
          </div>
        </div>

        {/* Total Quantity */}
        <div className="x-axis-label">
          Quantity ({totalMeals})
        </div>
      </div>

      {/* Big Buttons: Home Food & Outside Food */}
      <div className="action-buttons-group">
        <button
          className="big-action-btn diet-home-btn"
          onClick={() => handleAddMeal('home')}
        >
          Home Food
        </button>

        <button
          className="big-action-btn diet-outside-btn"
          onClick={() => handleAddMeal('outside')}
        >
          Outside Food
        </button>
      </div>

      {/* Timestamp History Box */}
      <div className="tracker-card-box history-card">
        <h3 className="history-title">Meal History ({totalMeals})</h3>
        {recentMeals.length === 0 ? (
          <p className="empty-history-text">Abhi is filter me koi entry nahi hai.</p>
        ) : (
          <div className="history-list">
            {recentMeals.map((meal) => (
              <div key={meal.id} className="history-row">
                <span
                  className={`meal-badge ${
                    meal.type === 'home' ? 'badge-home' : 'badge-outside'
                  }`}
                >
                  {meal.type === 'home' ? 'Home Food' : 'Outside Food'}
                </span>
                <span className="meal-timestamp">
                  {meal.date} • {meal.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DietTracker;
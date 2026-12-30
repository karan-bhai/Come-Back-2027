import React, { useState, useEffect } from 'react';
import TrackerHeader from '../components/TrackerHeader';
import {
  loadTrackerData,
  saveTrackerData,
  getTodayDate,
  filterRecordsByRange,
  getFilterLabel,
} from '../utils/storage';
import './BodyTracker.css';

const STORAGE_KEY = 'body_tracker_data';

function BodyTracker({ onBack }) {
  const [records, setRecords] = useState(() => loadTrackerData(STORAGE_KEY));
  const [filter, setFilter] = useState('week'); // Default: Last 1 week

  // Jab bhi records change hon, localStorage me save ho jaye
  useEffect(() => {
    saveTrackerData(STORAGE_KEY, records);
  }, [records]);

  // Done ya Not Done click karne par entry add karna
  const handleTrack = (status) => {
    const newEntry = {
      id: Date.now(),
      date: getTodayDate(),
      status: status, // 'done' or 'not_done'
    };
    setRecords((prev) => [...prev, newEntry]);
  };

  // Galti se click hone par last entry hatane ke liye
  const handleUndo = () => {
    if (records.length === 0) return;
    setRecords((prev) => prev.slice(0, -1));
  };

  // Active filter ke hisaab se data filter karna
  const filteredRecords = filterRecordsByRange(records, filter);
  const doneCount = filteredRecords.filter((r) => r.status === 'done').length;
  const notDoneCount = filteredRecords.filter((r) => r.status === 'not_done').length;

  // Bar ki height calculate karna (max height 180px)
  const maxCount = Math.max(doneCount, notDoneCount, 1);
  const doneHeight = doneCount === 0 ? 6 : (doneCount / maxCount) * 180;
  const notDoneHeight = notDoneCount === 0 ? 6 : (notDoneCount / maxCount) * 180;

  return (
    <div className="body-tracker-wrapper">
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

      {/* White Card with Header, Graph & Filter Bar */}
      <div className="tracker-card-box">
        <TrackerHeader
          title="Body tracker"
          selectedFilter={filter}
          onFilterChange={setFilter}
        />

        {/* Bar Chart Area */}
        <div className="bar-chart-area">
          {/* Green Bar (Done) */}
          <div className="bar-column">
            <span className="bar-count-text">
              {doneCount} {doneCount === 1 ? 'time' : 'times'}
            </span>
            <div className="bar-track">
              <div
                className="bar-fill green-bar"
                style={{ height: `${doneHeight}px` }}
              ></div>
            </div>
            <span className="bar-label">Done</span>
          </div>

          {/* Red Bar (Not done) */}
          <div className="bar-column">
            <span className="bar-count-text">
              {notDoneCount} {notDoneCount === 1 ? 'time' : 'times'}
            </span>
            <div className="bar-track">
              <div
                className="bar-fill red-bar"
                style={{ height: `${notDoneHeight}px` }}
              ></div>
            </div>
            <span className="bar-label">Not done</span>
          </div>
        </div>

        {/* Filter Status Bar */}
        <div className="record-range-bar">{getFilterLabel(filter)}</div>
      </div>

      {/* Action Buttons */}
      <div className="action-buttons-group">
        <button
          className="big-action-btn"
          onClick={() => handleTrack('done')}
        >
          Done
        </button>

        <button
          className="big-action-btn"
          onClick={() => handleTrack('not_done')}
        >
          Not Done
        </button>
      </div>
    </div>
  );
}

export default BodyTracker;
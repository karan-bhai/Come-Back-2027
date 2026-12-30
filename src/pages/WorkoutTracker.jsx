import React, { useState, useEffect } from 'react';
import TrackerHeader from '../components/TrackerHeader';
import {
  loadTrackerData,
  saveTrackerData,
  getTodayDate,
  filterRecordsByRange,
  getFilterLabel,
} from '../utils/storage';
import './WorkoutTracker.css';

const STORAGE_KEY = 'workout_tracker_data';

// Poora weekly workout routine (Sunday = 0 ... Saturday = 6)
const WEEKLY_ROUTINE = [
  { dayIndex: 1, day: 'Monday', workout: 'Chest + Triceps + Abs' },
  { dayIndex: 2, day: 'Tuesday', workout: 'Back + Biceps + Forearms' },
  { dayIndex: 3, day: 'Wednesday', workout: 'Legs + Shoulders + Abs' },
  { dayIndex: 4, day: 'Thursday', workout: 'Chest + Triceps + Abs' },
  { dayIndex: 5, day: 'Friday', workout: 'Back + Biceps + Forearms' },
  { dayIndex: 6, day: 'Saturday', workout: 'Legs + Shoulders + Abs' },
  { dayIndex: 0, day: 'Sunday', workout: 'Rest Day & Recovery' },
];

function WorkoutTracker({ onBack }) {
  const [records, setRecords] = useState(() => loadTrackerData(STORAGE_KEY));
  const [filter, setFilter] = useState('week');

  useEffect(() => {
    saveTrackerData(STORAGE_KEY, records);
  }, [records]);

  const todayIndex = new Date().getDay();
  const todayPlan = WEEKLY_ROUTINE.find((item) => item.dayIndex === todayIndex);

  const handleTrack = (status) => {
    const newEntry = {
      id: Date.now(),
      date: getTodayDate(),
      day: todayPlan.day,
      workout: todayPlan.workout,
      status, // 'done' or 'missed'
    };
    setRecords((prev) => [...prev, newEntry]);
  };

  const handleUndo = () => {
    if (records.length === 0) return;
    setRecords((prev) => prev.slice(0, -1));
  };

  const filteredRecords = filterRecordsByRange(records, filter);
  const doneCount = filteredRecords.filter((r) => r.status === 'done').length;
  const missedCount = filteredRecords.filter((r) => r.status === 'missed').length;

  const maxCount = Math.max(doneCount, missedCount, 1);
  const doneHeight = doneCount === 0 ? 6 : (doneCount / maxCount) * 150;
  const missedHeight = missedCount === 0 ? 6 : (missedCount / maxCount) * 150;

  return (
    <div className="workout-wrapper">
      {/* Top Bar */}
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

      {/* White Card: Header & Graph */}
      <div className="tracker-card-box">
        <TrackerHeader
          title="Work out tracker"
          selectedFilter={filter}
          onFilterChange={setFilter}
        />

        <p className="filter-subtitle">{getFilterLabel(filter)}</p>

        <div className="bar-chart-area workout-chart-area">
          <div className="bar-column">
            <span className="bar-count-text">
              {doneCount} {doneCount === 1 ? 'day' : 'days'}
            </span>
            <div className="bar-track workout-bar-track">
              <div
                className="bar-fill green-bar"
                style={{ height: `${doneHeight}px` }}
              ></div>
            </div>
            <span className="bar-label">Done</span>
          </div>

          <div className="bar-column">
            <span className="bar-count-text">
              {missedCount} {missedCount === 1 ? 'day' : 'days'}
            </span>
            <div className="bar-track workout-bar-track">
              <div
                className="bar-fill red-bar"
                style={{ height: `${missedHeight}px` }}
              ></div>
            </div>
            <span className="bar-label">Missed</span>
          </div>
        </div>

        {/* Today's Highlight Card */}
        <div className="today-workout-banner">
          <span className="today-badge">Today • {todayPlan.day}</span>
          <h3 className="today-workout-title">{todayPlan.workout}</h3>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="action-buttons-group">
        <button
          className="big-action-btn diet-home-btn"
          onClick={() => handleTrack('done')}
        >
          Workout Done
        </button>
        <button
          className="big-action-btn diet-outside-btn"
          onClick={() => handleTrack('missed')}
        >
          Missed / Skip
        </button>
      </div>

      {/* Full Weekly Routine List */}
      <div className="tracker-card-box routine-card">
        <h3 className="history-title">Weekly Split Routine</h3>
        <div className="routine-list">
          {WEEKLY_ROUTINE.map((item) => (
            <div
              key={item.day}
              className={`routine-row ${
                item.dayIndex === todayIndex ? 'active-day-row' : ''
              }`}
            >
              <span className="routine-day">{item.day}</span>
              <span className="routine-target">{item.workout}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WorkoutTracker;
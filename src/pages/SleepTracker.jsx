import React, { useState, useEffect } from 'react';
import TrackerHeader from '../components/TrackerHeader';
import {
  loadTrackerData,
  saveTrackerData,
  getTodayDate,
  filterRecordsByRange,
  getFilterLabel,
} from '../utils/storage';
import './SleepTracker.css';

const STORAGE_KEY = 'sleep_tracker_data';
const TARGET_KEY = 'sleep_target_time';

// "22:30" ko minutes me convert karne ke liye
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

// Minutes ko wapas "10:30 PM" format me dikhane ke liye
const formatMinutesTo12H = (totalMins) => {
  if (totalMins === null || isNaN(totalMins)) return '--:--';
  const hrs24 = Math.floor(totalMins / 60) % 24;
  const mins = Math.round(totalMins % 60);
  const period = hrs24 >= 12 ? 'PM' : 'AM';
  const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
  return `${hrs12}:${String(mins).padStart(2, '0')} ${period}`;
};

// Current time "HH:MM" (24h)
const getCurrentTime24H = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

// Current time "10:30 PM"
const getCurrentTime12H = () => {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

// Last 7 din ki list (Sun, Mon, Tue...)
const getLast7Days = () => {
  const days = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    days.push({
      date: dateStr,
      label: dayNames[d.getDay()],
    });
  }
  return days;
};

function SleepTracker({ onBack }) {
  const [records, setRecords] = useState(() => loadTrackerData(STORAGE_KEY));
  const [filter, setFilter] = useState('week');
  const [targetTime, setTargetTime] = useState(
    () => localStorage.getItem(TARGET_KEY) || '22:30'
  );
  const [showTargetInput, setShowTargetInput] = useState(false);
  const [tempTarget, setTempTarget] = useState(targetTime);
  const [liveTime, setLiveTime] = useState(getCurrentTime12H());

  // Har second live clock update
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTime(getCurrentTime12H());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Data save karna
  useEffect(() => {
    saveTrackerData(STORAGE_KEY, records);
  }, [records]);

  // Target sleep time save karna
  const handleSaveTarget = (e) => {
    e.preventDefault();
    if (!tempTarget) return;
    setTargetTime(tempTarget);
    localStorage.setItem(TARGET_KEY, tempTarget);
    setShowTargetInput(false);
  };

  // Aaj ka sleep time log karna
  const handleLogSleep = () => {
    const today = getTodayDate();
    const time24 = getCurrentTime24H();
    const time12 = getCurrentTime12H();

    const newEntry = {
      id: Date.now(),
      date: today,
      time24,
      time12,
      minutes: timeToMinutes(time24),
    };

    // Agar aaj ki entry pehle se hai to replace ho jayegi
    setRecords((prev) => {
      const withoutToday = prev.filter((item) => item.date !== today);
      return [...withoutToday, newEntry];
    });
  };

  // Undo last entry
  const handleUndo = () => {
    if (records.length === 0) return;
    setRecords((prev) => prev.slice(0, -1));
  };

  // Filter ke hisaab se average time
  const filteredRecords = filterRecordsByRange(records, filter);
  const avgMinutes =
    filteredRecords.length > 0
      ? filteredRecords.reduce((sum, r) => sum + r.minutes, 0) / filteredRecords.length
      : null;

  const targetMinutes = timeToMinutes(targetTime);
  const last7Days = getLast7Days();

  const chartDays = last7Days.map((day) => {
    const found = records.find((r) => r.date === day.date);
    return {
      ...day,
      entry: found || null,
    };
  });

  return (
    <div className="sleep-wrapper">
      {/* Top Bar: Back & Undo */}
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

      {/* White Card: Header, Graph, Target & Average */}
      <div className="tracker-card-box">
        <TrackerHeader
          title="Sleep tracker"
          selectedFilter={filter}
          onFilterChange={setFilter}
        />

        <p className="filter-subtitle">{getFilterLabel(filter)}</p>

        {/* Daily Bar Chart */}
        <div className="sleep-chart-box">
          <div className="y-axis-label">Days</div>

          <div className="sleep-bars-row">
            {chartDays.map((day) => {
              const hasData = Boolean(day.entry);
              const isOnTime = hasData && day.entry.minutes <= targetMinutes;
              const barHeight = hasData
                ? Math.min(Math.max((day.entry.minutes / 1440) * 140, 32), 140)
                : 12;

              return (
                <div key={day.date} className="sleep-bar-col">
                  <div className="sleep-bar-track">
                    <div
                      className={`sleep-bar-fill ${
                        !hasData ? 'bar-nodata' : isOnTime ? 'bar-ontime' : 'bar-late'
                      }`}
                      style={{ height: `${barHeight}px` }}
                    >
                      <span className="bar-day-inside">{day.label}</span>
                    </div>
                  </div>
                  <span className="bar-time-label">
                    {hasData ? day.entry.time12 : 'No Data'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Target & Average Summary */}
        <div className="sleep-stats-row">
          <span>
            Target time <b>({formatMinutesTo12H(targetMinutes)})</b>
          </span>
          <span className="avg-time-text">
            Average time <b>({formatMinutesTo12H(avgMinutes)})</b>
          </span>
        </div>
      </div>

      {/* Green Button: Sleeped at (current time) */}
      <button className="big-action-btn" onClick={handleLogSleep}>
        Sleeped at ({liveTime})
      </button>

      {/* Yellow Button: Set Target Sleep time */}
      <button
        className="big-yellow-btn"
        onClick={() => setShowTargetInput(!showTargetInput)}
      >
        Set Target Sleep time
      </button>

      {/* Target Time Picker Form */}
      {showTargetInput && (
        <form className="target-time-form" onSubmit={handleSaveTarget}>
          <label htmlFor="sleep-target-input">Select Target Sleep Time:</label>
          <input
            id="sleep-target-input"
            type="time"
            value={tempTarget}
            onChange={(e) => setTempTarget(e.target.value)}
            required
          />
          <button type="submit" className="save-target-btn">
            Save Target
          </button>
        </form>
      )}
    </div>
  );
}

export default SleepTracker;
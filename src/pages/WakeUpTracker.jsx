import React, { useState, useEffect } from 'react';
import TrackerHeader from '../components/TrackerHeader';
import {
  loadTrackerData,
  saveTrackerData,
  getTodayDate,
  filterRecordsByRange,
  getFilterLabel,
} from '../utils/storage';
import './WakeUpTracker.css';

const STORAGE_KEY = 'wakeup_tracker_data';
const TARGET_KEY = 'wakeup_target_time';

// "06:30" (24h) ko minutes me convert karne ke liye (average aur bar height ke liye)
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

// Minutes ko wapas "6:30 AM" format me dikhane ke liye
const formatMinutesTo12H = (totalMins) => {
  if (totalMins === null || isNaN(totalMins)) return '--:--';
  const hrs24 = Math.floor(totalMins / 60) % 24;
  const mins = Math.round(totalMins % 60);
  const period = hrs24 >= 12 ? 'PM' : 'AM';
  const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
  return `${hrs12}:${String(mins).padStart(2, '0')} ${period}`;
};

// Current time "HH:MM" (24h) format me
const getCurrentTime24H = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

// Current time "06:30 AM" format me
const getCurrentTime12H = () => {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

// Last 7 din ki list (Sun, Mon, Tue...) nikalne ke liye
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

function WakeUpTracker({ onBack }) {
  const [records, setRecords] = useState(() => loadTrackerData(STORAGE_KEY));
  const [filter, setFilter] = useState('week');
  const [targetTime, setTargetTime] = useState(
    () => localStorage.getItem(TARGET_KEY) || '04:00'
  );
  const [showTargetInput, setShowTargetInput] = useState(false);
  const [tempTarget, setTempTarget] = useState(targetTime);
  const [liveTime, setLiveTime] = useState(getCurrentTime12H());

  // Har 1 second me live clock update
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

  // Target save karna
  const handleSaveTarget = (e) => {
    e.preventDefault();
    if (!tempTarget) return;
    setTargetTime(tempTarget);
    localStorage.setItem(TARGET_KEY, tempTarget);
    setShowTargetInput(false);
  };

  // Aaj ka wake-up time log karna
  const handleLogWakeUp = () => {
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

    // Agar aaj ki entry pehle se hai to use replace kar dega
    setRecords((prev) => {
      const withoutToday = prev.filter((item) => item.date !== today);
      return [...withoutToday, newEntry];
    });
  };

  // Last entry Undo karna
  const handleUndo = () => {
    if (records.length === 0) return;
    setRecords((prev) => prev.slice(0, -1));
  };

  // Filter ke hisaab se average time nikalna
  const filteredRecords = filterRecordsByRange(records, filter);
  const avgMinutes =
    filteredRecords.length > 0
      ? filteredRecords.reduce((sum, r) => sum + r.minutes, 0) / filteredRecords.length
      : null;

  const targetMinutes = timeToMinutes(targetTime);
  const last7Days = getLast7Days();

  // Bar ki height calculate karne ke liye (max 150px)
  const chartDays = last7Days.map((day) => {
    const found = records.find((r) => r.date === day.date);
    return {
      ...day,
      entry: found || null,
    };
  });

  return (
    <div className="wakeup-wrapper">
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
          title="Wake up tracker"
          selectedFilter={filter}
          onFilterChange={setFilter}
        />

        <p className="filter-subtitle">{getFilterLabel(filter)}</p>

        {/* Daily Bar Chart */}
        <div className="wakeup-chart-box">
          <div className="y-axis-label">Days</div>

          <div className="wakeup-bars-row">
            {chartDays.map((day) => {
              const hasData = Boolean(day.entry);
              const isOnTime = hasData && day.entry.minutes <= targetMinutes;
              // 4:00 AM se 10:00 AM ke beech height scale karna
              const barHeight = hasData
                ? Math.min(Math.max(((day.entry.minutes - 180) / 480) * 140, 28), 140)
                : 12;

              return (
                <div key={day.date} className="wakeup-bar-col">
                  <div className="wakeup-bar-track">
                    <div
                      className={`wakeup-bar-fill ${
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
        <div className="wakeup-stats-row">
          <span>
            Target time <b>({formatMinutesTo12H(targetMinutes)})</b>
          </span>
          <span className="avg-time-text">
            Average time <b>({formatMinutesTo12H(avgMinutes)})</b>
          </span>
        </div>
      </div>

      {/* Green Button: Wake up at (current time) */}
      <button className="big-action-btn" onClick={handleLogWakeUp}>
        Wake up at ({liveTime})
      </button>

      {/* Yellow Button: Set Target Wake-up time */}
      <button
        className="big-yellow-btn"
        onClick={() => setShowTargetInput(!showTargetInput)}
      >
        Set Target Wake-up time
      </button>

      {/* Target Time Picker Form */}
      {showTargetInput && (
        <form className="target-time-form" onSubmit={handleSaveTarget}>
          <label htmlFor="target-time-input">Select Target Time:</label>
          <input
            id="target-time-input"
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

export default WakeUpTracker;
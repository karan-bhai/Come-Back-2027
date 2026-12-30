import React, { useState } from 'react';
import { loadTrackerData, getTodayDate } from '../utils/storage';
import './CalendarView.css';

function CalendarView({ onBack }) {
  // Default aaj ki date selected rahegi
  const [selectedDate, setSelectedDate] = useState(getTodayDate());

  // Sabhi 6 trackers ka saara data localStorage se load karna
  const bodyData = loadTrackerData('body_tracker_data');
  const smokeData = loadTrackerData('smoke_tracker_data');
  const dietData = loadTrackerData('diet_tracker_data');
  const wakeData = loadTrackerData('wakeup_tracker_data');
  const sleepData = loadTrackerData('sleep_tracker_data');
  const workoutData = loadTrackerData('workout_tracker_data');

  // Selected date ke hisaab se har tracker ka data filter karna
  const dayBody = bodyData.filter((item) => item.date === selectedDate);
  const daySmoke = smokeData.filter((item) => item.date === selectedDate);
  const dayDiet = dietData.filter((item) => item.date === selectedDate);
  const dayWake = wakeData.find((item) => item.date === selectedDate);
  const daySleep = sleepData.find((item) => item.date === selectedDate);
  const dayWorkout = workoutData.filter((item) => item.date === selectedDate);

  // Totals calculate karna
  const smokeTotalAmount = daySmoke.reduce((sum, item) => sum + Number(item.price || 0), 0);
  const dietHomeCount = dayDiet.filter((item) => item.type === 'home').length;
  const dietOutsideCount = dayDiet.filter((item) => item.type === 'outside').length;

  return (
    <div className="calendar-wrapper">
      {/* Top Bar */}
      <div className="top-bar-actions">
        <button className="back-btn" onClick={onBack}>
          ← Back
        </button>
      </div>

      {/* Date Picker Card */}
      <div className="tracker-card-box calendar-header-card">
        <h2 className="calendar-title">Calendar History</h2>
        <p className="calendar-subtitle">Koi bhi date chunein (purana data dekhne ke liye):</p>
        <input
          type="date"
          className="date-picker-input"
          value={selectedDate}
          max={getTodayDate()}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
      </div>

      {/* Us date ka saara record */}
      <div className="calendar-summary-grid">
        {/* 1. Body Tracker */}
        <div className="tracker-card-box day-card">
          <h3>Body Tracker</h3>
          {dayBody.length === 0 ? (
            <p className="no-record-text">No data found</p>
          ) : (
            <p className="record-text">
              {dayBody.map((b, i) => (
                <span key={b.id} className={b.status === 'done' ? 'text-green' : 'text-red'}>
                  {b.status === 'done' ? 'Done' : 'Not Done'}
                  {i < dayBody.length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
          )}
        </div>

        {/* 2. Workout Tracker */}
        <div className="tracker-card-box day-card">
          <h3>Work out Tracker</h3>
          {dayWorkout.length === 0 ? (
            <p className="no-record-text">No data found</p>
          ) : (
            <div className="mini-list">
              {dayWorkout.map((w) => (
                <p key={w.id} className="record-text">
                  <b className={w.status === 'done' ? 'text-green' : 'text-red'}>
                    {w.status === 'done' ? 'Done' : 'Missed'}
                  </b>{' '}
                  — {w.workout}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* 3. Smoke Tracker */}
        <div className="tracker-card-box day-card">
          <h3>Smoke Tracker</h3>
          {daySmoke.length === 0 ? (
            <p className="no-record-text">No data found (Clean day!)</p>
          ) : (
            <>
              <p className="record-text">
                Total: <b>{daySmoke.length}</b> • Spent: <b>₹{smokeTotalAmount}</b>
              </p>
              <div className="mini-list">
                {daySmoke.map((s) => (
                  <div key={s.id} className="mini-row">
                    <span>{s.brandName || s.brandId} (₹{s.price})</span>
                    <span>{s.time || 'N/A'}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* 4. Diet Tracker */}
        <div className="tracker-card-box day-card">
          <h3>Diet Tracker</h3>
          {dayDiet.length === 0 ? (
            <p className="no-record-text">No data found</p>
          ) : (
            <>
              <p className="record-text">
                Home: <b className="text-green">{dietHomeCount}</b> | Outside:{' '}
                <b className="text-red">{dietOutsideCount}</b>
              </p>
              <div className="mini-list">
                {dayDiet.map((d) => (
                  <div key={d.id} className="mini-row">
                    <span className={d.type === 'home' ? 'text-green' : 'text-red'}>
                      {d.type === 'home' ? 'Home Food' : 'Outside Food'}
                    </span>
                    <span>{d.time || 'N/A'}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* 5. Wake up & Sleep */}
        <div className="tracker-card-box day-card">
          <h3>Wake up & Sleep</h3>
          <p className="record-text">
            Wake up: <b>{dayWake ? dayWake.time12 : 'No data'}</b>
          </p>
          <p className="record-text">
            Sleep: <b>{daySleep ? daySleep.time12 : 'No data'}</b>
          </p>
        </div>
      </div>
    </div>
  );
}

export default CalendarView;
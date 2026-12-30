import React, { useState, useEffect } from 'react';
import { loadTrackerData, filterRecordsByRange } from '../utils/storage';
import './Home.css';

// Minutes ko "6:30 AM" format me dikhane ke liye helper
const formatAvgTime = (records) => {
  if (!records || records.length === 0) return 'No Data';
  const avgMins =
    records.reduce((sum, r) => sum + (r.minutes || 0), 0) / records.length;
  const hrs24 = Math.floor(avgMins / 60) % 24;
  const mins = Math.round(avgMins % 60);
  const period = hrs24 >= 12 ? 'PM' : 'AM';
  const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
  return `${hrs12}:${String(mins).padStart(2, '0')} ${period}`;
};

function Home({ onNavigate }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Sabhi trackers ka last 1 week ka data localStorage se padhna
  const bodyWeek = filterRecordsByRange(loadTrackerData('body_tracker_data'), 'week');
  const bodyDone = bodyWeek.filter((r) => r.status === 'done').length;
  const bodyNotDone = bodyWeek.filter((r) => r.status === 'not_done').length;

  const smokeWeek = filterRecordsByRange(loadTrackerData('smoke_tracker_data'), 'week');
  const smokeQty = smokeWeek.length;
  const smokeAmount = smokeWeek.reduce((sum, r) => sum + Number(r.price || 0), 0);

  const dietWeek = filterRecordsByRange(loadTrackerData('diet_tracker_data'), 'week');
  const dietHome = dietWeek.filter((r) => r.type === 'home').length;
  const dietOutside = dietWeek.filter((r) => r.type === 'outside').length;

  const wakeWeek = filterRecordsByRange(loadTrackerData('wakeup_tracker_data'), 'week');
  const sleepWeek = filterRecordsByRange(loadTrackerData('sleep_tracker_data'), 'week');

  const workoutWeek = filterRecordsByRange(loadTrackerData('workout_tracker_data'), 'week');
  const workoutDone = workoutWeek.filter((r) => r.status === 'done').length;

  // Sabhi slides ka array
  const slides = [
    {
      id: 'hero',
      content: (
        <>
          <h1 className="hero-year">2027</h1>
          <p className="hero-subtitle">
            Target <span className="highlight-red">improvement</span>
          </p>
        </>
      ),
    },
    {
      id: 'body',
      content: (
        <div className="slide-summary">
          <span className="slide-tag">Body Tracker • Last 1 Week</span>
          <h2 className="slide-main-stat">
            {bodyDone} Done <span className="stat-divider">/</span> {bodyNotDone} Missed
          </h2>
        </div>
      ),
    },
    {
      id: 'smoke',
      content: (
        <div className="slide-summary">
          <span className="slide-tag">Smoke Tracker • Last 1 Week</span>
          <h2 className="slide-main-stat">{smokeQty} Smoked</h2>
          <p className="slide-sub-stat">Total Spent: ₹{smokeAmount}</p>
        </div>
      ),
    },
    {
      id: 'diet',
      content: (
        <div className="slide-summary">
          <span className="slide-tag">Diet Tracker • Last 1 Week</span>
          <h2 className="slide-main-stat">
            {dietHome} Home <span className="stat-divider">|</span> {dietOutside} Outside
          </h2>
        </div>
      ),
    },
    {
      id: 'sleep-wake',
      content: (
        <div className="slide-summary">
          <span className="slide-tag">Routine Avg • Last 1 Week</span>
          <p className="slide-sub-stat">
            Wake up: <b>{formatAvgTime(wakeWeek)}</b>
          </p>
          <p className="slide-sub-stat">
            Sleep: <b>{formatAvgTime(sleepWeek)}</b>
          </p>
        </div>
      ),
    },
    {
      id: 'workout',
      content: (
        <div className="slide-summary">
          <span className="slide-tag">Work out Tracker • Last 1 Week</span>
          <h2 className="slide-main-stat">{workoutDone} Days Done</h2>
        </div>
      ),
    },
  ];

  // Har 3.5 second (3500ms) me slide automatically badlega
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 3500);

    return () => clearInterval(interval);
  }, [slides.length]);

  const trackers = [
    { id: 'body', title: 'Body Tracker' },
    { id: 'smoke', title: 'Smoke Tracker' },
    { id: 'diet', title: 'Diet Tracker' },
    { id: 'wake-up', title: 'Wake up Tracker' },
    { id: 'sleep', title: 'Sleep Tracker' },
    { id: 'workout', title: 'Work out Tracker' },
  ];

  return (
    <div className="home-wrapper">
      {/* Auto-Slider Hero Box */}
      <div className="hero-card slider-card">
        <div key={slides[currentSlide].id} className="slide-fade">
          {slides[currentSlide].content}
        </div>

        {/* Dots Indicator */}
        <div className="slider-dots">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              className={`slider-dot ${currentSlide === index ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Slide ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* 6 Tracker Cards Grid */}
      <div className="cards-grid">
        {trackers.map((item) => (
          <button
            key={item.id}
            className="tracker-card"
            onClick={() => onNavigate(item.id)}
          >
            {item.title}
          </button>

          
        ))}
      </div>

      {/* Calendar History Button */}
      <button
        className="tracker-card"
        style={{ width: '100%', minHeight: '70px', backgroundColor: '#fef08a' }}
        onClick={() => onNavigate('calendar')}
      >
        📅 View History by Date (Calendar)
      </button>
    </div>
  );
}

export default Home;
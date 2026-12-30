import React, { useState } from 'react';
import Home from './pages/Home';
import BodyTracker from './pages/BodyTracker';
import SmokeTracker from './pages/SmokeTracker';
import DietTracker from './pages/DietTracker';
import WakeUpTracker from './pages/WakeUpTracker';
import SleepTracker from './pages/SleepTracker';
import WorkoutTracker from './pages/WorkoutTracker';
import CalendarView from './pages/CalendarView';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');

  return (
    <div className="app-container">
      {currentPage === 'home' && <Home onNavigate={setCurrentPage} />}
      {currentPage === 'body' && <BodyTracker onBack={() => setCurrentPage('home')} />}
      {currentPage === 'smoke' && <SmokeTracker onBack={() => setCurrentPage('home')} />}
      {currentPage === 'diet' && <DietTracker onBack={() => setCurrentPage('home')} />}
      {currentPage === 'wake-up' && <WakeUpTracker onBack={() => setCurrentPage('home')} />}
      {currentPage === 'sleep' && <SleepTracker onBack={() => setCurrentPage('home')} />}
      {currentPage === 'workout' && <WorkoutTracker onBack={() => setCurrentPage('home')} />}
      {currentPage === 'calendar' && <CalendarView onBack={() => setCurrentPage('home')} />}
    </div>
  );
}

export default App;
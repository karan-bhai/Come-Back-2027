import React, { useState } from 'react';
import './TrackerHeader.css';

function TrackerHeader({ title, selectedFilter, onFilterChange }) {
  const [isOpen, setIsOpen] = useState(false);

  const filterOptions = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'last 1 week' },
    { value: 'month', label: 'last 1 month' },
    { value: 'all', label: 'All' },
  ];

  const handleSelect = (value) => {
    onFilterChange(value);
    setIsOpen(false);
  };

  return (
    <div className="tracker-header-wrapper">
      <div className="tracker-header-top">
        <h2 className="tracker-title">{title}</h2>
        <button
          className={`filter-arrow-btn ${isOpen ? 'open' : ''}`}
          onClick={() => setIsOpen(!isOpen)}
          title="Filter data"
        >
          ▼
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="filter-dropdown-menu">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              className={`filter-option-btn ${
                selectedFilter === option.value ? 'active' : ''
              }`}
              onClick={() => handleSelect(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default TrackerHeader;
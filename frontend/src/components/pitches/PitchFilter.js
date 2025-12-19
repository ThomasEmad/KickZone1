import React, { useState } from 'react';
import '../../styles/components/PitchFilter.css';

const PitchFilter = ({ filters, onFilterChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({
      ...filters,
      [name]: value,
    });
  };

  const handleReset = () => {
    onFilterChange({
      surface_type: '',
      min_price: '',
      max_price: '',
      location: '',
    });
  };

  const toggleFilter = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="pitch-filter">
      <div className="filter-header" onClick={toggleFilter}>
        <h3>Filters</h3>
        <button className={`filter-toggle ${isOpen ? 'open' : ''}`}>
          {isOpen ? '▲' : '▼'}
        </button>
      </div>
      
      {isOpen && (
        <div className="filter-content">
          <div className="filter-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={filters.location}
              onChange={handleChange}
              placeholder="Enter location"
            />
          </div>
          
          <div className="filter-group">
            <label htmlFor="surface_type">Surface Type</label>
            <select
              id="surface_type"
              name="surface_type"
              value={filters.surface_type}
              onChange={handleChange}
            >
              <option value="">All Surface Types</option>
              <option value="turf">Artificial Turf</option>
              <option value="grass">Natural Grass</option>
              <option value="indoor">Indoor</option>
              <option value="other">Other</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label htmlFor="min_price">Min Price ($/hour)</label>
            <input
              type="number"
              id="min_price"
              name="min_price"
              value={filters.min_price}
              onChange={handleChange}
              min="0"
              step="5"
            />
          </div>
          
          <div className="filter-group">
            <label htmlFor="max_price">Max Price ($/hour)</label>
            <input
              type="number"
              id="max_price"
              name="max_price"
              value={filters.max_price}
              onChange={handleChange}
              min="0"
              step="5"
            />
          </div>
          
          <div className="filter-actions">
            <button className="filter-reset" onClick={handleReset}>
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PitchFilter;

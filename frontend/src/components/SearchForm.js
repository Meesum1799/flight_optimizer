import React, { useState } from 'react';

const SearchForm = ({ onSearch }) => {
  const [fromCity, setFromCity] = useState('');
  const [toCities, setToCities] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (fromCity && toCities) {
      onSearch(fromCity, toCities);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <div className="form-group">
        <label htmlFor="fromCity">Departure City:</label>
        <input
          type="text"
          id="fromCity"
          value={fromCity}
          onChange={(e) => setFromCity(e.target.value)}
          placeholder="e.g., New York"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="toCities">Destination Cities (comma-separated):</label>
        <input
          type="text"
          id="toCities"
          value={toCities}
          onChange={(e) => setToCities(e.target.value)}
          placeholder="e.g., London, Paris, Tokyo"
          required
        />
        <small>Separate multiple cities with commas</small>
      </div>

      <button type="submit" className="search-button">
        Find Best Flight
      </button>
    </form>
  );
};

export default SearchForm;
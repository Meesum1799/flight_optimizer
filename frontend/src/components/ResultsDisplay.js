import React from 'react';

const ResultsDisplay = ({ results }) => {
  if (!results || !results.success || !results.bestFlight) {
    return null;
  }

  const { bestFlight } = results;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPricePerKm = (pricePerKm) => {
    return formatCurrency(pricePerKm) + '/km';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString();
    } catch (error) {
      return 'N/A';
    }
  };

  return (
    <div className="results-display">
      <h2>Best Flight Found!</h2>
      
      <div className="flight-card">
        <div className="flight-header">
          <h3>To: {bestFlight.destination}</h3>
          <div className="price-per-km">
            {formatPricePerKm(bestFlight.pricePerKm)}
          </div>
        </div>

        <div className="flight-details">
          <div className="detail-row">
            <span className="label">Total Price:</span>
            <span className="value">{formatCurrency(bestFlight.price)}</span>
          </div>
          
          <div className="detail-row">
            <span className="label">Distance:</span>
            <span className="value">{bestFlight.distance?.toFixed(0) || 'N/A'} km</span>
          </div>
          
          {bestFlight.airline && (
            <div className="detail-row">
              <span className="label">Airline:</span>
              <span className="value">{bestFlight.airline}</span>
            </div>
          )}
          
          {bestFlight.departure && (
            <div className="detail-row">
              <span className="label">Departure:</span>
              <span className="value">{formatDate(bestFlight.departure)}</span>
            </div>
          )}
          
          {bestFlight.arrival && (
            <div className="detail-row">
              <span className="label">Arrival:</span>
              <span className="value">{formatDate(bestFlight.arrival)}</span>
            </div>
          )}
        </div>
      </div>

      <div className="explanation">
        <p>
          <strong>Why this flight?</strong> This flight offers the best value with the 
          lowest cost per kilometer among all your destination options.
        </p>
      </div>
    </div>
  );
};

export default ResultsDisplay;
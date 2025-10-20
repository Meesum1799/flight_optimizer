import React, { useState } from 'react';
import SearchForm from './components/SearchForm';
import ResultsDisplay from './components/ResultsDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import './styles/App.css';

function App() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (fromCity, toCities) => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch('/api/find-best-flight', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fromCity: fromCity.trim(),
          toCities: toCities.split(',').map(city => city.trim()).filter(city => city)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to search for flights');
      }

      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>✈️ Flight Optimizer</h1>
        <p>Find the best value flights based on cost per kilometer</p>
      </header>

      <main className="app-main">
        <SearchForm onSearch={handleSearch} />
        
        {loading && <LoadingSpinner />}
        
        {error && (
          <div className="error-message">
            <p>❌ {error}</p>
          </div>
        )}
        
        {results && <ResultsDisplay results={results} />}
      </main>
    </div>
  );
}

export default App;
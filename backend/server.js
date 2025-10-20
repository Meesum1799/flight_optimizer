const express = require('express');
const cors = require('cors');
const flightOptimizer = require('./flight-optimizer');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Single API endpoint as required
app.post('/api/find-best-flight', async (req, res) => {
  try {
    const { fromCity, toCities } = req.body;
    
    if (!fromCity || !toCities || !Array.isArray(toCities) || toCities.length === 0) {
      return res.status(400).json({ 
        error: 'Please provide both departure city and destination cities' 
      });
    }

    const result = await flightOptimizer.findBestFlight(fromCity, toCities);
    res.json(result);
  } catch (error) {
    console.error('Error in API:', error);
    res.status(500).json({ 
      error: 'Failed to find optimal flight',
      details: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
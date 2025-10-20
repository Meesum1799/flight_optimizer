require('dotenv').config({ path: '../.env' });
const fetch = require('node-fetch');

const API_KEY = process.env.API_KEY;
const BASE_URL = process.env.BASE_URL;

if (!API_KEY || !BASE_URL) {
  throw new Error('Missing API_KEY or BASE_URL in .env file');
}

class FlightOptimizer {
  async findBestFlight(fromCity, toCities) {
    try {
      const fromAirport = await this.getMainAirport(fromCity);
      if (!fromAirport) {
        throw new Error(`Could not find main airport for ${fromCity}`);
      }

      let bestFlight = null;
      let bestPricePerKm = Infinity;

      for (const toCity of toCities) {
        const toAirport = await this.getMainAirport(toCity);
        if (!toAirport) {
          console.log(`Could not find airport for ${toCity}`);
          continue;
        }

        const flight = await this.findCheapestFlight(fromAirport, toAirport);
        if (flight && flight.price && flight.distance) {
          const pricePerKm = flight.price / flight.distance;

          if (pricePerKm < bestPricePerKm) {
            bestPricePerKm = pricePerKm;
            bestFlight = {
              destination: toCity,
              price: flight.price,
              distance: flight.distance,
              pricePerKm,
              airline: flight.airline,
              departure: flight.departure,
              arrival: flight.arrival
            };
          }
        }
      }

      if (!bestFlight) {
        throw new Error('No flights found for the given cities');
      }

      return { success: true, bestFlight };
    } catch (error) {
      console.error('Error in findBestFlight:', error);
      throw error;
    }
  }

  async getMainAirport(cityName) {
    try {
      const response = await fetch(
        `${BASE_URL}/locations/query?term=${encodeURIComponent(cityName)}&location_types=airport&limit=10&active_only=true&sort=name`,
        {
          headers: {
            apikey: API_KEY,
            'Accept-Encoding': 'gzip'
          }
        }
      );

      if (!response.ok) throw new Error(`API error: ${response.status}`);

      const data = await response.json();
      if (data.locations && data.locations.length > 0) {
        const airport = data.locations.find(loc => loc.type === 'airport') || data.locations[0];
        return {
          code: airport.code,
          name: airport.name,
          lat: parseFloat(airport.location.lat),
          lon: parseFloat(airport.location.lon)
        };
      }

      return null;
    } catch (error) {
      console.error(`Error getting airport for ${cityName}:`, error);
      return null;
    }
  }

  async findCheapestFlight(fromAirport, toAirport) {
    try {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const dateFrom = this.formatDate(today);
      const dateTo = this.formatDate(tomorrow);

      const url = `${BASE_URL}/v2/search?` + new URLSearchParams({
        fly_from: `airport:${fromAirport.code}`,
        fly_to: `airport:${toAirport.code}`,
        date_from: dateFrom,
        date_to: dateTo,
        adults: 1,
        curr: 'USD',
        limit: 10,
        sort: 'price',
        asc: 1,
        one_for_city: 1
      });

      const response = await fetch(url, {
        headers: {
          apikey: API_KEY,
          'Accept-Encoding': 'gzip',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error(`Flight search API error: ${response.status}`);

      const data = await response.json();
      if (data.data && data.data.length > 0) {
        const flight = data.data[0];
        return {
          price: flight.price,
          distance: flight.distance,
          airline: flight.airlines?.[0] || 'Unknown',
          departure: flight.local_departure,
          arrival: flight.local_arrival
        };
      }

      return null;
    } catch (error) {
      console.error(`Error finding flight from ${fromAirport.code} to ${toAirport.code}:`, error);
      return null;
    }
  }

  formatDate(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }
}

module.exports = new FlightOptimizer();

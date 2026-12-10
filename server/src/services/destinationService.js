const Flight = require('../models/Flight');
const { airportByCode } = require('../utils/airportDirectory');

const getWeatherForecast = async (airport) => {
  if (!airport) {
    return [];
  }

  const fallbackParams = new URLSearchParams({
    latitude: String(airport.lat),
    longitude: String(airport.lng),
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    forecast_days: '5',
    timezone: 'auto',
  });

  const fallbackResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${fallbackParams.toString()}`);
  if (!fallbackResponse.ok) return [];

  const fallbackData = await fallbackResponse.json();
  const dates = fallbackData.daily?.time || [];
  const highs = fallbackData.daily?.temperature_2m_max || [];
  const lows = fallbackData.daily?.temperature_2m_min || [];
  const codes = fallbackData.daily?.weather_code || [];

  const weatherCodeMeta = (code) => {
    if ([0].includes(code)) return { description: 'Clear sky', icon: '01d' };
    if ([1, 2, 3].includes(code)) return { description: 'Partly cloudy', icon: '02d' };
    if ([45, 48].includes(code)) return { description: 'Foggy', icon: '02d' };
    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
      return { description: 'Rain showers', icon: '10d' };
    }
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { description: 'Snow', icon: '09d' };
    if ([95, 96, 99].includes(code)) return { description: 'Thunderstorms', icon: '10d' };
    return { description: 'Forecast unavailable', icon: '01d' };
  };

  return dates.slice(0, 5).map((date, index) => {
    const meta = weatherCodeMeta(codes[index]);
    const high = Number.isFinite(highs[index]) ? highs[index] : null;
    const low = Number.isFinite(lows[index]) ? lows[index] : null;
    const avgTemp = high !== null && low !== null ? Math.round((high + low) / 2) : Math.round(high || low || 0);

    return {
      date,
      label: new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      temperature: avgTemp,
      description: meta.description,
      icon: meta.icon,
    };
  });
};

const getBestTimeToFly = async (originCode, destinationCode) => {
  const flights = await Flight.find({
    'origin.code': originCode,
    'destination.code': destinationCode,
  })
    .select('departureTime price')
    .lean();

  const months = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    label: new Date(2026, index, 1).toLocaleDateString('en-US', { month: 'short' }),
    averagePrice: null,
  }));

  months.forEach((entry) => {
    const monthFlights = flights.filter(
      (flight) => new Date(flight.departureTime).getMonth() + 1 === entry.month
    );

    if (monthFlights.length) {
      entry.averagePrice = Math.round(
        monthFlights.reduce((sum, flight) => sum + flight.price, 0) / monthFlights.length
      );
    }
  });

  return months;
};

const getDestinationInfo = async ({ originCode, destinationCode }) => {
  const destinationAirport = airportByCode[destinationCode];

  if (!destinationAirport) {
    const error = new Error('Destination airport metadata not found');
    error.statusCode = 404;
    throw error;
  }

  const [weather, bestTimeToFly] = await Promise.all([
    getWeatherForecast(destinationAirport),
    getBestTimeToFly(originCode, destinationCode),
  ]);

  return {
    airport: destinationAirport,
    weather,
    bestTimeToFly,
  };
};

module.exports = {
  getDestinationInfo,
};

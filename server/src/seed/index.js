require('dotenv').config();

const crypto = require('crypto');
const mongoose = require('mongoose');
const User = require('../models/User');
const Flight = require('../models/Flight');
const Booking = require('../models/Booking');
const PriceAlert = require('../models/PriceAlert');
const config = require('../config');
const { buildSeatMap } = require('../utils/aircraftCatalog');
const { airports, airportByCode } = require('../utils/airportDirectory');

const airlines = [
  'SkyTracker Air',
  'Delta Airlines',
  'United Airlines',
  'Emirates',
  'Singapore Airlines',
  'British Airways',
  'Air France',
  'Qantas',
  'Air Canada',
  'American Airlines',
];

const statuses = ['scheduled', 'scheduled', 'scheduled', 'scheduled', 'delayed'];
const gates = ['A1', 'A2', 'A5', 'B1', 'B4', 'C2', 'C7', 'D3', 'E1', 'F6'];
const terminals = ['T1', 'T2', 'T3', 'T4', 'T5'];
const seatClasses = ['economy', 'business', 'first'];
const classMultipliers = { economy: 1, business: 2.5, first: 4 };

const aircraftByHaul = {
  short: ['A320', 'A321', 'B737'],
  medium: ['A321', 'B737', 'B787', 'A350'],
  long: ['B787', 'B777', 'A350', 'A380'],
};

const firstNames = ['James', 'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Taylor'];

const randomEl = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const toRadians = (value) => (value * Math.PI) / 180;
const distanceBetweenAirports = (origin, destination) => {
  const earthRadiusKm = 6371;
  const dLat = toRadians(destination.lat - origin.lat);
  const dLng = toRadians(destination.lng - origin.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(origin.lat)) *
      Math.cos(toRadians(destination.lat)) *
      Math.sin(dLng / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const pickAircraftCode = (durationMinutes) => {
  if (durationMinutes < 240) return randomEl(aircraftByHaul.short);
  if (durationMinutes < 600) return randomEl(aircraftByHaul.medium);
  return randomEl(aircraftByHaul.long);
};

const flightNumberFor = (airline, dayIndex, sequence) => {
  const prefix = airline
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
    .padEnd(2, 'X');

  return `${prefix}${String(100 + dayIndex * 3 + sequence).slice(-3)}`;
};

const generateFlightForDay = (origin, destination, scheduleStart, dayIndex, sequence) => {
  const airline = randomEl(airlines);
  const distanceKm = distanceBetweenAirports(origin, destination);
  const durationMinutes = Math.max(80, Math.round(distanceKm / 13.5) + randomInt(25, 85));
  const aircraftCode = pickAircraftCode(durationMinutes);
  const departure = new Date(scheduleStart);

  departure.setUTCDate(departure.getUTCDate() + dayIndex);
  departure.setUTCHours(randomEl([6, 8, 10, 12, 14, 16, 18, 21]), randomEl([0, 15, 30, 45]), 0, 0);

  const arrival = new Date(departure.getTime() + (durationMinutes + randomInt(-15, 40)) * 60000);
  const emptySeatData = buildSeatMap(aircraftCode, 0);
  const heldSeatCount = randomInt(
    Math.max(6, Math.floor(emptySeatData.totalSeats * 0.03)),
    Math.max(10, Math.floor(emptySeatData.totalSeats * 0.18))
  );
  const generatedSeatData = buildSeatMap(aircraftCode, heldSeatCount);
  const priceMultiplier = randomEl([0.88, 0.95, 1, 1.05, 1.12, 1.2, 1.32]);
  const basePrice = Math.max(149, Math.round(distanceKm * 0.11 + randomInt(40, 180)));

  return {
    flightNumber: flightNumberFor(airline, dayIndex, sequence),
    airline,
    origin: { city: origin.city, code: origin.code },
    destination: { city: destination.city, code: destination.code },
    departureTime: departure,
    arrivalTime: arrival,
    price: Math.round(basePrice * priceMultiplier),
    status: randomEl(statuses),
    aircraft: generatedSeatData.aircraftLabel,
    aircraftCode: generatedSeatData.aircraftCode,
    totalSeats: generatedSeatData.totalSeats,
    availableSeats: generatedSeatData.seatMap.filter((seat) => seat.status === 'available').length,
    seatMap: generatedSeatData.seatMap,
    gate: randomEl(gates),
    terminal: randomEl(terminals),
  };
};

const generateFlightForDate = (origin, destination, departureDate, dayIndex, sequence) => {
  const airline = randomEl(airlines);
  const distanceKm = distanceBetweenAirports(origin, destination);
  const durationMinutes = Math.max(80, Math.round(distanceKm / 13.5) + randomInt(25, 85));
  const aircraftCode = pickAircraftCode(durationMinutes);
  const departure = new Date(departureDate);
  const arrival = new Date(departure.getTime() + (durationMinutes + randomInt(-15, 40)) * 60000);
  const emptySeatData = buildSeatMap(aircraftCode, 0);
  const heldSeatCount = randomInt(
    Math.max(6, Math.floor(emptySeatData.totalSeats * 0.03)),
    Math.max(10, Math.floor(emptySeatData.totalSeats * 0.18))
  );
  const generatedSeatData = buildSeatMap(aircraftCode, heldSeatCount);
  const priceMultiplier = randomEl([0.88, 0.95, 1, 1.05, 1.12, 1.2, 1.32]);
  const basePrice = Math.max(149, Math.round(distanceKm * 0.11 + randomInt(40, 180)));

  return {
    flightNumber: flightNumberFor(airline, dayIndex, sequence),
    airline,
    origin: { city: origin.city, code: origin.code },
    destination: { city: destination.city, code: destination.code },
    departureTime: departure,
    arrivalTime: arrival,
    price: Math.round(basePrice * priceMultiplier),
    status: randomEl(statuses),
    aircraft: generatedSeatData.aircraftLabel,
    aircraftCode: generatedSeatData.aircraftCode,
    totalSeats: generatedSeatData.totalSeats,
    availableSeats: generatedSeatData.seatMap.filter((seat) => seat.status === 'available').length,
    seatMap: generatedSeatData.seatMap,
    gate: randomEl(gates),
    terminal: randomEl(terminals),
  };
};

const generateMonthlyShowcaseFlights = (scheduleStart) => {
  const showcaseRoutes = [
    ['JFK', 'LAX'],
    ['YYZ', 'LHR'],
    ['LHR', 'DXB'],
    ['SFO', 'SEA'],
    ['ATL', 'MIA'],
    ['CDG', 'FCO'],
    ['ORD', 'DEN'],
    ['LAX', 'NRT'],
    ['FRA', 'IST'],
    ['YVR', 'SYD'],
    ['MAD', 'AMS'],
    ['SIN', 'ICN'],
  ];

  return showcaseRoutes.map(([originCode, destinationCode], index) => {
    const origin = airportByCode[originCode];
    const destination = airportByCode[destinationCode];
    const departure = new Date(Date.UTC(
      scheduleStart.getUTCFullYear(),
      scheduleStart.getUTCMonth() + index + 1,
      8 + (index % 3),
      15 + (index % 4)
    ));
    return generateFlightForDate(origin, destination, departure, 120 + index, 900 + index);
  });
};

const generateFlights = () => {
  const scheduleStart = new Date();
  scheduleStart.setUTCHours(0, 0, 0, 0);
  scheduleStart.setUTCDate(scheduleStart.getUTCDate() + 1);
  const flights = generateMonthlyShowcaseFlights(scheduleStart);
  const daysToGenerate = 92;

  for (let dayIndex = 0; dayIndex < daysToGenerate; dayIndex += 1) {
    const dailyFlightCount = randomInt(3, 4);
    const usedRouteKeys = new Set();

    for (let sequence = 0; sequence < dailyFlightCount; sequence += 1) {
      let origin = randomEl(airports);
      let destination = randomEl(airports);

      while (
        destination.code === origin.code ||
        usedRouteKeys.has(`${origin.code}-${destination.code}`)
      ) {
        origin = randomEl(airports);
        destination = randomEl(airports);
      }

      usedRouteKeys.add(`${origin.code}-${destination.code}`);
      flights.push(generateFlightForDay(origin, destination, scheduleStart, dayIndex, sequence + 1));
    }
  }

  return flights;
};

const createPassenger = (seatNumber) => ({
  name: `${randomEl(firstNames)} ${randomEl(lastNames)}`,
  passportNumber: `P${String(randomInt(10000000, 99999999))}`,
  seatNumber,
});

const createBookingReference = () => `SKY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

const chunkArray = (items, size) => {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
};

const seedSampleBookings = async (flights, users) => {
  const eligibleFlights = flights.filter(
    (flight) => new Date(flight.departureTime) > new Date() && flight.status !== 'cancelled'
  );

  const bookings = [];
  const touchedFlights = new Map();

  for (let index = 0; index < 36; index += 1) {
    const booker = users[index % users.length];
    const flight = randomEl(eligibleFlights);
    const seatClass = randomEl(seatClasses);
    const availableSeats = flight.seatMap.filter(
      (seat) => seat.cabinClass === seatClass && seat.status === 'available'
    );

    if (!availableSeats.length) continue;

    const passengerCount = Math.min(randomInt(1, 3), availableSeats.length);
    const selectedSeats = availableSeats.slice(0, passengerCount);
    selectedSeats.forEach((seat) => {
      seat.status = 'booked';
    });
    flight.availableSeats = flight.seatMap.filter((seat) => seat.status === 'available').length;
    touchedFlights.set(String(flight._id), flight);

    const totalPrice = flight.price * classMultipliers[seatClass] * passengerCount;
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - randomInt(0, 20));

    bookings.push({
      user: booker._id,
      flight: flight._id,
      bookingReference: createBookingReference(),
      contactEmail: booker.email,
      passengers: selectedSeats.map((seat) => createPassenger(seat.seatNumber)),
      seatClass,
      totalPrice,
      status: randomEl(['confirmed', 'confirmed', 'checked-in']),
      paymentMethod: 'card',
      cardLast4: String(randomInt(1000, 9999)),
      paymentStatus: 'completed',
      emailSent: true,
      createdAt,
    });
  }

  if (bookings.length) {
    const flightUpdates = Array.from(touchedFlights.values()).map((flight) => ({
      updateOne: {
        filter: { _id: flight._id },
        update: {
          $set: {
            seatMap: flight.seatMap,
            availableSeats: flight.availableSeats,
          },
        },
      },
    }));

    for (const chunk of chunkArray(flightUpdates, 50)) {
      await Flight.bulkWrite(chunk);
    }

    for (const chunk of chunkArray(bookings, 50)) {
      await Booking.insertMany(chunk);
    }
  }
};

const seed = async () => {
  try {
    if (config.nodeEnv === 'production') {
      throw new Error('Sample data can only be installed in a development database');
    }
    await mongoose.connect(config.mongoURI);
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany({}),
      Flight.deleteMany({}),
      Booking.deleteMany({}),
      PriceAlert.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@skytracker.com',
      password: 'Admin123!',
      role: 'admin',
      emailVerified: true,
    });

    const user = await User.create({
      name: 'John Traveler',
      email: 'user@skytracker.com',
      password: 'User123!',
      role: 'user',
      emailVerified: true,
    });

    const user2 = await User.create({
      name: 'Sarah Parker',
      email: 'sarah@skytracker.com',
      password: 'User123!',
      role: 'user',
      emailVerified: true,
    });

    console.log('Created users');

    const flightsData = generateFlights();
    const flights = await Flight.insertMany(flightsData);
    console.log(`Created ${flights.length} flights with a 3-month core schedule and monthly showcase coverage`);

    await seedSampleBookings(flights, [user, user2, admin]);
    console.log('Created sample bookings with real seat assignments');

    console.log('\n--- Seed Complete ---');
    console.log('Admin: admin@skytracker.com / Admin123!');
    console.log('User:  user@skytracker.com / User123!');
    console.log('User:  sarah@skytracker.com / User123!');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();

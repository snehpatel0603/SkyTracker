const Flight = require('../models/Flight');
const { buildSeatMap, findAircraft } = require('../utils/aircraftCatalog');

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normalizeAirportSearch = (value = '') => {
  const trimmed = value.trim();
  const codeMatch = trimmed.match(/\(([A-Za-z]{3})\)/);
  const compact = trimmed.replace(/[(),]/g, ' ').replace(/\s+/g, ' ').trim();
  const segments = compact
    .split(' ')
    .map((segment) => segment.trim())
    .filter(Boolean);

  return {
    raw: trimmed,
    code: codeMatch ? codeMatch[1].toUpperCase() : '',
    compact,
    segments,
  };
};

const buildAirportQueryFilter = (fieldPrefix, queryValue) => {
  const normalized = normalizeAirportSearch(queryValue);

  if (!normalized.raw) {
    return null;
  }

  const conditions = [];

  if (normalized.code) {
    conditions.push({ [`${fieldPrefix}.code`]: normalized.code });
  }

  if (normalized.compact) {
    conditions.push({
      [`${fieldPrefix}.city`]: { $regex: escapeRegex(normalized.compact), $options: 'i' },
    });
  }

  normalized.segments.forEach((segment) => {
    conditions.push({
      [`${fieldPrefix}.city`]: { $regex: escapeRegex(segment), $options: 'i' },
    });
    conditions.push({
      [`${fieldPrefix}.code`]: { $regex: `^${escapeRegex(segment)}`, $options: 'i' },
    });
  });

  return conditions.length ? { $or: conditions } : null;
};

class FlightService {
  normalizeFlightPayload(data, existingFlight = null) {
    const normalizedData = { ...data };
    const requestedAircraft = normalizedData.aircraft || existingFlight?.aircraft;
    const requestedAircraftCode = normalizedData.aircraftCode || existingFlight?.aircraftCode || requestedAircraft;
    const aircraft = findAircraft(requestedAircraftCode || requestedAircraft);
    const aircraftChanged =
      !!existingFlight &&
      (normalizedData.aircraft || normalizedData.aircraftCode) &&
      (existingFlight.aircraft !== aircraft.label || existingFlight.aircraftCode !== aircraft.code);

    if (aircraftChanged) {
      const bookedSeats = existingFlight.seatMap.filter((seat) => seat.status === 'booked').length;
      if (bookedSeats > 0) {
        const error = new Error('Cannot change aircraft after seats have been booked');
        error.statusCode = 400;
        throw error;
      }
    }

    normalizedData.aircraft = aircraft.label;
    normalizedData.aircraftCode = aircraft.code;

    const shouldRegenerateSeatMap =
      !existingFlight ||
      aircraftChanged ||
      !existingFlight.seatMap?.length;

    if (shouldRegenerateSeatMap) {
      const defaultAvailableSeats = Number(
        normalizedData.totalSeats ?? existingFlight?.totalSeats ?? 0
      );
      const requestedAvailableSeats = Number(
        normalizedData.availableSeats ?? existingFlight?.availableSeats ?? defaultAvailableSeats
      );
      const requestedTotalSeats = Number(
        normalizedData.totalSeats ?? existingFlight?.totalSeats ?? 0
      );
      const seatsToHold =
        Number.isFinite(requestedTotalSeats) && requestedTotalSeats > 0
          ? Math.max(0, requestedTotalSeats - requestedAvailableSeats)
          : 0;
      const generatedSeatData = buildSeatMap(aircraft.code, seatsToHold);

      normalizedData.seatMap = generatedSeatData.seatMap;
      normalizedData.totalSeats = generatedSeatData.totalSeats;
      normalizedData.availableSeats = generatedSeatData.seatMap.filter(
        (seat) => seat.status === 'available'
      ).length;
    } else if (existingFlight) {
      const seatMap = existingFlight.seatMap.map((seat) => ({
        ...(typeof seat.toObject === 'function' ? seat.toObject() : seat),
      }));
      normalizedData.seatMap = seatMap;
      normalizedData.totalSeats = seatMap.length;
      normalizedData.availableSeats = seatMap.filter((seat) => seat.status === 'available').length;
    }

    return normalizedData;
  }

  /**
   * Get all flights with filtering, sorting, and pagination
   */
  async getFlights(queryParams) {
    const {
      search,
      status,
      originCode,
      destinationCode,
      originQuery,
      destinationQuery,
      departureDate,
      airline,
      minAvailableSeats,
      minPrice,
      maxPrice,
      sortBy = 'departureTime',
      sortOrder = 'asc',
      page = 1,
      limit = 10,
    } = queryParams;

    const filter = {};

    // Text search across flight number, airline, origin, destination
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [
        { flightNumber: searchRegex },
        { airline: searchRegex },
        { 'origin.city': searchRegex },
        { 'origin.code': searchRegex },
        { 'destination.city': searchRegex },
        { 'destination.code': searchRegex },
      ];
    }

    // Status filter
    if (status) {
      filter.status = status;
    }

    if (originCode) {
      filter['origin.code'] = originCode.toUpperCase();
    } else if (originQuery) {
      const originFilter = buildAirportQueryFilter('origin', originQuery);
      if (originFilter) {
        filter.$and = filter.$and || [];
        filter.$and.push(originFilter);
      }
    }

    if (destinationCode) {
      filter['destination.code'] = destinationCode.toUpperCase();
    } else if (destinationQuery) {
      const destinationFilter = buildAirportQueryFilter('destination', destinationQuery);
      if (destinationFilter) {
        filter.$and = filter.$and || [];
        filter.$and.push(destinationFilter);
      }
    }

    if (airline) {
      filter.airline = airline;
    }

    if (minAvailableSeats) {
      filter.availableSeats = { ...(filter.availableSeats || {}), $gte: parseInt(minAvailableSeats, 10) };
    }

    if (departureDate) {
      const start = new Date(departureDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      filter.departureTime = { $gte: start, $lt: end };
    }

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // Sorting
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [flights, total] = await Promise.all([
      Flight.find(filter).select('-seatMap').sort(sortOptions).skip(skip).limit(limitNum),
      Flight.countDocuments(filter),
    ]);

    return {
      flights,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    };
  }

  /**
   * Get a single flight by ID
   */
  async getFlightById(id) {
    const flight = await Flight.findById(id);
    if (!flight) {
      const error = new Error('Flight not found');
      error.statusCode = 404;
      throw error;
    }
    return flight;
  }

  /**
   * Create a new flight
   */
  async createFlight(data) {
    const normalizedData = this.normalizeFlightPayload(data);
    const flight = await Flight.create(normalizedData);
    return flight;
  }

  /**
   * Update a flight
   */
  async updateFlight(id, data) {
    const existingFlight = await Flight.findById(id);
    if (!existingFlight) {
      const error = new Error('Flight not found');
      error.statusCode = 404;
      throw error;
    }

    const normalizedData = this.normalizeFlightPayload(data, existingFlight);

    const flight = await Flight.findByIdAndUpdate(id, normalizedData, {
      new: true,
      runValidators: true,
    });

    return flight;
  }

  /**
   * Delete a flight
   */
  async deleteFlight(id) {
    const flight = await Flight.findByIdAndDelete(id);
    if (!flight) {
      const error = new Error('Flight not found');
      error.statusCode = 404;
      throw error;
    }
    return flight;
  }
}

module.exports = new FlightService();

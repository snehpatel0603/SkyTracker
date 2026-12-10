const flightService = require('../services/flightService');
const { emitFlightUpdate } = require('../socket');

exports.getFlights = async (req, res, next) => {
  try {
    const result = await flightService.getFlights(req.query);

    res.status(200).json({
      success: true,
      data: result.flights,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

exports.getFlight = async (req, res, next) => {
  try {
    const flight = await flightService.getFlightById(req.params.id);

    res.status(200).json({
      success: true,
      data: flight,
    });
  } catch (error) {
    next(error);
  }
};

exports.createFlight = async (req, res, next) => {
  try {
    const flight = await flightService.createFlight(req.body);

    emitFlightUpdate(flight);

    res.status(201).json({
      success: true,
      data: flight,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateFlight = async (req, res, next) => {
  try {
    const flight = await flightService.updateFlight(req.params.id, req.body);

    emitFlightUpdate(flight);

    res.status(200).json({
      success: true,
      data: flight,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteFlight = async (req, res, next) => {
  try {
    await flightService.deleteFlight(req.params.id);

    res.status(200).json({
      success: true,
      data: {},
      message: 'Flight deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

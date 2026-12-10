const Flight = require('../models/Flight');
const Booking = require('../models/Booking');
const User = require('../models/User');

class AnalyticsService {
  /**
   * Overview stats: total flights, bookings, revenue, users
   */
  async getOverview() {
    const [totalFlights, totalBookings, revenueResult, totalUsers] =
      await Promise.all([
        Flight.countDocuments(),
        Booking.countDocuments({ status: { $ne: 'cancelled' } }),
        Booking.aggregate([
          { $match: { status: { $ne: 'cancelled' } } },
          { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
        ]),
        User.countDocuments(),
      ]);

    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    return {
      totalFlights,
      totalBookings,
      totalRevenue,
      totalUsers,
    };
  }

  /**
   * Monthly revenue for the last 12 months
   */
  async getMonthlyRevenue() {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const revenue = await Booking.aggregate([
      {
        $match: {
          status: { $ne: 'cancelled' },
          createdAt: { $gte: twelveMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$totalPrice' },
          bookings: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          revenue: 1,
          bookings: 1,
        },
      },
    ]);

    return revenue;
  }

  async getPaymentLedger() {
    const bookings = await Booking.find()
      .populate('flight')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    const payments = bookings.map((booking) => ({
      _id: booking._id,
      bookingReference: booking.bookingReference,
      user: booking.user,
      contactEmail: booking.contactEmail,
      flight: booking.flight,
      passengers: booking.passengers,
      seatClass: booking.seatClass,
      baggage: booking.baggage,
      totalPrice: booking.totalPrice,
      paymentMethod: booking.paymentMethod,
      cardLast4: booking.cardLast4,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      paidAt: booking.createdAt,
      refundedAt: booking.status === 'cancelled' ? booking.cancelledAt || booking.createdAt : null,
    }));

    const totals = payments.reduce(
      (summary, payment) => {
        if (payment.paymentStatus === 'refunded' || payment.status === 'cancelled') {
          summary.refunded += payment.totalPrice;
          summary.refundCount += 1;
        } else {
          summary.collected += payment.totalPrice;
          summary.paymentCount += 1;
        }

        summary.gross += payment.totalPrice;
        return summary;
      },
      {
        gross: 0,
        collected: 0,
        refunded: 0,
        paymentCount: 0,
        refundCount: 0,
      }
    );

    return {
      totals,
      payments,
    };
  }

  /**
   * Top 10 routes by booking count
   */
  async getTopRoutes() {
    const routes = await Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $lookup: {
          from: 'flights',
          localField: 'flight',
          foreignField: '_id',
          as: 'flightData',
        },
      },
      { $unwind: '$flightData' },
      {
        $group: {
          _id: {
            origin: '$flightData.origin.code',
            destination: '$flightData.destination.code',
            originCity: '$flightData.origin.city',
            destinationCity: '$flightData.destination.city',
          },
          bookingCount: { $sum: 1 },
          totalRevenue: { $sum: '$totalPrice' },
        },
      },
      { $sort: { bookingCount: -1 } },
      { $limit: 10 },
      {
        $project: {
          _id: 0,
          origin: {
            code: '$_id.origin',
            city: '$_id.originCity',
          },
          destination: {
            code: '$_id.destination',
            city: '$_id.destinationCity',
          },
          bookingCount: 1,
          totalRevenue: 1,
        },
      },
    ]);

    return routes;
  }

  /**
   * Flights grouped by status with counts
   */
  async getFlightsByStatus() {
    const statuses = await Flight.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: '$_id',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);

    return statuses;
  }
}

module.exports = new AnalyticsService();

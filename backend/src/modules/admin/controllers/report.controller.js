const asyncHandler = require('../../../utils/asyncHandler');
const User = require('../models/User.model');
const Provider = require('../models/Provider.model');
const Booking = require('../models/Booking.model');
const SearchLog = require('../models/SearchLog.model');

function dateRange(query) {
  const from = query.from ? new Date(query.from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = query.to ? new Date(query.to) : new Date();
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

function fillDays(from, to, rows) {
  const map = new Map(rows.map((row) => [row._id, row.count]));
  const days = [];
  const cursor = new Date(from);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(to);
  end.setHours(0, 0, 0, 0);
  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10);
    days.push({ date: key, count: map.get(key) || 0 });
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

const dayGroup = {
  $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
};

const getReports = asyncHandler(async (req, res) => {
  const { from, to } = dateRange(req.query);

  const [
    customerRegs,
    providerRegs,
    bookingStats,
    popularCategories,
    mostSearched,
    locationStats,
  ] = await Promise.all([
    User.aggregate([
      { $match: { role: 'customer', createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: dayGroup, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    User.aggregate([
      { $match: { role: 'provider', createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: dayGroup, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Booking.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      {
        $facet: {
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          byDay: [{ $group: { _id: dayGroup, count: { $sum: 1 } } }, { $sort: { _id: 1 } }],
          emergency: [{ $match: { isEmergency: true } }, { $count: 'count' }],
        },
      },
    ]),
    Booking.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          count: 1,
          name: { $ifNull: ['$category.name', 'Uncategorized'] },
        },
      },
    ]),
    SearchLog.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: '$query', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    Booking.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
  ]);

  const bookingFacet = bookingStats[0] || { byStatus: [], byDay: [], emergency: [] };

  res.json({
    success: true,
    data: {
      range: { from, to },
      customerRegistrations: fillDays(from, to, customerRegs),
      providerRegistrations: fillDays(from, to, providerRegs),
      bookingStatistics: {
        byStatus: bookingFacet.byStatus,
        byDay: fillDays(from, to, bookingFacet.byDay),
        emergencyCount: bookingFacet.emergency[0]?.count || 0,
      },
      popularCategories,
      mostSearched: mostSearched.map((row) => ({ query: row._id, count: row.count })),
      locationStats: locationStats.map((row) => ({ city: row._id || 'Unknown', count: row.count })),
    },
  });
});

module.exports = { getReports };

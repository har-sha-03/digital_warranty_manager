import Product from '../models/Product.js';
import { asyncHandler } from '../utils/AppError.js';
import { getStatusRanges } from '../utils/warranty.js';

export const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const ranges = getStatusRanges();

  const [total, active, expiring, expired, recentProducts, upcomingExpirations, categories] =
    await Promise.all([
      Product.countDocuments({ userId }),
      Product.countDocuments({ userId, ...ranges.active }),
      Product.countDocuments({ userId, ...ranges.expiring }),
      Product.countDocuments({ userId, ...ranges.expired }),
      Product.find({ userId }).sort({ createdAt: -1 }).limit(5),
      Product.find({ userId, ...ranges.expiring }).sort({ warrantyExpiryDate: 1 }).limit(5),
      Product.aggregate([
        { $match: { userId } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
    ]);

  res.json({
    stats: { total, active, expiring, expired },
    recentProducts,
    upcomingExpirations,
    categorySummary: categories.map((c) => ({ category: c._id, count: c.count })),
  });
});

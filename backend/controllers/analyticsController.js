
import Property from "../models/Property.js";
import Booking from "../models/Booking.js";

export const getHostAnalytics = async (req, res, next) => {
  try {
    const properties = await Property.find({
      owner: req.user._id
    });

    const propertyIds = properties.map(p => p._id);

    const bookings = await Booking.find({
      property: { $in: propertyIds }
    });

    const confirmed = bookings.filter(
      b => b.status === "confirmed"
    );

    const cancelled = bookings.filter(
      b => b.status === "cancelled"
    );

    const completed = bookings.filter(
      b => b.status === "completed"
    );

    const validBookings = bookings.filter(
      b => b.status !== "cancelled"
    );

    const totalRevenue = validBookings.reduce(
      (sum, b) => sum + b.totalPrice, 0
    );

    const totalNights = validBookings.reduce(
      (sum, b) => sum + b.nights, 0
    );

    const monthlyRevenue = await Booking.aggregate([
      {
        $match: {
          property: { $in: propertyIds },
          status: { $in: ["confirmed", "completed"] }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt"
            }
          },
          revenue: { $sum: "$totalPrice" },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          month: "$_id",
          revenue: 1,
          bookings: 1
        }
      }
    ]);

    const propertyPerformance = properties.map(property => {
      const records = validBookings.filter(
        b => b.property.equals(property._id)
      );

      return {
        propertyId: property._id,
        title: property.title,
        bookings: records.length,
        revenue: records.reduce(
          (sum, b) => sum + b.totalPrice, 0
        ),
        averageRating: property.averageRating,
        reviewCount: property.reviewCount
      };
    });

    res.json({
      success: true,
      analytics: {
        totalProperties: properties.length,
        activeProperties: properties.filter(
          p => p.isActive
        ).length,
        totalBookings: bookings.length,
        confirmedBookings: confirmed.length,
        cancelledBookings: cancelled.length,
        completedBookings: completed.length,
        totalRevenue,
        totalNights,
        monthlyRevenue,
        propertyPerformance
      }
    });
  } catch (error) {
    next(error);
  }
};

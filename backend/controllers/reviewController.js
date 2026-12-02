
import mongoose from "mongoose";
import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import Property from "../models/Property.js";

export const createReview = async (req, res, next) => {
  try {
    const { propertyId } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.isValidObjectId(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5"
      });
    }

    if (
      typeof comment !== "string" ||
      !comment.trim() ||
      comment.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid review of up to 1000 characters"
      });
    }

    const session = await mongoose.startSession();
    let review;

    try {
      await session.withTransaction(async () => {
        const property = await Property.findOneAndUpdate(
          { _id: propertyId, isActive: true },
          { $inc: { bookingVersion: 1 } },
          { returnDocument: "after", session }
        );

        if (!property) {
          throw Object.assign(
            new Error("Property not found"),
            { status: 404 }
          );
        }

        const booking = await Booking.findOne({
          user: req.user._id,
          property: propertyId,
          status: { $in: ["confirmed", "completed"] },
          checkOut: { $lte: new Date() }
        }).session(session);

        if (!booking) {
          throw Object.assign(
            new Error("You can only review a property after your stay"),
            { status: 403 }
          );
        }

        const existing = await Review.findOne({
          user: req.user._id,
          property: propertyId
        }).session(session);

        if (existing) {
          throw Object.assign(
            new Error("You have already reviewed this property"),
            { status: 409 }
          );
        }

        const records = await Review.create([{
          user: req.user._id,
          property: propertyId,
          rating,
          comment: comment.trim()
        }], { session });

        review = records[0];

        const stats = await Review.aggregate([
          {
            $match: {
              property: new mongoose.Types.ObjectId(propertyId)
            }
          },
          {
            $group: {
              _id: "$property",
              averageRating: { $avg: "$rating" },
              reviewCount: { $sum: 1 }
            }
          }
        ]).session(session);

        await Property.findByIdAndUpdate(
          propertyId,
          {
            averageRating: Math.round(
              stats[0].averageRating * 10
            ) / 10,
            reviewCount: stats[0].reviewCount
          },
          { session }
        );
      });
    } finally {
      await session.endSession();
    }

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review
    });
  } catch (error) {
    next(error);
  }
};

export const getPropertyReviews = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    if (!mongoose.isValidObjectId(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const reviews = await Review.find({
      property: propertyId
    })
      .populate("user", "name avatar")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    next(error);
  }
};

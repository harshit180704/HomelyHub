
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Property from "../models/Property.js";
import { createBooking } from "../services/bookingService.js";

export const bookProperty = async (req, res, next) => {
  try {
    const booking = await createBooking(
      req.user._id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Booking confirmed successfully",
      booking
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id
    })
      .populate(
        "property",
        "title location images pricePerNight"
      )
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

export const getHostBookings = async (req, res, next) => {
  try {
    const properties = await Property.find({
      owner: req.user._id
    }).select("_id");

    const bookings = await Booking.find({
      property: {
        $in: properties.map(p => p._id)
      }
    })
      .populate("property", "title location images")
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID"
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
        status: "confirmed",
        checkIn: { $gt: new Date() }
      },
      {
        $set: {
          status: "cancelled",
          cancelledAt: new Date()
        }
      },
      { returnDocument: "after" }
    );

    if (!booking) {
      return res.status(409).json({
        success: false,
        message: "Booking not found or cannot be cancelled"
      });
    }

    res.json({
      success: true,
      message: "Booking cancelled successfully",
      booking
    });
  } catch (error) {
    next(error);
  }
};

export const getAvailability = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    if (!mongoose.isValidObjectId(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const property = await Property.exists({
      _id: propertyId,
      isActive: true
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    const bookings = await Booking.find({
      property: propertyId,
      status: { $in: ["confirmed", "completed"] },
      checkOut: { $gt: new Date() }
    }).select("checkIn checkOut -_id");

    res.json({
      success: true,
      unavailableDates: bookings
    });
  } catch (error) {
    next(error);
  }
};

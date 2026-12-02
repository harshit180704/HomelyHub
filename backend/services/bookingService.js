
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Property from "../models/Property.js";

const DAY_MS = 24 * 60 * 60 * 1000;

const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};

export const parseDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    fail("Dates must use YYYY-MM-DD format");
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    fail("Invalid date");
  }

  return date;
};

export const createBooking = async (userId, data) => {
  const { propertyId, guests } = data;

  if (!mongoose.isValidObjectId(propertyId)) {
    fail("Invalid property ID");
  }

  const checkIn = parseDate(data.checkIn);
  const checkOut = parseDate(data.checkOut);

  const today = parseDate(
    new Date().toISOString().slice(0, 10)
  );

  if (checkIn < today) {
    fail("Check-in cannot be in the past");
  }

  if (checkOut <= checkIn) {
    fail("Check-out must be after check-in");
  }

  if (!Number.isInteger(guests) || guests < 1) {
    fail("Invalid number of guests");
  }

  const nights = (checkOut - checkIn) / DAY_MS;

  if (nights > 90) {
    fail("Maximum booking duration is 90 nights");
  }

  const session = await mongoose.startSession();

  let booking;

  try {
    await session.withTransaction(async () => {
      const property = await Property.findOneAndUpdate(
        {
          _id: propertyId,
          isActive: true
        },
        {
          $inc: { bookingVersion: 1 }
        },
        {
          returnDocument: "after",
          session
        }
      );

      if (!property) {
        fail("Property not found", 404);
      }

      if (property.owner.equals(userId)) {
        fail("You cannot book your own property");
      }

      if (guests > property.maxGuests) {
        fail("Guest capacity exceeded");
      }

      const conflict = await Booking.findOne({
        property: propertyId,
        status: { $in: ["confirmed", "completed"] },
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn }
      }).session(session);

      if (conflict) {
        fail("Property is unavailable for these dates", 409);
      }

      const pricePerNight = property.pricePerNight;

      const totalPrice = Math.round(
        nights * pricePerNight * 100
      ) / 100;

      const records = await Booking.create([{
        user: userId,
        property: propertyId,
        checkIn,
        checkOut,
        guests,
        nights,
        pricePerNight,
        totalPrice,
        status: "confirmed"
      }], { session });

      booking = records[0];
    });

    return booking;
  } finally {
    await session.endSession();
  }
};

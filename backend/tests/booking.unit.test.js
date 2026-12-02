import { describe, it, expect } from "vitest";
import mongoose from "mongoose";

import {
  parseDate,
  createBooking
} from "../services/bookingService.js";

const futureDate = (days) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const userId = new mongoose.Types.ObjectId();

const validBooking = () => ({
  propertyId: new mongoose.Types.ObjectId().toString(),
  checkIn: futureDate(10),
  checkOut: futureDate(13),
  guests: 2
});

describe("Date parsing", () => {
  it("parses a valid ISO date", () => {
    const date = parseDate("2028-06-15");

    expect(date.toISOString()).toBe(
      "2028-06-15T00:00:00.000Z"
    );
  });

  it("accepts a valid leap year date", () => {
    expect(
      parseDate("2028-02-29").toISOString()
    ).toBe("2028-02-29T00:00:00.000Z");
  });

  it.each([
    "15-06-2028",
    "2028/06/15",
    "2028-6-15",
    "",
    null,
    undefined,
    20280615
  ])("rejects invalid date format: %s", (value) => {
    expect(() => parseDate(value)).toThrow(
      "Dates must use YYYY-MM-DD format"
    );
  });

  it.each([
    "2027-02-29",
    "2028-02-30",
    "2028-04-31",
    "2028-13-01",
    "2028-00-10",
    "2028-01-00"
  ])("rejects invalid calendar date: %s", (value) => {
    expect(() => parseDate(value)).toThrow(
      "Invalid date"
    );
  });
});

describe("Booking input validation", () => {
  it("rejects an invalid property ID", async () => {
    await expect(
      createBooking(userId, {
        ...validBooking(),
        propertyId: "invalid-id"
      })
    ).rejects.toMatchObject({
      message: "Invalid property ID",
      status: 400
    });
  });

  it("rejects check-in dates in the past", async () => {
    await expect(
      createBooking(userId, {
        ...validBooking(),
        checkIn: futureDate(-1)
      })
    ).rejects.toMatchObject({
      message: "Check-in cannot be in the past",
      status: 400
    });
  });

  it("rejects identical check-in and check-out", async () => {
    await expect(
      createBooking(userId, {
        ...validBooking(),
        checkIn: futureDate(10),
        checkOut: futureDate(10)
      })
    ).rejects.toMatchObject({
      message: "Check-out must be after check-in",
      status: 400
    });
  });

  it("rejects check-out before check-in", async () => {
    await expect(
      createBooking(userId, {
        ...validBooking(),
        checkIn: futureDate(10),
        checkOut: futureDate(9)
      })
    ).rejects.toMatchObject({
      message: "Check-out must be after check-in",
      status: 400
    });
  });

  it.each([
    0,
    -1,
    1.5,
    "2",
    null,
    undefined
  ])("rejects invalid guest count: %s", async (guests) => {
    await expect(
      createBooking(userId, {
        ...validBooking(),
        guests
      })
    ).rejects.toMatchObject({
      message: "Invalid number of guests",
      status: 400
    });
  });

  it("rejects bookings longer than 90 nights", async () => {
    await expect(
      createBooking(userId, {
        ...validBooking(),
        checkIn: futureDate(10),
        checkOut: futureDate(101)
      })
    ).rejects.toMatchObject({
      message: "Maximum booking duration is 90 nights",
      status: 400
    });
  });

  it("rejects impossible check-in dates", async () => {
    await expect(
      createBooking(userId, {
        ...validBooking(),
        checkIn: "2028-02-30"
      })
    ).rejects.toMatchObject({
      message: "Invalid date",
      status: 400
    });
  });
});
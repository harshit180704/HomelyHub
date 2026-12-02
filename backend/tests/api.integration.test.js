import "dotenv/config";

import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll
} from "vitest";

import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import request from "supertest";

import app from "../app.js";
import Booking from "../models/Booking.js";
import Property from "../models/Property.js";

const dbName =
  `homelyhub_test_${randomUUID().replaceAll("-", "").slice(0, 16)}`;

const api = request(app);

let guestToken;
let hostToken;
let otherGuestToken;
let propertyId;

const password = "IntegrationTest@123";

const futureDate = (days) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const auth = (token) => ({
  Authorization: `Bearer ${token}`
});

const propertyData = {
  title: "Integration Test Villa",
  description: "A property created for automated testing.",
  category: "Villa",
  location: {
    city: "Goa",
    state: "Goa",
    country: "India",
    address: "Test Address"
  },
  pricePerNight: 6500,
  maxGuests: 8,
  bedrooms: 4,
  bathrooms: 3,
  amenities: ["WiFi", "Pool"],
  images: []
};

const bookingData = (overrides = {}) => ({
  propertyId,
  checkIn: futureDate(10),
  checkOut: futureDate(13),
  guests: 2,
  ...overrides
});

const book = (overrides = {}, token = guestToken) =>
  api.post("/api/bookings")
    .set(auth(token))
    .send(bookingData(overrides));

const register = (name, email, role) =>
  api.post("/api/auth/register").send({
    name,
    email,
    password,
    role
  });

const assertTestDatabase = () => {
  if (
    mongoose.connection.name !== dbName ||
    !dbName.startsWith("homelyhub_test_")
  ) {
    throw new Error("Unsafe database operation blocked");
  }
};

beforeAll(async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }

  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = randomUUID();
  process.env.JWT_EXPIRES_IN = "1h";

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName,
    serverSelectionTimeoutMS: 15000
  });

  assertTestDatabase();

  await Promise.all(
    Object.values(mongoose.models)
      .map(model => model.init())
  );

  const guest = await register(
    "Test Guest",
    "guest@example.com",
    "guest"
  );

  expect(guest.status).toBe(201);
  guestToken = guest.body.token;

  const host = await register(
    "Test Host",
    "host@example.com",
    "host"
  );

  expect(host.status).toBe(201);
  hostToken = host.body.token;

  const otherGuest = await register(
    "Other Guest",
    "other@example.com",
    "guest"
  );

  expect(otherGuest.status).toBe(201);
  otherGuestToken = otherGuest.body.token;

  const property = await api
    .post("/api/properties")
    .set(auth(hostToken))
    .send(propertyData);

  expect(property.status).toBe(201);

  propertyId = property.body.property._id;
}, 120000);

beforeEach(async () => {
  assertTestDatabase();
  await Booking.deleteMany({});
}, 30000);

afterAll(async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      assertTestDatabase();
      await mongoose.connection.dropDatabase();
    }
  } finally {
    await mongoose.disconnect();
  }
}, 60000);

describe("API health", () => {
  it("reports a healthy database connection", async () => {
    const res = await api.get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body.database).toBe("connected");
  });
});

describe("Authentication", () => {
  it("registers a new guest", async () => {
    const res = await register(
      "New Guest",
      "new@example.com",
      "guest"
    );

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe("guest");
    expect(res.body.user.password).toBeUndefined();
  });

  it("logs in with valid credentials", async () => {
    const res = await api.post("/api/auth/login").send({
      email: "guest@example.com",
      password
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it("rejects incorrect credentials", async () => {
    const res = await api.post("/api/auth/login").send({
      email: "guest@example.com",
      password: "IncorrectPassword"
    });

    expect(res.status).toBe(401);
  });

  it("rejects an invalid registration", async () => {
    const res = await api.post("/api/auth/register").send({
      name: "X",
      email: "invalid-email",
      password: "123"
    });

    expect(res.status).toBe(400);
  });

  it("returns the authenticated user profile", async () => {
    const res = await api
      .get("/api/auth/me")
      .set(auth(guestToken));

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe("guest@example.com");
  });

  it("rejects unauthenticated profile access", async () => {
    const res = await api.get("/api/auth/me");

    expect(res.status).toBe(401);
  });
});

describe("Property management", () => {
  it("returns public property listings", async () => {
    const res = await api.get("/api/properties");

    expect(res.status).toBe(200);

    expect(
      res.body.properties.some(p => p._id === propertyId)
    ).toBe(true);
  });

  it("returns an individual property", async () => {
    const res = await api.get(
      `/api/properties/${propertyId}`
    );

    expect(res.status).toBe(200);
    expect(res.body.property.pricePerNight).toBe(6500);
  });

  it("prevents guests from publishing properties", async () => {
    const res = await api
      .post("/api/properties")
      .set(auth(guestToken))
      .send(propertyData);

    expect(res.status).toBe(403);
  });

  it("returns properties owned by the host", async () => {
    const res = await api
      .get("/api/properties/mine")
      .set(auth(hostToken));

    expect(res.status).toBe(200);

    expect(
      res.body.properties.some(p => p._id === propertyId)
    ).toBe(true);
  });
});

describe("Booking engine", () => {
  it("creates a booking with correct pricing", async () => {
    const res = await book();

    expect(res.status).toBe(201);
    expect(res.body.booking.nights).toBe(3);
    expect(res.body.booking.totalPrice).toBe(19500);
    expect(res.body.booking.status).toBe("confirmed");
  });

  it("charges the same price for 2 and 8 guests", async () => {
    const first = await book({ guests: 2 });

    const second = await book({
      guests: 8,
      checkIn: futureDate(20),
      checkOut: futureDate(23)
    });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);

    expect(first.body.booking.totalPrice).toBe(19500);
    expect(second.body.booking.totalPrice).toBe(19500);
  });

  it("ignores client-supplied booking prices", async () => {
    const res = await book({
      totalPrice: 1,
      pricePerNight: 1
    });

    expect(res.status).toBe(201);
    expect(res.body.booking.totalPrice).toBe(19500);
  });

  it("rejects unauthenticated bookings", async () => {
    const res = await api
      .post("/api/bookings")
      .send(bookingData());

    expect(res.status).toBe(401);
  });

  it("rejects bookings exceeding guest capacity", async () => {
    const res = await book({ guests: 9 });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Guest capacity exceeded");
  });

  it("prevents hosts from booking their own property", async () => {
    const res = await book({}, hostToken);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(
      "You cannot book your own property"
    );
  });

  it("rejects bookings for nonexistent properties", async () => {
    const res = await book({
      propertyId: new mongoose.Types.ObjectId().toString()
    });

    expect(res.status).toBe(404);
  });

  it("rejects bookings with invalid dates", async () => {
    const res = await book({
      checkIn: futureDate(15),
      checkOut: futureDate(12)
    });

    expect(res.status).toBe(400);
  });

  it("rejects duplicate reservations", async () => {
    expect((await book()).status).toBe(201);

    const duplicate = await book();

    expect(duplicate.status).toBe(409);
  });

  it("rejects partially overlapping reservations", async () => {
    expect((await book()).status).toBe(201);

    const res = await book({
      checkIn: futureDate(12),
      checkOut: futureDate(15)
    });

    expect(res.status).toBe(409);
  });

  it("allows adjacent non-overlapping reservations", async () => {
    expect((await book()).status).toBe(201);

    const res = await book({
      checkIn: futureDate(13),
      checkOut: futureDate(16)
    });

    expect(res.status).toBe(201);
  });

  it("returns reserved dates through availability API", async () => {
    expect((await book()).status).toBe(201);

    const res = await api.get(
      `/api/bookings/availability/${propertyId}`
    );

    expect(res.status).toBe(200);
    expect(res.body.unavailableDates).toHaveLength(1);
  });

  it("prevents concurrent double bookings", async () => {
    const responses = await Promise.all(
      Array.from({ length: 5 }, () => book())
    );

    const statuses = responses.map(res => res.status);

    expect(statuses.filter(s => s === 201)).toHaveLength(1);
    expect(statuses.filter(s => s === 409)).toHaveLength(4);

    const count = await Booking.countDocuments({
      property: propertyId,
      status: "confirmed"
    });

    expect(count).toBe(1);
  }, 60000);
});

describe("Booking management", () => {
  it("returns the guest's own reservations", async () => {
    expect((await book()).status).toBe(201);

    const res = await api
      .get("/api/bookings/mine")
      .set(auth(guestToken));

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
  });

  it("isolates reservations between guests", async () => {
    expect((await book()).status).toBe(201);

    const res = await api
      .get("/api/bookings/mine")
      .set(auth(otherGuestToken));

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(0);
  });

  it("returns reservations for the host's properties", async () => {
    expect((await book()).status).toBe(201);

    const res = await api
      .get("/api/bookings/host")
      .set(auth(hostToken));

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
  });

  it("denies guests access to host reservations", async () => {
    const res = await api
      .get("/api/bookings/host")
      .set(auth(guestToken));

    expect(res.status).toBe(403);
  });

  it("prevents cancellation by another guest", async () => {
    const created = await book();

    expect(created.status).toBe(201);

    const id = created.body.booking._id;

    const res = await api
      .patch(`/api/bookings/${id}/cancel`)
      .set(auth(otherGuestToken));

    expect(res.status).toBe(409);
  });

  it("cancels a reservation and restores availability", async () => {
    const created = await book();

    expect(created.status).toBe(201);

    const id = created.body.booking._id;

    const cancelled = await api
      .patch(`/api/bookings/${id}/cancel`)
      .set(auth(guestToken));

    expect(cancelled.status).toBe(200);
    expect(cancelled.body.booking.status).toBe("cancelled");

    const availability = await api.get(
      `/api/bookings/availability/${propertyId}`
    );

    expect(availability.body.unavailableDates).toHaveLength(0);

    const rebooked = await book();

    expect(rebooked.status).toBe(201);
  });
});

describe("Host analytics", () => {
  it("calculates reservation revenue correctly", async () => {
    expect((await book()).status).toBe(201);

    const res = await api
      .get("/api/analytics/host")
      .set(auth(hostToken));

    expect(res.status).toBe(200);
    expect(res.body.analytics.totalBookings).toBe(1);
    expect(res.body.analytics.totalRevenue).toBe(19500);
    expect(res.body.analytics.totalNights).toBe(3);
  });

  it("denies guests access to host analytics", async () => {
    const res = await api
      .get("/api/analytics/host")
      .set(auth(guestToken));

    expect(res.status).toBe(403);
  });
});
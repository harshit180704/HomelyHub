
import express from "express";

import {
  bookProperty,
  getMyBookings,
  getHostBookings,
  cancelBooking,
  getAvailability
} from "../controllers/bookingController.js";

import {
  protect,
  authorize
} from "../middleware/auth.js";

const router = express.Router();

router.get(
  "/availability/:propertyId",
  getAvailability
);

router.get("/mine", protect, getMyBookings);

router.get(
  "/host",
  protect,
  authorize("host"),
  getHostBookings
);

router.post("/", protect, bookProperty);

router.patch(
  "/:id/cancel",
  protect,
  cancelBooking
);

export default router;

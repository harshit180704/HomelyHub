
import express from "express";

import {
  createReview,
  getPropertyReviews
} from "../controllers/reviewController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/:propertyId", getPropertyReviews);

router.post("/:propertyId", protect, createReview);

export default router;

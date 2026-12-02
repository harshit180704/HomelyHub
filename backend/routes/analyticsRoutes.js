
import express from "express";
import { getHostAnalytics } from "../controllers/analyticsController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.get(
  "/host",
  protect,
  authorize("host"),
  getHostAnalytics
);

export default router;

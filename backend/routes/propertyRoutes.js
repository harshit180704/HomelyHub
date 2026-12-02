
import express from "express";

import {
  createProperty,
  getProperties,
  getProperty,
  getMyProperties,
  updateProperty,
  deleteProperty
} from "../controllers/propertyController.js";

import {
  protect,
  authorize
} from "../middleware/auth.js";

const router = express.Router();

router.get("/", getProperties);

router.get(
  "/mine",
  protect,
  authorize("host"),
  getMyProperties
);

router.get("/:id", getProperty);

router.post(
  "/",
  protect,
  authorize("host"),
  createProperty
);

router.patch(
  "/:id",
  protect,
  authorize("host"),
  updateProperty
);

router.delete(
  "/:id",
  protect,
  authorize("host"),
  deleteProperty
);

export default router;

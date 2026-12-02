
import express from "express";
import { body, validationResult } from "express-validator";
import rateLimit from "express-rate-limit";

import {
  register,
  login,
  getMe
} from "../controllers/authController.js";

import { protect } from "../middleware/auth.js";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: "Too many attempts. Try again later."
  }
});

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  next();
};

router.post(
  "/register",
  authLimiter,
  [
    body("name")
      .isString()
      .bail()
      .trim()
      .isLength({ min: 2, max: 80 }),

    body("email")
      .isEmail()
      .trim()
      .toLowerCase(),

    body("password")
      .isString()
      .bail()
      .isLength({ min: 8 })
      .custom(value => Buffer.byteLength(value, "utf8") <= 72)
      .withMessage("Password must not exceed 72 bytes"),

    body("role")
      .optional()
      .isIn(["guest", "host"])
  ],
  validate,
  register
);

router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().trim().toLowerCase(),
    body("password").isString().notEmpty()
  ],
  validate,
  login
);

router.get("/me", protect, getMe);

export default router;

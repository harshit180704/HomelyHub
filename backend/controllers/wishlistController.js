
import mongoose from "mongoose";
import Wishlist from "../models/Wishlist.js";
import Property from "../models/Property.js";

export const getWishlist = async (req, res, next) => {
  try {
    const items = await Wishlist.find({
      user: req.user._id
    })
      .populate({
        path: "property",
        match: { isActive: true }
      })
      .sort({ createdAt: -1 });

    const wishlist = items.filter(item => item.property);

    res.json({
      success: true,
      count: wishlist.length,
      wishlist
    });
  } catch (error) {
    next(error);
  }
};

export const addToWishlist = async (req, res, next) => {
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

    const item = await Wishlist.findOneAndUpdate(
      {
        user: req.user._id,
        property: propertyId
      },
      {
        $setOnInsert: {
          user: req.user._id,
          property: propertyId
        }
      },
      {
        upsert: true,
        returnDocument: "after"
      }
    );

    res.json({
      success: true,
      message: "Property saved to wishlist",
      item
    });
  } catch (error) {
    next(error);
  }
};

export const removeFromWishlist = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    if (!mongoose.isValidObjectId(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    await Wishlist.deleteOne({
      user: req.user._id,
      property: propertyId
    });

    res.json({
      success: true,
      message: "Property removed from wishlist"
    });
  } catch (error) {
    next(error);
  }
};

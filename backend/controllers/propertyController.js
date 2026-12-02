
import mongoose from "mongoose";
import Property from "../models/Property.js";

const allowedFields = [
  "title",
  "description",
  "category",
  "location",
  "pricePerNight",
  "images",
  "amenities",
  "maxGuests",
  "bedrooms",
  "bathrooms"
];

const pickFields = (body) =>
  Object.fromEntries(
    allowedFields
      .filter(key => body[key] !== undefined)
      .map(key => [key, body[key]])
  );

const escapeRegex = value =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Create property
export const createProperty = async (req, res, next) => {
  try {
    const property = await Property.create({
      ...pickFields(req.body),
      owner: req.user._id
    });

    res.status(201).json({
      success: true,
      message: "Property created successfully",
      property
    });
  } catch (error) {
    next(error);
  }
};

// Browse and search properties
export const getProperties = async (req, res, next) => {
  try {
    const {
      search,
      city,
      category,
      minPrice,
      maxPrice,
      guests,
      featured,
      sort
    } = req.query;

    const page = Math.max(
      1, parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50, Math.max(1, parseInt(req.query.limit, 10) || 12)
    );

    const filter = { isActive: true };

    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(
        escapeRegex(search.trim().slice(0, 100)), "i"
      );

      filter.$or = [
        { title: regex },
        { description: regex },
        { "location.city": regex }
      ];
    }

    if (typeof city === "string" && city.trim()) {
      filter["location.city"] = new RegExp(
        escapeRegex(city.trim().slice(0, 100)), "i"
      );
    }

    if (typeof category === "string" && category) {
      filter.category = category;
    }

    const numericFilters = { minPrice, maxPrice, guests };

    for (const [key, value] of Object.entries(numericFilters)) {
      if (
        value !== undefined &&
        (
          typeof value !== "string" ||
          !value.trim() ||
          !Number.isFinite(Number(value)) ||
          Number(value) < 0
        )
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${key}`
        });
      }
    }

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      Number(minPrice) > Number(maxPrice)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum price exceeds maximum price"
      });
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerNight = {};

      if (minPrice !== undefined) {
        filter.pricePerNight.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        filter.pricePerNight.$lte = Number(maxPrice);
      }
    }

    if (guests !== undefined) {
      filter.maxGuests = { $gte: Number(guests) };
    }

    if (featured === "true") {
      filter.featured = true;
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      price_asc: { pricePerNight: 1 },
      price_desc: { pricePerNight: -1 },
      rating: { averageRating: -1 }
    };

    const sortBy = Object.hasOwn(sortOptions, sort)
      ? sortOptions[sort]
      : sortOptions.newest;

    const [properties, total] = await Promise.all([
      Property.find(filter)
        .populate("owner", "name avatar")
        .sort({ ...sortBy, _id: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Property.countDocuments(filter)
    ]);

    res.json({
      success: true,
      count: properties.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      properties
    });
  } catch (error) {
    next(error);
  }
};

// Get individual property
export const getProperty = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const property = await Property.findOne({
      _id: req.params.id,
      isActive: true
    }).populate("owner", "name avatar createdAt");

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    res.json({ success: true, property });
  } catch (error) {
    next(error);
  }
};

// Host's own properties
export const getMyProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({
      owner: req.user._id,
      isActive: true
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: properties.length,
      properties
    });
  } catch (error) {
    next(error);
  }
};

// Update property
export const updateProperty = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const property = await Property.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    if (!property.owner.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You do not own this property"
      });
    }

    property.set(pickFields(req.body));
    await property.save();

    res.json({
      success: true,
      message: "Property updated successfully",
      property
    });
  } catch (error) {
    next(error);
  }
};

// Soft delete property
export const deleteProperty = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const property = await Property.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    if (!property.owner.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You do not own this property"
      });
    }

    property.isActive = false;
    await property.save();

    res.json({
      success: true,
      message: "Property removed successfully"
    });
  } catch (error) {
    next(error);
  }
};

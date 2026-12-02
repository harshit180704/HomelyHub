
import mongoose from "mongoose";

const propertySchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  description: {
    type: String,
    required: true,
    maxlength: 3000
  },
  category: {
    type: String,
    enum: [
      "Apartment", "Villa", "House",
      "Cottage", "Resort", "Cabin", "Studio"
    ],
    required: true
  },
  location: {
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true },
    country: { type: String, default: "India" },
    address: { type: String, required: true }
  },
  pricePerNight: {
    type: Number,
    required: true,
    min: 1
  },
  images: [{
    type: String
  }],
  amenities: [{
    type: String
  }],
  maxGuests: {
    type: Number,
    required: true,
    min: 1
  },
  bedrooms: {
    type: Number,
    default: 1,
    min: 0
  },
  bathrooms: {
    type: Number,
    default: 1,
    min: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  bookingVersion: {
  type: Number,
  default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

propertySchema.index({
  "location.city": 1,
  pricePerNight: 1
});

propertySchema.index({
  title: "text",
  description: "text",
  "location.city": "text"
});

propertySchema.index({ owner: 1 });

export default mongoose.model("Property", propertySchema);

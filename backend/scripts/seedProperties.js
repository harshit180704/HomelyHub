
import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";
import Property from "../models/Property.js";

const properties = [
    {
    title: "Luxury Mountain Retreat",
    description: "A peaceful mountain villa with beautiful valley views, modern interiors and a private balcony.",
    category: "Villa",
    city: "Manali",
    state: "Himachal Pradesh",
    address: "Old Manali",
    pricePerNight: 4999,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 2,
    amenities: ["WiFi", "Kitchen", "Parking", "Mountain View", "Balcony"],
    featured: false
  },
  {
    title: "Ocean Breeze Villa",
    description: "Relax in a tropical villa featuring a private pool, spacious bedrooms and beautiful outdoor seating near the beaches of Goa.",
    category: "Villa",
    city: "Goa",
    state: "Goa",
    address: "Candolim",
    pricePerNight: 6499,
    maxGuests: 8,
    bedrooms: 4,
    bathrooms: 3,
    amenities: ["WiFi", "Pool", "Kitchen", "AC", "Parking"],
    photo: "1613490493576-7fde63acd811",
    featured: true
  },
  {
    title: "Urban Nest Apartment",
    description: "A modern apartment ideal for business travellers and weekend stays, with comfortable interiors and excellent city connectivity.",
    category: "Apartment",
    city: "Bengaluru",
    state: "Karnataka",
    address: "Indiranagar",
    pricePerNight: 2999,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    amenities: ["WiFi", "AC", "Kitchen", "Workspace"],
    photo: "1522708323590-d24dbb6b0267",
    featured: false
  },
  {
    title: "Pinewood Cottage",
    description: "A peaceful wooden cottage surrounded by pine forests, mountain scenery and fresh mountain air.",
    category: "Cottage",
    city: "Shimla",
    state: "Himachal Pradesh",
    address: "Mashobra",
    pricePerNight: 3499,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 1,
    amenities: ["WiFi", "Mountain View", "Parking", "Fireplace"],
    photo: "1449158743715-0a90ebb6d2d8",
    featured: true
  },
  {
    title: "Royal Heritage Haveli",
    description: "Experience a heritage-inspired residence with elegant architecture, traditional decor and spacious living areas.",
    category: "House",
    city: "Udaipur",
    state: "Rajasthan",
    address: "Old City",
    pricePerNight: 5499,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 2,
    amenities: ["WiFi", "AC", "Breakfast", "Balcony"],
    photo: "1600607687939-ce8a6c25118c",
    featured: true
  },
  {
    title: "Green Valley Resort",
    description: "Escape to a relaxing resort surrounded by lush greenery, scenic landscapes and peaceful surroundings.",
    category: "Resort",
    city: "Munnar",
    state: "Kerala",
    address: "Chithirapuram",
    pricePerNight: 7499,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 3,
    amenities: ["WiFi", "Pool", "Breakfast", "Garden", "Parking"],
    photo: "1571896349842-33c89424de2d",
    featured: true
  },
  {
    title: "Riverside Escape",
    description: "A cosy cabin for nature lovers looking for a quiet escape near the river and surrounding hills.",
    category: "Cabin",
    city: "Rishikesh",
    state: "Uttarakhand",
    address: "Tapovan",
    pricePerNight: 2499,
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    amenities: ["WiFi", "River View", "Parking", "Balcony"],
    photo: "1510798831971-661eb04b3739",
    featured: false
  },
  {
    title: "Skyline Studio",
    description: "A stylish studio apartment with modern furnishings, a dedicated workspace and convenient access to the city.",
    category: "Studio",
    city: "Mumbai",
    state: "Maharashtra",
    address: "Bandra",
    pricePerNight: 3999,
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    amenities: ["WiFi", "AC", "Kitchen", "Workspace"],
    photo: "1502672260266-1c1ef2d93688",
    featured: false
  },
  {
    title: "Pink City Retreat",
    description: "A spacious villa combining contemporary comfort with traditional design, perfect for family holidays.",
    category: "Villa",
    city: "Jaipur",
    state: "Rajasthan",
    address: "Civil Lines",
    pricePerNight: 4499,
    maxGuests: 6,
    bedrooms: 3,
    bathrooms: 2,
    amenities: ["WiFi", "AC", "Garden", "Kitchen", "Parking"],
    photo: "1600596542815-ffad4c1539a9",
    featured: false
  },
  {
    title: "Coffee Estate Cottage",
    description: "Enjoy a peaceful countryside stay surrounded by greenery, coffee estates and scenic walking trails.",
    category: "Cottage",
    city: "Coorg",
    state: "Karnataka",
    address: "Madikeri",
    pricePerNight: 3799,
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    amenities: ["WiFi", "Garden", "Breakfast", "Parking"],
    photo: "1449844908441-8829872d2607",
    featured: false
  }
];

const getPropertyImages = (item) => {
  if (item.city === "Goa") {
    return [
      `https://images.unsplash.com/photo-${item.photo}?auto=format&fit=crop&w=1200&q=80`
    ];
  }

  const folder = item.city.toLowerCase();

  return [
    "exterior",
    "living",
    "bedroom",
    "bathroom",
    "kitchen"
  ].map(
    name => `/images/properties/${folder}/${name}.jpg`
  );
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected");

    let host = await User.findOne({
  email: "host@homelyhub.demo",
  role: "host"
});

if (!host) {
  const password = process.env.DEMO_HOST_PASSWORD;

  if (!password || password.length < 8) {
    throw new Error(
      "Set DEMO_HOST_PASSWORD before creating the demo host"
    );
  }

  host = await User.create({
    name: "Demo Host",
    email: "host@homelyhub.demo",
    password,
    role: "host"
  });

  console.log("Demo host created");
}

    let inserted = 0;
    let skipped = 0;

    for (const item of properties) {
      const existing = await Property.exists({
        owner: host._id,
        title: item.title
      });

      if (existing) {
        console.log(`Skipped: ${item.title}`);
        skipped++;
        continue;
      }

      await Property.create({
        owner: host._id,
        title: item.title,
        description: item.description,
        category: item.category,
        location: {
          city: item.city,
          state: item.state,
          country: "India",
          address: item.address
        },
        pricePerNight: item.pricePerNight,
        maxGuests: item.maxGuests,
        bedrooms: item.bedrooms,
        bathrooms: item.bathrooms,
        amenities: item.amenities,
        images: getPropertyImages(item),
        featured: item.featured,
        isActive: true
      });

      inserted++;
      console.log(`Created: ${item.title}`);
    }

    const total = await Property.countDocuments({
      isActive: true
    });

    console.log("\nSeeding completed");
    console.log(`Inserted: ${inserted}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Total active properties: ${total}`);

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();

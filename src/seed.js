import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import User from "./models/User.js";
import Hotel from "./models/Hotel.js";
import Room from "./models/roommodel.js";
import bcrypt from "bcryptjs";

dotenv.config();
connectDB();

const seedData = async () => {
  try {
    // 1️⃣ Clear existing data
    await User.deleteMany();
    await Hotel.deleteMany();
    await Room.deleteMany();


  

    // 3️⃣ Create Hotels
    const hotel1 = await Hotel.create({
      name: "Ocean View Hotel",
      location: "Karachi",
      description: "Luxury hotel with sea view rooms.",
      owner: owner._id,
    });

    // 4️⃣ Create Rooms
    const room1 = await Room.create({
      hotel: hotel1._id,
      roomNo: 101,
      category: "Deluxe",
      price: 5000,
      availability: true,
    });

    const room2 = await Room.create({
      hotel: hotel1._id,
      roomNo: 102,
      category: "Suite",
      price: 8000,
      availability: true,
    });

    console.log("✅ Seed data inserted successfully!");
    process.exit();
  } catch (error) {
    console.error("❌ Seed Error:", error);
    process.exit(1);
  }
};

seedData();

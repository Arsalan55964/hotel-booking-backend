import User from "../models/User.js";
import Hotel from "../models/Hotel.js";
import Room from "../models/roommodel.js";
import Booking from "../models/Booking.js";
import generateToken from "../utils/generateToken.js";
import bcrypt from "bcryptjs";

// ==================== REGISTER USER ====================
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "customer",
    });

    if (user) {
      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      return res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    console.error("❌ Register Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// =================== LOGIN USER ===================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("❌ Login Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// ==================== GET USER PROFILE ====================
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("hotels", "name location")
      .populate({
        path: "bookings",
        populate: {
          path: "room",
          select: "roomNo category price",
          populate: {
            path: "hotel",
            select: "name location",
          },
        },
      });

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    console.error("❌ Get Profile Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ==================== GET ALL USERS (Admin only) ====================
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("hotels", "name location")
      .populate({
        path: "bookings",
        populate: {
          path: "room",
          select: "roomNo category price",
          populate: {
            path: "hotel",
            select: "name location",
          },
        },
      });

    res.json(users);
  } catch (error) {
    console.error("❌ Get All Users Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ==================== DELETE USER ====================
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate("hotels");
    if (!user) return res.status(404).json({ message: "User not found" });

    // Only admin can delete
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }

    // If user is owner, delete their hotels, rooms, and bookings
    if (user.role === "owner" && user.hotels.length > 0) {
      for (const hotelId of user.hotels) {
        const hotel = await Hotel.findById(hotelId);
        if (hotel) {
          // Delete all rooms of the hotel
          const rooms = await Room.find({ hotel: hotel._id });
          for (const room of rooms) {
            // Delete all bookings for each room
            await Booking.deleteMany({ room: room._id });
            await room.deleteOne();
          }
          // Delete the hotel itself
          await hotel.deleteOne();
        }
      }
    }

    // Delete all bookings of the user (if customer)
    await Booking.deleteMany({ user: user._id });

    // Delete the user
    await user.deleteOne();

    res.json({ message: "User and related data deleted successfully" });
  } catch (error) {
    console.error("❌ Delete User Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export { registerUser, loginUser, getUserProfile, getAllUsers, deleteUser };

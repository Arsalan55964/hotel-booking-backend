import cron from "node-cron";
import Booking from "../models/Booking.js";
import Room from "../models/roommodel.js";  // Room model import karna hoga

// Cron job: har minute check kare bookings ko
cron.schedule("* * * * *", async () => {
  try {
    const now = new Date();

    // Pending bookings fetch karo
    const pendingBookings = await Booking.find({ status: "pending" });

    for (let booking of pendingBookings) {
      // Booking ka exact end datetime banao
      const bookingEnd = new Date(booking.date);
      const [hours, minutes] = booking.endTime.split(":");
      bookingEnd.setHours(Number(hours));
      bookingEnd.setMinutes(Number(minutes));

      // Agar abhi ka time booking ke end time se bada ya barabar hai
      if (now >= bookingEnd) {
        // 1️⃣ Booking complete kar do
        booking.status = "completed";
        await booking.save();

        // 2️⃣ Room wapas available kar do
        await Room.findByIdAndUpdate(booking.room, { availability: true });

        console.log(
          `✅ Booking ${booking._id} completed & Room ${booking.room} available`
        );
      }
    }
  } catch (error) {
    console.error("Cron job error:", error);
  }
});

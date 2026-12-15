const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
// Resolves true only when the database is connected, so callers can start
// DB-dependent work (e.g. the driver reminder scheduler) after DB ready.
exports.connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    if (conn) {
      console.log("Database connected successfully");
      return true;
    }
    else {
      console.log("Database connection failed!");
      return false;
    }
  } catch (error) {
    console.log("Database connection failed! ", error);
    return false;
  }
};

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI not found in .env");
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);

    console.warn("⚠️ Running without database.");
    console.warn("👉 Set MONGO_URI in backend/.env");
    console.warn("Local: mongodb://127.0.0.1:27017/educhain");

    return false;
  }
};

module.exports = connectDB;
import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: process.env.DB_NAME || "assignment_db",
        });
        console.log("MongoDB has been connected successfully!");
    } catch (err) {
        console.error("MongoDB connection error:", err.message);
        process.exit(1);
    }
};
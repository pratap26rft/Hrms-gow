import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
    const uri = process.env.MONGODB_URI || process.env.PROJECT_URL;
    if (!uri) {
        console.log("DB connection failed : Missing MONGODB_URI or PROJECT_URL in .env");
        return;
    }
    await mongoose.connect(uri)
    .then((db) => console.log("DB successfully connected : ", db.connection.host))
    .catch((err) => console.log("DB connection failed : ", err));
}

export default connectDB;
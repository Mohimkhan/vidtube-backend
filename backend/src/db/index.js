import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

export const connectDB = async () => {
  try {
    // connect to mongo db
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGO_URL}/${DB_NAME}`
    );
    console.log(`MONGODB connected: DB HOST NAME ${connectionInstance.connection.db.namespace}`);
  } catch (error) {
    console.log(`MONGODB connection FAILED: ${error}`);
    process.exit(1);
  }
};

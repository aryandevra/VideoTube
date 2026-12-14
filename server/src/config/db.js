import mongoose from "mongoose";
import env from "./env.js";
import { DB_APPNAME, DB_NAME } from "../constants/index.js";

/**
 * Opens a connection to the configured MongoDB database. The process exits with status 1 when the connection cannot be established.
 *
 * @returns {Promise<void>} Resolves after the connection is established.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      `${env.MONGO_URI}/${DB_NAME}?appName=${DB_APPNAME}`
    );

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB Connection Error: ${err.message}`);
    process.exit(1);
  }
};

export default connectDB;

import cloudinary from "cloudinary";
import { config } from "dotenv";

import app from "./app.js";
import connectionToDB from "./config/dbConnection.js";
import razorpay from "./config/razorpay.js";

config();

const PORT = process.env.PORT || 5000;

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export { razorpay };

app.listen(PORT, async () => {
  if (process.env.MONGO_URI) {
    await connectionToDB();
  } else {
    console.warn("Warning: MONGO_URI not set in server/.env");
  }
  console.log(`App is running at http://localhost:${PORT}`);
});

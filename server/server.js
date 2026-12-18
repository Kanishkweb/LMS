import cloudinary from "cloudinary";
import { config } from "dotenv";
import Razorpay from "razorpay";

import app from "./app.js";
import connectionToDB from "./config/dbConnection.js";

config();

const PORT = process.env.PORT || 5000;

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_SECRET,
      })
    : {
        subscriptions: {
          create: async () => {
            throw new Error(
              "Razorpay is not configured. Set RAZORPAY_KEY_ID, RAZORPAY_SECRET, and RAZORPAY_PLAN_ID in server/.env"
            );
          },
          cancel: async () => {
            throw new Error("Razorpay is not configured");
          },
          all: async () => ({ count: 0, items: [] }),
          fetch: async () => null,
        },
        orders: {
          create: async () => {
            throw new Error("Razorpay is not configured");
          },
        },
      };

app.listen(PORT, async () => {
  if (process.env.MONGO_URI) {
    await connectionToDB();
  } else {
    console.warn("Warning: MONGO_URI not set in server/.env");
  }
  console.log(`App is running at http://localhost:${PORT}`);
});

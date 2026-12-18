import { config } from "dotenv";
import Razorpay from "razorpay";

config();

const razorpay =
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

export default razorpay;

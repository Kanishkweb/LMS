import { Router } from "express";
import {
  getRazorpayApiKey,
  buySubscription,
  verifySubcripion,
  cancelSubscription,
  allPayment,
} from "../controller/paymentControler.js";
import { isLoggedIn, authorizedRoles } from "../middlewares/authMiddleware.js";
const router = Router();

router.route("/razorpay-key").get(isLoggedIn, getRazorpayApiKey);

router.route("/subscription").post(isLoggedIn, buySubscription);

router.route("/verify").post(isLoggedIn, verifySubcripion);

router.route("/unsubscribe").post(isLoggedIn, cancelSubscription);

router.route("/").get(isLoggedIn, authorizedRoles("ADMIN"), allPayment);

export default router;

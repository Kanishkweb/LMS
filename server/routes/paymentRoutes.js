import { Router } from "express";

import {
  allPayment,
  buySubscription,
  cancelSubscription,
  createCoupon,
  deleteCoupon,
  getCoupons,
  getRazorpayApiKey,
  getSubscriptionStatus,
  razorpayWebhook,
  validateCoupon,
  verifySubcripion,
} from "../controller/paymentControler.js";
import { authorizedRoles, isLoggedIn } from "../middlewares/authMiddleware.js";

const router = Router();

router.route("/webhook").post(razorpayWebhook);
router.route("/razorpay-key").get(isLoggedIn, getRazorpayApiKey);
router.route("/status").get(isLoggedIn, getSubscriptionStatus);
router.route("/coupons/validate").post(isLoggedIn, validateCoupon);
router
  .route("/coupons")
  .get(isLoggedIn, authorizedRoles("ADMIN"), getCoupons)
  .post(isLoggedIn, authorizedRoles("ADMIN"), createCoupon);
router
  .route("/coupons/:id")
  .delete(isLoggedIn, authorizedRoles("ADMIN"), deleteCoupon);

router.route("/subscription").post(isLoggedIn, buySubscription);
router.route("/verify").post(isLoggedIn, verifySubcripion);
router.route("/unsubscribe").post(isLoggedIn, cancelSubscription);
router.route("/").get(isLoggedIn, authorizedRoles("ADMIN"), allPayment);

export default router;

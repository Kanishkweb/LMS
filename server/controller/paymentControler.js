import crypto from "crypto";
import Coupon from "../models/couponModel.js";
import Course from "../models/courseModel.js";
import Payment from "../models/paymentModel.js";
import User from "../models/userModel.js";
import razorpay from "../config/razorpay.js";
import AppError from "../utils/errorUtils.js";

const BUNDLE_BASE_PRICE = 499;

const getRazorpayApiKey = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Razorpay API Key",
    key: process.env.RAZORPAY_KEY_ID || "",
  });
};

async function computeCheckoutPricing({
  mode = "bundle",
  courseId,
  couponCode,
  useReferralCredits,
  user,
}) {
  let baseAmount = BUNDLE_BASE_PRICE;
  let itemTitle = "Coursify Pro Annual Bundle";

  if (mode === "course" && courseId) {
    const course = await Course.findById(courseId);
    if (!course) throw new Error("Selected course not found");
    baseAmount = Number(course.price ?? 299);
    itemTitle = course.title;
  }

  let couponDiscount = 0;
  let appliedCoupon = null;

  if (couponCode && couponCode.trim()) {
    const coupon = await Coupon.findOne({
      code: couponCode.trim().toUpperCase(),
      active: true,
    });
    if (!coupon) {
      throw new Error("Invalid or inactive coupon code");
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      throw new Error("This coupon has expired");
    }
    couponDiscount = Math.min(
      coupon.maxDiscount || baseAmount,
      Math.round((baseAmount * coupon.discountPercent) / 100)
    );
    appliedCoupon = coupon;
  }

  const afterCoupon = Math.max(0, baseAmount - couponDiscount);
  let creditsUsed = 0;
  if (useReferralCredits && user?.referralCredits > 0) {
    creditsUsed = Math.min(user.referralCredits, afterCoupon);
  }

  const finalAmount = Math.max(1, afterCoupon - creditsUsed);

  return {
    mode,
    courseId: mode === "course" ? courseId : null,
    itemTitle,
    baseAmount,
    couponDiscount,
    creditsUsed,
    finalAmount,
    appliedCouponCode: appliedCoupon?.code || "",
  };
}

const validateCoupon = async (req, res, next) => {
  try {
    const { code, mode = "bundle", courseId, useReferralCredits = false } =
      req.body;
    const user = await User.findById(req.user.id);
    const pricing = await computeCheckoutPricing({
      mode,
      courseId,
      couponCode: code,
      useReferralCredits,
      user,
    });

    res.status(200).json({
      success: true,
      message: pricing.appliedCouponCode
        ? `Coupon ${pricing.appliedCouponCode} applied!`
        : "Pricing calculated",
      pricing,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Invalid coupon", 400));
  }
};

const createCoupon = async (req, res, next) => {
  try {
    const { code, discountPercent, maxDiscount = 250 } = req.body;
    if (!code || !discountPercent) {
      return next(new AppError("Coupon code and discount % are required", 400));
    }

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      discountPercent: Number(discountPercent),
      maxDiscount: Number(maxDiscount),
    });

    res.status(201).json({
      success: true,
      message: `Coupon ${coupon.code} created`,
      coupon,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to create coupon", 400));
  }
};

const getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      coupons,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to fetch coupons", 500));
  }
};

const deleteCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Coupon.findByIdAndDelete(id);
    res.status(200).json({
      success: true,
      message: "Coupon deleted",
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to delete coupon", 500));
  }
};

const buySubscription = async (req, res, next) => {
  try {
    const { id } = req.user;
    const {
      mode = "bundle",
      courseId,
      couponCode,
      useReferralCredits = false,
    } = req.body || {};

    const user = await User.findById(id);
    if (!user) {
      return next(new AppError("Unauthorized user", 401));
    }
    if (user.role === "ADMIN") {
      return next(
        new AppError("Admin user cannot purchase a subscription", 400)
      );
    }

    const pricing = await computeCheckoutPricing({
      mode,
      courseId,
      couponCode,
      useReferralCredits,
      user,
    });

    if (mode === "course" && courseId) {
      const order = await razorpay.orders.create({
        amount: pricing.finalAmount * 100,
        currency: "INR",
        receipt: `crs_${Date.now()}`,
        notes: {
          userId: user._id.toString(),
          courseId: courseId.toString(),
          mode: "course",
          couponCode: pricing.appliedCouponCode,
          creditsUsed: String(pricing.creditsUsed),
        },
      });

      return res.status(200).json({
        success: true,
        mode: "course",
        order_id: order.id,
        pricing,
      });
    }

    const subscription = await razorpay.subscriptions.create({
      plan_id: process.env.RAZORPAY_PLAN_ID,
      customer_notify: 1,
      total_count: 12,
      notes: {
        userId: user._id.toString(),
        mode: "bundle",
        couponCode: pricing.appliedCouponCode,
        creditsUsed: String(pricing.creditsUsed),
      },
    });

    user.subscription.id = subscription.id;
    user.subscription.status = subscription.status;
    await user.save();

    res.status(200).json({
      success: true,
      mode: "bundle",
      message: "Subscription initialized successfully",
      subscription_id: subscription.id,
      pricing,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to create checkout session", 500)
    );
  }
};

const verifySubcripion = async (req, res, next) => {
  try {
    const { id } = req.user;
    const {
      razorpay_payment_id,
      razorpay_signature,
      razorpay_subscription_id,
      razorpay_order_id,
      mode = "bundle",
      courseId,
      couponCode,
      creditsUsed = 0,
    } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return next(new AppError("Unauthorized, please login", 401));
    }

    if (mode === "course" && razorpay_order_id) {
      const generatedOrderSig = crypto
        .createHmac("sha256", process.env.RAZORPAY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      if (generatedOrderSig !== razorpay_signature) {
        return next(new AppError("Payment signature verification failed", 400));
      }

      if (
        courseId &&
        !(user.purchasedCourses || []).some(
          (c) => c.toString() === courseId.toString()
        )
      ) {
        user.purchasedCourses.push(courseId);
      }
    } else {
      const subscriptionId =
        razorpay_subscription_id || user.subscription?.id;
      const generatedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_SECRET)
        .update(`${razorpay_payment_id}|${subscriptionId}`)
        .digest("hex");

      if (generatedSignature !== razorpay_signature) {
        return next(new AppError("Payment not verified, please try again", 400));
      }

      await Payment.create({
        razorpay_payment_id,
        razorpay_subscription_id: subscriptionId,
        razorpay_signature,
      });

      user.subscription.status = "active";
    }

    if (couponCode) {
      await Coupon.findOneAndUpdate(
        { code: couponCode.toUpperCase() },
        { $inc: { usedCount: 1 } }
      );
    }

    if (creditsUsed > 0) {
      const safeCredits = Math.min(
        Math.floor(Number(creditsUsed) || 0),
        user.referralCredits || 0
      );
      user.referralCredits = Math.max(0, (user.referralCredits || 0) - safeCredits);
    }

    await user.save();

    const safeUser = user.toObject();
    delete safeUser.password;

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      user: safeUser,
    });
  } catch (error) {
    return next(new AppError(error.message, 500));
  }
};

const razorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers["x-razorpay-signature"];

    if (webhookSecret) {
      if (!signature || !req.rawBody) {
        return res
          .status(400)
          .json({ success: false, message: "Missing webhook signature" });
      }
      const expected = crypto
        .createHmac("sha256", webhookSecret)
        .update(req.rawBody)
        .digest("hex");
      if (expected !== signature) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid webhook signature" });
      }
    }

    const event = req.body?.event;
    const subEntity = req.body?.payload?.subscription?.entity;
    const payEntity = req.body?.payload?.payment?.entity;

    if (
      (event === "subscription.activated" || event === "subscription.charged") &&
      subEntity?.id
    ) {
      const user = await User.findOne({ "subscription.id": subEntity.id });
      if (user) {
        user.subscription.status = "active";
        await user.save({ validateBeforeSave: false });
      }
    } else if (event === "subscription.cancelled" && subEntity?.id) {
      const user = await User.findOne({ "subscription.id": subEntity.id });
      if (user) {
        user.subscription.status = "cancelled";
        await user.save({ validateBeforeSave: false });
      }
    } else if (event === "payment.captured" && payEntity?.notes?.userId) {
      const user = await User.findById(payEntity.notes.userId);
      if (user && payEntity.notes.mode === "course" && payEntity.notes.courseId) {
        if (
          !(user.purchasedCourses || []).some(
            (c) => c.toString() === payEntity.notes.courseId
          )
        ) {
          user.purchasedCourses.push(payEntity.notes.courseId);
          await user.save({ validateBeforeSave: false });
        }
      }
    }

    res.status(200).json({ status: "ok" });
  } catch (error) {
    res.status(500).json({ success: false, message: error?.message });
  }
};

const getSubscriptionStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return next(new AppError("User not found", 404));

    if (
      user.subscription?.id &&
      user.subscription?.status !== "active" &&
      process.env.RAZORPAY_KEY_ID
    ) {
      try {
        const sub = await razorpay.subscriptions.fetch(user.subscription.id);
        if (sub?.status && sub.status !== user.subscription.status) {
          user.subscription.status = sub.status;
          await user.save({ validateBeforeSave: false });
        }
      } catch {
        // ignore Razorpay fetch errors if offline
      }
    }

    res.status(200).json({
      success: true,
      subscription: user.subscription,
      purchasedCourses: user.purchasedCourses || [],
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to check status", 500));
  }
};

const cancelSubscription = async (req, res, next) => {
  try {
    const { id } = req.user;
    const user = await User.findById(id);

    if (!user) return next(new AppError("Unauthorized user", 401));
    if (user.role === "ADMIN") {
      return next(
        new AppError("Admin user cannot cancel a subscription", 400)
      );
    }

    const subscriptionId = user.subscription?.id;
    if (!subscriptionId) {
      return next(new AppError("No active subscription found", 400));
    }

    const subscription = await razorpay.subscriptions.cancel(subscriptionId);
    user.subscription.status = subscription.status;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Subscription cancelled successfully",
    });
  } catch (error) {
    return next(new AppError(error.message, 500));
  }
};

const allPayment = async (req, res, next) => {
  try {
    const { count, skip } = req.query;

    const allPayments = await razorpay.subscriptions.all({
      count: count ? count : 10,
      skip: skip ? skip : 0,
    });

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const finalMonths = Object.fromEntries(monthNames.map((m) => [m, 0]));

    (allPayments.items || []).forEach((payment) => {
      const monthName =
        monthNames[new Date(payment.start_at * 1000).getMonth()];
      if (monthName in finalMonths) {
        finalMonths[monthName] += 1;
      }
    });

    const monthlySalesRecord = Object.values(finalMonths);

    res.status(200).json({
      success: true,
      message: "All payments",
      allPayments,
      finalMonths,
      monthlySalesRecord,
    });
  } catch (error) {
    return next(new AppError(error.message, 500));
  }
};

export {
  getRazorpayApiKey,
  validateCoupon,
  createCoupon,
  getCoupons,
  deleteCoupon,
  buySubscription,
  verifySubcripion,
  razorpayWebhook,
  getSubscriptionStatus,
  cancelSubscription,
  allPayment,
};

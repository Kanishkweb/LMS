import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BiRupee } from "react-icons/bi";
import { FiCheckCircle, FiShield, FiTag, FiX } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import axiosInstance from "../../Helpers/axiosInstance";
import HomeLayout from "../../Layouts/HomeLayout";
import {
  getRazorPayId,
  purchaseCourseBundle,
  verifyUserPayment,
} from "../../Redux/Slices/RazorpaySlice";

const benefits = [
  "Unlimited access to all existing courses (Pro Bundle)",
  "HLS adaptive streaming + AI Transcript Search & Quizzes",
  "1-page verifiable skill certificates & project tracking",
  "Webhook-backed payment protection + instant unlock",
];

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();

  const razorpayKey = useSelector((state) => state.razorpay.key);
  const loading = useSelector((state) => state.razorpay.loading);
  const userData = useSelector((state) => state?.auth?.data);

  const hasSingleCourseOption = Boolean(state?.courseId);
  const [mode, setMode] = useState(
    state?.mode === "course" && hasSingleCourseOption ? "course" : "bundle"
  );
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponError, setCouponError] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [useReferralCredits, setUseReferralCredits] = useState(false);
  const [pricing, setPricing] = useState({
    baseAmount: mode === "course" ? state?.coursePrice || 299 : 499,
    couponDiscount: 0,
    creditsUsed: 0,
    finalAmount: mode === "course" ? state?.coursePrice || 299 : 499,
  });

  useEffect(() => {
    dispatch(getRazorPayId());
  }, [dispatch]);

  const recalculatePricing = useCallback(
    async (nextMode, nextCoupon, nextCredits, showToastFeedback = false) => {
      try {
        const res = await axiosInstance.post("/payments/coupons/validate", {
          code: nextCoupon,
          mode: nextMode,
          courseId: state?.courseId,
          useReferralCredits: nextCredits,
        });
        if (res.data?.pricing) {
          setPricing(res.data.pricing);
          setAppliedCoupon(res.data.pricing.appliedCouponCode || "");
          setCouponError("");
          if (showToastFeedback && res.data.pricing.appliedCouponCode) {
            toast.success(res.data.message, { id: "coupon-feedback" });
          }
        }
      } catch (err) {
        const msg = err?.response?.data?.message || "Invalid coupon code";
        setAppliedCoupon("");
        // Compute clean fallback base pricing without throwing another toast
        const base = nextMode === "course" ? state?.coursePrice || 299 : 499;
        const credit = nextCredits
          ? Math.min(userData?.referralCredits || 0, base)
          : 0;
        setPricing({
          baseAmount: base,
          couponDiscount: 0,
          creditsUsed: credit,
          finalAmount: Math.max(1, base - credit),
        });
        if (showToastFeedback) {
          setCouponError(msg);
          toast.error(msg, { id: "coupon-feedback" });
        }
      }
    },
    [state?.courseId, state?.coursePrice, userData?.referralCredits]
  );

  // Silent recalculation on mode / referral credit toggle (never spams coupon error toasts)
  useEffect(() => {
    recalculatePricing(mode, appliedCoupon, useReferralCredits, false);
  }, [mode, useReferralCredits, appliedCoupon, recalculatePricing]);

  async function handleApplyCoupon() {
    const trimmed = couponInput.trim().toUpperCase();
    if (!trimmed) {
      setCouponError("Enter a coupon code first.");
      return;
    }
    setApplyingCoupon(true);
    setCouponError("");
    await recalculatePricing(mode, trimmed, useReferralCredits, true);
    setApplyingCoupon(false);
  }

  function handleRemoveCoupon() {
    setCouponInput("");
    setAppliedCoupon("");
    setCouponError("");
    toast.dismiss("coupon-feedback");
    recalculatePricing(mode, "", useReferralCredits, false);
  }

  async function handleSubscription(e) {
    e.preventDefault();

    if (!razorpayKey) {
      toast.error(
        "Razorpay key is not configured on the server (.env RAZORPAY_KEY_ID).",
        { id: "razorpay-key-missing" }
      );
      return;
    }

    if (!window.Razorpay) {
      toast.error("Razorpay checkout SDK failed to load. Please refresh.", {
        id: "razorpay-sdk-missing",
      });
      return;
    }

    const sessionRes = await dispatch(
      purchaseCourseBundle({
        mode,
        courseId: state?.courseId,
        couponCode: appliedCoupon,
        useReferralCredits,
      })
    );

    const payload = sessionRes?.payload;
    if (!payload?.success) return;

    const options = {
      key: razorpayKey,
      name: "Coursify Pvt. Ltd",
      description:
        mode === "course"
          ? `Course Unlock: ${state?.courseTitle || "Single Course"}`
          : "Coursify Pro Annual Bundle",
      theme: { color: "#C6FF3D" },
      prefill: {
        email: userData?.email || "",
        name: userData?.fullName || "",
      },
      ...(mode === "course"
        ? {
            order_id: payload.order_id,
            amount: (payload.pricing?.finalAmount || pricing.finalAmount) * 100,
            currency: "INR",
          }
        : {
            subscription_id: payload.subscription_id,
          }),
      handler: async function (response) {
        const res = await dispatch(
          verifyUserPayment({
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            razorpay_subscription_id: response.razorpay_subscription_id,
            razorpay_order_id: response.razorpay_order_id,
            mode,
            courseId: state?.courseId,
            couponCode: appliedCoupon,
            creditsUsed: payload.pricing?.creditsUsed || 0,
          })
        );
        if (res?.payload?.success) {
          navigate("/checkout/success");
        } else {
          navigate("/checkout/fail");
        }
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  }

  return (
    <HomeLayout>
      <div className="flex flex-1 items-center justify-center px-4 py-14 sm:px-6">
        <form
          onSubmit={handleSubscription}
          className="surface-card w-full max-w-lg overflow-hidden"
        >
          <div className="bg-gradient-to-r from-[#C6FF3D] to-[#7CFF6B] px-6 py-6 text-[#070709] text-center">
            <p className="text-xs font-mono font-bold uppercase tracking-widest opacity-80">
              Flexible Checkout
            </p>
            <h1 className="font-display text-2xl font-bold mt-1">
              {mode === "course"
                ? state?.courseTitle || "Single Course Access"
                : "Coursify Pro Bundle"}
            </h1>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {hasSingleCourseOption && (
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 p-1">
                <button
                  type="button"
                  onClick={() => setMode("bundle")}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    mode === "bundle"
                      ? "bg-[#C6FF3D] text-[#070709] shadow-sm"
                      : "text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  Pro Bundle (₹499/yr)
                </button>
                <button
                  type="button"
                  onClick={() => setMode("course")}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    mode === "course"
                      ? "bg-[#C6FF3D] text-[#070709] shadow-sm"
                      : "text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  This Course (₹{state?.coursePrice || 299})
                </button>
              </div>
            )}

            <div className="text-center space-y-1">
              <div className="inline-flex items-baseline justify-center gap-0.5 text-4xl font-bold font-display text-zinc-950 dark:text-white">
                <BiRupee className="h-8 w-8 self-center text-lime-700 dark:text-[#C6FF3D]" />
                <span>{pricing.finalAmount}</span>
                <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  {mode === "course" ? "one-time" : "/ year"}
                </span>
              </div>
              {(pricing.couponDiscount > 0 || pricing.creditsUsed > 0) && (
                <p className="text-xs text-emerald-500 font-semibold">
                  Saved ₹{pricing.couponDiscount + pricing.creditsUsed} (Base ₹
                  {pricing.baseAmount})
                </p>
              )}
            </div>

            {/* Coupon & Referral Credits */}
            <div className="space-y-2.5 rounded-xl bg-zinc-50 dark:bg-[#0A0A0E] p-4 border border-zinc-200/80 dark:border-white/[0.08]">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <FiTag className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      if (couponError) setCouponError("");
                    }}
                    disabled={Boolean(appliedCoupon)}
                    placeholder="Enter coupon code"
                    className="input-field pl-9 py-2 text-xs uppercase disabled:opacity-60"
                  />
                </div>
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="btn-secondary-brand py-2 px-3.5 text-xs text-rose-500"
                  >
                    <FiX className="h-3.5 w-3.5" />
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={applyingCoupon}
                    onClick={handleApplyCoupon}
                    className="btn-secondary-brand py-2 px-4 text-xs"
                  >
                    {applyingCoupon ? "..." : "Apply"}
                  </button>
                )}
              </div>

              {couponError && (
                <p className="text-xs text-rose-500 font-medium pl-1">
                  {couponError}
                </p>
              )}
              {appliedCoupon && (
                <p className="text-xs text-emerald-500 font-medium pl-1">
                  Coupon <span className="font-mono font-bold">{appliedCoupon}</span>{" "}
                  applied (−₹{pricing.couponDiscount})
                </p>
              )}

              {(userData?.referralCredits || 0) > 0 && (
                <label className="flex items-center justify-between text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer pt-1">
                  <span>
                    Use Referral Credits (Available: ₹
                    {userData.referralCredits})
                  </span>
                  <input
                    type="checkbox"
                    checked={useReferralCredits}
                    onChange={(e) => setUseReferralCredits(e.target.checked)}
                    className="accent-lime-500 h-4 w-4"
                  />
                </label>
              )}
            </div>

            <ul className="space-y-2.5 border-y border-zinc-200/80 dark:border-white/[0.08] py-4">
              {benefits.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300"
                >
                  <FiCheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="submit"
              disabled={loading}
              className="btn-brand w-full py-3.5 text-base"
            >
              {loading
                ? "Initializing Razorpay..."
                : `Proceed to Pay ₹${pricing.finalAmount}`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <FiShield className="h-3.5 w-3.5 text-emerald-500" />
              Webhook-backed Razorpay Checkout
            </p>
          </div>
        </form>
      </div>
    </HomeLayout>
  );
};

export default Checkout;

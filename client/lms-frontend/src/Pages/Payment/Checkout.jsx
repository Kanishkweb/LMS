import { useEffect } from "react";
import toast from "react-hot-toast";
import { BiRupee } from "react-icons/bi";
import { FiCheckCircle, FiShield } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";
import {
  getRazorPayId,
  purchaseCourseBundle,
  verifyUserPayment,
} from "../../Redux/Slices/RazorpaySlice";

const benefits = [
  "Unlimited access to all existing courses",
  "Automatic access to every new course launched",
  "Full 1-year subscription duration",
  "100% refund policy on cancellation",
];

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const razorpayKey = useSelector((state) => state.razorpay.key);
  const subscriptionId = useSelector((state) => state.razorpay.subscription_id);
  const loading = useSelector((state) => state.razorpay.loading);
  const userData = useSelector((state) => state?.auth?.data);

  useEffect(() => {
    dispatch(getRazorPayId());
    dispatch(purchaseCourseBundle());
  }, [dispatch]);

  async function handleSubscription(e) {
    e.preventDefault();

    if (!razorpayKey || !subscriptionId) {
      toast.error(
        "Payment gateway is not ready. Verify Razorpay keys on the server."
      );
      return;
    }

    if (!window.Razorpay) {
      toast.error("Razorpay checkout SDK failed to load. Please refresh.");
      return;
    }

    const options = {
      key: razorpayKey,
      subscription_id: subscriptionId,
      name: "Coursify Pvt. Ltd",
      description: "Pro All-Access Subscription",
      theme: {
        color: "#F59E0B",
      },
      prefill: {
        email: userData?.email || "",
        name: userData?.fullName || "",
      },
      handler: async function (response) {
        const paymentDetails = {
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
          razorpay_subscription_id: response.razorpay_subscription_id,
        };

        const res = await dispatch(verifyUserPayment(paymentDetails));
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
          className="surface-card w-full max-w-md overflow-hidden"
        >
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-6 text-slate-950 text-center">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80">
              All-Access Membership
            </p>
            <h1 className="font-display text-2xl font-extrabold mt-1">
              Coursify Pro Bundle
            </h1>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-1">
              <div className="inline-flex items-baseline justify-center gap-0.5 text-4xl font-extrabold font-display text-slate-900 dark:text-white">
                <BiRupee className="h-8 w-8 self-center text-amber-500" />
                <span>499</span>
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  / year
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Single annual payment • Terms &amp; Conditions apply
              </p>
            </div>

            <ul className="space-y-3 border-y border-slate-100 dark:border-slate-800 py-5">
              {benefits.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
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
              {loading ? "Preparing Checkout..." : "Proceed to Pay ₹499"}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <FiShield className="h-3.5 w-3.5 text-emerald-500" />
              Secured by Razorpay Checkout
            </p>
          </div>
        </form>
      </div>
    </HomeLayout>
  );
};

export default Checkout;

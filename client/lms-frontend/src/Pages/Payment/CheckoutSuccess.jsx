import { useEffect } from "react";
import { FiArrowRight, FiCheckCircle } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";

import axiosInstance from "../../Helpers/axiosInstance";
import HomeLayout from "../../Layouts/HomeLayout";
import { getUserData } from "../../Redux/Slices/authSlice";

const CheckoutSuccess = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    async function reconcile() {
      try {
        await axiosInstance.get("/payments/status");
      } catch {
        // ignore
      }
      dispatch(getUserData());
    }
    reconcile();
  }, [dispatch]);

  return (
    <HomeLayout>
      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="surface-card max-w-md w-full overflow-hidden text-center">
          <div className="bg-emerald-500 px-6 py-5 text-white">
            <h1 className="font-display text-2xl font-extrabold">
              Payment Successful
            </h1>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <FiCheckCircle className="h-9 w-9" />
            </span>

            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Access Unlocked!
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Your payment has been verified and synced. Dive into your
                courses, AI Tutor, and verified skill checkpoints.
              </p>
            </div>

            <Link to="/courses" className="btn-brand w-full py-3">
              Start Learning
              <FiArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </HomeLayout>
  );
};

export default CheckoutSuccess;

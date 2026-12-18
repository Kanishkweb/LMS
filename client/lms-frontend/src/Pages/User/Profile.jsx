import { useEffect, useState } from "react";
import {
  FiCheckCircle,
  FiCreditCard,
  FiEdit2,
  FiKey,
  FiMail,
  FiShield,
  FiUser,
  FiXCircle,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import ConfirmModal from "../../components/ConfirmModal";
import HomeLayout from "../../Layouts/HomeLayout";
import { getUserData } from "../../Redux/Slices/authSlice";
import { cancelCourseBundle } from "../../Redux/Slices/RazorpaySlice";

const Profile = () => {
  const dispatch = useDispatch();
  const userData = useSelector((state) => state?.auth?.data);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    dispatch(getUserData());
  }, [dispatch]);

  const handleCourseCancelSubscription = async () => {
    setCancelling(true);
    await dispatch(cancelCourseBundle());
    await dispatch(getUserData());
    setCancelling(false);
    setConfirmOpen(false);
  };

  const isPro = userData?.subscription?.status === "active";
  const isAdmin = userData?.role === "ADMIN";

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Account Profile
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Manage your personal information, password, and subscription status.
          </p>
        </div>

        <div className="surface-card overflow-hidden">
          {/* Header Banner */}
          <div className="h-28 bg-gradient-to-r from-amber-500/25 via-orange-500/15 to-indigo-500/25 border-b border-slate-200/80 dark:border-slate-800" />

          <div className="px-6 pb-8 sm:px-8">
            {/* Avatar + Name */}
            <div className="-mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                {userData?.avatar?.secure_url ? (
                  <img
                    className="h-24 w-24 rounded-2xl object-cover ring-4 ring-white dark:ring-[#101622] shadow-lg bg-slate-100"
                    src={userData.avatar.secure_url}
                    alt={userData?.fullName || "User avatar"}
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 ring-4 ring-white dark:ring-[#101622] text-3xl font-bold uppercase shadow-lg">
                    {userData?.fullName?.[0] || <FiUser />}
                  </div>
                )}
                <div className="pb-1">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white capitalize">
                    {userData?.fullName || "User"}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <FiShield className="h-3 w-3 text-amber-500" />
                      {userData?.role || "USER"}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isPro || isAdmin
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {isPro ? (
                        <>
                          <FiCheckCircle className="h-3 w-3" /> Pro Active
                        </>
                      ) : isAdmin ? (
                        <>
                          <FiCheckCircle className="h-3 w-3" /> Full Admin
                        </>
                      ) : (
                        <>
                          <FiXCircle className="h-3 w-3" /> Free Plan
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Link
                  to={
                    userData?.email === "test@gmail.com"
                      ? "/denied"
                      : "/user/editprofile"
                  }
                  className="btn-secondary-brand py-2 px-4 text-xs"
                >
                  <FiEdit2 className="h-3.5 w-3.5" />
                  Edit Profile
                </Link>
                <Link
                  to={
                    userData?.email === "test@gmail.com"
                      ? "/denied"
                      : "/changepassword"
                  }
                  className="btn-secondary-brand py-2 px-4 text-xs"
                >
                  <FiKey className="h-3.5 w-3.5" />
                  Change Password
                </Link>
              </div>
            </div>

            {/* Info Grid */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-slate-100 dark:border-slate-800 pt-6">
              <div className="rounded-xl bg-slate-50 dark:bg-[#0b101b] p-4 border border-slate-200/60 dark:border-slate-800/80">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <FiMail className="h-3.5 w-3.5 text-amber-500" />
                  Email Address
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white break-all">
                  {userData?.email}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-[#0b101b] p-4 border border-slate-200/60 dark:border-slate-800/80">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <FiCreditCard className="h-3.5 w-3.5 text-amber-500" />
                  Subscription Plan
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {isPro
                    ? "Coursify Pro Bundle (Active)"
                    : isAdmin
                      ? "Administrator Access"
                      : "Standard Free Account"}
                </p>
              </div>
            </div>

            {/* Subscription Action */}
            {!isAdmin && (
              <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                {isPro ? (
                  <>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Active Pro Subscription
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        You have unlimited access to all courses on Coursify.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfirmOpen(true)}
                      className="rounded-xl bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 transition-colors"
                    >
                      Cancel Subscription
                    </button>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Upgrade to Coursify Pro
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Unlock every course &amp; future release for ₹499/year.
                      </p>
                    </div>
                    <Link to="/checkout" className="btn-brand py-2 px-4 text-xs">
                      Upgrade Now
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Cancel Subscription"
        message="Are you sure you want to cancel your Pro Bundle subscription? You will lose access to subscriber-only lectures."
        confirmLabel="Yes, Cancel Plan"
        loading={cancelling}
        onConfirm={handleCourseCancelSubscription}
        onCancel={() => setConfirmOpen(false)}
      />
    </HomeLayout>
  );
};

export default Profile;

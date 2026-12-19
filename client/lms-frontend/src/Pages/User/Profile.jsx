import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
  FiAward,
  FiCheckCircle,
  FiCopy,
  FiCreditCard,
  FiEdit2,
  FiExternalLink,
  FiGift,
  FiKey,
  FiLayers,
  FiMail,
  FiShield,
  FiUser,
  FiXCircle,
  FiZap,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import ConfirmModal from "../../components/ConfirmModal";
import StreakHeatmap from "../../components/StreakHeatmap";
import axiosInstance from "../../Helpers/axiosInstance";
import HomeLayout from "../../Layouts/HomeLayout";
import { getUserData } from "../../Redux/Slices/authSlice";
import { cancelCourseBundle } from "../../Redux/Slices/RazorpaySlice";

const Profile = () => {
  const dispatch = useDispatch();
  const userData = useSelector((state) => state?.auth?.data);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [dueCardsCount, setDueCardsCount] = useState(0);
  const [streakCalendar, setStreakCalendar] = useState(null);

  useEffect(() => {
    dispatch(getUserData());
    async function loadLearningHub() {
      try {
        const [certRes, cardRes, streakRes] = await Promise.all([
          axiosInstance.get("/certificates/my"),
          axiosInstance.get("/learning/flashcards/due"),
          axiosInstance.get("/learning/streak"),
        ]);
        setCertificates(certRes.data?.certificates || []);
        setDueCardsCount(cardRes.data?.dueCards?.length || 0);
        if (streakRes.data?.streak) {
          setStreakCalendar(streakRes.data.streak);
        }
      } catch {
        // ignore
      }
    }
    loadLearningHub();
  }, [dispatch]);

  const handleCourseCancelSubscription = async () => {
    setCancelling(true);
    await dispatch(cancelCourseBundle());
    await dispatch(getUserData());
    setCancelling(false);
    setConfirmOpen(false);
  };

  const copyReferralCode = () => {
    if (!userData?.referralCode) return;
    navigator.clipboard?.writeText(userData.referralCode);
    toast.success("Referral code copied!");
  };

  const isPro = userData?.subscription?.status === "active";
  const isAdmin = userData?.role === "ADMIN";
  const streak = streakCalendar ||
    userData?.streak || { current: 0, longest: 0, weeklyDays: [] };

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-extrabold text-zinc-950 dark:text-white">
            Learner Profile
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Track your study streak, referral credits, earned certificates, and
            subscription.
          </p>
        </div>

        {/* Main Profile Card */}
        <div className="surface-card overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-[#C6FF3D]/20 via-emerald-500/10 to-cyan-500/15 border-b border-zinc-200/80 dark:border-white/[0.08]" />

          <div className="px-6 pb-8 sm:px-8">
            <div className="-mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                {userData?.avatar?.secure_url ? (
                  <img
                    className="h-24 w-24 rounded-2xl object-cover ring-4 ring-white dark:ring-[#0D0D12] shadow-lg bg-slate-100"
                    src={userData.avatar.secure_url}
                    alt={userData?.fullName || "User avatar"}
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[#C6FF3D] text-slate-950 ring-4 ring-white dark:ring-[#0D0D12] text-3xl font-bold uppercase shadow-lg">
                    {userData?.fullName?.[0] || <FiUser />}
                  </div>
                )}
                <div className="pb-1">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white capitalize">
                    {userData?.fullName || "User"}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      <FiShield className="h-3 w-3 text-lime-700 dark:text-[#C6FF3D]" />
                      {userData?.role || "USER"}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isPro || isAdmin
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-slate-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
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
                  {userData?.authProvider === "google" && !userData?.hasPassword
                    ? "Create Password"
                    : "Change Password"}
                </Link>
              </div>
            </div>

            {/* Retention & Account Metrics */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 border-t border-zinc-100 dark:border-white/[0.08] pt-6">
              <div className="rounded-xl bg-[#F5F4EF] dark:bg-[#0A0A0E] p-4 border border-zinc-200/60 dark:border-white/[0.08]">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <FiZap className="h-3.5 w-3.5 text-lime-700 dark:text-[#C6FF3D]" />
                  Study Streak
                </p>
                <p className="mt-1 font-display text-xl font-bold text-zinc-950 dark:text-white">
                  {streak.current} days{" "}
                  <span className="text-xs font-normal text-zinc-500">
                    (best {streak.longest})
                  </span>
                </p>
              </div>

              <div className="rounded-xl bg-[#F5F4EF] dark:bg-[#0A0A0E] p-4 border border-zinc-200/60 dark:border-white/[0.08]">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <FiLayers className="h-3.5 w-3.5 text-lime-700 dark:text-[#C6FF3D]" />
                  Due Flashcards
                </p>
                <p className="mt-1 font-display text-xl font-bold text-zinc-950 dark:text-white">
                  {dueCardsCount} due
                </p>
              </div>

              <div className="rounded-xl bg-[#F5F4EF] dark:bg-[#0A0A0E] p-4 border border-zinc-200/60 dark:border-white/[0.08]">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <FiGift className="h-3.5 w-3.5 text-emerald-500" />
                  Referral Credits
                </p>
                <p className="mt-1 font-display text-xl font-bold text-emerald-500">
                  ₹{userData?.referralCredits || 0}
                </p>
              </div>

              <div className="rounded-xl bg-[#F5F4EF] dark:bg-[#0A0A0E] p-4 border border-zinc-200/60 dark:border-white/[0.08]">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <FiMail className="h-3.5 w-3.5 text-lime-700 dark:text-[#C6FF3D]" />
                  Email
                </p>
                <p className="mt-1 text-xs font-semibold text-zinc-950 dark:text-white truncate">
                  {userData?.email}
                </p>
              </div>
            </div>

            {/* Referral Share Bar */}
            {userData?.referralCode && (
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-white/[0.08] p-4">
                <div>
                  <p className="text-xs font-semibold text-zinc-950 dark:text-white">
                    Invite friends &amp; earn ₹100 credit each
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Share your code at signup:{" "}
                    <span className="font-mono font-bold text-lime-700 dark:text-[#C6FF3D]">
                      {userData.referralCode}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyReferralCode}
                  className="btn-secondary-brand py-1.5 px-3.5 text-xs shrink-0"
                >
                  <FiCopy className="h-3.5 w-3.5" />
                  Copy Code
                </button>
              </div>
            )}

            {/* Subscription Action */}
            {!isAdmin && (
              <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-zinc-200 dark:border-white/[0.08] p-4">
                <div className="flex items-start gap-3">
                  <FiCreditCard className="h-5 w-5 text-lime-700 dark:text-[#C6FF3D] mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                      {isPro
                        ? "Active Pro Subscription"
                        : "Upgrade to Coursify Pro"}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {isPro
                        ? "Unlimited access to every course on the platform."
                        : "Unlock all courses, AI Tutor, and verified certificates."}
                    </p>
                  </div>
                </div>
                {isPro ? (
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="rounded-xl bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400"
                  >
                    Cancel Plan
                  </button>
                ) : (
                  <Link to="/checkout" className="btn-brand py-2 px-4 text-xs">
                    Upgrade Now
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Full-Year GitHub / LeetCode Style Streak Heatmap */}
        <StreakHeatmap streak={streak} />

        {/* Earned Verified Certificates */}
        <div className="surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white flex items-center gap-2">
              <FiAward className="h-5 w-5 text-lime-700 dark:text-[#C6FF3D]" />
              Verified Skill Certificates
            </h2>
            <span className="text-xs text-zinc-500">
              {certificates.length} earned
            </span>
          </div>

          {certificates.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Complete all gated lectures and checkpoints in a course to claim a
              recruiter-verifiable certificate.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {certificates.map((cert) => (
                <Link
                  key={cert._id}
                  to={`/verify/${cert.certificateId}`}
                  className="rounded-xl border border-zinc-200 dark:border-white/[0.08] p-4 hover:border-[#C6FF3D] transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-zinc-950 dark:text-white truncate">
                      {cert.courseTitle}
                    </p>
                    <p className="font-mono text-xs text-lime-700 dark:text-[#C6FF3D] mt-0.5">
                      {cert.certificateId} • Avg {cert.averageQuizScore}%
                    </p>
                  </div>
                  <FiExternalLink className="h-4 w-4 text-zinc-400 shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Cancel Subscription"
        message="Are you sure you want to cancel your Pro Bundle subscription?"
        confirmLabel="Yes, Cancel Plan"
        loading={cancelling}
        onConfirm={handleCourseCancelSubscription}
        onCancel={() => setConfirmOpen(false)}
      />
    </HomeLayout>
  );
};

export default Profile;

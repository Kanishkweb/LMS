import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiMail, FiSend } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";

import HomeLayout from "../Layouts/HomeLayout";
import { forgotPassword } from "../Redux/Slices/authSlice";

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setLoading(true);
    const res = await dispatch(forgotPassword(email.trim()));
    setLoading(false);
    if (res?.payload?.success) {
      setSent(true);
    }
  }

  return (
    <HomeLayout>
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white">
              Reset your password
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Enter your registered email and we&apos;ll send a reset link.
            </p>
          </div>

          <form
            noValidate
            onSubmit={handleSubmit}
            className="surface-card p-6 sm:p-8 space-y-5"
          >
            {sent ? (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-sm text-emerald-700 dark:text-emerald-300">
                A password reset link has been sent to <strong>{email}</strong>.
                Please check your inbox and spam folder.
              </div>
            ) : (
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Email Address
                </label>
                <div className="relative">
                  <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="input-field pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
            )}

            {!sent && (
              <button
                type="submit"
                disabled={loading}
                className="btn-brand w-full py-3"
              >
                <FiSend className="h-4 w-4" />
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            )}

            <Link
              to="/login"
              className="flex items-center justify-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-lime-700 dark:hover:text-[#C6FF3D]"
            >
              <FiArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Link>
          </form>
        </div>
      </div>
    </HomeLayout>
  );
};

export default ForgotPassword;

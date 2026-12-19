import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiEye, FiEyeOff, FiKey, FiLock } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";
import { changePassword, setPassword } from "../../Redux/Slices/authSlice";

const ChangePassword = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userData = useSelector((state) => state.auth.data || {});
  const needsPasswordCreation =
    userData?.authProvider === "google" && !userData?.hasPassword;

  const [submitting, setSubmitting] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const [data, setData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  function handleInputChange(event) {
    const { name, value } = event.target;
    setData((prev) => ({ ...prev, [name]: value }));
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!needsPasswordCreation && !data.oldPassword) {
      toast.error("Please enter your current password");
      return;
    }

    if (!data.newPassword || data.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }

    if (data.newPassword !== data.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setSubmitting(true);
    const res = needsPasswordCreation
      ? await dispatch(setPassword({ newPassword: data.newPassword }))
      : await dispatch(
          changePassword({
            oldPassword: data.oldPassword,
            newPassword: data.newPassword,
            _id: userData?._id,
          })
        );
    setSubmitting(false);

    if (res?.payload?.success) {
      navigate("/user/profile");
    }
  };

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 space-y-6">
        <Link
          to="/user/profile"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-lime-700 dark:hover:text-[#C6FF3D]"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Profile
        </Link>

        <form
          onSubmit={handleSubmit}
          className="surface-card p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                {needsPasswordCreation ? "Create Password" : "Change Password"}
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {needsPasswordCreation
                  ? "Your account uses Google Sign-In. Set a password so you can also log in with email."
                  : "Update your account credentials securely"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((s) => !s)}
              className="text-xs font-medium text-zinc-500 hover:text-lime-700 dark:hover:text-[#C6FF3D] inline-flex items-center gap-1 shrink-0"
            >
              {showPasswords ? (
                <>
                  <FiEyeOff className="h-4 w-4" /> Hide
                </>
              ) : (
                <>
                  <FiEye className="h-4 w-4" /> Show
                </>
              )}
            </button>
          </div>

          {!needsPasswordCreation && (
            <div className="space-y-1.5">
              <label
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                htmlFor="oldPassword"
              >
                Current Password
              </label>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  required
                  type={showPasswords ? "text" : "password"}
                  name="oldPassword"
                  id="oldPassword"
                  placeholder="Enter current password"
                  className="input-field pl-10"
                  value={data.oldPassword}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              htmlFor="newPassword"
            >
              {needsPasswordCreation ? "Password" : "New Password"}
            </label>
            <div className="relative">
              <FiKey className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                required
                type={showPasswords ? "text" : "password"}
                name="newPassword"
                id="newPassword"
                placeholder="Minimum 8 characters"
                className="input-field pl-10"
                value={data.newPassword}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              htmlFor="confirmPassword"
            >
              Confirm Password
            </label>
            <div className="relative">
              <FiKey className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                required
                type={showPasswords ? "text" : "password"}
                name="confirmPassword"
                id="confirmPassword"
                placeholder="Re-enter password"
                className="input-field pl-10"
                value={data.confirmPassword}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <button
            className="btn-brand w-full py-3"
            disabled={submitting}
            type="submit"
          >
            {submitting
              ? needsPasswordCreation
                ? "Creating..."
                : "Updating..."
              : needsPasswordCreation
                ? "Create Password"
                : "Update Password"}
          </button>
        </form>
      </div>
    </HomeLayout>
  );
};

export default ChangePassword;

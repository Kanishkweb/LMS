import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiEye, FiEyeOff, FiKey, FiLock } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";
import { changePassword } from "../../Redux/Slices/authSlice";

const ChangePassword = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { _id } = useSelector((state) => state.auth.data || {});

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

  const handleChangePassword = async (event) => {
    event.preventDefault();

    if (!data.oldPassword || !data.newPassword) {
      toast.error("All fields are required");
      return;
    }

    if (data.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }

    if (data.newPassword !== data.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    setSubmitting(true);
    const res = await dispatch(
      changePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
        _id,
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
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-amber-500"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Profile
        </Link>

        <form
          onSubmit={handleChangePassword}
          className="surface-card p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Change Password
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Update your account credentials securely
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((s) => !s)}
              className="text-xs font-medium text-slate-500 hover:text-amber-500 inline-flex items-center gap-1"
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

          <div className="space-y-1.5">
            <label
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              htmlFor="oldPassword"
            >
              Current Password
            </label>
            <div className="relative">
              <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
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

          <div className="space-y-1.5">
            <label
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              htmlFor="newPassword"
            >
              New Password
            </label>
            <div className="relative">
              <FiKey className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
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
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              htmlFor="confirmPassword"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <FiKey className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                required
                type={showPasswords ? "text" : "password"}
                name="confirmPassword"
                id="confirmPassword"
                placeholder="Re-enter new password"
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
            {submitting ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </HomeLayout>
  );
};

export default ChangePassword;

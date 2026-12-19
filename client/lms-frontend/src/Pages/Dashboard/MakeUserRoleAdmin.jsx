import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiMail, FiShield } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";
import { changeUserRole } from "../../Redux/Slices/authSlice";

const MakeUserRoleAdmin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleRoleChange(e) {
    e.preventDefault();

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid user email");
      return;
    }

    setSubmitting(true);
    const response = await dispatch(changeUserRole({ email: email.trim() }));
    setSubmitting(false);

    if (response?.payload?.success) {
      setEmail("");
      navigate("/admin/dashboard");
    }
  }

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 space-y-6">
        <Link
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-lime-700 dark:hover:text-[#C6FF3D]"
          to="/admin/dashboard"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Admin Dashboard
        </Link>

        <form
          onSubmit={handleRoleChange}
          className="surface-card p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D] mb-2">
              <FiShield className="h-5 w-5" />
            </span>
            <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              Promote User to Admin
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Grant full administrative permissions (course &amp; lecture
              management) to an existing account.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              htmlFor="email"
            >
              User Email Address
            </label>
            <div className="relative">
              <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                required
                type="email"
                name="email"
                id="email"
                placeholder="user@example.com"
                className="input-field pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-brand w-full py-3"
          >
            {submitting ? "Updating Role..." : "Grant Admin Access"}
          </button>
        </form>
      </div>
    </HomeLayout>
  );
};

export default MakeUserRoleAdmin;

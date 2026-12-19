import { useState } from "react";
import { toast } from "react-hot-toast";
import {
  FiCamera,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import GoogleAuthButton from "../components/Auth/GoogleAuthButton";
import HomeLayout from "../Layouts/HomeLayout";
import { createAccount } from "../Redux/Slices/authSlice";

const SignUp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((state) => state.auth.loading);

  const [previewImage, setPreviewImage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [signUpData, setSignUpData] = useState({
    fullName: "",
    email: "",
    password: "",
    referralCode: "",
    avatar: null,
  });

  const handleUserInput = (e) => {
    const { name, value } = e.target;
    setSignUpData((prev) => ({ ...prev, [name]: value }));
  };

  function getImage(event) {
    const uploadedImage = event.target.files?.[0];
    if (!uploadedImage) return;

    setSignUpData((prev) => ({ ...prev, avatar: uploadedImage }));
    const fileReader = new FileReader();
    fileReader.readAsDataURL(uploadedImage);
    fileReader.addEventListener("load", function () {
      setPreviewImage(this.result);
    });
  }

  async function createNewAccount(event) {
    event.preventDefault();

    if (
      !signUpData.fullName.trim() ||
      !signUpData.email.trim() ||
      !signUpData.password
    ) {
      toast.error("Full name, email, and password are required");
      return;
    }

    if (signUpData.fullName.trim().length < 3) {
      toast.error("Full name must be at least 3 characters");
      return;
    }

    if (signUpData.fullName.trim().length > 50) {
      toast.error("Full name cannot exceed 50 characters");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signUpData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (signUpData.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    const formData = new FormData();
    formData.append("fullName", signUpData.fullName.trim());
    formData.append("email", signUpData.email.trim());
    formData.append("password", signUpData.password);
    if (signUpData.referralCode.trim()) {
      formData.append("referralCode", signUpData.referralCode.trim());
    }
    if (signUpData.avatar) {
      formData.append("avatar", signUpData.avatar);
    }

    const response = await dispatch(createAccount(formData));
    if (response?.payload?.success) {
      setSignUpData({
        fullName: "",
        email: "",
        password: "",
        avatar: null,
      });
      setPreviewImage("");
      navigate("/");
    }
  }

  const passwordStrength = (() => {
    const p = signUpData.password;
    if (!p) return { label: "", width: "w-0", color: "" };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
    if (/\d/.test(p)) score++;
    if (/[@$!%*#?&]/.test(p)) score++;
    if (score <= 1) return { label: "Weak", width: "w-1/4", color: "bg-rose-500" };
    if (score === 2) return { label: "Fair", width: "w-2/4", color: "bg-[#C6FF3D]" };
    if (score === 3) return { label: "Good", width: "w-3/4", color: "bg-sky-500" };
    return { label: "Strong", width: "w-full", color: "bg-emerald-500" };
  })();

  return (
    <HomeLayout>
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white">
              Create your account
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Start exploring courses and track your learning progress
            </p>
          </div>

          <form
            noValidate
            onSubmit={createNewAccount}
            className="surface-card p-6 sm:p-8 space-y-5"
          >
            {/* Avatar Picker */}
            <div className="flex flex-col items-center gap-2">
              <label
                htmlFor="image_uploads"
                className="group relative cursor-pointer"
              >
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Avatar preview"
                    className="h-24 w-24 rounded-full object-cover ring-2 ring-[#C6FF3D]/70"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-dashed border-slate-300 dark:border-white/[0.12] bg-slate-100 dark:bg-zinc-900 text-zinc-400 group-hover:border-[#C6FF3D] group-hover:text-lime-700 dark:group-hover:text-[#C6FF3D] transition-colors">
                    <FiUser className="h-9 w-9" />
                  </div>
                )}
                <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-[#C6FF3D] text-slate-950 shadow-md">
                  <FiCamera className="h-4 w-4" />
                </span>
              </label>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Upload profile photo (optional)
              </span>
              <input
                type="file"
                className="hidden"
                id="image_uploads"
                name="image_uploads"
                accept=".jpg, .jpeg, .png, .webp"
                onChange={getImage}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Full Name
              </label>
              <div className="relative">
                <FiUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  required
                  name="fullName"
                  id="fullName"
                  placeholder="Alex Johnson"
                  className="input-field pl-10"
                  value={signUpData.fullName}
                  onChange={handleUserInput}
                />
              </div>
            </div>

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
                  type="email"
                  required
                  name="email"
                  id="email"
                  placeholder="you@example.com"
                  className="input-field pl-10"
                  value={signUpData.email}
                  onChange={handleUserInput}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Password
              </label>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  name="password"
                  id="password"
                  placeholder="Minimum 8 characters"
                  className="input-field pl-10 pr-10"
                  value={signUpData.password}
                  onChange={handleUserInput}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  {showPassword ? (
                    <FiEyeOff className="h-4 w-4" />
                  ) : (
                    <FiEye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {signUpData.password && (
                <div className="space-y-1 pt-1">
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full ${passwordStrength.width} ${passwordStrength.color} transition-all duration-300`}
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Password strength: {passwordStrength.label}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="referralCode"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Referral Code (optional — get ₹100 credit)
              </label>
              <input
                type="text"
                name="referralCode"
                id="referralCode"
                placeholder="e.g. CRS4A9F1B"
                className="input-field uppercase"
                value={signUpData.referralCode}
                onChange={handleUserInput}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-brand w-full py-3"
            >
              <FiUserPlus className="h-4 w-4" />
              {loading ? "Creating account..." : "Create Account"}
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-zinc-200 dark:border-white/[0.08]" />
              <span className="mx-3 shrink text-xs font-medium uppercase tracking-wider text-zinc-400">
                or
              </span>
              <div className="flex-grow border-t border-zinc-200 dark:border-white/[0.08]" />
            </div>

            <GoogleAuthButton referralCode={signUpData.referralCode} />

            <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
              Already have an account?{" "}
              <Link
                className="font-semibold text-lime-700 dark:text-[#C6FF3D] hover:underline"
                to="/login"
              >
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </HomeLayout>
  );
};

export default SignUp;

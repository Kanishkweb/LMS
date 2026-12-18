import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiEye, FiEyeOff, FiLock, FiLogIn, FiMail } from "react-icons/fi";
import { HiOutlineAcademicCap } from "react-icons/hi2";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";

import GoogleAuthButton from "../components/Auth/GoogleAuthButton";
import HomeLayout from "../Layouts/HomeLayout";
import { login } from "../Redux/Slices/authSlice";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loading = useSelector((state) => state.auth.loading);

  const [showPassword, setShowPassword] = useState(false);
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const redirectTo = location.state?.from?.pathname || "/";

  const handleUserInput = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
  };

  async function onLogin(event) {
    event.preventDefault();

    if (!loginData.email.trim() || !loginData.password) {
      toast.error("Please enter both email and password");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    const response = await dispatch(login(loginData));
    if (response?.payload?.success) {
      setLoginData({ email: "", password: "" });
      navigate(redirectTo, { replace: true });
    }
  }

  return (
    <HomeLayout>
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              <HiOutlineAcademicCap className="h-7 w-7" />
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Welcome back
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Sign in to continue your learning journey
            </p>
          </div>

          <form
            noValidate
            onSubmit={onLogin}
            className="surface-card p-6 sm:p-8 space-y-5"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Email Address
              </label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  name="email"
                  id="email"
                  placeholder="you@example.com"
                  className="input-field pl-10"
                  value={loginData.email}
                  onChange={handleUserInput}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  name="password"
                  id="password"
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                  value={loginData.password}
                  onChange={handleUserInput}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? (
                    <FiEyeOff className="h-4 w-4" />
                  ) : (
                    <FiEye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-brand w-full py-3"
            >
              <FiLogIn className="h-4 w-4" />
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              <span className="mx-3 shrink text-xs font-medium uppercase tracking-wider text-slate-400">
                or
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            </div>

            <GoogleAuthButton redirectTo={redirectTo} />

            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
              Don&apos;t have an account?{" "}
              <Link
                className="font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                to="/signup"
              >
                Create one
              </Link>
            </p>
          </form>
        </div>
      </div>
    </HomeLayout>
  );
};

export default Login;

import { useEffect, useRef, useState } from "react";
import {
  FiBookOpen,
  FiChevronDown,
  FiGrid,
  FiKey,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSun,
  FiUser,
  FiX,
} from "react-icons/fi";
import { HiOutlineAcademicCap } from "react-icons/hi2";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import { useTheme } from "../context/useTheme";
import { logout } from "../Redux/Slices/authSlice";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const { isLoggedIn, role, data } = useSelector((state) => state.auth);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    setDropdownOpen(false);
    setMobileOpen(false);
    await dispatch(logout());
    navigate("/");
  }

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/courses", label: "Courses" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
  ];

  const isAdmin = role === "ADMIN";
  const isPro = data?.subscription?.status === "active";

  return (
    <header className="sticky top-0 z-50 glass-nav">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-zinc-950 dark:text-white group"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6FF3D] text-slate-950 shadow-sm group-hover:scale-105 transition-transform">
            <HiOutlineAcademicCap className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">
            Coursify
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#C6FF3D]/10 text-lime-700 dark:text-[#C6FF3D]"
                    : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/60"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isLoggedIn && isAdmin && (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `ml-1 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]"
                    : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/60"
                }`
              }
            >
              <FiGrid className="h-4 w-4" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Desktop Right Controls */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-zinc-900/70 text-zinc-600 dark:text-zinc-300 hover:text-lime-700 dark:hover:text-[#C6FF3D] dark:hover:text-[#C6FF3D] transition-colors"
          >
            {theme === "dark" ? (
              <FiSun className="h-4 w-4" />
            ) : (
              <FiMoon className="h-4 w-4" />
            )}
          </button>

          {!isLoggedIn ? (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Sign in
              </Link>
              <Link to="/signup" className="btn-brand">
                Get Started
              </Link>
            </div>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-zinc-900/70 py-1.5 pl-2 pr-3 hover:border-slate-300 dark:hover:border-white/[0.12] transition-all"
              >
                {data?.avatar?.secure_url ? (
                  <img
                    src={data.avatar.secure_url}
                    alt={data?.fullName || "User avatar"}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D] text-xs font-bold uppercase">
                    {data?.fullName?.[0] || "U"}
                  </span>
                )}
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-100 capitalize max-w-[110px] truncate">
                    {data?.fullName || "Learner"}
                  </p>
                  <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                    {isAdmin ? "Admin" : isPro ? "Pro Member" : "Free Plan"}
                  </p>
                </div>
                <FiChevronDown
                  className={`h-4 w-4 text-zinc-400 transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0D12] p-1.5 shadow-xl">
                  <div className="px-3 py-2 border-b border-zinc-100 dark:border-white/[0.08] mb-1">
                    <p className="text-xs font-semibold text-zinc-950 dark:text-white capitalize truncate">
                      {data?.fullName}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                      {data?.email}
                    </p>
                  </div>
                  <Link
                    to="/user/profile"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/70"
                  >
                    <FiUser className="h-4 w-4 text-zinc-400" />
                    My Profile
                  </Link>
                  <Link
                    to="/courses"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/70"
                  >
                    <FiBookOpen className="h-4 w-4 text-zinc-400" />
                    Browse Courses
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin/dashboard"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/70"
                    >
                      <FiGrid className="h-4 w-4 text-lime-700 dark:text-[#C6FF3D]" />
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    to="/changepassword"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800/70"
                  >
                    <FiKey className="h-4 w-4 text-zinc-400" />
                    {data?.authProvider === "google" && !data?.hasPassword
                      ? "Create Password"
                      : "Change Password"}
                  </Link>
                  <div className="my-1 border-t border-zinc-100 dark:border-white/[0.08]" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  >
                    <FiLogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300"
          >
            {theme === "dark" ? (
              <FiSun className="h-4 w-4" />
            ) : (
              <FiMoon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-200"
          >
            {mobileOpen ? (
              <FiX className="h-5 w-5" />
            ) : (
              <FiMenu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0A0A0E] px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-2.5 text-sm font-medium ${
                  isActive
                    ? "bg-[#C6FF3D]/10 text-lime-700 dark:text-[#C6FF3D]"
                    : "text-zinc-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/60"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isLoggedIn && isAdmin && (
            <NavLink
              to="/admin/dashboard"
              className="block rounded-xl px-4 py-2.5 text-sm font-medium text-lime-700 dark:text-[#C6FF3D] hover:bg-[#C6FF3D]/10"
            >
              Admin Dashboard
            </NavLink>
          )}
          <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.08] flex flex-col gap-2">
            {!isLoggedIn ? (
              <>
                <Link to="/login" className="btn-secondary-brand w-full">
                  Sign in
                </Link>
                <Link to="/signup" className="btn-brand w-full">
                  Get Started
                </Link>
              </>
            ) : (
              <>
                <Link to="/user/profile" className="btn-secondary-brand w-full">
                  My Profile ({data?.fullName})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-xl bg-rose-500/10 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-400"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

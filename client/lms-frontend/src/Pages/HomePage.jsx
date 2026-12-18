import { useEffect } from "react";
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiLayers,
  FiPlayCircle,
  FiShield,
  FiZap,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import HomePageMainImage from "../assets/Images/homePageMainImage.png";
import CourseCard from "../components/CourseCard";
import HomeLayout from "../Layouts/HomeLayout";
import { getAllCourses } from "../Redux/Slices/CourseSlice";

const features = [
  {
    icon: FiPlayCircle,
    title: "HD Video Curriculum",
    description:
      "Stream structured, chapter-by-chapter video lectures designed for deep conceptual clarity and practical mastery.",
  },
  {
    icon: FiLayers,
    title: "All-Access Pro Bundle",
    description:
      "One affordable annual subscription unlocks every current and upcoming course across all categories.",
  },
  {
    icon: FiZap,
    title: "Built for Momentum",
    description:
      "Track completed lectures inside our distraction-free video workspace and pick up right where you left off.",
  },
  {
    icon: FiShield,
    title: "Industry Practitioners",
    description:
      "Learn directly from experienced engineers, designers, and educators with real-world production insight.",
  },
];

function HomePage() {
  const dispatch = useDispatch();
  const { courseData, loading } = useSelector((state) => state.course);
  const { isLoggedIn, data } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getAllCourses());
  }, [dispatch]);

  const featuredCourses = courseData?.slice(0, 3) || [];
  const isSubscribed = data?.subscription?.status === "active";

  return (
    <HomeLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Ambient background glow */}
        <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[760px] rounded-full bg-amber-500/10 blur-[120px]" />

        <div className="mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-6 lg:px-8 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <FiAward className="h-3.5 w-3.5" />
                <span>Learn skills that compound your career</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Master modern craft with{" "}
                <span className="bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 bg-clip-text text-transparent">
                  expert-led courses
                </span>
              </h1>

              <p className="mx-auto lg:mx-0 max-w-2xl text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                Explore a curated library of hands-on courses taught by industry
                practitioners. Unlock unlimited access to every track with a
                single, transparent annual bundle.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <Link to="/courses" className="btn-brand w-full sm:w-auto px-7 py-3.5 text-base">
                  Explore Courses
                  <FiArrowRight className="h-4 w-4" />
                </Link>
                {!isLoggedIn ? (
                  <Link
                    to="/signup"
                    className="btn-secondary-brand w-full sm:w-auto px-7 py-3.5 text-base"
                  >
                    Create Free Account
                  </Link>
                ) : !isSubscribed ? (
                  <Link
                    to="/checkout"
                    className="btn-secondary-brand w-full sm:w-auto px-7 py-3.5 text-base"
                  >
                    Unlock Pro Bundle
                  </Link>
                ) : (
                  <Link
                    to="/contact"
                    className="btn-secondary-brand w-full sm:w-auto px-7 py-3.5 text-base"
                  >
                    Contact Support
                  </Link>
                )}
              </div>

              {/* Trust Highlights */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-4 w-4 text-emerald-500" />
                  1-Year All-Access Bundle
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-4 w-4 text-emerald-500" />
                  HD Video Streaming
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-4 w-4 text-emerald-500" />
                  Cancel Anytime
                </span>
              </div>
            </div>

            {/* Right Visual */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="surface-card p-4 sm:p-6 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-indigo-500/10 pointer-events-none" />
                  <img
                    src={HomePageMainImage}
                    alt="Online learning illustration"
                    className="relative w-full h-auto rounded-xl object-contain"
                  />

                  {/* Floating summary pill */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0b101b]/90 p-3 text-center">
                    <div>
                      <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {courseData?.length || "10+"}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Courses
                      </p>
                    </div>
                    <div className="border-x border-slate-200 dark:border-slate-800">
                      <p className="font-display text-lg font-bold text-amber-500">
                        ₹499
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Per Year
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        24/7
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Access
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#0b101b]/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Everything you need to level up
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Focused learning without clutter, paywalls per video, or hidden fees.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="surface-card p-6 space-y-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Curated Library
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Featured Courses
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400 hover:underline"
          >
            View all courses
            <FiArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="surface-card overflow-hidden animate-pulse">
                <div className="aspect-video bg-slate-200 dark:bg-slate-800" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredCourses.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <CourseCard key={course._id} data={course} />
            ))}
          </div>
        ) : (
          <div className="surface-card p-10 text-center space-y-3">
            <FiBookOpen className="mx-auto h-10 w-10 text-amber-500" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Courses are ready to explore
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Head over to our course catalog to browse available tracks or sign
              in as an admin to publish your first course.
            </p>
            <div className="pt-2">
              <Link to="/courses" className="btn-brand">
                Open Course Catalog
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Bottom CTA Banner */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="surface-card relative overflow-hidden p-8 sm:p-12 bg-gradient-to-br from-slate-900 via-[#111827] to-slate-900 text-white border-slate-800">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/20 blur-3xl" />
          <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Ready to start learning without limits?
              </h2>
              <p className="text-sm sm:text-base text-slate-300">
                Join Coursify Pro for ₹499/year and get instant access to every
                lecture across the entire platform.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/courses" className="btn-brand">
                Browse Catalog
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
              >
                Talk to Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </HomeLayout>
  );
}

export default HomePage;

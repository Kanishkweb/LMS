import { useEffect } from "react";
import {
  FiArrowLeft,
  FiBookOpen,
  FiCheckCircle,
  FiEdit3,
  FiLock,
  FiPlayCircle,
  FiTag,
  FiUser,
} from "react-icons/fi";
import { useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";

const CourseDescription = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn, role, data } = useSelector((state) => state.auth);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!state) {
      navigate("/courses", { replace: true });
    }
  }, [state, navigate]);

  if (!state) return null;

  const lectureCount =
    state?.numberOfLectures ??
    state?.numberofLecture ??
    state?.numberoflectures ??
    0;
  const hasValidThumbnail =
    state?.thumbnail?.secure_url && state.thumbnail.secure_url !== "Dummy";
  const canWatch =
    isLoggedIn && (role === "ADMIN" || data?.subscription?.status === "active");

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb */}
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-amber-500 transition-colors"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Courses
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left: Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <FiTag className="h-3.5 w-3.5" />
                {state?.category || "Course"}
              </span>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {state?.title}
              </h1>

              <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <FiUser className="h-4 w-4 text-amber-500" />
                  Instructor:{" "}
                  <strong className="text-slate-900 dark:text-slate-200 capitalize">
                    {state?.createdBy}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-2">
                  <FiPlayCircle className="h-4 w-4 text-amber-500" />
                  <strong className="text-slate-900 dark:text-slate-200">
                    {lectureCount}
                  </strong>{" "}
                  {lectureCount === 1 ? "lecture" : "lectures"}
                </span>
              </div>
            </div>

            <div className="surface-card p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                About this course
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {state?.description}
              </p>
            </div>

            <div className="surface-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                What&apos;s included
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2.5">
                  <FiCheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Full HD on-demand video lectures</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Progress tracking across lessons</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>1-year Pro Bundle coverage</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Desktop &amp; mobile friendly player</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Action Card */}
          <div className="lg:col-span-5">
            <div className="surface-card overflow-hidden sticky top-24">
              <div className="aspect-video w-full bg-slate-100 dark:bg-slate-900">
                {hasValidThumbnail ? (
                  <img
                    className="h-full w-full object-cover"
                    src={state.thumbnail.secure_url}
                    alt={state?.title}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-500/20 via-slate-800 to-indigo-500/20">
                    <FiBookOpen className="h-14 w-14 text-amber-400" />
                  </div>
                )}
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Access Plan
                    </p>
                    <p className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                      {canWatch ? "Unlocked" : "₹499 / year"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      canWatch
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {canWatch ? "Full Access" : "Pro Bundle"}
                  </span>
                </div>

                {canWatch ? (
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/course/displaylectures", {
                        state: { ...state },
                      })
                    }
                    className="btn-brand w-full py-3.5 text-base"
                  >
                    <FiPlayCircle className="h-5 w-5" />
                    Watch Lectures
                  </button>
                ) : isLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => navigate("/checkout")}
                    className="btn-brand w-full py-3.5 text-base"
                  >
                    <FiLock className="h-4 w-4" />
                    Subscribe to Unlock
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/login", {
                        state: { from: { pathname: "/courses" } },
                      })
                    }
                    className="btn-brand w-full py-3.5 text-base"
                  >
                    Sign In to Enroll
                  </button>
                )}

                {role === "ADMIN" && (
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() =>
                        navigate("/course/updateCourse", {
                          state: { ...state },
                        })
                      }
                      className="btn-secondary-brand py-2 text-xs"
                    >
                      <FiEdit3 className="h-3.5 w-3.5" />
                      Edit Course
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate("/course/addlecture", {
                          state: { ...state },
                        })
                      }
                      className="btn-secondary-brand py-2 text-xs"
                    >
                      + Add Lecture
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </HomeLayout>
  );
};

export default CourseDescription;

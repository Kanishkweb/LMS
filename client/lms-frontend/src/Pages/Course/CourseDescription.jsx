import { useEffect } from "react";
import {
  FiArrowLeft,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiCpu,
  FiEdit3,
  FiPlayCircle,
  FiTag,
  FiUnlock,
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
  const freePreviewCount = state?.freePreviewCount ?? 0;
  const coursePrice = state?.price ?? 299;
  const hasValidThumbnail =
    state?.thumbnail?.secure_url && state.thumbnail.secure_url !== "Dummy";
  const hasPurchasedThisCourse = (data?.purchasedCourses || []).some(
    (id) => String(id?._id || id) === String(state._id)
  );
  const canWatch =
    isLoggedIn &&
    (role === "ADMIN" ||
      data?.subscription?.status === "active" ||
      hasPurchasedThisCourse);

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Courses
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left: Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6FF3D]/30 bg-[#C6FF3D]/10 px-3 py-1 text-xs font-semibold text-lime-700 dark:text-[#C6FF3D]">
                  <FiTag className="h-3.5 w-3.5" />
                  {state?.category || "Course"}
                </span>
                {freePreviewCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <FiUnlock className="h-3.5 w-3.5" />
                    {freePreviewCount} Free Preview{" "}
                    {freePreviewCount === 1 ? "Lesson" : "Lessons"}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white leading-tight">
                {state?.title}
              </h1>

              <div className="flex flex-wrap items-center gap-5 text-sm text-zinc-600 dark:text-zinc-400">
                <span className="inline-flex items-center gap-2">
                  <FiUser className="h-4 w-4 text-lime-700 dark:text-[#C6FF3D]" />
                  Instructor:{" "}
                  <strong className="text-zinc-950 dark:text-zinc-200 capitalize">
                    {state?.createdBy}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-2">
                  <FiPlayCircle className="h-4 w-4 text-lime-700 dark:text-[#C6FF3D]" />
                  <strong className="text-zinc-950 dark:text-zinc-200">
                    {lectureCount}
                  </strong>{" "}
                  {lectureCount === 1 ? "lecture" : "lectures"}
                </span>
              </div>
            </div>

            <div className="surface-card p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                About this course
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                {state?.description}
              </p>
            </div>

            <div className="surface-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                Retention &amp; Proof-of-Work Features
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-zinc-600 dark:text-zinc-300">
                <li className="flex items-center gap-2.5">
                  <FiCpu className="h-4 w-4 text-lime-700 dark:text-[#C6FF3D] shrink-0" />
                  <span>Timestamp-aware AI Tutor &amp; Viva</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiCheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Adaptive quizzes &amp; gated checkpoints</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiAward className="h-4 w-4 text-lime-700 dark:text-[#C6FF3D] shrink-0" />
                  <span>Publicly verifiable skill certificate</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiPlayCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Adaptive HLS stream + smart resume</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Action Card */}
          <div className="lg:col-span-5">
            <div className="surface-card overflow-hidden sticky top-24">
              <div className="aspect-video w-full bg-zinc-100 dark:bg-zinc-900">
                {hasValidThumbnail ? (
                  <img
                    className="h-full w-full object-cover"
                    src={state.thumbnail.secure_url}
                    alt={state?.title}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#C6FF3D]/15 via-zinc-900 to-emerald-500/15">
                    <FiBookOpen className="h-14 w-14 text-[#C6FF3D]" />
                  </div>
                )}
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {canWatch ? "Access Status" : "Flexible Buying"}
                    </p>
                    <p className="font-display text-2xl font-extrabold text-zinc-950 dark:text-white">
                      {canWatch ? "Unlocked" : `₹${coursePrice} or ₹499/yr`}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      canWatch
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]"
                    }`}
                  >
                    {canWatch ? "Full Access" : "Bundle Available"}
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
                ) : (
                  <div className="space-y-2.5">
                    {freePreviewCount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/course/displaylectures", {
                            state: { ...state },
                          })
                        }
                        className="btn-secondary-brand w-full py-3 border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                      >
                        <FiUnlock className="h-4 w-4" />
                        Watch Free Preview
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        isLoggedIn
                          ? navigate("/checkout", {
                              state: {
                                mode: "bundle",
                                courseId: state._id,
                                courseTitle: state.title,
                                coursePrice,
                              },
                            })
                          : navigate("/login", {
                              state: { from: { pathname: "/courses" } },
                            })
                      }
                      className="btn-brand w-full py-3.5 text-base"
                    >
                      {isLoggedIn
                        ? "Buy Course or Pro Bundle"
                        : "Sign In to Enroll"}
                    </button>
                  </div>
                )}

                {role === "ADMIN" && (
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-100 dark:border-white/[0.08]">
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

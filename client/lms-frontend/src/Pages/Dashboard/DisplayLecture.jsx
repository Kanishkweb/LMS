import { useEffect, useState } from "react";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiPlay,
  FiPlus,
  FiTrash2,
  FiVideo,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import ConfirmModal from "../../components/ConfirmModal";
import HomeLayout from "../../Layouts/HomeLayout";
import {
  deleteCourseLecture,
  getCourseLectures,
} from "../../Redux/Slices/LectureSlice";

function getCompletedStorageKey(courseId) {
  return `coursify_completed_${courseId}`;
}

function DisplayLecture() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { state } = useLocation();
  const { lectures, loading } = useSelector((state) => state.lecture);
  const { role } = useSelector((state) => state.auth);

  const [currentVideo, setCurrentVideo] = useState(0);
  const [lectureToDelete, setLectureToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [completedIds, setCompletedIds] = useState([]);

  useEffect(() => {
    if (!state?._id) {
      navigate("/courses", { replace: true });
      return;
    }
    dispatch(getCourseLectures(state._id));
    try {
      const saved = localStorage.getItem(getCompletedStorageKey(state._id));
      setCompletedIds(saved ? JSON.parse(saved) : []);
    } catch {
      setCompletedIds([]);
    }
  }, [state?._id, dispatch, navigate]);

  useEffect(() => {
    if (lectures?.length > 0 && currentVideo >= lectures.length) {
      setCurrentVideo(0);
    }
  }, [lectures, currentVideo]);

  const toggleCompleted = (lectureId) => {
    if (!state?._id || !lectureId) return;
    setCompletedIds((prev) => {
      const next = prev.includes(lectureId)
        ? prev.filter((id) => id !== lectureId)
        : [...prev, lectureId];
      try {
        localStorage.setItem(
          getCompletedStorageKey(state._id),
          JSON.stringify(next)
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  async function confirmDeleteLecture() {
    if (!lectureToDelete || !state?._id) return;
    setDeleting(true);
    await dispatch(
      deleteCourseLecture({
        courseId: state._id,
        lectureId: lectureToDelete._id,
      })
    );
    await dispatch(getCourseLectures(state._id));
    setDeleting(false);
    setLectureToDelete(null);
  }

  if (!state?._id) return null;

  const activeLecture = lectures?.[currentVideo];
  const progressPercent =
    lectures?.length > 0
      ? Math.round((completedIds.length / lectures.length) * 100)
      : 0;

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigate("/course/description", { state })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-amber-500"
            >
              <FiArrowLeft className="h-3.5 w-3.5" />
              Course Overview
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {state?.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {lectures?.length > 0 && (
              <div className="surface-card px-4 py-2 flex items-center gap-3">
                <div className="w-28 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {progressPercent}% complete
                </span>
              </div>
            )}

            {role === "ADMIN" && (
              <button
                type="button"
                onClick={() =>
                  navigate("/course/addlecture", { state: { ...state } })
                }
                className="btn-brand"
              >
                <FiPlus className="h-4 w-4" />
                Add Lecture
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 animate-pulse">
            <div className="lg:col-span-8 surface-card aspect-video bg-slate-200 dark:bg-slate-800" />
            <div className="lg:col-span-4 surface-card h-96 bg-slate-200 dark:bg-slate-800" />
          </div>
        ) : lectures && lectures.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Video Player Column */}
            <div className="lg:col-span-8 space-y-4">
              <div className="surface-card overflow-hidden bg-black border-slate-800">
                <video
                  key={activeLecture?._id || currentVideo}
                  src={activeLecture?.lecture?.secure_url}
                  className="aspect-video w-full bg-black"
                  controls
                  disablePictureInPicture
                  controlsList="nodownload"
                />
              </div>

              <div className="surface-card p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">
                      Lecture {currentVideo + 1} of {lectures.length}
                    </span>
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                      {activeLecture?.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCompleted(activeLecture?._id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                      completedIds.includes(activeLecture?._id)
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                        : "border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-500"
                    }`}
                  >
                    <FiCheckCircle className="h-4 w-4" />
                    {completedIds.includes(activeLecture?._id)
                      ? "Completed"
                      : "Mark Complete"}
                  </button>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeLecture?.description}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={currentVideo === 0}
                    onClick={() => setCurrentVideo((v) => Math.max(0, v - 1))}
                    className="btn-secondary-brand py-2 px-4 text-xs disabled:opacity-40"
                  >
                    <FiChevronLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={currentVideo >= lectures.length - 1}
                    onClick={() =>
                      setCurrentVideo((v) =>
                        Math.min(lectures.length - 1, v + 1)
                      )
                    }
                    className="btn-secondary-brand py-2 px-4 text-xs disabled:opacity-40"
                  >
                    Next
                    <FiChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Playlist Sidebar */}
            <aside className="lg:col-span-4 surface-card overflow-hidden">
              <div className="border-b border-slate-100 dark:border-slate-800 px-5 py-4 flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Course Curriculum
                </h3>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {lectures.length} lessons
                </span>
              </div>

              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[540px] overflow-y-auto">
                {lectures.map((lecture, idx) => {
                  const isActive = idx === currentVideo;
                  const isDone = completedIds.includes(lecture._id);

                  return (
                    <li
                      key={lecture._id}
                      className={`flex items-center justify-between gap-2 px-4 py-3.5 transition-colors ${
                        isActive
                          ? "bg-amber-500/10"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setCurrentVideo(idx)}
                        className="flex flex-1 items-start gap-3 text-left min-w-0"
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            isActive
                              ? "bg-amber-500 text-slate-950"
                              : isDone
                                ? "bg-emerald-500/15 text-emerald-500"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {isActive ? (
                            <FiPlay className="h-3 w-3" />
                          ) : isDone ? (
                            <FiCheckCircle className="h-3.5 w-3.5" />
                          ) : (
                            idx + 1
                          )}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold truncate ${
                              isActive
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-slate-800 dark:text-slate-200"
                            }`}
                          >
                            {lecture?.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {lecture?.description}
                          </p>
                        </div>
                      </button>

                      {role === "ADMIN" && (
                        <button
                          type="button"
                          onClick={() => setLectureToDelete(lecture)}
                          aria-label={`Delete ${lecture.title}`}
                          className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </aside>
          </div>
        ) : (
          <div className="surface-card p-12 text-center space-y-4">
            <FiVideo className="mx-auto h-10 w-10 text-amber-500" />
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                No lectures uploaded yet
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {role === "ADMIN"
                  ? "Upload the first video lecture to make this course ready for students."
                  : "The instructor hasn't uploaded lectures for this course yet. Check back soon!"}
              </p>
            </div>
            {role === "ADMIN" && (
              <button
                type="button"
                onClick={() =>
                  navigate("/course/addlecture", { state: { ...state } })
                }
                className="btn-brand"
              >
                <FiPlus className="h-4 w-4" />
                Add First Lecture
              </button>
            )}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(lectureToDelete)}
        title="Delete Lecture"
        message={`Are you sure you want to remove "${lectureToDelete?.title}"? This will permanently delete the video from storage.`}
        confirmLabel="Delete Lecture"
        loading={deleting}
        onConfirm={confirmDeleteLecture}
        onCancel={() => setLectureToDelete(null)}
      />
    </HomeLayout>
  );
}

export default DisplayLecture;

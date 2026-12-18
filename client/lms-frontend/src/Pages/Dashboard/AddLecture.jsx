import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiFilm, FiUploadCloud, FiX } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";
import { addCourseLecture } from "../../Redux/Slices/LectureSlice";

function AddLecture() {
  const courseDetails = useLocation().state;
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [userInput, setUserInput] = useState({
    id: courseDetails?._id,
    lecture: undefined,
    title: "",
    description: "",
    videoSrc: "",
  });

  useEffect(() => {
    if (!courseDetails?._id) {
      navigate("/courses", { replace: true });
    }
  }, [courseDetails, navigate]);

  function handleInputChange(e) {
    const { name, value } = e.target;
    setUserInput((prev) => ({ ...prev, [name]: value }));
  }

  function handleVideo(e) {
    const video = e.target.files?.[0];
    if (!video) return;
    const source = window.URL.createObjectURL(video);
    setUserInput((prev) => ({
      ...prev,
      lecture: video,
      videoSrc: source,
    }));
  }

  function clearVideo() {
    setUserInput((prev) => ({
      ...prev,
      lecture: undefined,
      videoSrc: "",
    }));
  }

  async function onFormSubmit(e) {
    e.preventDefault();
    if (
      !userInput.lecture ||
      !userInput.title.trim() ||
      !userInput.description.trim()
    ) {
      toast.error("Please fill in title, description, and select a video");
      return;
    }

    setSubmitting(true);
    const response = await dispatch(addCourseLecture(userInput));
    setSubmitting(false);

    if (response?.payload?.success) {
      navigate(-1);
    }
  }

  if (!courseDetails?._id) return null;

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-amber-500"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back
        </button>

        <form
          onSubmit={onFormSubmit}
          className="surface-card p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Add New Lecture
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Course:{" "}
              <strong className="text-slate-900 dark:text-white">
                {courseDetails.title}
              </strong>
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="title"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Lecture Title
            </label>
            <input
              id="title"
              type="text"
              name="title"
              placeholder="e.g. Introduction & Environment Setup"
              onChange={handleInputChange}
              className="input-field"
              value={userInput.title}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="description"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Lecture Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              placeholder="Summarize what students will learn in this lesson..."
              onChange={handleInputChange}
              className="input-field resize-none"
              value={userInput.description}
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Lecture Video (.mp4, max 50MB)
            </span>
            {userInput.videoSrc ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black">
                <video
                  muted
                  src={userInput.videoSrc}
                  controls
                  controlsList="nodownload nofullscreen"
                  disablePictureInPicture
                  className="aspect-video w-full"
                />
                <div className="flex items-center justify-between bg-slate-900 px-4 py-2 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-2 truncate">
                    <FiFilm className="h-4 w-4 text-amber-400 shrink-0" />
                    {userInput.lecture?.name}
                  </span>
                  <button
                    type="button"
                    onClick={clearVideo}
                    className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    <FiX className="h-4 w-4" />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="lecture"
                className="flex h-44 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 hover:border-amber-500 hover:text-amber-500 transition-colors"
              >
                <FiUploadCloud className="h-9 w-9" />
                <span className="text-sm font-semibold">
                  Click to choose a video file
                </span>
                <span className="text-xs">MP4 video recommended</span>
                <input
                  type="file"
                  className="hidden"
                  id="lecture"
                  name="lecture"
                  onChange={handleVideo}
                  accept="video/mp4,video/x-mp4,video/*"
                />
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-brand w-full py-3"
          >
            {submitting ? "Uploading Lecture..." : "Upload & Publish Lecture"}
          </button>
        </form>
      </div>
    </HomeLayout>
  );
}

export default AddLecture;

import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
  FiArrowLeft,
  FiCpu,
  FiFilm,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";

import axiosInstance from "../../Helpers/axiosInstance";
import HomeLayout from "../../Layouts/HomeLayout";

function AddLecture() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const courseDetails = useLocation().state;

  const [userInput, setUserInput] = useState({
    id: courseDetails?._id || "",
    lecture: undefined,
    title: "",
    description: "",
    videoSrc: "",
    isFreePreview: false,
    gateType: "quiz",
    runAiPipeline: true,
  });

  useEffect(() => {
    if (!courseDetails?._id) {
      navigate("/courses", { replace: true });
    }
  }, [courseDetails, navigate]);

  function handleInputChange(e) {
    const { name, value, type, checked } = e.target;
    setUserInput((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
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

    const formData = new FormData();
    formData.append("lecture", userInput.lecture);
    formData.append("title", userInput.title.trim());
    formData.append("description", userInput.description.trim());
    formData.append("isFreePreview", String(userInput.isFreePreview));
    formData.append("gateType", userInput.gateType);
    formData.append("runAiPipeline", String(userInput.runAiPipeline));

    setSubmitting(true);
    try {
      const promise = axiosInstance.post(`/courses/${userInput.id}`, formData);
      toast.promise(promise, {
        loading: "Uploading HLS video & running AI pipeline...",
        success: (res) =>
          res?.data?.message || "Lecture uploaded with AI chapters & quiz!",
        error: (err) =>
          err?.response?.data?.message || "Failed to add lecture",
      });
      const res = await promise;
      if (res?.data?.success) {
        navigate(-1);
      }
    } catch {
      // handled by toast.promise
    } finally {
      setSubmitting(false);
    }
  }

  if (!courseDetails?._id) return null;

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-lime-700 dark:hover:text-[#C6FF3D]"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back
        </button>

        <form
          onSubmit={onFormSubmit}
          className="surface-card p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              Add New Lecture
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Course:{" "}
              <strong className="text-zinc-950 dark:text-white">
                {courseDetails.title}
              </strong>
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="title"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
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
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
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

          {/* Progression Gate + Free Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="gateType"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Progression Checkpoint
              </label>
              <select
                id="gateType"
                name="gateType"
                value={userInput.gateType}
                onChange={handleInputChange}
                className="input-field"
              >
                <option value="quiz">Pass Adaptive Quiz (70%+)</option>
                <option value="project">Submit Mini-Project URL</option>
                <option value="quiz_and_project">Quiz + Mini-Project</option>
                <option value="none">No Gate (Open Progression)</option>
              </select>
            </div>

            <div className="flex flex-col justify-end space-y-2 pb-1">
              <label className="flex items-center gap-2.5 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  name="isFreePreview"
                  checked={userInput.isFreePreview}
                  onChange={handleInputChange}
                  className="accent-lime-500 h-4 w-4"
                />
                <span>Make Free Preview Lesson</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  name="runAiPipeline"
                  checked={userInput.runAiPipeline}
                  onChange={handleInputChange}
                  className="accent-lime-500 h-4 w-4"
                />
                <span className="inline-flex items-center gap-1">
                  <FiCpu className="h-3.5 w-3.5 text-lime-700 dark:text-[#C6FF3D]" />
                  Run Upload-Once AI Pipeline
                </span>
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Lecture Video (.mp4, auto-transcoded to HLS)
            </span>
            {userInput.videoSrc ? (
              <div className="relative rounded-xl overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-black">
                <video
                  muted
                  src={userInput.videoSrc}
                  controls
                  controlsList="nodownload nofullscreen"
                  disablePictureInPicture
                  className="aspect-video w-full"
                />
                <div className="flex items-center justify-between bg-zinc-900 px-4 py-2 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-2 truncate">
                    <FiFilm className="h-4 w-4 text-[#C6FF3D] shrink-0" />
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
                className="flex h-44 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 dark:border-white/[0.12] bg-[#F5F4EF] dark:bg-zinc-900/50 text-zinc-500 dark:text-zinc-400 hover:border-[#C6FF3D] hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
              >
                <FiUploadCloud className="h-9 w-9" />
                <span className="text-sm font-semibold">
                  Click to choose a video file
                </span>
                <span className="text-xs">
                  Generates HLS stream, chapters, VTT captions, notes &amp; quiz
                </span>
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
            {submitting
              ? "Uploading & Generating AI Assets..."
              : "Upload & Publish Lecture"}
          </button>
        </form>
      </div>
    </HomeLayout>
  );
}

export default AddLecture;

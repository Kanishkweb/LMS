import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiImage, FiPlusCircle } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";
import { createNewCourse } from "../../Redux/Slices/CourseSlice";

const CreateCourse = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [userInput, setUserInput] = useState({
    title: "",
    category: "",
    createdBy: "",
    price: 299,
    description: "",
    thumbnail: null,
    previewImage: "",
  });

  function handleImageUpload(e) {
    const uploadedImage = e.target.files?.[0];
    if (!uploadedImage) return;

    const fileReader = new FileReader();
    fileReader.readAsDataURL(uploadedImage);
    fileReader.addEventListener("load", function () {
      setUserInput((prev) => ({
        ...prev,
        previewImage: this.result,
        thumbnail: uploadedImage,
      }));
    });
  }

  function handleUserInput(e) {
    const { name, value } = e.target;
    setUserInput((prev) => ({ ...prev, [name]: value }));
  }

  async function onFormSubmit(e) {
    e.preventDefault();

    if (
      !userInput.title.trim() ||
      !userInput.description.trim() ||
      !userInput.category.trim() ||
      !userInput.createdBy.trim() ||
      !userInput.thumbnail
    ) {
      toast.error("All fields including a thumbnail are required");
      return;
    }

    if (userInput.title.trim().length < 8) {
      toast.error("Course title must be at least 8 characters");
      return;
    }

    if (userInput.description.trim().length < 8) {
      toast.error("Course description must be at least 8 characters");
      return;
    }

    setSubmitting(true);
    const response = await dispatch(createNewCourse(userInput));
    setSubmitting(false);

    if (response?.payload?.success) {
      navigate("/courses");
    }
  }

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-lime-700 dark:hover:text-[#C6FF3D]"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Admin Dashboard
        </Link>

        <form
          onSubmit={onFormSubmit}
          className="surface-card p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              Create New Course
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Publish a new course to the catalog. You can upload video lectures
              immediately afterward.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Thumbnail + Title */}
            <div className="space-y-5">
              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Course Thumbnail
                </span>
                <label
                  htmlFor="image_uploads"
                  className="group relative flex aspect-video w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 dark:border-white/[0.12] bg-[#F5F4EF] dark:bg-zinc-900/50 hover:border-[#C6FF3D] transition-colors"
                >
                  {userInput.previewImage ? (
                    <img
                      className="h-full w-full object-cover"
                      src={userInput.previewImage}
                      alt="Course thumbnail preview"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 p-4 text-center text-zinc-500 dark:text-zinc-400 group-hover:text-lime-700 dark:group-hover:text-[#C6FF3D]">
                      <FiImage className="h-8 w-8" />
                      <span className="text-xs font-semibold">
                        Click to upload thumbnail (.jpg, .png, .webp)
                      </span>
                    </div>
                  )}
                </label>
                <input
                  className="hidden"
                  type="file"
                  id="image_uploads"
                  accept=".jpg, .jpeg, .png, .webp"
                  name="image_uploads"
                  onChange={handleImageUpload}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  htmlFor="title"
                >
                  Course Title
                </label>
                <input
                  required
                  type="text"
                  name="title"
                  id="title"
                  placeholder="e.g. Full-Stack Web Architecture"
                  className="input-field"
                  value={userInput.title}
                  onChange={handleUserInput}
                />
              </div>
            </div>

            {/* Metadata + Description */}
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  htmlFor="createdBy"
                >
                  Instructor Name
                </label>
                <input
                  required
                  type="text"
                  name="createdBy"
                  id="createdBy"
                  placeholder="e.g. Kanishk Shakya"
                  className="input-field"
                  value={userInput.createdBy}
                  onChange={handleUserInput}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  htmlFor="category"
                >
                  Category
                </label>
                <input
                  required
                  type="text"
                  name="category"
                  id="category"
                  list="course-categories"
                  placeholder="e.g. Web Development"
                  className="input-field"
                  value={userInput.category}
                  onChange={handleUserInput}
                />
                <datalist id="course-categories">
                  <option value="Web Development" />
                  <option value="Data Structures & Algorithms" />
                  <option value="System Design" />
                  <option value="UI/UX Design" />
                  <option value="Machine Learning" />
                </datalist>
              </div>

              <div className="space-y-1.5">
                <label
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  htmlFor="price"
                >
                  Single-Course Price (₹)
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  name="price"
                  id="price"
                  className="input-field"
                  value={userInput.price}
                  onChange={handleUserInput}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                  htmlFor="description"
                >
                  Course Description
                </label>
                <textarea
                  required
                  name="description"
                  id="description"
                  rows={5}
                  placeholder="Describe what learners will build and master..."
                  className="input-field resize-none"
                  value={userInput.description}
                  onChange={handleUserInput}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-zinc-100 dark:border-white/[0.08]">
            <Link to="/admin/dashboard" className="btn-secondary-brand">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="btn-brand px-7"
            >
              <FiPlusCircle className="h-4 w-4" />
              {submitting ? "Creating..." : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </HomeLayout>
  );
};

export default CreateCourse;

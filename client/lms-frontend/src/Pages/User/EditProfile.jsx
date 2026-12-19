import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiArrowLeft, FiCamera, FiSave, FiUser } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";
import { getUserData, updateProfile } from "../../Redux/Slices/authSlice";

const EditProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state?.auth?.data);

  const [submitting, setSubmitting] = useState(false);
  const [previewImage, setImagePreview] = useState(
    user?.avatar?.secure_url || ""
  );
  const [data, setData] = useState({
    fullName: user?.fullName || "",
    avatar: null,
  });

  const getImage = (event) => {
    const uploadedImage = event.target.files?.[0];
    if (!uploadedImage) return;

    setData((prev) => ({ ...prev, avatar: uploadedImage }));
    const fileReader = new FileReader();
    fileReader.readAsDataURL(uploadedImage);
    fileReader.addEventListener("load", function () {
      setImagePreview(this.result);
    });
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (!data.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    if (data.fullName.trim().length < 3) {
      toast.error("Full name must be at least 3 characters");
      return;
    }

    const formData = new FormData();
    formData.append("fullName", data.fullName.trim());
    if (data.avatar) {
      formData.append("avatar", data.avatar);
    }

    setSubmitting(true);
    const res = await dispatch(updateProfile([user?._id, formData]));
    if (res?.payload?.success) {
      await dispatch(getUserData());
      navigate("/user/profile");
    }
    setSubmitting(false);
  };

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 space-y-6">
        <Link
          to="/user/profile"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-lime-700 dark:hover:text-[#C6FF3D]"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Profile
        </Link>

        <form
          onSubmit={handleFormSubmit}
          className="surface-card p-6 sm:p-8 space-y-6"
        >
          <div className="text-center space-y-1">
            <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              Edit Profile
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Update your display name or profile photo
            </p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <label
              className="group relative cursor-pointer"
              htmlFor="image_uploads"
            >
              {previewImage ? (
                <img
                  className="h-28 w-28 rounded-full object-cover ring-2 ring-[#C6FF3D]/70"
                  src={previewImage}
                  alt="Profile preview"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-400">
                  <FiUser className="h-10 w-10" />
                </div>
              )}
              <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-[#C6FF3D] text-[#070709] shadow-md">
                <FiCamera className="h-4 w-4" />
              </span>
            </label>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Click photo to replace
            </span>
            <input
              onChange={getImage}
              className="hidden"
              type="file"
              id="image_uploads"
              name="image_uploads"
              accept=".jpg, .jpeg, .png, .webp"
            />
          </div>

          <div className="space-y-1.5">
            <label
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              htmlFor="fullName"
            >
              Full Name
            </label>
            <input
              required
              type="text"
              name="fullName"
              id="fullName"
              placeholder="Enter your full name"
              className="input-field"
              value={data.fullName}
              onChange={(e) =>
                setData((prev) => ({ ...prev, fullName: e.target.value }))
              }
            />
          </div>

          <button
            className="btn-brand w-full py-3"
            disabled={submitting}
            type="submit"
          >
            <FiSave className="h-4 w-4" />
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </HomeLayout>
  );
};

export default EditProfile;

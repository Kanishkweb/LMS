import { FiArrowLeft, FiCompass } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import HomeLayout from "../Layouts/HomeLayout";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <HomeLayout>
      <div className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="surface-card max-w-md w-full p-8 text-center space-y-5">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
            <FiCompass className="h-7 w-7" />
          </span>
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-lime-700 dark:text-[#C6FF3D]">
              Error 404
            </p>
            <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              Page Not Found
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              The page you are looking for doesn&apos;t exist or has been moved.
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary-brand"
            >
              <FiArrowLeft className="h-4 w-4" />
              Go Back
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="btn-brand"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </HomeLayout>
  );
};

export default NotFound;

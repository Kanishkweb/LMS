import { FiArrowLeft, FiShieldOff } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import HomeLayout from "../Layouts/HomeLayout";

const Denied = () => {
  const navigate = useNavigate();

  return (
    <HomeLayout>
      <div className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="surface-card max-w-md w-full p-8 text-center space-y-5">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
            <FiShieldOff className="h-7 w-7" />
          </span>
          <div className="space-y-1.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-rose-500">
              Error 403
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Access Denied
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              You don&apos;t have permission to view this page. Contact an
              administrator if you think this is a mistake.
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
              Go Home
            </button>
          </div>
        </div>
      </div>
    </HomeLayout>
  );
};

export default Denied;

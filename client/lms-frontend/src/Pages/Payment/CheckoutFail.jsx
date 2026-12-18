import { FiRefreshCw, FiXCircle } from "react-icons/fi";
import { Link } from "react-router-dom";

import HomeLayout from "../../Layouts/HomeLayout";

const CheckoutFail = () => {
  return (
    <HomeLayout>
      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="surface-card max-w-md w-full overflow-hidden text-center">
          <div className="bg-rose-500 px-6 py-5 text-white">
            <h1 className="font-display text-2xl font-extrabold">
              Payment Failed
            </h1>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/15 text-rose-500">
              <FiXCircle className="h-9 w-9" />
            </span>

            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Oops! Something went wrong
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                We couldn&apos;t complete your payment. Please try again—it may
                have been a temporary gateway issue.
              </p>
            </div>

            <Link to="/checkout" className="btn-brand w-full py-3">
              <FiRefreshCw className="h-4 w-4" />
              Retry Payment
            </Link>
          </div>
        </div>
      </div>
    </HomeLayout>
  );
};

export default CheckoutFail;

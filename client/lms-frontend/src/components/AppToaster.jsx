import { resolveValue, toast, Toaster } from "react-hot-toast";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiInfo,
  FiLoader,
  FiX,
} from "react-icons/fi";

const VARIANT_STYLES = {
  success: {
    border: "border-[#C6FF3D]/35 dark:border-[#C6FF3D]/30",
    iconWrap: "bg-[#C6FF3D]/20 text-lime-800 dark:text-[#C6FF3D]",
    Icon: FiCheckCircle,
  },
  error: {
    border: "border-rose-500/35 dark:border-rose-500/30",
    iconWrap: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
    Icon: FiAlertCircle,
  },
  loading: {
    border: "border-zinc-300 dark:border-white/15",
    iconWrap: "bg-zinc-200/80 dark:bg-white/10 text-zinc-700 dark:text-[#C6FF3D]",
    Icon: FiLoader,
  },
  blank: {
    border: "border-zinc-300 dark:border-white/15",
    iconWrap: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    Icon: FiInfo,
  },
};

const AppToaster = () => {
  return (
    <Toaster
      position="bottom-center"
      gutter={10}
      containerStyle={{
        bottom: 24,
        left: 16,
        right: 16,
      }}
      toastOptions={{
        duration: 3500,
      }}
    >
      {(t) => {
        const variant = VARIANT_STYLES[t.type] || VARIANT_STYLES.blank;
        const { Icon } = variant;
        const isLoading = t.type === "loading";

        return (
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-auto flex items-center gap-3 w-full max-w-md rounded-2xl border ${variant.border} bg-white/95 dark:bg-[#0D0D12]/95 px-4 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-300 ease-out ${
              t.visible
                ? "translate-y-0 opacity-100 scale-100"
                : "translate-y-4 opacity-0 scale-95"
            }`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${variant.iconWrap}`}
            >
              <Icon
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </span>

            <p className="flex-1 text-xs sm:text-sm leading-snug break-words">
              {resolveValue(t.message, t)}
            </p>

            {!isLoading && (
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => toast.dismiss(t.id)}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-white transition-colors"
              >
                <FiX className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        );
      }}
    </Toaster>
  );
};

export default AppToaster;

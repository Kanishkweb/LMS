import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const CarouselSlide = ({
  image,
  title,
  role,
  description,
  onPrev,
  onNext,
  currentIndex,
  totalSlides,
  onSelect,
}) => {
  return (
    <div className="surface-card relative overflow-hidden p-8 sm:p-12">
      <div className="flex flex-col items-center text-center gap-6 max-w-2xl mx-auto">
        <div className="relative">
          <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-500 to-indigo-500 opacity-60 blur-sm" />
          <img
            className="relative h-28 w-28 sm:h-32 sm:w-32 rounded-full object-cover border-2 border-white dark:border-slate-900"
            src={image}
            alt={title}
          />
        </div>

        <blockquote className="text-lg sm:text-xl font-medium text-zinc-700 dark:text-zinc-200 leading-relaxed">
          &ldquo;{description}&rdquo;
        </blockquote>

        <div>
          <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
            {title}
          </h3>
          {role && (
            <p className="text-xs font-medium uppercase tracking-wider text-lime-700 dark:text-[#C6FF3D] mt-1">
              {role}
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous quote"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 dark:border-white/[0.12] hover:border-[#C6FF3D] hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
          >
            <FiChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => onSelect(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === currentIndex
                    ? "w-7 bg-[#C6FF3D]"
                    : "w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next quote"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 dark:border-white/[0.12] hover:border-[#C6FF3D] hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
          >
            <FiChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CarouselSlide;

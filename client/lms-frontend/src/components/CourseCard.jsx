import { FiArrowUpRight, FiBookOpen, FiPlayCircle, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const CourseCard = ({ data }) => {
  const navigate = useNavigate();
  const lectureCount =
    data?.numberOfLectures ?? data?.numberofLecture ?? data?.numberoflectures ?? 0;
  const hasValidThumbnail =
    data?.thumbnail?.secure_url && data.thumbnail.secure_url !== "Dummy";

  return (
    <article
      onClick={() => navigate("/course/description", { state: { ...data } })}
      className="surface-card group cursor-pointer overflow-hidden flex flex-col hover:border-amber-500/50 hover:shadow-glow transition-all duration-300"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
        {hasValidThumbnail ? (
          <img
            src={data.thumbnail.secure_url}
            alt={data?.title || "Course thumbnail"}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-500/20 via-slate-800 to-indigo-500/20">
            <FiBookOpen className="h-12 w-12 text-amber-400/80" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

        {/* Badges */}
        <span className="absolute top-3 left-3 inline-flex items-center rounded-lg bg-slate-950/75 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-amber-400 border border-white/10">
          {data?.category || "General"}
        </span>
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/75 backdrop-blur-md px-2.5 py-1 text-xs font-medium text-slate-100 border border-white/10">
          <FiPlayCircle className="h-3.5 w-3.5 text-amber-400" />
          {lectureCount} {lectureCount === 1 ? "lecture" : "lectures"}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-2">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-amber-500 transition-colors">
            {data?.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {data?.description}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <FiUser className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate capitalize">
              {data?.createdBy}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 group-hover:translate-x-0.5 transition-transform">
            Explore
            <FiArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
};

export default CourseCard;

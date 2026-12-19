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
      className="surface-card group cursor-pointer overflow-hidden flex flex-col hover:border-[#C6FF3D]/50 hover:shadow-glow transition-all duration-300"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        {hasValidThumbnail ? (
          <img
            src={data.thumbnail.secure_url}
            alt={data?.title || "Course thumbnail"}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#C6FF3D]/15 via-zinc-900 to-emerald-500/15">
            <FiBookOpen className="h-12 w-12 text-[#C6FF3D]/80" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-transparent to-transparent" />

        {/* Badges */}
        <span className="absolute top-3 left-3 inline-flex items-center rounded-lg bg-zinc-950/75 backdrop-blur-md px-2.5 py-1 text-xs font-semibold text-[#C6FF3D] border border-white/10">
          {data?.category || "General"}
        </span>
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-zinc-950/75 backdrop-blur-md px-2.5 py-1 text-xs font-medium text-zinc-100 border border-white/10">
          <FiPlayCircle className="h-3.5 w-3.5 text-[#C6FF3D]" />
          {lectureCount} {lectureCount === 1 ? "lecture" : "lectures"}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
        <div className="space-y-2">
          <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white line-clamp-2 group-hover:text-lime-700 dark:group-hover:text-[#C6FF3D] transition-colors">
            {data?.title}
          </h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {data?.description}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-white/[0.08]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
              <FiUser className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate capitalize">
              {data?.createdBy}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-700 dark:text-[#C6FF3D] group-hover:translate-x-0.5 transition-transform">
            Explore
            <FiArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
};

export default CourseCard;

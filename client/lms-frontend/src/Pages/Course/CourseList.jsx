import { useEffect, useMemo, useState } from "react";
import {
  FiBookOpen,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import CourseCard from "../../components/CourseCard";
import HomeLayout from "../../Layouts/HomeLayout";
import { getAllCourses } from "../../Redux/Slices/CourseSlice";

const CourseList = () => {
  const dispatch = useDispatch();
  const { courseData, loading, error } = useSelector((state) => state.course);
  const { role } = useSelector((state) => state.auth);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    dispatch(getAllCourses());
  }, [dispatch]);

  const categories = useMemo(() => {
    const unique = new Set(
      (courseData || [])
        .map((c) => c?.category?.trim())
        .filter(Boolean)
    );
    return ["All", ...Array.from(unique)];
  }, [courseData]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = (courseData || []).filter((course) => {
      const matchesCategory =
        selectedCategory === "All" ||
        course?.category?.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        course?.title?.toLowerCase().includes(q) ||
        course?.description?.toLowerCase().includes(q) ||
        course?.createdBy?.toLowerCase().includes(q) ||
        course?.category?.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "lectures") {
        const countA = a?.numberOfLectures ?? a?.numberofLecture ?? 0;
        const countB = b?.numberOfLectures ?? b?.numberofLecture ?? 0;
        return countB - countA;
      }
      if (sortBy === "title") {
        return (a?.title || "").localeCompare(b?.title || "");
      }
      return new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0);
    });
  }, [courseData, searchQuery, selectedCategory, sortBy]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSortBy("newest");
  };

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center rounded-full border border-[#C6FF3D]/30 bg-[#C6FF3D]/10 px-3 py-1 text-xs font-semibold text-lime-700 dark:text-[#C6FF3D]">
              Course Catalog
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white">
              Explore courses by{" "}
              <span className="text-lime-700 dark:text-[#C6FF3D]">industry experts</span>
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              Filter by topic or instructor to find your next learning track.
            </p>
          </div>

          {role === "ADMIN" && (
            <Link to="/course/create" className="btn-brand shrink-0">
              <FiPlus className="h-4 w-4" />
              Create Course
            </Link>
          )}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="surface-card p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses by title, topic, or instructor..."
                className="input-field pl-10 pr-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                  <FiX className="h-4 w-4" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort courses"
              className="input-field sm:w-48"
            >
              <option value="newest">Newest First</option>
              <option value="lectures">Most Lectures</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>

          {/* Category Pills + Integrated Track Count Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {categories.length > 1 &&
                categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      selectedCategory === cat
                        ? "bg-[#C6FF3D] text-[#070709] shadow-glow-sm"
                        : "bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-300 border border-transparent dark:border-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.1]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
            </div>

            {!loading && !error && (
              <div className="flex items-center gap-2 ml-auto">
                {(searchQuery || selectedCategory !== "All") && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-full border border-zinc-300 dark:border-white/15 px-3 py-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:border-[#C6FF3D] hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
                  >
                    Clear filters
                  </button>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 dark:bg-white/[0.07] border border-zinc-800 dark:border-white/10 px-3 py-1 text-xs font-mono font-semibold text-[#C6FF3D]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF3D]" />
                  {filteredCourses.length}{" "}
                  {filteredCourses.length === 1 ? "TRACK" : "TRACKS"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Content Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="surface-card overflow-hidden animate-pulse">
                <div className="aspect-video bg-slate-200 dark:bg-zinc-800" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-zinc-800" />
                  <div className="h-4 w-full rounded bg-slate-200 dark:bg-zinc-800" />
                  <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="surface-card p-12 text-center space-y-4">
            <FiBookOpen className="mx-auto h-10 w-10 text-rose-500" />
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                Unable to load courses
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {error}. Make sure the backend server is running.
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(getAllCourses())}
              className="btn-brand"
            >
              <FiRefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="surface-card p-12 text-center space-y-4">
            <FiBookOpen className="mx-auto h-10 w-10 text-lime-700 dark:text-[#C6FF3D]" />
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                No matching courses found
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {courseData?.length === 0
                  ? "No courses have been published yet."
                  : "Try adjusting your search keywords or category filter."}
              </p>
            </div>
            {(searchQuery || selectedCategory !== "All") && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-secondary-brand"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <CourseCard key={course._id} data={course} />
            ))}
          </div>
        )}
      </div>
    </HomeLayout>
  );
};

export default CourseList;

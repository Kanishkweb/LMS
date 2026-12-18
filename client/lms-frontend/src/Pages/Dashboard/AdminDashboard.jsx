import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from "chart.js";
import { useEffect, useMemo, useState } from "react";
import { Bar, Pie } from "react-chartjs-2";
import {
  FiBook,
  FiEdit2,
  FiPlayCircle,
  FiPlus,
  FiSearch,
  FiShield,
  FiTrash2,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import { GiMoneyStack } from "react-icons/gi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import ConfirmModal from "../../components/ConfirmModal";
import { useTheme } from "../../context/useTheme";
import HomeLayout from "../../Layouts/HomeLayout";
import { deleteCourse, getAllCourses } from "../../Redux/Slices/CourseSlice";
import { getPaymentRecord } from "../../Redux/Slices/RazorpaySlice";
import { getStatsData } from "../../Redux/Slices/StatsSlice";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  Title,
  Tooltip
);

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme } = useTheme();

  const { allUserCount, subscribedUsersCount } = useSelector(
    (state) => state.stat
  );
  const { allPayments, monthlySalesRecord } = useSelector(
    (state) => state.razorpay
  );
  const myCourses = useSelector((state) => state?.course?.courseData || []);

  const [courseSearch, setCourseSearch] = useState("");
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    dispatch(getAllCourses());
    dispatch(getStatsData());
    dispatch(getPaymentRecord());
  }, [dispatch]);

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    if (!q) return myCourses;
    return myCourses.filter(
      (c) =>
        c?.title?.toLowerCase().includes(q) ||
        c?.category?.toLowerCase().includes(q) ||
        c?.createdBy?.toLowerCase().includes(q)
    );
  }, [myCourses, courseSearch]);

  const chartTextColor = theme === "dark" ? "#cbd5e1" : "#334155";
  const gridColor =
    theme === "dark" ? "rgba(148, 163, 184, 0.1)" : "rgba(15, 23, 42, 0.08)";

  const userData = {
    labels: ["Registered Users", "Subscribed Users"],
    datasets: [
      {
        label: "Users",
        data: [allUserCount || 0, subscribedUsersCount || 0],
        backgroundColor: ["rgba(245, 158, 11, 0.85)", "rgba(16, 185, 129, 0.85)"],
        borderColor: ["#f59e0b", "#10b981"],
        borderWidth: 1,
      },
    ],
  };

  const salesData = {
    labels: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    datasets: [
      {
        label: "Subscriptions / Month",
        data:
          monthlySalesRecord?.length === 12
            ? monthlySalesRecord
            : Array(12).fill(0),
        backgroundColor: "rgba(245, 158, 11, 0.8)",
        borderRadius: 6,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: chartTextColor, padding: 16 },
      },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: chartTextColor },
      },
    },
    scales: {
      x: {
        ticks: { color: chartTextColor },
        grid: { display: false },
      },
      y: {
        ticks: { color: chartTextColor, precision: 0 },
        grid: { color: gridColor },
      },
    },
  };

  async function confirmCourseDelete() {
    if (!courseToDelete?._id) return;
    setDeleting(true);
    const res = await dispatch(deleteCourse(courseToDelete._id));
    if (res?.payload?.success) {
      await dispatch(getAllCourses());
    }
    setDeleting(false);
    setCourseToDelete(null);
  }

  const subscriptionCount = allPayments?.count ?? 0;
  const totalRevenue = subscriptionCount * 499;

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">
              Admin Workspace
            </span>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              Platform Overview
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/admin/role")}
              className="btn-secondary-brand"
            >
              <FiShield className="h-4 w-4 text-amber-500" />
              Promote User to Admin
            </button>
            <button
              type="button"
              onClick={() => navigate("/course/create")}
              className="btn-brand"
            >
              <FiPlus className="h-4 w-4" />
              Create Course
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Registered Users
              </p>
              <p className="font-display text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {allUserCount}
              </p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              <FiUsers className="h-6 w-6" />
            </span>
          </div>

          <div className="surface-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Active Subscribers
              </p>
              <p className="font-display text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {subscribedUsersCount}
              </p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
              <FiTrendingUp className="h-6 w-6" />
            </span>
          </div>

          <div className="surface-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Published Courses
              </p>
              <p className="font-display text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {myCourses.length}
              </p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-500">
              <FiBook className="h-6 w-6" />
            </span>
          </div>

          <div className="surface-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Est. Revenue
              </p>
              <p className="font-display text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                ₹{totalRevenue.toLocaleString("en-IN")}
              </p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
              <GiMoneyStack className="h-7 w-7" />
            </span>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 surface-card p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              User Conversion
            </h2>
            <div className="h-72">
              <Pie data={userData} options={pieOptions} />
            </div>
          </div>

          <div className="lg:col-span-7 surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Monthly Subscriptions
              </h2>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total count: {subscriptionCount}
              </span>
            </div>
            <div className="h-72">
              <Bar data={salesData} options={barOptions} />
            </div>
          </div>
        </div>

        {/* Courses Table */}
        <div className="surface-card overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 p-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Courses Management
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Manage lectures, edit details, or remove courses
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                placeholder="Filter courses..."
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-[#0b101b] text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3.5">#</th>
                  <th className="px-6 py-3.5">Course</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Instructor</th>
                  <th className="px-6 py-3.5 text-center">Lectures</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredCourses.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-slate-500 dark:text-slate-400"
                    >
                      No courses found.
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map((course, idx) => {
                    const lectureCount =
                      course?.numberOfLectures ?? course?.numberofLecture ?? 0;

                    return (
                      <tr
                        key={course._id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono text-xs">
                          {idx + 1}
                        </td>
                        <td className="px-6 py-4 max-w-xs">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">
                            {course?.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {course?.description}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex rounded-lg bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                            {course?.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-700 dark:text-slate-300 capitalize">
                          {course?.createdBy}
                        </td>
                        <td className="px-6 py-4 text-center font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {lectureCount}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              title="Manage lectures"
                              onClick={() =>
                                navigate("/course/displaylectures", {
                                  state: { ...course },
                                })
                              }
                              className="rounded-lg bg-emerald-500/15 p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors"
                            >
                              <FiPlayCircle className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title="Edit course"
                              onClick={() =>
                                navigate("/course/updateCourse", {
                                  state: { ...course },
                                })
                              }
                              className="rounded-lg bg-sky-500/15 p-2 text-sky-600 dark:text-sky-400 hover:bg-sky-500 hover:text-white transition-colors"
                            >
                              <FiEdit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title="Delete course"
                              onClick={() => setCourseToDelete(course)}
                              className="rounded-lg bg-rose-500/15 p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
                            >
                              <FiTrash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(courseToDelete)}
        title="Delete Course"
        message={`Are you sure you want to permanently delete "${courseToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Course"
        loading={deleting}
        onConfirm={confirmCourseDelete}
        onCancel={() => setCourseToDelete(null)}
      />
    </HomeLayout>
  );
};

export default AdminDashboard;

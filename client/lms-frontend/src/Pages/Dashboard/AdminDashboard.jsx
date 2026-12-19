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
import { toast } from "react-hot-toast";
import {
  FiActivity,
  FiBook,
  FiEdit2,
  FiMail,
  FiPlayCircle,
  FiPlus,
  FiSearch,
  FiShield,
  FiTag,
  FiTrash2,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import { GiMoneyStack } from "react-icons/gi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import ConfirmModal from "../../components/ConfirmModal";
import { useTheme } from "../../context/useTheme";
import axiosInstance from "../../Helpers/axiosInstance";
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

  // Drop-off analytics state
  const [selectedAnalyticsCourseId, setSelectedAnalyticsCourseId] = useState("");
  const [analyticsData, setAnalyticsData] = useState([]);

  // Coupon manager state
  const [coupons, setCoupons] = useState([]);
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discountPercent: 20,
    maxDiscount: 150,
  });
  const [nudging, setNudging] = useState(false);

  useEffect(() => {
    dispatch(getAllCourses());
    dispatch(getStatsData());
    dispatch(getPaymentRecord());
    axiosInstance
      .get("/payments/coupons")
      .then((res) => setCoupons(res.data?.coupons || []))
      .catch(() => {});
  }, [dispatch]);

  useEffect(() => {
    if (!selectedAnalyticsCourseId && myCourses.length > 0) {
      setSelectedAnalyticsCourseId(myCourses[0]._id);
    }
  }, [myCourses, selectedAnalyticsCourseId]);

  useEffect(() => {
    if (!selectedAnalyticsCourseId) return;
    axiosInstance
      .get(`/learning/analytics/${selectedAnalyticsCourseId}`)
      .then((res) => setAnalyticsData(res.data?.lectureBreakdown || []))
      .catch(() => setAnalyticsData([]));
  }, [selectedAnalyticsCourseId]);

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
        backgroundColor: ["rgba(198, 255, 61, 0.85)", "rgba(16, 185, 129, 0.85)"],
        borderColor: ["#C6FF3D", "#10b981"],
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
        backgroundColor: "rgba(198, 255, 61, 0.85)",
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
      legend: { labels: { color: chartTextColor } },
    },
    scales: {
      x: { ticks: { color: chartTextColor }, grid: { display: false } },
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

  async function handleCreateCoupon(e) {
    e.preventDefault();
    if (!newCoupon.code.trim()) {
      toast.error("Enter a coupon code");
      return;
    }
    try {
      const res = await axiosInstance.post("/payments/coupons", newCoupon);
      if (res.data?.coupon) {
        setCoupons((prev) => [res.data.coupon, ...prev]);
        setNewCoupon({ code: "", discountPercent: 20, maxDiscount: 150 });
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create coupon");
    }
  }

  async function handleDeleteCoupon(id) {
    try {
      await axiosInstance.delete(`/payments/coupons/${id}`);
      setCoupons((prev) => prev.filter((c) => c._id !== id));
      toast.success("Coupon deleted");
    } catch {
      toast.error("Failed to delete coupon");
    }
  }

  async function handleNudgeInactive() {
    setNudging(true);
    try {
      const res = await axiosInstance.post("/learning/nudge/inactive");
      toast.success(res.data?.message || "Nudge check completed");
    } catch {
      toast.error("Failed to trigger inactive learner nudges");
    } finally {
      setNudging(false);
    }
  }

  const subscriptionCount = allPayments?.count ?? 0;
  const totalRevenue = subscriptionCount * 499;

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-lime-700 dark:text-[#C6FF3D]">
              Creator &amp; Admin Workspace
            </span>
            <h1 className="font-display text-3xl font-extrabold text-zinc-950 dark:text-white">
              Platform Overview
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleNudgeInactive}
              disabled={nudging}
              className="btn-secondary-brand"
            >
              <FiMail className="h-4 w-4 text-lime-700 dark:text-[#C6FF3D]" />
              {nudging ? "Sending Nudges..." : "Nudge Inactive Learners"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/role")}
              className="btn-secondary-brand"
            >
              <FiShield className="h-4 w-4 text-lime-700 dark:text-[#C6FF3D]" />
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
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Registered Users
              </p>
              <p className="font-display text-3xl font-extrabold text-zinc-950 dark:text-white mt-1">
                {allUserCount}
              </p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
              <FiUsers className="h-6 w-6" />
            </span>
          </div>

          <div className="surface-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Active Subscribers
              </p>
              <p className="font-display text-3xl font-extrabold text-zinc-950 dark:text-white mt-1">
                {subscribedUsersCount}
              </p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
              <FiTrendingUp className="h-6 w-6" />
            </span>
          </div>

          <div className="surface-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Published Courses
              </p>
              <p className="font-display text-3xl font-extrabold text-zinc-950 dark:text-white mt-1">
                {myCourses.length}
              </p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-500">
              <FiBook className="h-6 w-6" />
            </span>
          </div>

          <div className="surface-card p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Est. Revenue
              </p>
              <p className="font-display text-3xl font-extrabold text-zinc-950 dark:text-white mt-1">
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
            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
              User Conversion
            </h2>
            <div className="h-72">
              <Pie data={userData} options={pieOptions} />
            </div>
          </div>

          <div className="lg:col-span-7 surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                Monthly Subscriptions
              </h2>
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Total count: {subscriptionCount}
              </span>
            </div>
            <div className="h-72">
              <Bar data={salesData} options={barOptions} />
            </div>
          </div>
        </div>

        {/* Creator Drop-Off & Rewind Analytics + Coupons */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 surface-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FiActivity className="h-5 w-5 text-lime-700 dark:text-[#C6FF3D]" />
                <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                  Lecture Drop-Off &amp; Rewind Analytics
                </h2>
              </div>
              <select
                value={selectedAnalyticsCourseId}
                onChange={(e) => setSelectedAnalyticsCourseId(e.target.value)}
                className="input-field sm:w-56 py-1.5 text-xs"
              >
                {myCourses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            {analyticsData.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6">
                No telemetry events recorded yet for this course. Events populate
                automatically as students watch, rewind, or drop off.
              </p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {analyticsData.map((lec) => (
                  <div
                    key={lec.lectureId}
                    className="rounded-xl border border-zinc-200 dark:border-white/[0.08] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                        {lec.title}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {lec.totalEvents} tracked events
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded-lg bg-[#C6FF3D]/15 px-2.5 py-1 font-mono text-lime-700 dark:text-[#C6FF3D]">
                        Peak Rewind:{" "}
                        {lec.peakRewindSeconds !== null
                          ? `${lec.peakRewindSeconds}s`
                          : "—"}
                      </span>
                      <span className="rounded-lg bg-rose-500/15 px-2.5 py-1 font-mono text-rose-600 dark:text-rose-400">
                        Peak Quit:{" "}
                        {lec.peakDropoffSeconds !== null
                          ? `${lec.peakDropoffSeconds}s`
                          : "—"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Coupon Manager */}
          <div className="lg:col-span-5 surface-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FiTag className="h-5 w-5 text-lime-700 dark:text-[#C6FF3D]" />
              <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                Promo Coupons
              </h2>
            </div>

            <form onSubmit={handleCreateCoupon} className="grid grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="CODE20"
                value={newCoupon.code}
                onChange={(e) =>
                  setNewCoupon((p) => ({ ...p, code: e.target.value }))
                }
                className="input-field py-2 text-xs uppercase col-span-1"
              />
              <input
                type="number"
                min={1}
                max={90}
                placeholder="% off"
                value={newCoupon.discountPercent}
                onChange={(e) =>
                  setNewCoupon((p) => ({
                    ...p,
                    discountPercent: Number(e.target.value),
                  }))
                }
                className="input-field py-2 text-xs"
              />
              <button type="submit" className="btn-brand py-2 px-3 text-xs">
                Add
              </button>
            </form>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {coupons.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  No active promo coupons yet.
                </p>
              ) : (
                coupons.map((c) => (
                  <div
                    key={c._id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 dark:border-white/[0.08] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-lime-700 dark:text-[#C6FF3D]">
                        {c.code}
                      </span>{" "}
                      <span className="text-zinc-600 dark:text-zinc-300">
                        • {c.discountPercent}% off (used {c.usedCount}x)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCoupon(c._id)}
                      className="text-zinc-400 hover:text-rose-500 p-1"
                    >
                      <FiTrash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Courses Table */}
        <div className="surface-card overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/80 dark:border-white/[0.08] p-6">
            <div>
              <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                Courses Management
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Manage lectures, free previews, AI assets, or edit course
                pricing
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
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
              <thead className="bg-[#F5F4EF] dark:bg-[#0A0A0E] text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-zinc-200/80 dark:border-white/[0.08]">
                <tr>
                  <th className="px-6 py-3.5">#</th>
                  <th className="px-6 py-3.5">Course</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Price</th>
                  <th className="px-6 py-3.5 text-center">Lectures</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredCourses.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-zinc-500 dark:text-zinc-400"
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
                        className="hover:bg-[#F5F4EF]/80 dark:hover:bg-zinc-800/30 transition-colors"
                      >
                        <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400 font-mono text-xs">
                          {idx + 1}
                        </td>
                        <td className="px-6 py-4 max-w-xs">
                          <p className="font-semibold text-zinc-950 dark:text-white truncate">
                            {course?.title}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">
                            by {course?.createdBy}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex rounded-lg bg-[#C6FF3D]/10 px-2.5 py-1 text-xs font-semibold text-lime-700 dark:text-[#C6FF3D]">
                            {course?.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                          ₹{course?.price ?? 299}
                        </td>
                        <td className="px-6 py-4 text-center font-mono font-semibold text-zinc-800 dark:text-zinc-200">
                          {lectureCount}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              title="Manage lectures & AI"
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
        message={`Are you sure you want to permanently delete "${courseToDelete?.title}"?`}
        confirmLabel="Delete Course"
        loading={deleting}
        onConfirm={confirmCourseDelete}
        onCancel={() => setCourseToDelete(null)}
      />
    </HomeLayout>
  );
};

export default AdminDashboard;

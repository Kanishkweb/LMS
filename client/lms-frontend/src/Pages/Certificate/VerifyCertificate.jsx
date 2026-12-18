import { useEffect, useState } from "react";
import {
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiExternalLink,
  FiPrinter,
  FiShield,
  FiUser,
} from "react-icons/fi";
import { Link, useParams } from "react-router-dom";

import axiosInstance from "../../Helpers/axiosInstance";
import HomeLayout from "../../Layouts/HomeLayout";

const VerifyCertificate = () => {
  const { certificateId } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCert() {
      setLoading(true);
      setError("");
      try {
        const res = await axiosInstance.get(
          `/certificates/verify/${certificateId}`
        );
        setCertificate(res.data?.certificate);
      } catch (err) {
        setError(
          err?.response?.data?.message || "Certificate could not be verified"
        );
      } finally {
        setLoading(false);
      }
    }
    if (certificateId) loadCert();
  }, [certificateId]);

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="surface-card p-12 text-center animate-pulse space-y-3">
            <div className="h-8 w-56 mx-auto rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-80 mx-auto rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ) : error || !certificate ? (
          <div className="surface-card p-10 text-center space-y-4">
            <FiShield className="mx-auto h-12 w-12 text-rose-500" />
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Invalid Certificate ID
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {error || "No verified credential matches this ID."}
            </p>
            <Link to="/courses" className="btn-brand">
              Explore Courses
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-4 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <FiCheckCircle className="h-4 w-4" />
                Verified Proof-of-Work Credential
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-secondary-brand py-2 px-4 text-xs print:hidden"
              >
                <FiPrinter className="h-4 w-4" />
                Print / Save PDF
              </button>
            </div>

            {/* Certificate Card */}
            <div className="surface-card relative overflow-hidden p-8 sm:p-12 border-2 border-amber-500/40">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

              <div className="relative space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-slate-950">
                      <FiAward className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                        Coursify Verified Skill Credential
                      </p>
                      <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                        Certificate of Mastery
                      </h1>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] uppercase tracking-wider text-slate-500">
                      Credential ID
                    </p>
                    <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {certificate.certificateId}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    This verifies that
                  </p>
                  <p className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white capitalize">
                    {certificate.studentName}
                  </p>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                    successfully completed all lectures, assessments, and
                    proof-of-work checkpoints in{" "}
                    <strong className="text-amber-500">
                      {certificate.courseTitle}
                    </strong>{" "}
                    ({certificate.courseCategory}).
                  </p>
                </div>

                {/* Verified Scores */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0b101b] p-4 border border-slate-200/80 dark:border-slate-800">
                    <p className="text-xs text-slate-500">Avg. Quiz Score</p>
                    <p className="font-display text-2xl font-extrabold text-emerald-500 mt-1">
                      {certificate.averageQuizScore}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0b101b] p-4 border border-slate-200/80 dark:border-slate-800">
                    <p className="text-xs text-slate-500">AI Viva Score</p>
                    <p className="font-display text-2xl font-extrabold text-amber-500 mt-1">
                      {certificate.averageVivaScore > 0
                        ? `${certificate.averageVivaScore}%`
                        : "Verified"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0b101b] p-4 border border-slate-200/80 dark:border-slate-800">
                    <p className="text-xs text-slate-500">Submitted Projects</p>
                    <p className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                      {certificate.completedProjects?.length || 0}
                    </p>
                  </div>
                </div>

                {/* Proof-of-Work Links */}
                {certificate.completedProjects?.length > 0 && (
                  <div className="space-y-2.5">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Submitted Proof-of-Work Projects
                    </h2>
                    <ul className="space-y-2">
                      {certificate.completedProjects.map((proj, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-sm"
                        >
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {proj.lectureTitle}
                          </span>
                          <a
                            href={proj.projectUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
                          >
                            Inspect Work
                            <FiExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 capitalize">
                    <FiUser className="h-4 w-4 text-amber-500" />
                    Instructor: {certificate.instructorName}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FiCalendar className="h-4 w-4 text-amber-500" />
                    Issued{" "}
                    {new Date(certificate.issuedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </HomeLayout>
  );
};

export default VerifyCertificate;

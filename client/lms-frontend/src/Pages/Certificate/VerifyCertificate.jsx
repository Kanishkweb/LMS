import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
  FiAward,
  FiCheckCircle,
  FiDownload,
  FiExternalLink,
  FiPrinter,
  FiShield,
} from "react-icons/fi";
import { Link, useParams } from "react-router-dom";

import axiosInstance from "../../Helpers/axiosInstance";
import HomeLayout from "../../Layouts/HomeLayout";

function drawCertificatePNG(cert) {
  const width = 1600;
  const height = 1131; // A4 landscape ratio
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  // Obsidian background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, "#08080B");
  bgGrad.addColorStop(0.5, "#0D0D13");
  bgGrad.addColorStop(1, "#070709");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle corner glow
  const glow = ctx.createRadialGradient(width - 180, 160, 40, width - 180, 160, 520);
  glow.addColorStop(0, "rgba(198, 255, 61, 0.16)");
  glow.addColorStop(1, "rgba(198, 255, 61, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Double hairline border
  ctx.strokeStyle = "rgba(198, 255, 61, 0.65)";
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(66, 66, width - 132, height - 132);

  // Top Header
  ctx.fillStyle = "#C6FF3D";
  ctx.font = "700 22px monospace";
  ctx.textAlign = "left";
  ctx.fillText("COURSIFY  •  VERIFIED SKILL CREDENTIAL", 120, 155);

  ctx.fillStyle = "#A1A1AA";
  ctx.font = "600 18px monospace";
  ctx.textAlign = "right";
  ctx.fillText(`CREDENTIAL ID: ${cert.certificateId}`, width - 120, 155);

  // Main Title
  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 66px sans-serif";
  ctx.fillText("Certificate of Mastery", width / 2, 290);

  // Accent divider
  ctx.fillStyle = "#C6FF3D";
  ctx.fillRect(width / 2 - 90, 322, 180, 5);

  // Recipient
  ctx.fillStyle = "#A1A1AA";
  ctx.font = "400 26px sans-serif";
  ctx.fillText("This certifies that", width / 2, 410);

  const studentName = (cert.studentName || "Learner").replace(/\b\w/g, (l) =>
    l.toUpperCase()
  );
  ctx.fillStyle = "#C6FF3D";
  ctx.font = "700 72px sans-serif";
  ctx.fillText(studentName, width / 2, 505);

  // Course description
  ctx.fillStyle = "#D4D4D8";
  ctx.font = "400 26px sans-serif";
  ctx.fillText(
    "has completed all action-gated modules and assessments for",
    width / 2,
    585
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 42px sans-serif";
  ctx.fillText(cert.courseTitle || "Course Track", width / 2, 650);

  ctx.fillStyle = "#A1A1AA";
  ctx.font = "500 22px monospace";
  ctx.fillText(
    (cert.courseCategory || "TECHNOLOGY").toUpperCase(),
    width / 2,
    695
  );

  // Score strip (3 clean boxes)
  const boxY = 755;
  const boxW = 340;
  const boxH = 110;
  const gap = 40;
  const startX = (width - (boxW * 3 + gap * 2)) / 2;

  const stats = [
    { label: "AVG. QUIZ SCORE", value: `${cert.averageQuizScore ?? 0}%` },
    {
      label: "AI VIVA SCORE",
      value: cert.averageVivaScore > 0 ? `${cert.averageVivaScore}%` : "PASSED",
    },
    {
      label: "PROJECTS VERIFIED",
      value: `${cert.completedProjects?.length || 0}`,
    },
  ];

  stats.forEach((stat, idx) => {
    const x = startX + idx * (boxW + gap);
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, boxY, boxW, boxH);
    ctx.strokeRect(x, boxY, boxW, boxH);

    ctx.textAlign = "center";
    ctx.fillStyle = "#A1A1AA";
    ctx.font = "600 16px monospace";
    ctx.fillText(stat.label, x + boxW / 2, boxY + 38);

    ctx.fillStyle = idx === 0 ? "#C6FF3D" : "#FFFFFF";
    ctx.font = "700 40px sans-serif";
    ctx.fillText(stat.value, x + boxW / 2, boxY + 86);
  });

  // Footer Signatures
  const footerY = 985;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(150, footerY);
  ctx.lineTo(520, footerY);
  ctx.moveTo(width - 520, footerY);
  ctx.lineTo(width - 150, footerY);
  ctx.stroke();

  const instructor = (cert.instructorName || "Coursify Lead").replace(
    /\b\w/g,
    (l) => l.toUpperCase()
  );
  ctx.textAlign = "center";
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 24px sans-serif";
  ctx.fillText(instructor, 335, footerY - 14);
  ctx.fillStyle = "#A1A1AA";
  ctx.font = "500 16px monospace";
  ctx.fillText("INSTRUCTOR", 335, footerY + 26);

  const issuedDate = new Date(cert.issuedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 24px sans-serif";
  ctx.fillText(issuedDate, width - 335, footerY - 14);
  ctx.fillStyle = "#A1A1AA";
  ctx.font = "500 16px monospace";
  ctx.fillText("DATE ISSUED", width - 335, footerY + 26);

  ctx.fillStyle = "#71717A";
  ctx.font = "500 16px monospace";
  ctx.fillText(
    `Verify at: ${window.location.origin}/verify/${cert.certificateId}`,
    width / 2,
    height - 88
  );

  return canvas.toDataURL("image/png");
}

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

  const handleDownloadPNG = () => {
    if (!certificate) return;
    try {
      const dataUrl = drawCertificatePNG(certificate);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `Coursify-Certificate-${certificate.certificateId}.png`;
      a.click();
      toast.success("Certificate downloaded (1-page HD PNG)!");
    } catch {
      toast.error("Failed to generate certificate image");
    }
  };

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        {loading ? (
          <div className="surface-card p-12 text-center animate-pulse space-y-3">
            <div className="h-8 w-56 mx-auto rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-80 mx-auto rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ) : error || !certificate ? (
          <div className="surface-card p-10 text-center space-y-4">
            <FiShield className="mx-auto h-12 w-12 text-rose-500" />
            <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
              Invalid Certificate ID
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {error || "No verified credential matches this ID."}
            </p>
            <Link to="/courses" className="btn-brand">
              Explore Courses
            </Link>
          </div>
        ) : (
          <>
            {/* Controls Bar (hidden when printing) */}
            <div className="print-hide flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-4 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <FiCheckCircle className="h-4 w-4" />
                Verified Public Credential
              </span>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPNG}
                  className="btn-brand py-2 px-4 text-xs"
                >
                  <FiDownload className="h-4 w-4" />
                  Download Certificate (PNG)
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-secondary-brand py-2 px-4 text-xs"
                >
                  <FiPrinter className="h-4 w-4" />
                  Save 1-Page PDF
                </button>
              </div>
            </div>

            {/* Single-Page Landscape Certificate Canvas */}
            <div className="print-certificate-stage">
              <div className="print-certificate-card relative overflow-hidden rounded-3xl border-2 border-[#C6FF3D]/60 bg-[#0A0A0E] p-8 sm:p-14 text-white shadow-2xl">
                <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#C6FF3D]/15 blur-[90px]" />
                <div className="pointer-events-none absolute inset-4 rounded-2xl border border-white/10" />

                <div className="relative flex flex-col justify-between min-h-[420px] space-y-8 text-center">
                  {/* Top bar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono">
                    <span className="inline-flex items-center gap-2 text-[#C6FF3D] font-bold tracking-widest uppercase">
                      <FiAward className="h-4 w-4" />
                      Coursify • Verified Credential
                    </span>
                    <span className="text-zinc-400">
                      ID: <strong className="text-white">{certificate.certificateId}</strong>
                    </span>
                  </div>

                  {/* Core award */}
                  <div className="space-y-4">
                    <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
                      Certificate of Mastery
                    </h1>
                    <div className="mx-auto h-1 w-28 rounded-full bg-[#C6FF3D]" />

                    <p className="text-sm text-zinc-400 pt-2">
                      This certifies that
                    </p>
                    <p className="font-display text-3xl sm:text-5xl font-bold text-[#C6FF3D] capitalize">
                      {certificate.studentName}
                    </p>
                    <p className="mx-auto max-w-2xl text-sm sm:text-base text-zinc-300">
                      completed all action-gated lessons and assessments in{" "}
                      <strong className="text-white">
                        {certificate.courseTitle}
                      </strong>{" "}
                      <span className="font-mono text-xs text-zinc-400">
                        ({certificate.courseCategory})
                      </span>
                    </p>
                  </div>

                  {/* Scores */}
                  <div className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-3 sm:gap-5">
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                        Avg. Quiz
                      </p>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-[#C6FF3D] mt-1">
                        {certificate.averageQuizScore}%
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                        AI Viva
                      </p>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                        {certificate.averageVivaScore > 0
                          ? `${certificate.averageVivaScore}%`
                          : "Passed"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                        Projects
                      </p>
                      <p className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                        {certificate.completedProjects?.length || 0}
                      </p>
                    </div>
                  </div>

                  {/* Signature row */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-white/10 pt-6 text-center">
                    <div className="min-w-[180px]">
                      <p className="font-display text-base font-bold text-white capitalize">
                        {certificate.instructorName}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 mt-0.5">
                        Instructor
                      </p>
                    </div>
                    <p className="font-mono text-[11px] text-zinc-500">
                      {window.location.origin}/verify/{certificate.certificateId}
                    </p>
                    <div className="min-w-[180px]">
                      <p className="font-display text-base font-bold text-white">
                        {new Date(certificate.issuedAt).toLocaleDateString(
                          "en-US",
                          { year: "numeric", month: "short", day: "numeric" }
                        )}
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 mt-0.5">
                        Date Issued
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Extra Proof-of-Work Links (shown on web, hidden when printing/downloading certificate) */}
            {certificate.completedProjects?.length > 0 && (
              <div className="print-hide surface-card p-6 space-y-3">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Submitted Proof-of-Work Projects
                </h2>
                <ul className="space-y-2">
                  {certificate.completedProjects.map((proj, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between rounded-xl border border-zinc-200 dark:border-white/[0.08] px-4 py-2.5 text-sm"
                    >
                      <span className="font-medium text-zinc-900 dark:text-zinc-200">
                        {proj.lectureTitle}
                      </span>
                      <a
                        href={proj.projectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime-700 dark:text-[#C6FF3D] hover:underline"
                      >
                        Inspect Repo
                        <FiExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </HomeLayout>
  );
};

export default VerifyCertificate;

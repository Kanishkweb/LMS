import { useEffect, useMemo, useState } from "react";
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCheck,
  FiCheckCircle,
  FiChevronDown,
  FiCpu,
  FiLayers,
  FiLock,
  FiPlay,
  FiSearch,
  FiShield,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import CourseCard from "../components/CourseCard";
import Reveal from "../components/Reveal";
import HomeLayout from "../Layouts/HomeLayout";
import { getAllCourses } from "../Redux/Slices/CourseSlice";

const miniHeatmapLevels = [
  0, 1, 2, 0, 3, 2, 1,
  1, 2, 4, 3, 2, 0, 1,
  0, 1, 3, 4, 4, 2, 1,
  2, 3, 4, 2, 1, 3, 4,
  1, 0, 2, 3, 4, 4, 2,
  2, 3, 1, 2, 3, 4, 3,
];

function getMiniHeatClass(lvl) {
  if (lvl === 0) return "bg-zinc-800/80";
  if (lvl === 1) return "bg-[#C6FF3D]/25";
  if (lvl === 2) return "bg-[#C6FF3D]/50";
  if (lvl === 3) return "bg-[#C6FF3D]/75";
  return "bg-[#C6FF3D]";
}

const marqueeItems = [
  "ADAPTIVE HLS STREAMING",
  "FREE TRANSCRIPT PHRASE SEARCH",
  "DYNAMIC WATERMARKING",
  "ACTION-GATED QUIZZES",
  "AI VIVA ASSESSMENTS",
  "365-DAY STREAK HEATMAP",
  "1-PAGE VERIFIED CERTIFICATES",
  "SPACED-REPETITION FLASHCARDS",
  "GOOGLE OAUTH 2.0",
  "RAZORPAY WEBHOOKS",
];

const demoTranscript = [
  {
    time: "01:14",
    text: "Separating state, UI structure, and async execution flow keeps large React apps predictable.",
  },
  {
    time: "04:12",
    text: "Always guard edge cases like empty responses, expired tokens, and duplicate webhook events.",
  },
  {
    time: "08:45",
    text: "Adaptive HLS streaming splits video into chunks so weak mobile networks never buffer endlessly.",
  },
  {
    time: "12:30",
    text: "To scale safely under load, cache JWKS public keys and index MongoDB progress queries.",
  },
];

const studioTabs = [
  {
    id: "search",
    code: "01",
    label: "Free Phrase Search",
    icon: FiSearch,
    headline: "Find the exact second—just like YouTube, 100% free.",
    description:
      "Type any keyword or phrase below to test our live transcript matcher. Inside any course, clicking the timestamp pill seeks the video straight to that second.",
  },
  {
    id: "drm",
    code: "02",
    label: "HLS + Watermark",
    icon: FiShield,
    headline: "Adaptive streaming built to stop leaks cold.",
    description:
      "Every lesson is served via short-lived HMAC signed URLs with automatic quality switching and a drifting watermark displaying the viewer's identity.",
  },
  {
    id: "viva",
    code: "03",
    label: "Adaptive Quiz & Viva",
    icon: FiCpu,
    headline: "Prove understanding before the next module unlocks.",
    description:
      "Shuffled quizzes give instant green/red explanations, generate targeted remediation on missed concepts, and pair with a 2-step AI Viva assessment.",
  },
  {
    id: "cert",
    code: "04",
    label: "1-Page Credential",
    icon: FiAward,
    headline: "Certificates recruiters can actually verify in one click.",
    description:
      "Graduates download a sharp landscape A4 PNG/PDF certificate linked to a public /verify URL displaying quiz scores, viva results, and real project repos.",
  },
];

const masteryStages = [
  {
    step: "STAGE 01",
    title: "Preview Free, Then Stream Protected",
    desc: "Test the first lessons publicly with zero friction. Once enrolled, every video switches to signed HLS streaming with smart resume and dynamic anti-piracy watermarking.",
    meta: "Signed URLs • 5m TTL • Smart Resume",
    icon: FiPlay,
  },
  {
    step: "STAGE 02",
    title: "Search Concepts & Ask the Grounded Tutor",
    desc: "Stuck on a phrase? Search the lecture transcript instantly for free and jump directly to @ MM:SS, or ask a timestamp-aware question anchored strictly in that lesson.",
    meta: "Instant Search • ±90s Context Window",
    icon: FiSearch,
  },
  {
    step: "STAGE 03",
    title: "Unlock Progress Through Real Checkpoints",
    desc: "Passive clicking doesn't earn completion here. Pass shuffled adaptive quizzes, explain your reasoning in the AI Viva, or attach a live mini-project repo URL.",
    meta: "70%+ Gate • Remediation • GitHub Proof",
    icon: FiLock,
  },
  {
    step: "STAGE 04",
    title: "Compound Your Streak & Ship a Verifiable Cert",
    desc: "Every lesson, quiz, Q&A reply, and viva lights up your 365-day green contribution grid, schedules 1/3/7-day flashcards, and culminates in a 1-page verifiable certificate.",
    meta: "365d Heatmap • 1/3/7d Recall • /verify/:id",
    icon: FiAward,
  },
];

const faqs = [
  {
    q: "Can I preview a course before paying?",
    a: "Yes. Instructors can toggle any lesson as a Free Preview so you can test the HLS player, chapters, notes, and transcript search before choosing a single course or the Pro annual bundle.",
  },
  {
    q: "Does the lecture keyword search cost extra or need a paid AI key?",
    a: "No. Keyword and phrase search runs 100% free over the lecture transcript, chapters, and study notes—even with zero external API keys configured.",
  },
  {
    q: "How does Google Sign-In work with passwords?",
    a: "You can sign in instantly with your Google account. Whenever you want email/password login too, visit your Profile → Create Password to set your first password (no old password required).",
  },
  {
    q: "How do recruiters verify my certificate?",
    a: "Every certificate includes a unique public URL (/verify/CRS-XXXX-XXXX) displaying your average quiz score, AI Viva result, and links to submitted proof-of-work projects—plus a crisp 1-page PNG/PDF download.",
  },
];

function HomePage() {
  const dispatch = useDispatch();
  const { courseData, loading } = useSelector((state) => state.course);
  const { isLoggedIn, data } = useSelector((state) => state.auth);

  const [scrollPercent, setScrollPercent] = useState(0);
  const [activeStudio, setActiveStudio] = useState("search");
  const [demoQuery, setDemoQuery] = useState("edge");
  const [openFaq, setOpenFaq] = useState(0);
  const [wmStep, setWmStep] = useState(0);

  useEffect(() => {
    dispatch(getAllCourses());
  }, [dispatch]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollPercent(
        docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setWmStep((s) => (s + 1) % 4);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  const wmPos = [
    "top-4 left-4",
    "top-4 right-4",
    "bottom-12 right-4",
    "bottom-12 left-4",
  ][wmStep];

  const filteredDemo = useMemo(() => {
    const q = demoQuery.trim().toLowerCase();
    if (!q) return demoTranscript;
    return demoTranscript.filter((item) =>
      item.text.toLowerCase().includes(q)
    );
  }, [demoQuery]);

  const currentTab =
    studioTabs.find((t) => t.id === activeStudio) || studioTabs[0];
  const featuredCourses = courseData?.slice(0, 3) || [];
  const isSubscribed = data?.subscription?.status === "active";

  const highlightDemo = (text) => {
    const q = demoQuery.trim();
    if (!q) return text;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escaped})`, "ig");
    return text.split(regex).map((part, i) =>
      part.toLowerCase() === q.toLowerCase() ? (
        <mark
          key={i}
          className="rounded bg-[#C6FF3D] px-1 text-[#070709] font-semibold"
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <HomeLayout>
      {/* Continuous Scroll Progress Rail */}
      <div className="fixed top-16 left-0 right-0 z-40 h-[2px] bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#C6FF3D] via-emerald-400 to-cyan-400 transition-[width] duration-75"
          style={{ width: `${scrollPercent}%` }}
        />
      </div>

      {/* SECTION 1: HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 h-[480px] w-[860px] rounded-full bg-[#C6FF3D]/[0.1] blur-[140px] animate-orb-drift" />
        <div className="pointer-events-none absolute top-40 -right-40 h-[360px] w-[360px] rounded-full bg-emerald-500/12 blur-[120px] animate-orb-drift" />

        <div className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-lime-700/25 dark:border-[#C6FF3D]/30 bg-lime-500/10 dark:bg-[#C6FF3D]/10 px-3.5 py-1.5 text-xs font-mono font-semibold text-lime-800 dark:text-[#C6FF3D]">
                <span className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-[#C6FF3D] animate-pulse" />
                BUILT FOR COMPLETION • NOT PASSIVE WATCHING
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-zinc-950 dark:text-white leading-[1.04]">
                Learn fast.
                <br />
                Prove it with{" "}
                <span className="inline-block bg-gradient-to-r from-lime-600 via-emerald-500 to-cyan-500 dark:from-[#C6FF3D] dark:via-[#86efac] dark:to-[#34d399] bg-clip-text text-transparent">
                  real proof.
                </span>
              </h1>

              <p className="mx-auto lg:mx-0 max-w-xl text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Coursify fuses adaptive HLS streaming, YouTube-style AI
                transcript search, action-gated checkpoints, 365-day streak
                tracking, and 1-page verifiable certificates into one razor-sharp
                workspace.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
                <Link
                  to="/courses"
                  className="btn-brand btn-shimmer w-full sm:w-auto px-7 py-3.5 text-base"
                >
                  Explore Courses
                  <FiArrowRight className="h-4 w-4" />
                </Link>
                {!isLoggedIn ? (
                  <Link
                    to="/signup"
                    className="btn-secondary-brand w-full sm:w-auto px-7 py-3.5 text-base"
                  >
                    Start Free Account
                  </Link>
                ) : !isSubscribed ? (
                  <Link
                    to="/checkout"
                    className="btn-secondary-brand w-full sm:w-auto px-7 py-3.5 text-base"
                  >
                    Unlock Pro Bundle
                  </Link>
                ) : (
                  <Link
                    to="/user/profile"
                    className="btn-secondary-brand w-full sm:w-auto px-7 py-3.5 text-base"
                  >
                    View My Streak
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                  Free preview lessons
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                  HLS + Watermark DRM
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                  Public credential URL
                </span>
              </div>
            </div>

            {/* Right Floating Product Showcase */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-xl animate-float-slow">
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-[#C6FF3D]/30 via-emerald-500/15 to-cyan-500/20 blur-xl opacity-75" />

                <div className="relative rounded-3xl border border-white/10 bg-[#0B0B0F] p-5 sm:p-6 shadow-2xl space-y-4 text-zinc-100">
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#C6FF3D]" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[#C6FF3D]">
                      <FiShield className="h-3 w-3" />
                      HLS SIGNED STREAM • LIVE
                    </span>
                  </div>

                  <div className="relative aspect-[16/8.5] rounded-2xl border border-white/[0.08] bg-gradient-to-br from-zinc-900 via-[#0E0E14] to-black overflow-hidden flex flex-col justify-between p-4">
                    <div
                      className={`absolute ${wmPos} transition-all duration-700 rounded-md bg-black/55 border border-white/10 px-2 py-0.5 font-mono text-[10px] text-white/45`}
                    >
                      alex@coursify.dev • #8F2A91
                    </div>

                    <div className="flex-1 flex items-center justify-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C6FF3D] text-[#070709] shadow-glow">
                        <FiPlay className="h-5 w-5 fill-current ml-0.5" />
                      </span>
                      <div className="text-left">
                        <p className="font-display text-sm sm:text-base font-bold text-white">
                          System Architecture &amp; Edge Cases
                        </p>
                        <p className="font-mono text-[11px] text-zinc-400">
                          04:12 / 18:40 • Smart Resume Active
                        </p>
                      </div>
                    </div>

                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#C6FF3D] to-emerald-400" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-zinc-300 inline-flex items-center gap-1">
                          <FiZap className="h-3 w-3 text-[#C6FF3D]" />
                          365-Day Streak
                        </span>
                        <span className="font-mono font-bold text-[#C6FF3D]">
                          28d
                        </span>
                      </div>
                      <div className="grid grid-cols-7 gap-1">
                        {miniHeatmapLevels.map((lvl, idx) => (
                          <span
                            key={idx}
                            className={`h-2.5 rounded-[2px] ${getMiniHeatClass(lvl)}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#C6FF3D]/25 bg-[#C6FF3D]/[0.06] p-3.5 flex flex-col justify-between">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#C6FF3D]">
                        <FiAward className="h-4 w-4" />
                        Verified Credential
                      </div>
                      <div>
                        <p className="font-mono text-[11px] text-white font-bold">
                          ID: CRS-9A41-E2B7
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          Quiz 94% • Viva 91% • 1-Page PDF
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: KINETIC CAPABILITIES MARQUEE */}
      <section className="overflow-hidden border-y border-zinc-200/80 dark:border-white/[0.08] bg-zinc-950 text-white py-3.5">
        <div className="animate-marquee">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span
              key={idx}
              className="mx-6 inline-flex items-center gap-3 font-mono text-xs font-semibold tracking-widest text-zinc-200 whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF3D]" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE STUDIO EXPLORER ("Try it Live") */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 space-y-10">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="badge-volt font-mono">INSIDE THE STUDIO</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white">
              Test-drive the platform before signing up
            </h2>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm">
            Click any module below to explore how Coursify replaces passive
            playlists with active mastery.
          </p>
        </Reveal>

        <Reveal delay={100} className="surface-card overflow-hidden">
          {/* Interactive Tab Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-zinc-200 dark:border-white/[0.08]">
            {studioTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeStudio === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveStudio(tab.id)}
                  className={`flex items-center gap-3 px-5 py-4 text-left border-b-2 transition-all ${
                    active
                      ? "border-[#C6FF3D] bg-[#C6FF3D]/[0.08] text-zinc-950 dark:text-white"
                      : "border-transparent text-zinc-500 hover:bg-zinc-100/70 dark:hover:bg-white/[0.03]"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                      active
                        ? "bg-[#C6FF3D] text-[#070709]"
                        : "bg-zinc-200 dark:bg-white/[0.07] text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] text-zinc-500">
                      {tab.code}
                    </p>
                    <p className="text-xs sm:text-sm font-bold truncate">
                      {tab.label}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-lime-700 dark:text-[#C6FF3D]">
                Module {currentTab.code} • {currentTab.label}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white leading-snug">
                {currentTab.headline}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {currentTab.description}
              </p>
              <Link
                to="/courses"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-700 dark:text-[#C6FF3D] hover:underline pt-1"
              >
                Open a live course
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-7">
              {activeStudio === "search" && (
                <div className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-[#F5F4EF] dark:bg-[#07070A] p-5 space-y-4">
                  <div className="relative">
                    <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <input
                      type="text"
                      value={demoQuery}
                      onChange={(e) => setDemoQuery(e.target.value)}
                      placeholder="Try typing: edge, HLS, scale, or React..."
                      className="input-field pl-10"
                    />
                  </div>
                  <div className="space-y-2.5">
                    {filteredDemo.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-3">
                        No lines matched &ldquo;{demoQuery}&rdquo;. Try{" "}
                        <button
                          type="button"
                          onClick={() => setDemoQuery("edge")}
                          className="underline text-[#C6FF3D]"
                        >
                          edge
                        </button>{" "}
                        or{" "}
                        <button
                          type="button"
                          onClick={() => setDemoQuery("HLS")}
                          className="underline text-[#C6FF3D]"
                        >
                          HLS
                        </button>
                        .
                      </p>
                    ) : (
                      filteredDemo.map((row) => (
                        <div
                          key={row.time}
                          className="flex items-start gap-3 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0E0E14] p-3 text-xs sm:text-sm"
                        >
                          <span className="shrink-0 rounded-lg bg-[#C6FF3D] px-2.5 py-1 font-mono text-xs font-bold text-[#070709]">
                            @ {row.time}
                          </span>
                          <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                            {highlightDemo(row.text)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeStudio === "drm" && (
                <div className="relative rounded-2xl border border-white/10 bg-[#07070A] p-6 space-y-5 text-white overflow-hidden">
                  <div className="relative aspect-video rounded-xl border border-white/10 bg-gradient-to-br from-zinc-900 to-black flex items-center justify-center overflow-hidden">
                    <span
                      className={`absolute ${wmPos} transition-all duration-700 rounded bg-black/60 border border-[#C6FF3D]/30 px-2.5 py-1 font-mono text-[11px] text-[#C6FF3D]/70`}
                    >
                      student@domain.com • #A92E1C
                    </span>
                    <div className="text-center space-y-2">
                      <FiShield className="mx-auto h-10 w-10 text-[#C6FF3D]" />
                      <p className="font-mono text-xs text-zinc-300">
                        Signed `.m3u8` playlist • Download blocked
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center font-mono text-[11px]">
                    <div className="rounded-xl bg-white/[0.05] p-2.5">
                      <p className="text-[#C6FF3D] font-bold">HMAC-256</p>
                      <p className="text-zinc-400">Token Auth</p>
                    </div>
                    <div className="rounded-xl bg-white/[0.05] p-2.5">
                      <p className="text-[#C6FF3D] font-bold">AUTO HD</p>
                      <p className="text-zinc-400">HLS Quality</p>
                    </div>
                    <div className="rounded-xl bg-white/[0.05] p-2.5">
                      <p className="text-[#C6FF3D] font-bold">MOVING</p>
                      <p className="text-zinc-400">Watermark</p>
                    </div>
                  </div>
                </div>
              )}

              {activeStudio === "viva" && (
                <div className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-[#F5F4EF] dark:bg-[#07070A] p-6 space-y-4">
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-1.5">
                    <p className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                      Shuffled Quiz • Auto-Graded
                    </p>
                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                      Why verify webhook signatures using the raw request body?
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300">
                      ✓ Re-serialized JSON can change whitespace/key order and break HMAC verification.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#C6FF3D]/35 bg-[#C6FF3D]/[0.07] p-4 space-y-1.5">
                    <p className="font-mono text-[10px] font-bold text-lime-700 dark:text-[#C6FF3D] uppercase">
                      AI Viva • Score 92%
                    </p>
                    <p className="text-xs text-zinc-700 dark:text-zinc-300">
                      &ldquo;Strong conceptual depth—you connected raw-body HMAC checks directly to replay and spoofing defense.&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {activeStudio === "cert" && (
                <div className="rounded-2xl border-2 border-[#C6FF3D]/55 bg-[#0A0A0E] p-6 sm:p-8 text-center text-white space-y-4 relative overflow-hidden">
                  <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#C6FF3D]/20 blur-2xl" />
                  <p className="font-mono text-[10px] tracking-widest text-[#C6FF3D] uppercase">
                    1-Page Landscape A4 • PNG + PDF
                  </p>
                  <h4 className="font-display text-2xl sm:text-3xl font-bold">
                    Certificate of Mastery
                  </h4>
                  <p className="font-display text-xl text-[#C6FF3D]">
                    Kanishk Shakya
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-2 font-mono text-xs">
                    <div className="rounded-lg bg-white/[0.05] p-2">
                      <span className="text-[#C6FF3D] font-bold">94%</span>
                      <p className="text-[10px] text-zinc-400">Quiz</p>
                    </div>
                    <div className="rounded-lg bg-white/[0.05] p-2">
                      <span className="text-white font-bold">91%</span>
                      <p className="text-[10px] text-zinc-400">AI Viva</p>
                    </div>
                    <div className="rounded-lg bg-white/[0.05] p-2">
                      <span className="text-white font-bold">3</span>
                      <p className="text-[10px] text-zinc-400">Projects</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* SECTION 4: THE 4-STAGE MASTERY LOOP (Scrolling Timeline) */}
      <section className="border-y border-zinc-200/80 dark:border-white/[0.07] bg-white/50 dark:bg-white/[0.015]">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 space-y-12">
          <Reveal className="text-center max-w-2xl mx-auto space-y-2">
            <span className="badge-volt font-mono">HOW YOU MASTER</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white">
              The 4-stage completion loop
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              Every step is wired together—from your first free preview to a
              recruiter-ready credential.
            </p>
          </Reveal>

          <div className="relative space-y-6">
            {/* Vertical glowing timeline rail */}
            <div className="hidden md:block absolute left-8 top-6 bottom-6 w-[2px] bg-gradient-to-b from-[#C6FF3D] via-emerald-500/50 to-transparent" />

            {masteryStages.map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <Reveal key={stage.step} delay={idx * 90} direction="left">
                  <div className="relative md:pl-20 group">
                    <span className="hidden md:flex absolute left-[18px] top-6 h-7 w-7 items-center justify-center rounded-full border-2 border-[#C6FF3D] bg-[#060608] text-[#C6FF3D] group-hover:bg-[#C6FF3D] group-hover:text-[#070709] transition-colors">
                      <Icon className="h-3.5 w-3.5" />
                    </span>

                    <div className="surface-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#C6FF3D]/45 transition-all">
                      <div className="space-y-2 max-w-2xl">
                        <span className="font-mono text-xs font-bold tracking-widest text-lime-700 dark:text-[#C6FF3D]">
                          {stage.step}
                        </span>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white">
                          {stage.title}
                        </h3>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {stage.desc}
                        </p>
                      </div>
                      <span className="shrink-0 self-start sm:self-center rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-[#F5F4EF] dark:bg-white/[0.03] px-3.5 py-2 font-mono text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                        {stage.meta}
                      </span>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: LEARNERS vs CREATORS SPLIT */}
      <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 space-y-10">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="badge-volt font-mono">TRANSPARENT PRICING</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white">
              One platform. Zero hidden upsells.
            </h2>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
            Start with free preview lessons, buy a single track, or unlock the
            entire library with coupons and ₹100 referral credits.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Reveal direction="left">
            <div className="surface-card h-full p-8 flex flex-col justify-between space-y-6 hover:border-[#C6FF3D]/40 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-lime-700 dark:text-[#C6FF3D]">
                    <FiLayers className="h-4 w-4" />
                    FOR LEARNERS
                  </span>
                  <span className="rounded-full bg-[#C6FF3D] px-3 py-0.5 text-[11px] font-bold text-[#070709]">
                    BEST VALUE
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold text-zinc-950 dark:text-white">
                    ₹499
                  </span>
                  <span className="text-sm text-zinc-500">/ year • Pro Bundle</span>
                </div>
                <ul className="space-y-3 text-sm text-zinc-600 dark:text-zinc-300">
                  {[
                    "Access every existing and future course",
                    "Free YouTube-style transcript phrase search",
                    "Adaptive quizzes, AI Viva & spaced flashcards",
                    "365-day streak heatmap & 1-page verified certs",
                    "Supports promo coupons & ₹100 referral credits",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <FiCheck className="h-4 w-4 text-emerald-500 dark:text-[#C6FF3D] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link to={isLoggedIn ? "/checkout" : "/signup"} className="btn-brand w-full py-3">
                {isLoggedIn ? "Unlock Pro Bundle" : "Create Free Account"}
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal direction="right" delay={100}>
            <div className="surface-card h-full p-8 flex flex-col justify-between space-y-6 bg-zinc-950 text-white border-white/10 hover:border-[#C6FF3D]/40 transition-colors">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#C6FF3D]">
                  <FiTrendingUp className="h-4 w-4" />
                  FOR CREATORS &amp; ADMINS
                </span>
                <h3 className="font-display text-3xl font-bold">
                  Upload once. Protect forever.
                </h3>
                <ul className="space-y-3 text-sm text-zinc-300">
                  {[
                    "Auto-transcoded HLS streams + signed URLs",
                    "Moving user email/ID watermark against piracy",
                    "Auto-generated chapters, VTT captions, notes & quiz",
                    "10-second rewind & drop-off analytics dashboard",
                    "Coupon engine + automated inactive learner nudges",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <FiCheck className="h-4 w-4 text-[#C6FF3D] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/about"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white hover:bg-white/[0.12] transition-colors"
              >
                Compare Architecture
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 6: FEATURED COURSES */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <span className="badge-volt font-mono">CURATED LIBRARY</span>
            <h2 className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
              Featured Tracks
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-700 dark:text-[#C6FF3D] hover:underline"
          >
            Browse full catalog
            <FiArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="surface-card overflow-hidden animate-pulse">
                <div className="aspect-video bg-zinc-200 dark:bg-zinc-900" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredCourses.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course, idx) => (
              <Reveal key={course._id} delay={idx * 80}>
                <CourseCard data={course} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="surface-card p-10 text-center space-y-3">
            <FiBookOpen className="mx-auto h-10 w-10 text-lime-700 dark:text-[#C6FF3D]" />
            <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
              Ready for your first track
            </h3>
            <Link to="/courses" className="btn-brand">
              Open Catalog
            </Link>
          </div>
        )}
      </section>

      {/* SECTION 7: INTERACTIVE FAQ ACCORDION */}
      <section className="mx-auto w-full max-w-4xl px-4 pb-20 sm:px-6 lg:px-8 space-y-8">
        <Reveal className="text-center space-y-2">
          <span className="badge-volt font-mono">FAQ</span>
          <h2 className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
            Frequently asked questions
          </h2>
        </Reveal>

        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Reveal key={item.q} delay={idx * 60}>
                <div
                  className={`surface-card overflow-hidden transition-colors ${
                    isOpen ? "border-[#C6FF3D]/40" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                  >
                    <span className="font-display text-sm sm:text-base font-bold text-zinc-950 dark:text-white">
                      {item.q}
                    </span>
                    <FiChevronDown
                      className={`h-4 w-4 shrink-0 text-lime-700 dark:text-[#C6FF3D] transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-white/[0.06] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* SECTION 8: FINAL CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-[#C6FF3D]/30 bg-[#0A0A0E] p-8 sm:p-14 text-white">
            <div className="pointer-events-none absolute -right-20 -bottom-20 h-80 w-80 rounded-full bg-[#C6FF3D]/20 blur-[110px] animate-orb-drift" />
            <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <span className="font-mono text-xs uppercase tracking-widest text-[#C6FF3D]">
                  One annual plan • Zero upsells
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                  Stop collecting unfinished playlists. Start shipping proof.
                </h2>
                <p className="text-sm sm:text-base text-zinc-400">
                  Join Coursify Pro for ₹499/year and unlock every course, AI
                  Tutor tool, and 1-page verifiable certificate.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/courses"
                  className="btn-brand btn-shimmer px-7 py-3.5 text-base"
                >
                  Start Learning
                  <FiArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/[0.1] transition-colors"
                >
                  How It Works
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </HomeLayout>
  );
}

export default HomePage;

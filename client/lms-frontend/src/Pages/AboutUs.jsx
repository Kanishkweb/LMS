import { useState } from "react";
import {
  FiArrowRight,
  FiCheck,
  FiCpu,
  FiShield,
  FiTarget,
  FiTrendingUp,
  FiX,
} from "react-icons/fi";
import { Link } from "react-router-dom";

import CarouselSlide from "../components/CarouselSlide";
import { celebrities } from "../Constants/CelebrityData";
import HomeLayout from "../Layouts/HomeLayout";

const comparisonRows = [
  {
    feature: "Video Delivery & Security",
    generic: "Direct MP4 URLs (easily scraped)",
    coursify: "Adaptive HLS + signed URLs + moving watermark",
  },
  {
    feature: "Doubt Resolution",
    generic: "Unanswered comments or generic chat",
    coursify: "YouTube-style instant keyword search + transcript tutor",
  },
  {
    feature: "Learner Retention",
    generic: "10–15% average completion",
    coursify: "Smart resume, 3-day recap, 365-day streak, 1/3/7d flashcards",
  },
  {
    feature: "Skill Verification",
    generic: "Static PDF for clicking Next",
    coursify: "Gated quizzes, AI Viva, project links & public /verify URL",
  },
];

function AboutUs() {
  const [activeSlide, setActiveSlide] = useState(0);

  const handlePrev = () => {
    setActiveSlide((prev) =>
      prev === 0 ? celebrities.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveSlide((prev) =>
      prev === celebrities.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <HomeLayout>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 space-y-20">
        {/* Editorial Mission Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0D0D12] p-8 sm:p-14">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#C6FF3D]/15 blur-[100px]" />

          <div className="relative max-w-3xl space-y-6">
            <span className="badge-volt font-mono">WHY WE BUILT COURSIFY</span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-zinc-950 dark:text-white leading-[1.08]">
              Online learning shouldn&apos;t feel like a{" "}
              <span className="bg-gradient-to-r from-lime-600 to-emerald-500 dark:from-[#C6FF3D] dark:to-emerald-400 bg-clip-text text-transparent">
                private YouTube playlist.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Standard course platforms optimize for selling enrollments—not
              finishing them. Coursify was engineered from the ground up to fix
              three broken problems: student drop-off, hollow certificates, and
              creator piracy.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/courses" className="btn-brand">
                Explore Tracks
                <FiArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/contact" className="btn-secondary-brand">
                Contact Us
              </Link>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: FiTrendingUp,
              title: "High Retention",
              text: "Daily streaks, spaced-repetition flashcards, and 5-minute recaps bring learners back.",
            },
            {
              icon: FiCpu,
              title: "Grounded AI",
              text: "Instant transcript keyword search, adaptive quizzes, and 2-step AI Viva assessments.",
            },
            {
              icon: FiTarget,
              title: "Proof-of-Work",
              text: "Action-gated checkpoints ensure certificates reflect real projects and verified scores.",
            },
            {
              icon: FiShield,
              title: "Creator Moat",
              text: "Signed HLS delivery, dynamic user watermarks, and second-level drop-off analytics.",
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="surface-card p-6 space-y-3 hover:border-[#C6FF3D]/40 transition-colors"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                  {pillar.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {pillar.text}
                </p>
              </div>
            );
          })}
        </section>

        {/* Comparison Matrix */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span className="badge-volt font-mono">THE DIFFERENCE</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
              Generic LMS vs. Coursify
            </h2>
          </div>

          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-100/80 dark:bg-white/[0.03] border-b border-zinc-200 dark:border-white/[0.08] font-mono text-xs uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-6 py-4">Capability</th>
                    <th className="px-6 py-4">Generic LMS Clones</th>
                    <th className="px-6 py-4 text-lime-700 dark:text-[#C6FF3D]">
                      Coursify
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
                  {comparisonRows.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-6 py-4 font-semibold text-zinc-950 dark:text-white">
                        {row.feature}
                      </td>
                      <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400">
                        <span className="inline-flex items-center gap-2">
                          <FiX className="h-4 w-4 text-rose-500 shrink-0" />
                          {row.generic}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-zinc-900 dark:text-zinc-100 font-medium">
                        <span className="inline-flex items-center gap-2">
                          <FiCheck className="h-4 w-4 text-emerald-500 dark:text-[#C6FF3D] shrink-0" />
                          {row.coursify}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Inspirational Voices */}
        <section className="space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
              Ideas That Guide Our Craft
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Perspectives on education, curiosity, and mastery.
            </p>
          </div>

          <CarouselSlide
            {...celebrities[activeSlide]}
            currentIndex={activeSlide}
            totalSlides={celebrities.length}
            onPrev={handlePrev}
            onNext={handleNext}
            onSelect={setActiveSlide}
          />
        </section>
      </div>
    </HomeLayout>
  );
}

export default AboutUs;

import { useState } from "react";
import { FiAward, FiBookOpen, FiUsers } from "react-icons/fi";
import { Link } from "react-router-dom";

import AboutMainImage from "../assets/Images/aboutMainImage.png";
import CarouselSlide from "../components/CarouselSlide";
import { celebrities } from "../Constants/CelebrityData";
import HomeLayout from "../Layouts/HomeLayout";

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

  const current = celebrities[activeSlide];

  return (
    <HomeLayout>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-20">
        {/* Hero */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <section className="space-y-6">
            <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
              Our Mission
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Affordable &amp;{" "}
              <span className="text-amber-500">Quality Education</span> for
              Everyone
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              Our goal is to make high-impact technical and creative education
              accessible around the world. Coursify connects dedicated
              instructors and ambitious learners in a focused environment built
              for sharing real-world skills and knowledge.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/courses" className="btn-brand">
                Explore Courses
              </Link>
              <Link to="/contact" className="btn-secondary-brand">
                Get in Touch
              </Link>
            </div>
          </section>

          <div className="flex justify-center">
            <div className="surface-card p-6 max-w-md w-full">
              <img
                className="w-full h-auto object-contain drop-shadow-xl"
                src={AboutMainImage}
                alt="About Coursify education platform"
              />
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="surface-card p-6 space-y-2">
            <FiBookOpen className="h-6 w-6 text-amber-500" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Practical Curricula
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Every course focuses on real-world workflows, clean architecture,
              and skills you can apply immediately.
            </p>
          </div>
          <div className="surface-card p-6 space-y-2">
            <FiUsers className="h-6 w-6 text-amber-500" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Community Driven
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Built for lifelong learners and passionate educators who believe
              knowledge grows when shared.
            </p>
          </div>
          <div className="surface-card p-6 space-y-2">
            <FiAward className="h-6 w-6 text-amber-500" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Fair Pricing
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              One straightforward annual plan opens our entire library with zero
              per-course upsells.
            </p>
          </div>
        </div>

        {/* Quotes Carousel */}
        <section className="space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Words That Inspire Us
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Timeless perspectives from thinkers, scientists, and builders.
            </p>
          </div>

          <CarouselSlide
            {...current}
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

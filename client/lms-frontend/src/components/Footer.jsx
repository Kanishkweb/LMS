import { BsGithub, BsGlobe, BsLinkedin, BsTwitter } from "react-icons/bs";
import { HiOutlineAcademicCap } from "react-icons/hi2";
import { Link } from "react-router-dom";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-[#060608]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2 space-y-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-zinc-950 dark:text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6FF3D] text-slate-950">
                <HiOutlineAcademicCap className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight">
                Coursify
              </span>
            </Link>
            <p className="max-w-sm text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Structured, industry-grade courses built by practitioners. Learn
              at your own pace with lifetime bundle updates and hands-on video
              curricula.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-950 dark:text-zinc-200 mb-3">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link
                  to="/courses"
                  className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
                >
                  All Courses
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
                >
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-950 dark:text-zinc-200 mb-3">
              Account
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link
                  to="/signup"
                  className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/checkout"
                  className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
                >
                  Pro Subscription
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-200/80 dark:border-white/[0.08] pt-6">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            © {year} Coursify LMS. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-zinc-500 dark:text-zinc-400">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
            >
              <BsGithub className="h-4 w-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
            >
              <BsLinkedin className="h-4 w-4" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Twitter"
              className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
            >
              <BsTwitter className="h-4 w-4" />
            </a>
            <a
              href="https://coursify.example.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Website"
              className="hover:text-lime-700 dark:hover:text-[#C6FF3D] transition-colors"
            >
              <BsGlobe className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

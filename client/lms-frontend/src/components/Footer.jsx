import { BsGithub, BsGlobe, BsLinkedin, BsTwitter } from "react-icons/bs";
import { HiOutlineAcademicCap } from "react-icons/hi2";
import { Link } from "react-router-dom";

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#080c14]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2 space-y-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-slate-900 dark:text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
                <HiOutlineAcademicCap className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight">
                Coursify
              </span>
            </Link>
            <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Structured, industry-grade courses built by practitioners. Learn
              at your own pace with lifetime bundle updates and hands-on video
              curricula.
            </p>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  to="/courses"
                  className="hover:text-amber-500 transition-colors"
                >
                  All Courses
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="hover:text-amber-500 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-amber-500 transition-colors"
                >
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3">
              Account
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link
                  to="/signup"
                  className="hover:text-amber-500 transition-colors"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="hover:text-amber-500 transition-colors"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/checkout"
                  className="hover:text-amber-500 transition-colors"
                >
                  Pro Subscription
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200/80 dark:border-slate-800/80 pt-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {year} Coursify LMS. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="hover:text-amber-500 transition-colors"
            >
              <BsGithub className="h-4 w-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="hover:text-amber-500 transition-colors"
            >
              <BsLinkedin className="h-4 w-4" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Twitter"
              className="hover:text-amber-500 transition-colors"
            >
              <BsTwitter className="h-4 w-4" />
            </a>
            <a
              href="https://coursify.example.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Website"
              className="hover:text-amber-500 transition-colors"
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

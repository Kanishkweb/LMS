import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiClock, FiMail, FiMapPin, FiSend } from "react-icons/fi";

import axiosInstance from "../Helpers/axiosInstance";
import HomeLayout from "../Layouts/HomeLayout";

const Contact = () => {
  const [submitting, setSubmitting] = useState(false);
  const [userInput, setUserInput] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setUserInput((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (!userInput.name.trim() || !userInput.email.trim() || !userInput.message.trim()) {
      toast.error("All fields are mandatory");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userInput.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setSubmitting(true);
    try {
      const promise = axiosInstance.post("/miss/contact", { ...userInput });
      toast.promise(promise, {
        loading: "Sending your message...",
        success: (res) => res?.data?.message || "Message sent successfully",
        error: (err) =>
          err?.response?.data?.message || "Failed to send message",
      });
      const response = await promise;
      if (response?.data?.success) {
        setUserInput({ name: "", email: "", message: "" });
      }
    } catch {
      // handled by toast.promise
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          {/* Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center rounded-full border border-[#C6FF3D]/30 bg-[#C6FF3D]/10 px-3.5 py-1 text-xs font-semibold text-lime-700 dark:text-[#C6FF3D]">
                Contact Support
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-white">
                We&apos;d love to hear from you
              </h1>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Have questions about a course, subscription billing, or becoming
                an instructor? Drop us a message and our team will respond
                shortly.
              </p>
            </div>

            <div className="space-y-4">
              <div className="surface-card p-4 flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
                  <FiMail className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                    Email Support
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    support@coursify.dev
                  </p>
                </div>
              </div>

              <div className="surface-card p-4 flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
                  <FiClock className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                    Response Time
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Usually within 24 hours on business days
                  </p>
                </div>
              </div>

              <div className="surface-card p-4 flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
                  <FiMapPin className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                    Location
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Remote-first Education Platform
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <form
              noValidate
              onSubmit={handleFormSubmit}
              className="surface-card p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                Send us a message
              </h2>

              <div className="space-y-1.5">
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Jane Doe"
                  className="input-field"
                  value={userInput.name}
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  className="input-field"
                  value={userInput.email}
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="message"
                  className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="Tell us how we can help..."
                  className="input-field resize-none"
                  value={userInput.message}
                  onChange={handleInputChange}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-brand w-full py-3"
              >
                <FiSend className="h-4 w-4" />
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </HomeLayout>
  );
};

export default Contact;

# 🎓 Coursify — AI-Powered Learning Management System (LMS)

A full-stack, retention-focused Learning Management System built with **React, Redux Toolkit, Tailwind CSS, Node.js, Express, MongoDB, Cloudinary, Razorpay, and Google OAuth / Gemini AI**. Designed to solve student drop-off, verify real skills via proof-of-work checkpoints, and protect creator content with adaptive HLS streaming and dynamic watermarking.

> **Live App:** [https://lms-zeta-liard.vercel.app/](https://lms-zeta-liard.vercel.app/)

---

## ✨ Key Features

### 1. High-Retention Learning
- **Smart Resume & 5-Minute Recap:** Saves exact playback timestamps, tracks course completion %, and surfaces a personalized 5-minute recap banner when returning after 3+ days away.
- **Full-Year Streak Heatmap:** GitHub/LeetCode-style 365-day green contribution grid on the Learner Profile tracking daily study actions, current streak, and max streak.
- **Cohort Q&A & Nudge Emails:** Per-lecture timestamped Q&A threads (`@ MM:SS` clickable jumps, upvotes, instructor replies) plus automated SMTP nudge emails for inactive learners.
- **Spaced-Repetition Flashcards:** Auto-generated flashcards scheduled at 1-day, 3-day, and 7-day intervals upon lecture or viva completion.

### 2. Contextual AI Tutor & Assessments
- **Timestamp-Aware Doubt Solving:** Students pause any lecture and ask questions grounded in that video's ±90s transcript window and syllabus.
- **Adaptive Post-Lecture Quizzes:** Automatically generates targeted remediation questions when a student misses concepts.
- **AI Viva / Mock Assessment:** 2-step conversational comprehension check scored on conceptual clarity and edge-case reasoning.

### 3. Proof-of-Work & Verifiable Credentials
- **Action-Gated Progression:** Require passing a quiz, submitting a project URL, or both before unlocking the next module.
- **Public Verification URL (`/verify/:certificateId`):** Issues tamper-resistant skill certificates displaying average quiz/viva scores and submitted project links.

### 4. Creator Moat & Piracy Defense
- **Adaptive HLS Streaming + Signed URLs:** Smooth playback via `hls.js` with quality switching and short-lived signed stream access (`GET /api/v1/courses/:courseId/lectures/:lectureId/stream`).
- **Dynamic Watermarking:** Moving overlay displaying the logged-in student's email/ID to deter screen-recording leaks.
- **Upload-Once AI Pipeline:** Uploading a lecture automatically generates timestamped chapters, WebVTT subtitles, downloadable Markdown notes, and a draft quiz.
- **Drop-Off & Rewind Analytics:** Creator dashboard highlights exact timestamps where learners rewind or quit.

### 5. Authentication & Flexible Monetization
- **JWT + Google OAuth 2.0:** Standard email/password auth plus cryptographic Google Sign-In (`POST /api/v1/user/google-auth`).
- **Free Previews, Coupons, Referrals & Webhooks:** Publicly watchable preview lessons, promo coupon engine, referral credits, single-course or Pro annual bundle checkout, and webhook-backed Razorpay verification (`POST /api/v1/payments/webhook`).

---

## 🧱 Tech Stack

- **Frontend:** React 18, Vite, Redux Toolkit, React Router v6, Tailwind CSS, DaisyUI, `hls.js`, Chart.js, React Hot Toast
- **Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT (`httpOnly` cookies), Multer
- **Cloud & Integrations:** Cloudinary (images + HLS video), Razorpay (Subscriptions, Orders & Webhooks), Google Identity Services, Gemini API (with built-in curriculum fallback), Nodemailer (SMTP)

---

## 🚀 Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/Kanishkweb/LMS.git
cd LMS
```

### 2. Install dependencies
```bash
cd server && npm install
cd ../client/lms-frontend && npm install
```

### 3. Configure environment variables

**`server/.env`**
```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/LMS

JWT_SECRET=<your-long-random-secret>
JWT_EXPIRY=7d

GOOGLE_CLIENT_ID=<your-google-oauth-web-client-id>.apps.googleusercontent.com

CLOUDINARY_CLOUD_NAME=<your-cloud-name>
CLOUDINARY_API_KEY=<your-api-key>
CLOUDINARY_API_SECRET=<your-api-secret>

SMPT_SERVICE=gmail
SMPT_MAIL=<your-smtp-email>
SMPT_PASSWORD=<your-smtp-app-password>
SMPT_HOST=smtp.gmail.com
SMPT_PORT=465
CONTACT_US_EMAIL=<your-contact-email>

RAZORPAY_KEY_ID=<rzp_test_key>
RAZORPAY_SECRET=<your-razorpay-secret>
RAZORPAY_PLAN_ID=<plan_id>
RAZORPAY_WEBHOOK_SECRET=<your-razorpay-webhook-secret>

GEMINI_API_KEY=<optional-gemini-api-key>
GEMINI_MODEL=gemini-2.5-flash
```

**`client/lms-frontend/.env`**
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_GOOGLE_CLIENT_ID=<your-google-oauth-web-client-id>.apps.googleusercontent.com
```

### 4. Run locally
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client/lms-frontend
npm run dev
```

---

## 🌐 Production Deployment

1. **Backend (Render / Railway):**
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Set `NODE_ENV=production`, `FRONTEND_URL=https://<your-frontend-domain>`, and all production secrets.
2. **Frontend (Vercel):**
   - Root directory: `client/lms-frontend`
   - Build command: `npm run build` | Output directory: `dist`
   - Set `VITE_API_URL=https://<your-backend-domain>/api/v1` and `VITE_GOOGLE_CLIENT_ID`.
   - `vercel.json` is preconfigured for SPA route rewrites.
3. **Post-Deploy Integrations:**
   - Add your production frontend origin to **Google Cloud Console → Authorized JavaScript origins**.
   - Point **Razorpay Webhooks** to `https://<your-backend-domain>/api/v1/payments/webhook`.
   - Allow `0.0.0.0/0` (or your host's outbound IPs) in **MongoDB Atlas → Network Access**.

---

## 🔗 App Link

- **Production URL:** [https://lms-zeta-liard.vercel.app/](https://lms-zeta-liard.vercel.app/)
- **GitHub Repository:** [https://github.com/Kanishkweb/LMS](https://github.com/Kanishkweb/LMS)

Made with ❤️ by **Kanishk Shakya**

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import {
  FiArrowLeft,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiCpu,
  FiDownload,
  FiExternalLink,
  FiLayers,
  FiLock,
  FiMessageSquare,
  FiPlay,
  FiPlus,
  FiRotateCw,
  FiSearch,
  FiSend,
  FiThumbsUp,
  FiTrash2,
  FiUnlock,
  FiVideo,
  FiX,
  FiZap,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import ConfirmModal from "../../components/ConfirmModal";
import HLSPlayer from "../../components/HLSPlayer";
import axiosInstance from "../../Helpers/axiosInstance";
import HomeLayout from "../../Layouts/HomeLayout";
import {
  deleteCourseLecture,
  getCourseLectures,
} from "../../Redux/Slices/LectureSlice";

function formatMMSS(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = String(Math.floor(s / 60)).padStart(2, "0");
  const rem = String(s % 60).padStart(2, "0");
  return `${m}:${rem}`;
}

function highlightPhrase(text = "", query = "") {
  const q = String(query || "").trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  const lowerQ = q.toLowerCase();
  const parts = String(text).split(regex);
  return parts.map((part, idx) =>
    part.toLowerCase() === lowerQ ? (
      <mark
        key={idx}
        className="rounded bg-[#C6FF3D] px-1 text-[#070709] font-semibold"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function DisplayLecture() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { state } = useLocation();
  const { lectures, loading } = useSelector((state) => state.lecture);
  const { isLoggedIn, role, data: userData } = useSelector(
    (state) => state.auth
  );

  const [currentVideo, setCurrentVideo] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [lectureToDelete, setLectureToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Stream state
  const [streamInfo, setStreamInfo] = useState({
    streamUrl: "",
    fallbackUrl: "",
    streamType: "mp4",
    subtitlesVtt: "",
    watermarkIdentity: "",
    lockedError: "",
  });
  const [currentTime, setCurrentTime] = useState(0);
  const currentTimeRef = useRef(0);
  const [seekRequest, setSeekRequest] = useState(null);
  const lastSavedTimeRef = useRef(0);

  // Retention & progress state
  const [progress, setProgress] = useState({ lectures: [], completionPercent: 0 });
  const [streak, setStreak] = useState({ current: 0, longest: 0, weeklyDays: [] });
  const [showRecap, setShowRecap] = useState(false);
  const [recapSummary, setRecapSummary] = useState(null);
  const [dueFlashcards, setDueFlashcards] = useState([]);
  const [flippedCardId, setFlippedCardId] = useState(null);

  // AI Tutor + Free YouTube-style Transcript Search state
  const [doubtQuestion, setDoubtQuestion] = useState("");
  const [doubtReply, setDoubtReply] = useState(null);
  const [askingDoubt, setAskingDoubt] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searchingMoments, setSearchingMoments] = useState(false);

  // Adaptive Quiz state
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [remediationAnswers, setRemediationAnswers] = useState({});
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // AI Viva state
  const [vivaQuestion, setVivaQuestion] = useState("");
  const [vivaAnswer, setVivaAnswer] = useState("");
  const [vivaStep, setVivaStep] = useState(1);
  const [vivaHistory, setVivaHistory] = useState([]);
  const [vivaBusy, setVivaBusy] = useState(false);

  // Project proof-of-work state
  const [projectUrl, setProjectUrl] = useState("");
  const [projectNotes, setProjectNotes] = useState("");
  const [submittingProject, setSubmittingProject] = useState(false);

  // Q&A discussions state
  const [threads, setThreads] = useState([]);
  const [newThreadQuestion, setNewThreadQuestion] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});

  // Certificate & AI pipeline state
  const [issuingCert, setIssuingCert] = useState(false);
  const [runningPipeline, setRunningPipeline] = useState(false);

  const courseId = state?._id;
  const activeLecture = lectures?.[currentVideo];
  const isAdmin = role === "ADMIN";
  const hasFullAccess =
    isAdmin ||
    userData?.subscription?.status === "active" ||
    (userData?.purchasedCourses || []).some(
      (id) => String(id?._id || id) === String(courseId)
    );

  const loadProgressAndCards = useCallback(async () => {
    if (!isLoggedIn || !courseId) return;
    try {
      const [progRes, cardsRes] = await Promise.all([
        axiosInstance.get(`/learning/progress/${courseId}`),
        axiosInstance.get(`/learning/flashcards/due?courseId=${courseId}`),
      ]);
      if (progRes.data?.progress) setProgress(progRes.data.progress);
      if (progRes.data?.streak) setStreak(progRes.data.streak);
      setShowRecap(Boolean(progRes.data?.showRecap));
      setRecapSummary(progRes.data?.recapSummary || null);
      setDueFlashcards(cardsRes.data?.dueCards || []);
    } catch {
      // ignore silently
    }
  }, [isLoggedIn, courseId]);

  useEffect(() => {
    if (!courseId) {
      navigate("/courses", { replace: true });
      return;
    }
    dispatch(getCourseLectures(courseId));
    loadProgressAndCards();
  }, [courseId, dispatch, navigate, loadProgressAndCards]);

  // Load signed stream URL & Q&A when active lecture changes
  useEffect(() => {
    if (!courseId || !activeLecture?._id) return;

    setDoubtReply(null);
    setSearchQuery("");
    setSearchResults(null);
    setQuizAnswers({});
    setQuizResult(null);
    setRemediationAnswers({});
    setVivaQuestion("");
    setVivaHistory([]);
    setVivaStep(1);

    async function loadLectureAssets() {
      try {
        const streamRes = await axiosInstance.get(
          `/courses/${courseId}/lectures/${activeLecture._id}/stream`
        );
        setStreamInfo({
          streamUrl: streamRes.data.streamUrl,
          fallbackUrl: streamRes.data.fallbackUrl,
          streamType: streamRes.data.streamType,
          subtitlesVtt: streamRes.data.subtitlesVtt || "",
          watermarkIdentity: streamRes.data.watermarkIdentity || "",
          lockedError: "",
        });
      } catch (err) {
        setStreamInfo({
          streamUrl: "",
          fallbackUrl: "",
          streamType: "mp4",
          subtitlesVtt: "",
          watermarkIdentity: "",
          lockedError:
            err?.response?.data?.message ||
            "Subscribe or purchase this course to watch this lecture.",
        });
      }

      try {
        const discRes = await axiosInstance.get(
          `/learning/discussions/${courseId}/${activeLecture._id}`
        );
        setThreads(discRes.data?.threads || []);
      } catch {
        setThreads([]);
      }
    }

    loadLectureAssets();
  }, [courseId, activeLecture?._id]);

  // Log drop-off ONLY when switching lectures or leaving the page (never every second!)
  useEffect(() => {
    const lectureIdForCleanup = activeLecture?._id;
    return () => {
      const lastSec = currentTimeRef.current;
      if (isLoggedIn && courseId && lectureIdForCleanup && lastSec > 5) {
        axiosInstance
          .post("/learning/analytics/dropoff", {
            courseId,
            lectureId: lectureIdForCleanup,
            timestampSeconds: lastSec,
            eventType: "dropoff",
          })
          .catch(() => {});
      }
    };
  }, [isLoggedIn, courseId, activeLecture?._id]);

  const progressByLecture = useMemo(() => {
    const map = {};
    (progress?.lectures || []).forEach((item) => {
      map[item.lectureId] = item;
    });
    return map;
  }, [progress]);

  const isLectureUnlocked = (index) => {
    if (isAdmin) return true;
    const lec = lectures?.[index];
    if (!lec) return false;
    if (!hasFullAccess && !lec.isFreePreview) return false;
    if (index === 0) return true;
    const prev = lectures[index - 1];
    if (!prev || prev.gateType === "none") return true;
    const prevProg = progressByLecture[prev._id];
    if (!prevProg) return false;
    if (prev.gateType === "quiz") return prevProg.quizPassed || prevProg.completed;
    if (prev.gateType === "project") return prevProg.projectSubmitted || prevProg.completed;
    if (prev.gateType === "quiz_and_project") {
      return prevProg.quizPassed && prevProg.projectSubmitted;
    }
    return prevProg.completed;
  };

  const savePlaybackPosition = useCallback(
    async (seconds, duration = 0, completedFlag = undefined) => {
      if (!isLoggedIn || !courseId || !activeLecture?._id) return;
      try {
        const res = await axiosInstance.post(`/learning/progress/${courseId}`, {
          lectureId: activeLecture._id,
          timestamp: seconds,
          duration,
          completed: completedFlag,
        });
        if (res.data?.progress) setProgress(res.data.progress);
        if (res.data?.streak) setStreak(res.data.streak);
        if (completedFlag) loadProgressAndCards();
      } catch {
        // ignore silent save failure
      }
    },
    [isLoggedIn, courseId, activeLecture?._id, loadProgressAndCards]
  );

  const handleTimeUpdate = (time, duration) => {
    setCurrentTime(time);
    currentTimeRef.current = time;
    if (Math.abs(time - lastSavedTimeRef.current) >= 10) {
      lastSavedTimeRef.current = time;
      savePlaybackPosition(time, duration);
      if (isLoggedIn && courseId && activeLecture?._id) {
        axiosInstance
          .post("/learning/analytics/dropoff", {
            courseId,
            lectureId: activeLecture._id,
            timestampSeconds: time,
            eventType: "view",
          })
          .catch(() => {});
      }
    }
  };

  const handleRewind = (time) => {
    if (!isLoggedIn || !courseId || !activeLecture?._id) return;
    axiosInstance
      .post("/learning/analytics/dropoff", {
        courseId,
        lectureId: activeLecture._id,
        timestampSeconds: time,
        eventType: "rewind",
      })
      .catch(() => {});
  };

  const handleSearchMoments = async (e) => {
    e?.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    setSearchingMoments(true);
    try {
      const res = await axiosInstance.post("/ai/search", {
        courseId,
        lectureId: activeLecture._id,
        query: q,
      });
      setSearchResults(res.data?.matches || []);
    } catch {
      // Client-side fallback search over already loaded lecture data
      const lower = q.toLowerCase();
      const localMatches = [
        ...(activeLecture?.transcript || [])
          .filter((s) => s.text?.toLowerCase().includes(lower))
          .map((s) => ({
            source: "transcript",
            timeSeconds: s.startSeconds,
            timestampFormatted: formatMMSS(s.startSeconds),
            text: s.text,
          })),
        ...(activeLecture?.chapters || [])
          .filter((c) => c.title?.toLowerCase().includes(lower))
          .map((c) => ({
            source: "chapter",
            timeSeconds: c.timeSeconds,
            timestampFormatted: formatMMSS(c.timeSeconds),
            text: `Chapter: ${c.title}`,
          })),
      ];
      setSearchResults(localMatches);
    } finally {
      setSearchingMoments(false);
    }
  };

  const handleAskDoubt = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      toast.error("Please sign in to ask the AI Tutor");
      return;
    }
    if (!doubtQuestion.trim()) return;
    setAskingDoubt(true);
    try {
      const res = await axiosInstance.post("/ai/doubt", {
        courseId,
        lectureId: activeLecture._id,
        timestampSeconds: currentTime,
        question: doubtQuestion.trim(),
      });
      setDoubtReply(res.data);
      setDoubtQuestion("");
    } catch (err) {
      toast.error(err?.response?.data?.message || "AI Tutor failed to respond");
    } finally {
      setAskingDoubt(false);
    }
  };

  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      toast.error("Sign in to take graded checkpoints");
      return;
    }
    const total = activeLecture?.quiz?.length || 0;
    const unanswered = Array.from({ length: total }).filter(
      (_, i) => quizAnswers[i] === undefined || quizAnswers[i] === null
    ).length;
    if (unanswered > 0) {
      toast.error(
        `Please answer all questions (${unanswered} remaining) before submitting.`,
        { id: "quiz-incomplete" }
      );
      return;
    }
    const answersArr = Array.from({ length: total }).map(
      (_, i) => quizAnswers[i]
    );
    setSubmittingQuiz(true);
    try {
      const res = await axiosInstance.post("/ai/quiz/submit", {
        courseId,
        lectureId: activeLecture._id,
        answers: answersArr,
      });
      setQuizResult(res.data);
      if (res.data?.progress) setProgress(res.data.progress);
      if (res.data?.passed) {
        toast.success(`Passed with ${res.data.score}%! Next lecture unlocked.`, {
          id: "quiz-result",
        });
      } else {
        toast(
          `Scored ${res.data.score}%. Review the explanations or complete the follow-up below.`,
          { icon: "🎯", id: "quiz-result" }
        );
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to submit quiz");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleRetakeQuiz = () => {
    setQuizAnswers({});
    setQuizResult(null);
    setRemediationAnswers({});
  };

  const handleRemediationSubmit = async (e) => {
    e.preventDefault();
    const questions = quizResult?.adaptiveFollowups || [];
    const unanswered = questions.filter(
      (_, i) =>
        remediationAnswers[i] === undefined || remediationAnswers[i] === null
    ).length;
    if (unanswered > 0) {
      toast.error(
        `Please answer all remediation questions (${unanswered} remaining).`,
        { id: "rem-incomplete" }
      );
      return;
    }
    const answers = questions.map((_, i) => remediationAnswers[i]);
    setSubmittingQuiz(true);
    try {
      const res = await axiosInstance.post("/ai/quiz/remediation", {
        courseId,
        lectureId: activeLecture._id,
        questions,
        answers,
      });
      if (res.data?.progress) setProgress(res.data.progress);
      if (res.data?.passed) {
        toast.success("Remediation passed! Checkpoint unlocked.");
        setQuizResult((prev) => ({ ...prev, passed: true, adaptiveFollowups: [] }));
      } else {
        toast.error("Review the hints and try the remediation again.");
      }
    } catch {
      toast.error("Failed to submit remediation quiz");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleStartViva = async () => {
    if (!isLoggedIn) {
      toast.error("Please sign in to take the AI Viva");
      return;
    }
    setVivaBusy(true);
    try {
      const res = await axiosInstance.post("/ai/viva/start", {
        courseId,
        lectureId: activeLecture._id,
      });
      setVivaQuestion(res.data.question);
      setVivaStep(1);
      setVivaHistory([]);
    } catch {
      toast.error("Could not start AI Viva");
    } finally {
      setVivaBusy(false);
    }
  };

  const handleSubmitViva = async (e) => {
    e.preventDefault();
    if (vivaAnswer.trim().length < 10) {
      toast.error("Please write at least a short sentence (10+ characters).", {
        id: "viva-short",
      });
      return;
    }
    setVivaBusy(true);
    try {
      const res = await axiosInstance.post("/ai/viva/answer", {
        courseId,
        lectureId: activeLecture._id,
        question: vivaQuestion,
        answer: vivaAnswer.trim(),
        step: vivaStep,
      });
      setVivaHistory((prev) => [
        ...prev,
        {
          question: vivaQuestion,
          answer: vivaAnswer.trim(),
          score: res.data.score,
          feedback: res.data.feedback,
        },
      ]);
      setVivaAnswer("");
      if (res.data?.progress) setProgress(res.data.progress);
      if (res.data.nextQuestion) {
        setVivaQuestion(res.data.nextQuestion);
        setVivaStep((s) => s + 1);
      } else {
        setVivaQuestion("");
        toast.success(`AI Viva completed! Score: ${res.data.score}%`);
        loadProgressAndCards();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Viva evaluation failed");
    } finally {
      setVivaBusy(false);
    }
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      toast.error("Sign in to submit proof-of-work");
      return;
    }
    if (!projectUrl.trim()) {
      toast.error("Enter a GitHub or live project URL");
      return;
    }
    setSubmittingProject(true);
    try {
      const res = await axiosInstance.post(
        `/learning/project/${courseId}/${activeLecture._id}`,
        { projectUrl: projectUrl.trim(), projectNotes: projectNotes.trim() }
      );
      if (res.data?.progress) setProgress(res.data.progress);
      toast.success(res.data?.message || "Project submitted!");
      setProjectUrl("");
      setProjectNotes("");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Project submission failed");
    } finally {
      setSubmittingProject(false);
    }
  };

  const handlePostDiscussion = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      toast.error("Sign in to post in Q&A");
      return;
    }
    if (!newThreadQuestion.trim()) return;
    try {
      const res = await axiosInstance.post(
        `/learning/discussions/${courseId}/${activeLecture._id}`,
        {
          question: newThreadQuestion.trim(),
          timestampSeconds: currentTime,
        }
      );
      if (res.data?.thread) {
        setThreads((prev) => [...prev, res.data.thread]);
        setNewThreadQuestion("");
      }
    } catch {
      toast.error("Failed to post question");
    }
  };

  const handleReplyDiscussion = async (discussionId) => {
    const body = replyDrafts[discussionId];
    if (!body?.trim()) return;
    try {
      const res = await axiosInstance.post(
        `/learning/discussions/${discussionId}/reply`,
        { body: body.trim() }
      );
      if (res.data?.thread) {
        setThreads((prev) =>
          prev.map((t) => (t._id === discussionId ? res.data.thread : t))
        );
        setReplyDrafts((prev) => ({ ...prev, [discussionId]: "" }));
      }
    } catch {
      toast.error("Failed to post reply");
    }
  };

  const handleUpvote = async (discussionId) => {
    if (!isLoggedIn) return;
    try {
      const res = await axiosInstance.post(
        `/learning/discussions/${discussionId}/upvote`
      );
      if (res.data?.thread) {
        setThreads((prev) =>
          prev.map((t) => (t._id === discussionId ? res.data.thread : t))
        );
      }
    } catch {
      // ignore
    }
  };

  const handleReviewFlashcard = async (cardId, rating) => {
    try {
      const res = await axiosInstance.post(
        `/learning/flashcards/${cardId}/review`,
        { rating }
      );
      toast.success(res.data?.message || "Reviewed!");
      setDueFlashcards((prev) => prev.filter((c) => c._id !== cardId));
      setFlippedCardId(null);
    } catch {
      toast.error("Failed to schedule review");
    }
  };

  const handleDownloadNotes = () => {
    const content =
      activeLecture?.notesMarkdown ||
      `# ${activeLecture?.title}\n\n${activeLecture?.description}`;
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(activeLecture?.title || "lecture-notes")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleFreePreview = async (lecId) => {
    try {
      const res = await axiosInstance.patch(
        `/courses/${courseId}/lectures/${lecId}/preview`
      );
      toast.success(res.data?.message || "Updated");
      dispatch(getCourseLectures(courseId));
    } catch {
      toast.error("Could not update preview setting");
    }
  };

  const handleRunAIPipeline = async () => {
    if (!activeLecture?._id) return;
    setRunningPipeline(true);
    try {
      const res = await axiosInstance.post(
        `/ai/pipeline/${courseId}/${activeLecture._id}`
      );
      toast.success(res.data?.message || "AI assets generated!");
      dispatch(getCourseLectures(courseId));
    } catch {
      toast.error("AI pipeline failed");
    } finally {
      setRunningPipeline(false);
    }
  };

  const handleClaimCertificate = async () => {
    if (!isLoggedIn) {
      toast.error("Sign in to claim your certificate");
      return;
    }
    setIssuingCert(true);
    try {
      const res = await axiosInstance.post(`/certificates/issue/${courseId}`);
      if (res.data?.certificate?.certificateId) {
        toast.success(res.data.message);
        navigate(`/verify/${res.data.certificate.certificateId}`);
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Complete all checkpoints first"
      );
    } finally {
      setIssuingCert(false);
    }
  };

  async function confirmDeleteLecture() {
    if (!lectureToDelete || !courseId) return;
    setDeleting(true);
    await dispatch(
      deleteCourseLecture({
        courseId,
        lectureId: lectureToDelete._id,
      })
    );
    await dispatch(getCourseLectures(courseId));
    setDeleting(false);
    setLectureToDelete(null);
  }

  if (!courseId) return null;

  const activeLecProgress = activeLecture
    ? progressByLecture[activeLecture._id]
    : null;

  return (
    <HomeLayout>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigate("/course/description", { state })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400 hover:text-lime-700 dark:hover:text-[#C6FF3D]"
            >
              <FiArrowLeft className="h-3.5 w-3.5" />
              Course Overview
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-white">
              {state?.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isLoggedIn && (
              <div className="surface-card px-3.5 py-2 flex items-center gap-2 text-xs font-semibold">
                <FiZap className="h-4 w-4 text-lime-700 dark:text-[#C6FF3D]" />
                <span>{streak?.current || 0}d streak</span>
              </div>
            )}

            {lectures?.length > 0 && (
              <div className="surface-card px-4 py-2 flex items-center gap-3">
                <div className="w-24 h-2 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${progress?.completionPercent || 0}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {progress?.completionPercent || 0}% complete
                </span>
              </div>
            )}

            {(progress?.completionPercent >= 100 || isAdmin) && isLoggedIn && (
              <button
                type="button"
                onClick={handleClaimCertificate}
                disabled={issuingCert}
                className="btn-secondary-brand py-2 px-4 text-xs border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
              >
                <FiAward className="h-4 w-4" />
                {issuingCert ? "Issuing..." : "Verified Certificate"}
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  navigate("/course/addlecture", { state: { ...state } })
                }
                className="btn-brand py-2 px-4 text-xs"
              >
                <FiPlus className="h-4 w-4" />
                Add Lecture
              </button>
            )}
          </div>
        </div>

        {/* 3+ Day Inactivity "5-Minute Recap" Banner */}
        {showRecap && recapSummary && (
          <div className="surface-card p-5 border-[#C6FF3D]/40 bg-[#C6FF3D]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lime-700 dark:text-[#C6FF3D]">
                <FiRotateCw className="h-3.5 w-3.5" />
                Welcome back after {recapSummary.daysAway} days — 5-Minute Recap
              </span>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                Last watched: {recapSummary.lastLectureTitle}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                {recapSummary.keyPoints?.length > 0
                  ? `Key topics: ${recapSummary.keyPoints.join(" • ")}`
                  : "Review your due flashcards and resume right from your saved timestamp."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const idx = lectures.findIndex(
                  (l) => l._id === recapSummary.lastLectureId
                );
                if (idx >= 0) setCurrentVideo(idx);
                setShowRecap(false);
              }}
              className="btn-brand shrink-0 py-2 px-4 text-xs"
            >
              Resume Lesson
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 animate-pulse">
            <div className="lg:col-span-8 surface-card aspect-video bg-slate-200 dark:bg-zinc-800" />
            <div className="lg:col-span-4 surface-card h-96 bg-slate-200 dark:bg-zinc-800" />
          </div>
        ) : lectures && lectures.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left Main Player + Interactive Tabs */}
            <div className="lg:col-span-8 space-y-5">
              {streamInfo.lockedError ? (
                <div className="surface-card aspect-video flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C6FF3D]/15 text-lime-700 dark:text-[#C6FF3D]">
                    <FiLock className="h-7 w-7" />
                  </span>
                  <div className="space-y-1 max-w-md">
                    <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                      Lecture Locked
                    </h2>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {streamInfo.lockedError}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(isLoggedIn ? "/checkout" : "/login", {
                        state: { courseId, courseTitle: state.title },
                      })
                    }
                    className="btn-brand"
                  >
                    {isLoggedIn ? "Unlock Course / Go Pro" : "Sign In to Unlock"}
                  </button>
                </div>
              ) : (
                <HLSPlayer
                  streamUrl={streamInfo.streamUrl}
                  fallbackUrl={streamInfo.fallbackUrl}
                  streamType={streamInfo.streamType}
                  subtitlesVtt={streamInfo.subtitlesVtt}
                  watermarkIdentity={streamInfo.watermarkIdentity}
                  initialTimestamp={activeLecProgress?.lastTimestamp || 0}
                  seekToRequest={seekRequest}
                  onTimeUpdate={handleTimeUpdate}
                  onRewind={handleRewind}
                  onPauseOrEnd={(t, ended) =>
                    savePlaybackPosition(t, 0, ended ? true : undefined)
                  }
                />
              )}

              {/* Workspace Tabs */}
              <div className="surface-card overflow-hidden">
                <div className="flex flex-wrap items-center gap-1 border-b border-zinc-200 dark:border-white/[0.08] px-3 pt-3">
                  {[
                    { id: "overview", label: "Overview & Notes", icon: FiBookOpen },
                    { id: "ai-tutor", label: "AI Tutor", icon: FiCpu },
                    { id: "checkpoint", label: "Quiz, Viva & Project", icon: FiCheckCircle },
                    { id: "qa", label: `Q&A (${threads.length})`, icon: FiMessageSquare },
                    {
                      id: "flashcards",
                      label: `Flashcards (${dueFlashcards.length})`,
                      icon: FiLayers,
                    },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-t-xl px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                          activeTab === tab.id
                            ? "border-[#C6FF3D] text-lime-700 dark:text-[#C6FF3D] bg-[#C6FF3D]/5"
                            : "border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="p-6">
                  {/* Tab 1: Overview, Chapters & Notes */}
                  {activeTab === "overview" && (
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-lime-700 dark:text-[#C6FF3D]">
                            Lecture {currentVideo + 1} of {lectures.length}
                          </span>
                          <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                            {activeLecture?.title}
                          </h2>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={handleDownloadNotes}
                            className="btn-secondary-brand py-2 px-3.5 text-xs"
                          >
                            <FiDownload className="h-3.5 w-3.5" />
                            Download Notes (.md)
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              disabled={runningPipeline}
                              onClick={handleRunAIPipeline}
                              className="btn-brand py-2 px-3.5 text-xs"
                            >
                              <FiCpu className="h-3.5 w-3.5" />
                              {runningPipeline
                                ? "Generating..."
                                : "Regenerate AI Assets"}
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {activeLecture?.description}
                      </p>

                      {/* Chapters */}
                      {activeLecture?.chapters?.length > 0 && (
                        <div className="space-y-2.5">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            Timestamped Chapters
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {activeLecture.chapters.map((ch, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  setSeekRequest({
                                    seconds: ch.timeSeconds,
                                    nonce: Date.now(),
                                  })
                                }
                                className="flex items-center gap-3 rounded-xl border border-zinc-200 dark:border-white/[0.08] px-3.5 py-2.5 text-left hover:border-[#C6FF3D] transition-colors"
                              >
                                <span className="rounded-lg bg-[#C6FF3D]/15 px-2 py-0.5 font-mono text-xs font-bold text-lime-700 dark:text-[#C6FF3D]">
                                  {formatMMSS(ch.timeSeconds)}
                                </span>
                                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                                  {ch.title}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Study Notes Preview */}
                      {activeLecture?.notesMarkdown && (
                        <div className="rounded-xl bg-[#F5F4EF] dark:bg-[#0A0A0E] border border-zinc-200/80 dark:border-white/[0.08] p-4 space-y-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            AI Study Notes
                          </h3>
                          <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                            {activeLecture.notesMarkdown}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab 2: Free YouTube-Style Search + Timestamp-Aware AI Tutor */}
                  {activeTab === "ai-tutor" && (
                    <div className="space-y-6">
                      {/* Free Keyword / Phrase Moment Search */}
                      <div className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-[#F5F4EF]/60 dark:bg-white/[0.02] p-4 sm:p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                              <FiSearch className="h-4 w-4 text-lime-700 dark:text-[#C6FF3D]" />
                              Search in Lecture
                            </h2>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                              Type any word or phrase to jump straight to that
                              exact moment (like YouTube — 100% free).
                            </p>
                          </div>
                          <span className="badge-volt font-mono text-[10px]">
                            FREE • INSTANT
                          </span>
                        </div>

                        <form onSubmit={handleSearchMoments} className="flex gap-2">
                          <div className="relative flex-1">
                            <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                            <input
                              type="text"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder="Search a word or phrase (e.g. state, edge cases, setup)..."
                              className="input-field pl-10 pr-9"
                            />
                            {searchQuery && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSearchQuery("");
                                  setSearchResults(null);
                                }}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
                              >
                                <FiX className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                          <button
                            type="submit"
                            disabled={searchingMoments}
                            className="btn-brand shrink-0"
                          >
                            {searchingMoments ? "Searching..." : "Find"}
                          </button>
                        </form>

                        {Array.isArray(searchResults) && (
                          <div className="space-y-2">
                            {searchResults.length === 0 ? (
                              <p className="text-xs text-zinc-500 py-2">
                                No matching moments found for &ldquo;{searchQuery}&rdquo;. Try a shorter keyword from the lesson.
                              </p>
                            ) : (
                              <>
                                <p className="font-mono text-[11px] text-zinc-500">
                                  {searchResults.length} matching{" "}
                                  {searchResults.length === 1 ? "moment" : "moments"} found
                                </p>
                                <ul className="space-y-2 max-h-60 overflow-y-auto">
                                  {searchResults.map((hit, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-3 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#0A0A0E] p-3 text-xs sm:text-sm"
                                    >
                                      {hit.source !== "notes" ? (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSeekRequest({
                                              seconds: hit.timeSeconds,
                                              nonce: Date.now(),
                                            })
                                          }
                                          className="shrink-0 rounded-lg bg-[#C6FF3D] px-2.5 py-1 font-mono text-xs font-bold text-[#070709] hover:bg-[#d5ff6b] transition-colors"
                                        >
                                          @ {hit.timestampFormatted}
                                        </button>
                                      ) : (
                                        <span className="shrink-0 rounded-lg bg-zinc-200 dark:bg-zinc-800 px-2 py-1 font-mono text-[10px] font-semibold text-zinc-600 dark:text-zinc-300">
                                          NOTES
                                        </span>
                                      )}
                                      <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                                        {highlightPhrase(hit.text, searchQuery)}
                                      </p>
                                    </li>
                                  ))}
                                </ul>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Timestamp-Aware AI Tutor Q&A */}
                      <div className="space-y-3 pt-1">
                        <div>
                          <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                            Ask Contextual Tutor
                          </h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            Pause and ask a question grounded in the transcript
                            around{" "}
                            <span className="font-mono font-bold text-lime-700 dark:text-[#C6FF3D]">
                              {formatMMSS(currentTime)}
                            </span>
                            .
                          </p>
                        </div>

                        <form onSubmit={handleAskDoubt} className="flex gap-2">
                          <input
                            type="text"
                            value={doubtQuestion}
                            onChange={(e) => setDoubtQuestion(e.target.value)}
                            placeholder={`Ask about what's explained at ${formatMMSS(
                              currentTime
                            )}...`}
                            className="input-field flex-1"
                          />
                          <button
                            type="submit"
                            disabled={askingDoubt}
                            className="btn-secondary-brand shrink-0"
                          >
                            <FiSend className="h-4 w-4" />
                            {askingDoubt ? "Thinking..." : "Ask Tutor"}
                          </button>
                        </form>

                        {doubtReply && (
                          <div className="rounded-2xl border border-[#C6FF3D]/30 bg-[#C6FF3D]/5 p-5 space-y-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-lime-700 dark:text-[#C6FF3D]">
                                Grounded at {doubtReply.timestampFormatted} •{" "}
                                {doubtReply.chapterTitle}
                              </span>
                              <span className="rounded bg-zinc-200 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-mono">
                                {doubtReply.aiPowered ? "Gemini AI" : "Transcript Search"}
                              </span>
                            </div>
                            <p className="text-sm text-zinc-800 dark:text-zinc-200 whitespace-pre-line leading-relaxed">
                              {doubtReply.answer}
                            </p>
                            {doubtReply.matchedMoments?.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {doubtReply.matchedMoments
                                  .filter((m) => m.source !== "notes")
                                  .slice(0, 4)
                                  .map((m, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() =>
                                        setSeekRequest({
                                          seconds: m.timeSeconds,
                                          nonce: Date.now(),
                                        })
                                      }
                                      className="rounded-lg bg-[#C6FF3D]/20 px-2.5 py-1 font-mono text-xs font-bold text-lime-800 dark:text-[#C6FF3D] hover:bg-[#C6FF3D] hover:text-[#070709] transition-colors"
                                    >
                                      Jump to @ {m.timestampFormatted}
                                    </button>
                                  ))}
                              </div>
                            )}
                            {doubtReply.followUpPrompt && (
                              <p className="text-xs italic text-zinc-600 dark:text-zinc-400 border-t border-[#C6FF3D]/20 pt-2">
                                Check your understanding: {doubtReply.followUpPrompt}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Tab 3: Adaptive Quiz, AI Viva & Proof-of-Work Project */}
                  {activeTab === "checkpoint" && (
                    <div className="space-y-8">
                      {/* Adaptive Quiz */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                              Adaptive Post-Lecture Quiz
                            </h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                              Score 70%+ to unlock the next module. Missed
                              answers trigger targeted remediation.
                            </p>
                          </div>
                          {activeLecProgress?.quizPassed && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
                              <FiCheckCircle className="h-3.5 w-3.5" /> Passed (
                              {activeLecProgress.quizScore}%)
                            </span>
                          )}
                        </div>

                        {activeLecture?.quiz?.length > 0 ? (
                          <form onSubmit={handleQuizSubmit} className="space-y-4">
                            {activeLecture.quiz.map((q, qIdx) => {
                              const graded = quizResult?.gradedResults?.[qIdx];
                              return (
                                <div
                                  key={qIdx}
                                  className={`rounded-xl border p-4 space-y-2.5 transition-colors ${
                                    graded
                                      ? graded.isCorrect
                                        ? "border-emerald-500/40 bg-emerald-500/5"
                                        : "border-rose-500/40 bg-rose-500/5"
                                      : "border-zinc-200 dark:border-white/[0.08]"
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                                      {qIdx + 1}. {q.question}
                                    </p>
                                    {graded && (
                                      <span
                                        className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                          graded.isCorrect
                                            ? "bg-emerald-500/20 text-emerald-500"
                                            : "bg-rose-500/20 text-rose-500"
                                        }`}
                                      >
                                        {graded.isCorrect ? "CORRECT" : "REVIEW"}
                                      </span>
                                    )}
                                  </div>
                                  <div className="space-y-1.5">
                                    {q.options.map((opt, oIdx) => {
                                      const isSelected = quizAnswers[qIdx] === oIdx;
                                      const isCorrectOpt = graded?.correctIndex === oIdx;
                                      const isWrongPicked =
                                        graded && isSelected && !graded.isCorrect;

                                      return (
                                        <label
                                          key={oIdx}
                                          className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs sm:text-sm transition-colors ${
                                            graded
                                              ? isCorrectOpt
                                                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold"
                                                : isWrongPicked
                                                  ? "border-rose-500/50 bg-rose-500/15 text-rose-800 dark:text-rose-300"
                                                  : "border-transparent text-zinc-500 dark:text-zinc-400"
                                              : isSelected
                                                ? "border-[#C6FF3D]/60 bg-[#C6FF3D]/10 text-zinc-950 dark:text-white cursor-pointer"
                                                : "border-transparent text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05] cursor-pointer"
                                          }`}
                                        >
                                          <input
                                            type="radio"
                                            disabled={Boolean(graded)}
                                            name={`quiz-${qIdx}`}
                                            checked={isSelected}
                                            onChange={() =>
                                              setQuizAnswers((prev) => ({
                                                ...prev,
                                                [qIdx]: oIdx,
                                              }))
                                            }
                                            className="accent-lime-500"
                                          />
                                          <span>{opt}</span>
                                        </label>
                                      );
                                    })}
                                  </div>
                                  {graded?.explanation && (
                                    <p className="text-xs text-zinc-600 dark:text-zinc-300 border-t border-zinc-200/70 dark:border-white/[0.08] pt-2">
                                      <strong>Explanation:</strong>{" "}
                                      {graded.explanation}
                                    </p>
                                  )}
                                </div>
                              );
                            })}

                            <div className="flex flex-wrap items-center gap-3">
                              {!quizResult ? (
                                <button
                                  type="submit"
                                  disabled={submittingQuiz}
                                  className="btn-brand"
                                >
                                  {submittingQuiz ? "Grading..." : "Submit Quiz"}
                                </button>
                              ) : (
                                <>
                                  <span
                                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                                      quizResult.passed
                                        ? "bg-emerald-500/15 text-emerald-500"
                                        : "bg-rose-500/15 text-rose-500"
                                    }`}
                                  >
                                    Score: {quizResult.score}% —{" "}
                                    {quizResult.passed ? "Passed!" : "Needs Review"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={handleRetakeQuiz}
                                    className="btn-secondary-brand py-2 px-4 text-xs"
                                  >
                                    <FiRotateCw className="h-3.5 w-3.5" />
                                    Retake Quiz
                                  </button>
                                </>
                              )}
                            </div>
                          </form>
                        ) : (
                          <div className="rounded-xl border border-dashed border-zinc-300 dark:border-white/15 p-5 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs text-zinc-500">
                              No quiz generated for this lecture yet.
                            </p>
                            {isAdmin && (
                              <button
                                type="button"
                                disabled={runningPipeline}
                                onClick={handleRunAIPipeline}
                                className="btn-brand py-2 px-4 text-xs"
                              >
                                <FiCpu className="h-3.5 w-3.5" />
                                {runningPipeline
                                  ? "Generating..."
                                  : "Generate AI Quiz"}
                              </button>
                            )}
                          </div>
                        )}

                        {/* Adaptive Remediation Follow-Ups */}
                        {quizResult &&
                          !quizResult.passed &&
                          quizResult.adaptiveFollowups?.length > 0 && (
                            <form
                              onSubmit={handleRemediationSubmit}
                              className="rounded-2xl border border-[#C6FF3D]/40 bg-[#C6FF3D]/5 p-5 space-y-4"
                            >
                              <div>
                                <h4 className="font-display text-base font-bold text-lime-700 dark:text-[#C6FF3D]">
                                  Targeted Remediation (Missed:{" "}
                                  {quizResult.missedConcepts?.join(", ")})
                                </h4>
                                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                                  Answer these focused follow-ups to demonstrate
                                  comprehension and unlock the next lesson.
                                </p>
                              </div>

                              {quizResult.adaptiveFollowups.map((rq, idx) => (
                                <div key={idx} className="space-y-2">
                                  <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                                    {rq.question}
                                  </p>
                                  {rq.options.map((opt, oIdx) => (
                                    <label
                                      key={oIdx}
                                      className="flex items-center gap-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer"
                                    >
                                      <input
                                        type="radio"
                                        name={`rem-${idx}`}
                                        checked={remediationAnswers[idx] === oIdx}
                                        onChange={() =>
                                          setRemediationAnswers((prev) => ({
                                            ...prev,
                                            [idx]: oIdx,
                                          }))
                                        }
                                        className="accent-lime-500"
                                      />
                                      <span>{opt}</span>
                                    </label>
                                  ))}
                                </div>
                              ))}

                              <button
                                type="submit"
                                disabled={submittingQuiz}
                                className="btn-brand"
                              >
                                Complete Remediation
                              </button>
                            </form>
                          )}
                      </div>

                      {/* AI Viva Mock Assessment */}
                      <div className="border-t border-zinc-200 dark:border-white/[0.08] pt-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                              AI Viva / Mock Assessment
                            </h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                              Conversational comprehension check scored on
                              reasoning &amp; edge-case depth.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleStartViva}
                            disabled={vivaBusy}
                            className="btn-secondary-brand py-2 px-4 text-xs"
                          >
                            {vivaQuestion ? "Restart Viva" : "Start AI Viva"}
                          </button>
                        </div>

                        {vivaHistory.map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl bg-[#F5F4EF] dark:bg-[#0A0A0E] border border-zinc-200/80 dark:border-white/[0.08] p-4 space-y-2 text-xs"
                          >
                            <p className="font-semibold text-zinc-950 dark:text-white">
                              Q{idx + 1}: {item.question}
                            </p>
                            <p className="text-zinc-600 dark:text-zinc-300">
                              Your answer: {item.answer}
                            </p>
                            <p className="font-semibold text-emerald-500">
                              Score: {item.score}% — {item.feedback}
                            </p>
                          </div>
                        ))}

                        {vivaQuestion && (
                          <form onSubmit={handleSubmitViva} className="space-y-3">
                            <div className="rounded-xl bg-[#C6FF3D]/10 border border-[#C6FF3D]/30 p-3.5 space-y-1">
                              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-lime-700 dark:text-[#C6FF3D]">
                                Viva Question {vivaStep} of 2
                              </span>
                              <p className="text-sm font-medium text-zinc-950 dark:text-white">
                                {vivaQuestion}
                              </p>
                            </div>
                            <textarea
                              rows={3}
                              value={vivaAnswer}
                              onChange={(e) => setVivaAnswer(e.target.value)}
                              placeholder="Explain your reasoning in your own words..."
                              className="input-field resize-none"
                            />
                            <button
                              type="submit"
                              disabled={vivaBusy}
                              className="btn-brand py-2 px-5 text-xs"
                            >
                              {vivaBusy ? "Evaluating..." : "Submit Viva Answer"}
                            </button>
                          </form>
                        )}
                      </div>

                      {/* Mini-Project Proof-of-Work Submission */}
                      <div className="border-t border-zinc-200 dark:border-white/[0.08] pt-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                              Mini-Project Proof-of-Work
                            </h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                              Attach your GitHub repo or live demo URL—displayed
                              on your public skill certificate.
                            </p>
                          </div>
                          {activeLecProgress?.projectSubmitted && (
                            <a
                              href={activeLecProgress.projectUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500 hover:underline"
                            >
                              Submitted <FiExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>

                        <form onSubmit={handleProjectSubmit} className="space-y-3">
                          <input
                            type="url"
                            value={projectUrl}
                            onChange={(e) => setProjectUrl(e.target.value)}
                            placeholder="https://github.com/username/project-checkpoint"
                            className="input-field"
                          />
                          <input
                            type="text"
                            value={projectNotes}
                            onChange={(e) => setProjectNotes(e.target.value)}
                            placeholder="Short implementation notes (optional)"
                            className="input-field"
                          />
                          <button
                            type="submit"
                            disabled={submittingProject}
                            className="btn-secondary-brand py-2 px-5 text-xs"
                          >
                            {submittingProject
                              ? "Saving..."
                              : "Submit Proof-of-Work"}
                          </button>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* Tab 4: Timestamped Cohort Q&A */}
                  {activeTab === "qa" && (
                    <div className="space-y-5">
                      <form onSubmit={handlePostDiscussion} className="flex gap-2">
                        <input
                          type="text"
                          value={newThreadQuestion}
                          onChange={(e) => setNewThreadQuestion(e.target.value)}
                          placeholder={`Ask peers & instructor at ${formatMMSS(
                            currentTime
                          )}...`}
                          className="input-field flex-1"
                        />
                        <button type="submit" className="btn-brand shrink-0">
                          Post @ {formatMMSS(currentTime)}
                        </button>
                      </form>

                      {threads.length === 0 ? (
                        <p className="text-sm text-zinc-500 text-center py-6">
                          No questions yet for this lecture. Start the cohort
                          discussion!
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {threads.map((thread) => (
                            <div
                              key={thread._id}
                              className="rounded-xl border border-zinc-200 dark:border-white/[0.08] p-4 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSeekRequest({
                                          seconds: thread.timestampSeconds,
                                          nonce: Date.now(),
                                        })
                                      }
                                      className="rounded bg-[#C6FF3D]/15 px-2 py-0.5 font-mono text-xs font-bold text-lime-700 dark:text-[#C6FF3D] hover:bg-[#C6FF3D] hover:text-slate-950 transition-colors"
                                    >
                                      @ {formatMMSS(thread.timestampSeconds)}
                                    </button>
                                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 capitalize">
                                      {thread.userName}
                                    </span>
                                  </div>
                                  <p className="text-sm font-medium text-zinc-950 dark:text-white">
                                    {thread.question}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleUpvote(thread._id)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-white/[0.12] px-2.5 py-1 text-xs text-zinc-600 dark:text-zinc-300 hover:border-[#C6FF3D]"
                                >
                                  <FiThumbsUp className="h-3.5 w-3.5" />
                                  {thread.upvotes?.length || 0}
                                </button>
                              </div>

                              {thread.replies?.length > 0 && (
                                <div className="pl-4 border-l-2 border-zinc-200 dark:border-white/[0.08] space-y-2">
                                  {thread.replies.map((rep) => (
                                    <div key={rep._id} className="text-xs">
                                      <span className="font-semibold text-lime-700 dark:text-[#C6FF3D] capitalize">
                                        {rep.userName}
                                        {rep.userRole === "ADMIN" ? " (Instructor)" : ""}:
                                      </span>{" "}
                                      <span className="text-zinc-700 dark:text-zinc-300">
                                        {rep.body}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {isLoggedIn && (
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    value={replyDrafts[thread._id] || ""}
                                    onChange={(e) =>
                                      setReplyDrafts((prev) => ({
                                        ...prev,
                                        [thread._id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Write a reply..."
                                    className="input-field py-1.5 text-xs flex-1"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleReplyDiscussion(thread._id)
                                    }
                                    className="btn-secondary-brand py-1.5 px-3 text-xs"
                                  >
                                    Reply
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tab 5: Spaced-Repetition Flashcards */}
                  {activeTab === "flashcards" && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                          Spaced-Repetition Review (1d / 3d / 7d)
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          Flashcards are generated automatically as you complete
                          modules and scheduled for optimal recall.
                        </p>
                      </div>

                      {dueFlashcards.length === 0 ? (
                        <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] p-6 text-center text-sm text-zinc-500">
                          No flashcards due right now. Complete a lecture or
                          pass an AI Viva to unlock your review deck!
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {dueFlashcards.slice(0, 3).map((card) => {
                            const isFlipped = flippedCardId === card._id;
                            return (
                              <div
                                key={card._id}
                                className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] p-5 space-y-4 bg-[#F5F4EF] dark:bg-[#0A0A0E]"
                              >
                                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                                  <span>{card.lectureTitle}</span>
                                  <span>Current interval: {card.intervalDays}d</span>
                                </div>
                                <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                                  {isFlipped ? card.back : card.front}
                                </p>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setFlippedCardId(
                                        isFlipped ? null : card._id
                                      )
                                    }
                                    className="btn-secondary-brand py-1.5 px-3 text-xs"
                                  >
                                    {isFlipped ? "Show Question" : "Reveal Answer"}
                                  </button>
                                  {isFlipped && (
                                    <div className="flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleReviewFlashcard(card._id, "again")
                                        }
                                        className="rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-500"
                                      >
                                        Again (1d)
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleReviewFlashcard(card._id, "good")
                                        }
                                        className="rounded-lg bg-[#C6FF3D]/15 px-3 py-1.5 text-xs font-semibold text-lime-700 dark:text-[#C6FF3D]"
                                      >
                                        Good (3d)
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleReviewFlashcard(card._id, "easy")
                                        }
                                        className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-500"
                                      >
                                        Easy (7d)
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Sidebar: Action-Gated Curriculum */}
            <aside className="lg:col-span-4 surface-card overflow-hidden sticky top-20">
              <div className="border-b border-zinc-100 dark:border-white/[0.08] px-5 py-4 flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-zinc-950 dark:text-white">
                  Action-Gated Curriculum
                </h3>
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {lectures.length} lessons
                </span>
              </div>

              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[600px] overflow-y-auto">
                {lectures.map((lecture, idx) => {
                  const isActive = idx === currentVideo;
                  const unlocked = isLectureUnlocked(idx);
                  const lecProg = progressByLecture[lecture._id];
                  const isDone = Boolean(lecProg?.completed);

                  return (
                    <li
                      key={lecture._id}
                      className={`flex items-center justify-between gap-2 px-4 py-3.5 transition-colors ${
                        isActive
                          ? "bg-[#C6FF3D]/10"
                          : "hover:bg-[#F5F4EF] dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!unlocked) {
                            toast.error(
                              !hasFullAccess && !lecture.isFreePreview
                                ? "Subscribe or purchase this course to unlock"
                                : "Pass the previous module's quiz/project checkpoint to unlock!"
                            );
                            return;
                          }
                          setCurrentVideo(idx);
                        }}
                        className="flex flex-1 items-start gap-3 text-left min-w-0"
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            isActive
                              ? "bg-[#C6FF3D] text-slate-950"
                              : !unlocked
                                ? "bg-slate-200 dark:bg-zinc-800 text-zinc-400"
                                : isDone
                                  ? "bg-emerald-500/15 text-emerald-500"
                                  : "bg-slate-100 dark:bg-zinc-800 text-zinc-500"
                          }`}
                        >
                          {!unlocked ? (
                            <FiLock className="h-3 w-3" />
                          ) : isActive ? (
                            <FiPlay className="h-3 w-3" />
                          ) : isDone ? (
                            <FiCheckCircle className="h-3.5 w-3.5" />
                          ) : (
                            idx + 1
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p
                              className={`text-sm font-semibold truncate ${
                                isActive
                                  ? "text-lime-700 dark:text-[#C6FF3D]"
                                  : "text-zinc-800 dark:text-zinc-200"
                              }`}
                            >
                              {lecture?.title}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            {lecture.isFreePreview && (
                              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-500">
                                Free Preview
                              </span>
                            )}
                            {lecture.gateType && lecture.gateType !== "none" && (
                              <span className="text-[10px] text-zinc-500">
                                Gate: {lecture.gateType.replace("_", " ")}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      {isAdmin && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            title={
                              lecture.isFreePreview
                                ? "Disable Free Preview"
                                : "Set as Free Preview"
                            }
                            onClick={() => handleToggleFreePreview(lecture._id)}
                            className={`rounded-lg p-1.5 transition-colors ${
                              lecture.isFreePreview
                                ? "text-emerald-500 bg-emerald-500/10"
                                : "text-zinc-400 hover:bg-zinc-800"
                            }`}
                          >
                            <FiUnlock className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setLectureToDelete(lecture)}
                            aria-label={`Delete ${lecture.title}`}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
                          >
                            <FiTrash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </aside>
          </div>
        ) : (
          <div className="surface-card p-12 text-center space-y-4">
            <FiVideo className="mx-auto h-10 w-10 text-lime-700 dark:text-[#C6FF3D]" />
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
                No lectures uploaded yet
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {isAdmin
                  ? "Upload the first video lecture to trigger the Upload-Once AI Pipeline."
                  : "The instructor hasn't uploaded lectures yet."}
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  navigate("/course/addlecture", { state: { ...state } })
                }
                className="btn-brand"
              >
                <FiPlus className="h-4 w-4" />
                Add First Lecture
              </button>
            )}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(lectureToDelete)}
        title="Delete Lecture"
        message={`Are you sure you want to remove "${lectureToDelete?.title}"?`}
        confirmLabel="Delete Lecture"
        loading={deleting}
        onConfirm={confirmDeleteLecture}
        onCancel={() => setLectureToDelete(null)}
      />
    </HomeLayout>
  );
}

export default DisplayLecture;

import Course from "../models/courseModel.js";
import Discussion from "../models/discussionModel.js";
import Flashcard from "../models/flashcardModel.js";
import LearningProgress from "../models/learningProgressModel.js";
import LectureAnalytics from "../models/lectureAnalyticsModel.js";
import User from "../models/userModel.js";
import { runUploadPipeline } from "../utils/aiService.js";
import AppError from "../utils/errorUtils.js";
import sendEmail from "../utils/sendMail.js";
import { applyStreakActivity, recordUserStudyActivity } from "../utils/streakHelper.js";

export const getCourseProgress = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const [course, user, progress, dueFlashcards] = await Promise.all([
      Course.findById(courseId),
      User.findById(userId),
      LearningProgress.findOne({ userId, courseId }),
      Flashcard.find({
        userId,
        courseId,
        nextReviewAt: { $lte: new Date() },
      }).limit(5),
    ]);

    if (!course) {
      return next(new AppError("Course not found", 404));
    }

    let showRecap = false;
    let recapSummary = null;

    if (progress?.lastWatchedAt) {
      const daysSince =
        (Date.now() - new Date(progress.lastWatchedAt).getTime()) /
        (1000 * 60 * 60 * 24);
      if (daysSince >= 3 && progress.completionPercent < 100) {
        showRecap = true;
        const lastLecture =
          course.lectures.find(
            (l) => l._id.toString() === progress.lastLectureId?.toString()
          ) || course.lectures[0];

        recapSummary = {
          daysAway: Math.floor(daysSince),
          lastLectureTitle: lastLecture?.title || course.title,
          lastLectureId: lastLecture?._id,
          keyPoints: (lastLecture?.chapters || [])
            .slice(0, 3)
            .map((c) => c.title),
          dueFlashcardsCount: dueFlashcards.length,
        };
      }
    }

    res.status(200).json({
      success: true,
      progress: progress || {
        courseId,
        lectures: [],
        completionPercent: 0,
      },
      streak: user?.streak || { current: 0, longest: 0, weeklyDays: [] },
      showRecap,
      recapSummary,
      dueFlashcards,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to load course progress", 500)
    );
  }
};

export const saveLectureProgress = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { lectureId, timestamp = 0, duration = 0, completed } = req.body;
    const userId = req.user.id;

    const [course, user] = await Promise.all([
      Course.findById(courseId),
      User.findById(userId),
    ]);

    if (!course) {
      return next(new AppError("Course not found", 404));
    }

    let progress = await LearningProgress.findOne({ userId, courseId });
    if (!progress) {
      progress = new LearningProgress({
        userId,
        courseId,
        lectures: [],
      });
    }

    let entry = progress.lectures.find(
      (l) => l.lectureId.toString() === lectureId.toString()
    );
    if (!entry) {
      entry = {
        lectureId,
        lastTimestamp: 0,
        duration: 0,
        completed: false,
      };
      progress.lectures.push(entry);
      entry = progress.lectures[progress.lectures.length - 1];
    }

    entry.lastTimestamp = Math.max(0, Number(timestamp) || 0);
    if (duration > 0) {
      entry.duration = Number(duration);
    }

    const wasAlreadyCompleted = entry.completed;
    if (completed === true) {
      entry.completed = true;
      entry.completedAt = entry.completedAt || new Date();
    } else if (completed === false) {
      entry.completed = false;
    }

    progress.lastLectureId = lectureId;
    progress.lastWatchedAt = new Date();

    const totalLectures = course.lectures.length || 1;
    const completedCount = progress.lectures.filter((l) => l.completed).length;
    progress.completionPercent = Math.min(
      100,
      Math.round((completedCount / totalLectures) * 100)
    );

    await progress.save();

    if (user) {
      applyStreakActivity(user, 1);
      await user.save({ validateBeforeSave: false });
    }

    // Auto-create 1-day spaced repetition flashcards on first completion
    if (entry.completed && !wasAlreadyCompleted) {
      const existingCards = await Flashcard.countDocuments({
        userId,
        courseId,
        lectureId,
      });
      if (existingCards === 0) {
        const lectureObj = course.lectures.find(
          (l) => l._id.toString() === lectureId.toString()
        );
        if (lectureObj) {
          const pipeline = await runUploadPipeline({
            courseTitle: course.title,
            courseCategory: course.category,
            lectureTitle: lectureObj.title,
            lectureDescription: lectureObj.description,
            durationSeconds: lectureObj.durationSeconds || 360,
          });
          const cardsToInsert = (pipeline.flashcards || []).map((c) => ({
            userId,
            courseId,
            lectureId,
            lectureTitle: lectureObj.title,
            front: c.front,
            back: c.back,
            intervalDays: 1,
            nextReviewAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          }));
          if (cardsToInsert.length > 0) {
            await Flashcard.insertMany(cardsToInsert);
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      progress,
      streak: user?.streak,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to save progress", 500)
    );
  }
};

export const submitProjectCheckpoint = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.params;
    const { projectUrl, projectNotes } = req.body;
    const userId = req.user.id;

    if (!projectUrl || !projectUrl.trim()) {
      return next(
        new AppError("Please provide a repository or live project URL", 400)
      );
    }

    let progress = await LearningProgress.findOne({ userId, courseId });
    if (!progress) {
      progress = new LearningProgress({ userId, courseId, lectures: [] });
    }

    let entry = progress.lectures.find(
      (l) => l.lectureId.toString() === lectureId.toString()
    );
    if (!entry) {
      progress.lectures.push({ lectureId });
      entry = progress.lectures[progress.lectures.length - 1];
    }

    entry.projectSubmitted = true;
    entry.projectUrl = projectUrl.trim();
    entry.projectNotes = (projectNotes || "").trim();
    entry.completed = true;
    entry.completedAt = entry.completedAt || new Date();

    const course = await Course.findById(courseId);
    const totalLectures = course?.lectures?.length || 1;
    const completedCount = progress.lectures.filter((l) => l.completed).length;
    progress.completionPercent = Math.min(
      100,
      Math.round((completedCount / totalLectures) * 100)
    );

    await progress.save();

    const user = await User.findById(userId);
    if (user) {
      applyStreakActivity(user, 2);
      await user.save({ validateBeforeSave: false });
    }

    res.status(200).json({
      success: true,
      message: "Project proof-of-work submitted and checkpoint unlocked!",
      progress,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to submit project", 500)
    );
  }
};

export const recordDropoffEvent = async (req, res, next) => {
  try {
    const { courseId, lectureId, timestampSeconds = 0, eventType } = req.body;
    if (!courseId || !lectureId || !["view", "rewind", "dropoff"].includes(eventType)) {
      return next(new AppError("Invalid analytics payload", 400));
    }

    const bucketSeconds = Math.floor(Math.max(0, Number(timestampSeconds)) / 10) * 10;

    await LectureAnalytics.create({
      courseId,
      lectureId,
      userId: req.user?.id,
      bucketSeconds,
      eventType,
    });

    res.status(200).json({ success: true });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to log analytics", 500));
  }
};

export const getCourseDropoffAnalytics = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) {
      return next(new AppError("Course not found", 404));
    }

    const events = await LectureAnalytics.find({ courseId }).lean();

    const lectureBreakdown = course.lectures.map((lec) => {
      const lecEvents = events.filter(
        (e) => e.lectureId.toString() === lec._id.toString()
      );
      const bucketsMap = {};
      lecEvents.forEach((e) => {
        if (!bucketsMap[e.bucketSeconds]) {
          bucketsMap[e.bucketSeconds] = {
            bucketSeconds: e.bucketSeconds,
            views: 0,
            rewinds: 0,
            dropoffs: 0,
          };
        }
        if (e.eventType === "view") bucketsMap[e.bucketSeconds].views += 1;
        if (e.eventType === "rewind") bucketsMap[e.bucketSeconds].rewinds += 1;
        if (e.eventType === "dropoff") bucketsMap[e.bucketSeconds].dropoffs += 1;
      });

      const buckets = Object.values(bucketsMap).sort(
        (a, b) => a.bucketSeconds - b.bucketSeconds
      );

      const peakDropoff = buckets.reduce(
        (max, b) => (b.dropoffs > (max?.dropoffs ?? -1) ? b : max),
        null
      );
      const peakRewind = buckets.reduce(
        (max, b) => (b.rewinds > (max?.rewinds ?? -1) ? b : max),
        null
      );

      return {
        lectureId: lec._id,
        title: lec.title,
        totalEvents: lecEvents.length,
        peakDropoffSeconds: peakDropoff?.dropoffs > 0 ? peakDropoff.bucketSeconds : null,
        peakRewindSeconds: peakRewind?.rewinds > 0 ? peakRewind.bucketSeconds : null,
        buckets,
      };
    });

    res.status(200).json({
      success: true,
      courseTitle: course.title,
      lectureBreakdown,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to fetch analytics", 500)
    );
  }
};

export const getLectureDiscussions = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.params;
    const threads = await Discussion.find({ courseId, lectureId })
      .sort({ timestampSeconds: 1, createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      threads,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to fetch discussions", 500)
    );
  }
};

export const postDiscussion = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.params;
    const { question, timestampSeconds = 0 } = req.body;
    if (!question || !question.trim()) {
      return next(new AppError("Question cannot be empty", 400));
    }

    const user = await User.findById(req.user.id);
    const thread = await Discussion.create({
      courseId,
      lectureId,
      userId: req.user.id,
      userName: user?.fullName || "Student",
      userAvatar: user?.avatar?.secure_url || "",
      userRole: user?.role || "USER",
      timestampSeconds: Math.max(0, Math.floor(Number(timestampSeconds) || 0)),
      question: question.trim(),
    });
    if (user) {
      applyStreakActivity(user, 1);
      await user.save({ validateBeforeSave: false });
    }

    res.status(201).json({
      success: true,
      thread,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to post question", 500)
    );
  }
};

export const replyDiscussion = async (req, res, next) => {
  try {
    const { discussionId } = req.params;
    const { body } = req.body;
    if (!body || !body.trim()) {
      return next(new AppError("Reply cannot be empty", 400));
    }

    const [thread, user] = await Promise.all([
      Discussion.findById(discussionId),
      User.findById(req.user.id),
    ]);

    if (!thread) {
      return next(new AppError("Discussion thread not found", 404));
    }

    thread.replies.push({
      userId: req.user.id,
      userName: user?.fullName || "Student",
      userAvatar: user?.avatar?.secure_url || "",
      userRole: user?.role || "USER",
      body: body.trim(),
    });
    await thread.save();
    await recordUserStudyActivity(req.user.id, 1);

    res.status(200).json({
      success: true,
      thread,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to post reply", 500));
  }
};

export const toggleUpvoteDiscussion = async (req, res, next) => {
  try {
    const { discussionId } = req.params;
    const userId = req.user.id;
    const thread = await Discussion.findById(discussionId);
    if (!thread) {
      return next(new AppError("Discussion thread not found", 404));
    }

    const idx = thread.upvotes.findIndex(
      (id) => id.toString() === userId.toString()
    );
    if (idx >= 0) {
      thread.upvotes.splice(idx, 1);
    } else {
      thread.upvotes.push(userId);
    }
    await thread.save();
    await recordUserStudyActivity(req.user.id, 1);

    res.status(200).json({
      success: true,
      thread,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to toggle upvote", 500));
  }
};

export const getDueFlashcards = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.query;

    const filter = {
      userId,
      nextReviewAt: { $lte: new Date() },
    };
    if (courseId) filter.courseId = courseId;

    const dueCards = await Flashcard.find(filter).sort({ nextReviewAt: 1 }).lean();
    const totalCards = await Flashcard.countDocuments(
      courseId ? { userId, courseId } : { userId }
    );

    res.status(200).json({
      success: true,
      dueCards,
      totalCards,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to fetch flashcards", 500)
    );
  }
};

export const reviewFlashcard = async (req, res, next) => {
  try {
    const { cardId } = req.params;
    const { rating } = req.body; // "again" (1d) | "good" (3d) | "easy" (7d)
    const card = await Flashcard.findOne({ _id: cardId, userId: req.user.id });

    if (!card) {
      return next(new AppError("Flashcard not found", 404));
    }

    const intervalMap = { again: 1, good: 3, easy: 7 };
    const nextDays = intervalMap[rating] || 3;

    card.intervalDays = nextDays;
    card.lastReviewedAt = new Date();
    card.nextReviewAt = new Date(Date.now() + nextDays * 24 * 60 * 60 * 1000);
    card.reviewCount = (card.reviewCount || 0) + 1;

    await card.save();

    res.status(200).json({
      success: true,
      message: `Scheduled next review in ${nextDays} day${nextDays > 1 ? "s" : ""}`,
      card,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to review flashcard", 500)
    );
  }
};

export const getUserStreakCalendar = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [user, progressDocs] = await Promise.all([
      User.findById(userId).lean(),
      LearningProgress.find({ userId }).lean(),
    ]);

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    const activityMap = {};

    const addCount = (dateStr, count = 1) => {
      if (!dateStr) return;
      activityMap[dateStr] = (activityMap[dateStr] || 0) + count;
    };

    // 1. Primary daily activity log
    (user.streak?.activityHistory || []).forEach((item) => {
      if (item?.date) {
        activityMap[item.date] = Math.max(
          activityMap[item.date] || 0,
          item.count || 1
        );
      }
    });

    // 2. Backfill weeklyDays / lastActiveDate if recorded before activityHistory existed
    (user.streak?.weeklyDays || []).forEach((d) => {
      if (!activityMap[d]) addCount(d, 1);
    });
    if (user.streak?.lastActiveDate && !activityMap[user.streak.lastActiveDate]) {
      addCount(user.streak.lastActiveDate, 1);
    }

    // 3. Merge historical lecture completion timestamps from LearningProgress
    progressDocs.forEach((doc) => {
      if (doc.lastWatchedAt) {
        const d = new Date(doc.lastWatchedAt).toISOString().slice(0, 10);
        if (!activityMap[d]) addCount(d, 1);
      }
      (doc.lectures || []).forEach((lec) => {
        if (lec.completedAt) {
          const d = new Date(lec.completedAt).toISOString().slice(0, 10);
          if (!activityMap[d]) addCount(d, 1);
        }
      });
    });

    const entries = Object.entries(activityMap);
    const totalActiveDays = entries.filter(([, count]) => count > 0).length;
    const totalActivities = entries.reduce((sum, [, count]) => sum + count, 0);

    res.status(200).json({
      success: true,
      streak: {
        current: user.streak?.current || 0,
        longest: user.streak?.longest || 0,
        lastActiveDate: user.streak?.lastActiveDate || "",
        totalActiveDays,
        totalActivities,
        activityMap,
      },
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to load streak calendar", 500)
    );
  }
};

export const nudgeInactiveStudents = async (req, res, next) => {
  try {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    const stalledProgress = await LearningProgress.find({
      lastWatchedAt: { $lte: threeDaysAgo },
      completionPercent: { $lt: 100 },
    })
      .populate("userId", "fullName email lastInactivityNudgeAt")
      .populate("courseId", "title");

    let nudgedCount = 0;
    const skippedReasons = [];

    for (const item of stalledProgress) {
      const user = item.userId;
      if (!user?.email) continue;
      if (
        user.lastInactivityNudgeAt &&
        Date.now() - new Date(user.lastInactivityNudgeAt).getTime() <
          3 * 24 * 60 * 60 * 1000
      ) {
        continue;
      }

      try {
        await sendEmail({
          email: user.email,
          subject: `Your 5-minute recap is ready for ${item.courseId?.title || "your course"}`,
          message: `Hi ${user.fullName},\n\nYou're at ${item.completionPercent}% completion in "${item.courseId?.title}". Jump back in today for a quick 5-minute recap and keep your study streak alive!\n\nContinue learning on Coursify.`,
        });
        await User.findByIdAndUpdate(user._id, {
          lastInactivityNudgeAt: new Date(),
        });
        nudgedCount += 1;
      } catch (mailErr) {
        skippedReasons.push(mailErr?.message || "SMTP error");
      }
    }

    res.status(200).json({
      success: true,
      message:
        nudgedCount > 0
          ? `Sent ${nudgedCount} study nudge email(s)`
          : `Evaluated ${stalledProgress.length} inactive learner(s); 0 emails sent`,
      stalledCount: stalledProgress.length,
      nudgedCount,
      note:
        skippedReasons.length > 0
          ? "Some emails failed due to SMTP configuration"
          : undefined,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to process nudge run", 500)
    );
  }
};

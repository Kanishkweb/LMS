import Course from "../models/courseModel.js";
import Flashcard from "../models/flashcardModel.js";
import LearningProgress from "../models/learningProgressModel.js";
import {
  answerTimestampDoubt,
  evaluateVivaAnswer,
  generateAdaptiveFollowup,
  runUploadPipeline,
  searchTranscriptMoments,
  startVivaSession,
} from "../utils/aiService.js";
import AppError from "../utils/errorUtils.js";
import { recordUserStudyActivity } from "../utils/streakHelper.js";

export const runLectureAIPipeline = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) {
      return next(new AppError("Course not found", 404));
    }

    const lecture = course.lectures.id(lectureId);
    if (!lecture) {
      return next(new AppError("Lecture not found", 404));
    }

    const result = await runUploadPipeline({
      courseTitle: course.title,
      courseCategory: course.category,
      lectureTitle: lecture.title,
      lectureDescription: lecture.description,
      durationSeconds: lecture.durationSeconds || 360,
    });

    lecture.chapters = result.chapters;
    lecture.transcript = result.transcript;
    lecture.subtitlesVtt = result.subtitlesVtt;
    lecture.notesMarkdown = result.notesMarkdown;
    lecture.quiz = result.quiz;

    await course.save();

    res.status(200).json({
      success: true,
      message: "AI chapters, subtitles, notes, and quiz generated",
      lecture,
      aiPowered: result.aiPowered,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "AI pipeline execution failed", 500)
    );
  }
};

export const searchLectureContent = async (req, res, next) => {
  try {
    const { courseId, lectureId, query } = req.body;
    if (!courseId || !lectureId || !query?.trim()) {
      return next(new AppError("Course, lecture, and search query are required", 400));
    }

    const course = await Course.findById(courseId);
    if (!course) return next(new AppError("Course not found", 404));

    const lecture = course.lectures.id(lectureId);
    if (!lecture) return next(new AppError("Lecture not found", 404));

    if (!lecture.transcript || lecture.transcript.length === 0) {
      const pipeline = await runUploadPipeline({
        courseTitle: course.title,
        courseCategory: course.category,
        lectureTitle: lecture.title,
        lectureDescription: lecture.description,
        durationSeconds: lecture.durationSeconds || 360,
      });
      lecture.chapters = pipeline.chapters;
      lecture.transcript = pipeline.transcript;
      lecture.subtitlesVtt = pipeline.subtitlesVtt;
      lecture.notesMarkdown = pipeline.notesMarkdown;
      if (!lecture.quiz?.length) lecture.quiz = pipeline.quiz;
      await course.save();
    }

    const matches = searchTranscriptMoments({
      transcript: lecture.transcript,
      chapters: lecture.chapters,
      notesMarkdown: lecture.notesMarkdown,
      description: lecture.description,
      query: query.trim(),
    });

    res.status(200).json({
      success: true,
      query: query.trim(),
      matches,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to search lecture transcript", 500)
    );
  }
};

export const askTimestampDoubt = async (req, res, next) => {
  try {
    const { courseId, lectureId, timestampSeconds = 0, question } = req.body;
    if (!courseId || !lectureId || !question?.trim()) {
      return next(
        new AppError("Course ID, lecture ID, and question are required", 400)
      );
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return next(new AppError("Course not found", 404));
    }

    const lecture = course.lectures.id(lectureId);
    if (!lecture) {
      return next(new AppError("Lecture not found", 404));
    }

    // Ensure transcript exists even on legacy lectures
    if (!lecture.transcript || lecture.transcript.length === 0) {
      const pipeline = await runUploadPipeline({
        courseTitle: course.title,
        courseCategory: course.category,
        lectureTitle: lecture.title,
        lectureDescription: lecture.description,
        durationSeconds: lecture.durationSeconds || 360,
      });
      lecture.chapters = pipeline.chapters;
      lecture.transcript = pipeline.transcript;
      lecture.subtitlesVtt = pipeline.subtitlesVtt;
      lecture.notesMarkdown = pipeline.notesMarkdown;
      if (!lecture.quiz?.length) lecture.quiz = pipeline.quiz;
      await course.save();
    }

    const reply = await answerTimestampDoubt({
      courseTitle: course.title,
      lectureTitle: lecture.title,
      lectureDescription: lecture.description,
      transcript: lecture.transcript,
      chapters: lecture.chapters,
      notesMarkdown: lecture.notesMarkdown,
      timestampSeconds,
      question: question.trim(),
    });

    res.status(200).json({
      success: true,
      ...reply,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to solve timestamp doubt", 500)
    );
  }
};

export const submitAdaptiveQuiz = async (req, res, next) => {
  try {
    const { courseId, lectureId, answers } = req.body;
    const userId = req.user.id;

    const course = await Course.findById(courseId);
    if (!course) return next(new AppError("Course not found", 404));

    const lecture = course.lectures.id(lectureId);
    if (!lecture) return next(new AppError("Lecture not found", 404));

    if (!lecture.quiz || lecture.quiz.length === 0) {
      const pipeline = await runUploadPipeline({
        courseTitle: course.title,
        courseCategory: course.category,
        lectureTitle: lecture.title,
        lectureDescription: lecture.description,
      });
      lecture.quiz = pipeline.quiz;
      await course.save();
    }

    const quiz = lecture.quiz;
    let correctCount = 0;
    const wrongQuestions = [];
    const missedConcepts = new Set();

    const gradedResults = quiz.map((q, idx) => {
      const selected = Number(answers?.[idx]);
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) {
        correctCount += 1;
      } else {
        wrongQuestions.push(q);
        missedConcepts.add(q.concept || "Core Concept");
      }
      return {
        question: q.question,
        selectedIndex: selected,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
        concept: q.concept,
      };
    });

    const score = Math.round((correctCount / (quiz.length || 1)) * 100);
    const passed = score >= 70;

    let adaptiveFollowups = [];
    if (!passed && wrongQuestions.length > 0) {
      adaptiveFollowups = await generateAdaptiveFollowup({
        lectureTitle: lecture.title,
        missedConcepts: Array.from(missedConcepts),
        wrongQuestions,
      });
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

    entry.quizScore = Math.max(entry.quizScore || 0, score);
    if (passed) {
      entry.quizPassed = true;
      if (lecture.gateType === "quiz" || lecture.gateType === "none") {
        entry.completed = true;
        entry.completedAt = entry.completedAt || new Date();
      }
    }

    const totalLectures = course.lectures.length || 1;
    const completedCount = progress.lectures.filter((l) => l.completed).length;
    progress.completionPercent = Math.min(
      100,
      Math.round((completedCount / totalLectures) * 100)
    );
    await progress.save();
    await recordUserStudyActivity(userId, 1);

    res.status(200).json({
      success: true,
      score,
      passed,
      gradedResults,
      missedConcepts: Array.from(missedConcepts),
      adaptiveFollowups,
      progress,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to grade adaptive quiz", 500)
    );
  }
};

export const submitRemediationQuiz = async (req, res, next) => {
  try {
    const { courseId, lectureId, questions = [], answers = [] } = req.body;
    const userId = req.user.id;

    let correct = 0;
    questions.forEach((q, idx) => {
      if (Number(answers[idx]) === q.correctIndex) correct += 1;
    });

    const score = Math.round((correct / (questions.length || 1)) * 100);
    const passed = score >= 65;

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

    if (passed) {
      entry.quizPassed = true;
      entry.quizScore = Math.max(entry.quizScore || 0, 75);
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
      await recordUserStudyActivity(userId, 1);
    }

    res.status(200).json({
      success: true,
      score,
      passed,
      progress,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to grade remediation quiz", 500)
    );
  }
};

export const startViva = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return next(new AppError("Course not found", 404));

    const lecture = course.lectures.id(lectureId);
    if (!lecture) return next(new AppError("Lecture not found", 404));

    const session = await startVivaSession({
      courseTitle: course.title,
      lectureTitle: lecture.title,
      notesMarkdown: lecture.notesMarkdown,
    });

    res.status(200).json({
      success: true,
      ...session,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to start viva", 500));
  }
};

export const submitVivaAnswer = async (req, res, next) => {
  try {
    const { courseId, lectureId, question, answer, step = 1 } = req.body;
    const userId = req.user.id;

    if (!answer || !answer.trim()) {
      return next(new AppError("Please write an answer for the viva", 400));
    }

    const course = await Course.findById(courseId);
    if (!course) return next(new AppError("Course not found", 404));

    const lecture = course.lectures.id(lectureId);
    if (!lecture) return next(new AppError("Lecture not found", 404));

    const evaluation = await evaluateVivaAnswer({
      courseTitle: course.title,
      lectureTitle: lecture.title,
      notesMarkdown: lecture.notesMarkdown,
      question,
      studentAnswer: answer.trim(),
      step,
    });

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

    entry.vivaScore = Math.max(entry.vivaScore || 0, evaluation.score);
    const passed = evaluation.score >= 65;
    if (passed) {
      entry.vivaPassed = true;
    }

    // Create spaced-repetition flashcards if none exist yet on passing viva
    if (passed) {
      const existing = await Flashcard.countDocuments({
        userId,
        courseId,
        lectureId,
      });
      if (existing === 0) {
        const pipeline = await runUploadPipeline({
          courseTitle: course.title,
          courseCategory: course.category,
          lectureTitle: lecture.title,
          lectureDescription: lecture.description,
        });
        const cards = (pipeline.flashcards || []).map((c) => ({
          userId,
          courseId,
          lectureId,
          lectureTitle: lecture.title,
          front: c.front,
          back: c.back,
          intervalDays: 1,
          nextReviewAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        }));
        if (cards.length) await Flashcard.insertMany(cards);
      }
    }

    await progress.save();
    await recordUserStudyActivity(userId, 1);

    res.status(200).json({
      success: true,
      ...evaluation,
      passed,
      progress,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to evaluate viva response", 500)
    );
  }
};

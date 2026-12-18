import { Router } from "express";

import {
  getCourseDropoffAnalytics,
  getCourseProgress,
  getDueFlashcards,
  getLectureDiscussions,
  getUserStreakCalendar,
  nudgeInactiveStudents,
  postDiscussion,
  recordDropoffEvent,
  replyDiscussion,
  reviewFlashcard,
  saveLectureProgress,
  submitProjectCheckpoint,
  toggleUpvoteDiscussion,
} from "../controller/learningControler.js";
import { authorizedRoles, isLoggedIn } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/streak", isLoggedIn, getUserStreakCalendar);
router.get("/progress/:courseId", isLoggedIn, getCourseProgress);
router.post("/progress/:courseId", isLoggedIn, saveLectureProgress);
router.post(
  "/project/:courseId/:lectureId",
  isLoggedIn,
  submitProjectCheckpoint
);

router.post("/analytics/dropoff", isLoggedIn, recordDropoffEvent);
router.get(
  "/analytics/:courseId",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  getCourseDropoffAnalytics
);

router.get("/discussions/:courseId/:lectureId", getLectureDiscussions);
router.post("/discussions/:courseId/:lectureId", isLoggedIn, postDiscussion);
router.post("/discussions/:discussionId/reply", isLoggedIn, replyDiscussion);
router.post(
  "/discussions/:discussionId/upvote",
  isLoggedIn,
  toggleUpvoteDiscussion
);

router.get("/flashcards/due", isLoggedIn, getDueFlashcards);
router.post("/flashcards/:cardId/review", isLoggedIn, reviewFlashcard);

router.post(
  "/nudge/inactive",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  nudgeInactiveStudents
);

export default router;

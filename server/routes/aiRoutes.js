import { Router } from "express";

import {
  askTimestampDoubt,
  runLectureAIPipeline,
  searchLectureContent,
  startViva,
  submitAdaptiveQuiz,
  submitRemediationQuiz,
  submitVivaAnswer,
} from "../controller/aiControler.js";
import { authorizedRoles, isLoggedIn } from "../middlewares/authMiddleware.js";

const router = Router();

router.post(
  "/pipeline/:courseId/:lectureId",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  runLectureAIPipeline
);
router.post("/search", searchLectureContent);
router.post("/doubt", isLoggedIn, askTimestampDoubt);
router.post("/quiz/submit", isLoggedIn, submitAdaptiveQuiz);
router.post("/quiz/remediation", isLoggedIn, submitRemediationQuiz);
router.post("/viva/start", isLoggedIn, startViva);
router.post("/viva/answer", isLoggedIn, submitVivaAnswer);

export default router;

import { Router } from "express";

import {
  addLectureToCourseById,
  createCourse,
  getCourses,
  getLecturesByCourseId,
  getSignedLectureStream,
  removeCourse,
  removeLectureFromCourse,
  toggleLecturePreview,
  updateCourse,
} from "../controller/courseControler.js";
import { authorizedRoles, isLoggedIn } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/multerMiddleware.js";

const router = Router();

router.get("/", getCourses);

router.post(
  "/",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  upload.single("thumbnail"),
  createCourse
);

router.put("/", isLoggedIn, authorizedRoles("ADMIN"), updateCourse);

router.put(
  "/:id",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  upload.single("thumbnail"),
  updateCourse
);

router.delete("/:id", isLoggedIn, authorizedRoles("ADMIN"), removeCourse);

// Signed HLS/MP4 stream endpoint (supports free-preview guests and enrolled learners)
router.get("/:courseId/lectures/:lectureId/stream", getSignedLectureStream);

// Toggle free-preview status on a lecture
router.patch(
  "/:courseId/lectures/:lectureId/preview",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  toggleLecturePreview
);

// Publicly inspect course curriculum metadata; controller enforces URL lock on non-preview lectures
router.get("/:id", getLecturesByCourseId);

router.post(
  "/:id",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  upload.single("lecture"),
  addLectureToCourseById
);

router.delete(
  "/",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  removeLectureFromCourse
);

export default router;

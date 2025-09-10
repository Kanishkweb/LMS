import { Router } from "express";
import {
  getCourses,
  getLecturesByCourseId,
  createCourse,
  updateCourse,
  removeCourse,
  addLectureToCourseById,
  removeLectureFromCourse,
} from "../controller/courseControler.js";
import { authorizedRoles, isLoggedIn } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/multerMiddleware.js";

const router = Router();


// Route for getting the list of courses
router.get("/", getCourses);


// Route for creating a new course (with file upload)
router.post(
  "/",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  upload.single("thumbnail"),
  createCourse
);

// Route for updating  the course
router.put("/", isLoggedIn, authorizedRoles("ADMIN"), updateCourse);

// Route for the removal of the course


// Route for updating an existing course
router.put("/:id", isLoggedIn, authorizedRoles("ADMIN"),upload.single("thumbnail"), updateCourse);

// Route for deleting an existing course
router.delete("/:id", isLoggedIn, authorizedRoles("ADMIN"), removeCourse);

// Done
// Route for getting lectures by course ID (with authentication)
router.get("/:id", isLoggedIn, getLecturesByCourseId);

// Add lecture to the course
router.post(
  "/:id",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  upload.single("lecture"),
  addLectureToCourseById
);

// Delete lecture from the course
// Route for deleting the lecture from the given id on the params
router.delete(
  "/",
  isLoggedIn,
  authorizedRoles("ADMIN"),
  removeLectureFromCourse
);

// Route for creating a new post
router.post("/post", function (req, res, next) {
  res.send({
    success: true,
  });
});

export default router;

import Course from "../models/courseModel.js";
import AppError from "../utils/errorUtils.js";
import cloudinary from "cloudinary";
import fs from "fs/promises";
import path from "path";

const getCourses = async (req, res, next) => {
  try {
    const rawCourses = await Course.find({}).lean();
    const courses = rawCourses.map((course) => {
      const lectureCount = Array.isArray(course.lectures)
        ? course.lectures.length
        : course.numberOfLectures ?? course.numberofLecture ?? 0;
      const { lectures, ...rest } = course;
      return {
        ...rest,
        numberOfLectures: lectureCount,
      };
    });

    res.status(200).json({
      success: true,
      message: "All Courses",
      courses,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to fetch courses", 500));
  }
};

const getLecturesByCourseId = async (req, res, next) => {
  try {
    const { id } = req.params;
    console.log("Course ID >", id);
    const course = await Course.findById(id);
    console.log("Course detail", course);
    if (!course) {
      return next(new AppError("Invalid course ID ", 400));
    }

    res.status(200).json({
      success: true,
      message: "Course lectures fetched successfully",
      lectures: course.lectures,
    });
  } catch (error) {
    next(new AppError(error, 400));
  }
};

const createCourse = async (req, res, next) => {
  try {
    const { title, description, createdBy, category } = req.body;

    if (!title || !description || !category || !createdBy) {
      return next(new AppError("All fields are required ", 400));
    }

    const course = await Course.create({
      title,
      category,
      description,
      createdBy,
      thumbnail: {
        public_id: "Dummy",
        secure_url: "Dummy",
      },
    });

    if (!course) {
      return next(
        new AppError("Course could not created , please try again", 500)
      );
    }

    if (req.file) {
      console.log("req.file:", req.file); // Log the file information for debugging
      const result = await cloudinary.v2.uploader.upload(req.file.path, {
        folder: "lms",
      });
      if (result) {
        course.thumbnail.public_id = result.public_id;
        course.thumbnail.secure_url = result.secure_url;
      }

      await fs.rm(req.file.path).catch(() => {});
    }

    await course.save();

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      course,
    });
  } catch (error) {
    if (req.file) {
      await fs.rm(req.file.path).catch(() => {});
    }
    next(new AppError(error.message, 400));
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);

    if (!course) {
      return next(new AppError("Course with given id does not exist", 404));
    }

    const { title, description, category, createdBy } = req.body;
    if (title !== undefined) course.title = title;
    if (description !== undefined) course.description = description;
    if (category !== undefined) course.category = category;
    if (createdBy !== undefined) course.createdBy = createdBy;

    if (req.file) {
      if (course.thumbnail?.public_id && course.thumbnail.public_id !== "Dummy") {
        await cloudinary.v2.uploader
          .destroy(course.thumbnail.public_id)
          .catch(() => {});
      }
      const result = await cloudinary.v2.uploader.upload(req.file.path, {
        folder: "lms",
      });
      if (result) {
        course.thumbnail.public_id = result.public_id;
        course.thumbnail.secure_url = result.secure_url;
      }
      await fs.rm(req.file.path).catch(() => {});
    }

    await course.save();
    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      course,
    });
  } catch (error) {
    if (req.file) {
      await fs.rm(req.file.path).catch(() => {});
    }
    next(new AppError(error.message, 400));
  }
};

const removeCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);

    if (!course) {
      return next(new AppError("Course not found", 404));
    }

    if (course.thumbnail?.public_id && course.thumbnail.public_id !== "Dummy") {
      await cloudinary.v2.uploader
        .destroy(course.thumbnail.public_id)
        .catch(() => {});
    }

    await Course.findByIdAndDelete(id);
    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    next(new AppError(error.message, 400));
  }
};

// Add lecture to the course
const addLectureToCourseById = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    const { id } = req.params;

    let lectureData = {};

    if (!title || !description) {
      return next(new AppError("Title and Description are required", 400));
    }

    const course = await Course.findById(id);

    if (!course) {
      return next(new AppError("Invalid course id or course not found.", 400));
    }

    // Run only if user sends a file
    if (req.file) {
      try {
        const result = await cloudinary.v2.uploader.upload(req.file.path, {
          folder: "lms", // Save files in a folder named lms
          chunk_size: 50000000, // 50 mb size
          resource_type: "video",
        });

        // If success
        if (result) {
          // Set the public_id and secure_url in array
          lectureData.public_id = result.public_id;
          lectureData.secure_url = result.secure_url;
        }

        // After successful upload remove the file from local storage
        await fs.rm(req.file.path).catch(() => {});
      } catch (error) {
        await fs.rm(req.file.path).catch(() => {});

        // Send the error message
        return next(
          new AppError(
            error?.message || "File not uploaded, please try again",
            400
          )
        );
      }
    }

    course.lectures.push({
      title,
      description,
      lecture: lectureData,
    });

    course.numberOfLectures = course.lectures.length;

    // Save the course object
    await course.save();

    res.status(200).json({
      success: true,
      message: "Course lecture added successfully",
      course,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to add lecture", 500));
  }
};

// Remove Lecture from cloudinary
const removeLectureFromCourse = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.query;

    if (!courseId) {
      return next(new AppError("Course ID is required", 400));
    }

    if (!lectureId) {
      return next(new AppError("Lecture ID is required", 400));
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return next(new AppError("Invalid ID or Course does not exist.", 404));
    }

    const lectureIndex = course.lectures.findIndex(
      (lecture) => lecture._id.toString() === lectureId.toString()
    );

    if (lectureIndex === -1) {
      return next(new AppError("Lecture does not exist.", 404));
    }

    const lecturePublicId = course.lectures[lectureIndex]?.lecture?.public_id;
    if (lecturePublicId) {
      await cloudinary.v2.uploader
        .destroy(lecturePublicId, {
          resource_type: "video",
        })
        .catch(() => {});
    }

    course.lectures.splice(lectureIndex, 1);
    course.numberOfLectures = course.lectures.length;
    await course.save();

    res.status(200).json({
      success: true,
      message: "Course lecture removed successfully",
      lectures: course.lectures,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to remove lecture", 500));
  }
};

export {
  getCourses,
  getLecturesByCourseId,
  createCourse,
  updateCourse,
  removeCourse,
  addLectureToCourseById,
  removeLectureFromCourse,
};

import Course from "../models/courseModel.js";
import AppError from "../utils/errorUtils.js";
import cloudinary from "cloudinary";
import fs from "fs/promises";
const getCourses = async (req, res, next) => {
  const courses = await Course.find({}).select("-lectures");
  
  res.status(200).json({
    success: true,
    message: "All Courses",
    courses,
  });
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

      fs.rm(`uploads/${req.file.filename}`);
    }

    await course.save();

    res.status(200).json({
      success: true,
      message: "Course created successfully",
      course,
    });
  } catch (error) {
    next(new AppError(error.message, 400));
  }
};

const updateCourse = async (req, res, next) => {
  try {
    console.log(req.body);
    const { id } = req.params;
    if (req.file) {
      let course = await Course.findById(id);

      await cloudinary.v2.uploader.destroy(course.thumbnail.public_id);
      try {
        const result = await cloudinary.v2.uploader.upload(req.file.path, {
          folder: "lms",
        });
        if (result) {
          console.log(result);
          await Course.updateMany();
          course.thumbnail.public_id = result.public_id;
          course.thumbnail.secure_url = result.secure_url;
        }

        fs.rm(`uploads/${req.file.filename}`);
        await course.save();
      } catch (error) {
        next(new AppError(error || "File not uploaded please try again", 500));
      }
    }

    const course = await Course.findByIdAndUpdate(
      id,
      {
        $set: req.body,
      },
      {
        runValidators: true,
        new: true,
      }
    );
    if (!course) {
      return next(new AppError("Course with given id does not exist", 500));
    }

    await course.save();
    res.status(200).json({
      success: true,
      message: "Course updated  succesfully",
      course,
    });
  } catch (error) {
    next(new AppError(error.message, 400));
  }
};

const removeCourse = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id) {
      await Course.findByIdAndDelete(id);
      res.status(200).json({
        success: true,
        message: "Delete Successfully",
      });
    }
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
        fs.rm(`uploads/${req.file.filename}`);
      } catch (error) {
        // Empty the uploads directory without deleting the uploads directory
        for (const file of await fs.readdir("uploads/")) {
          await fs.unlink(path.join("uploads/", file));
        }

        // Send the error message
        return next(
          new AppError(
            JSON.stringify(error) || "File not uploaded, please try again",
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
    console.log(error);
  }
};

// Remove Lecture from the couldinary
const removeLectureFromCourse = async (req, res, next) => {
  // Grabbing the courseId and lectureId from req.query
  const { courseId, lectureId } = req.query;
  // const { courseId, lectureId } = req.body;

  console.log(courseId);

  // Checking if both courseId and lectureId are present
  if (!courseId) {
    return next(new AppError("Course ID is required", 400));
  }

  if (!lectureId) {
    return next(new AppError("Lecture ID is required", 400));
  }

  // Find the course uding the courseId
  const course = await Course.findById(courseId);

  // If no course send custom message
  if (!course) {
    return next(new AppError("Invalid ID or Course does not exist.", 404));
  }

  // Find the index of the lecture using the lectureId
  const lectureIndex = course.lectures.findIndex(
    (lecture) => lecture._id.toString() === lectureId.toString()
  );

  // If returned index is -1 then send error as mentioned below
  if (lectureIndex === -1) {
    return next(new AppError("Lecture does not exist.", 404));
  }

  // Delete the lecture from cloudinary
  await cloudinary.v2.uploader.destroy(
    course.lectures[lectureIndex].lecture.public_id,
    {
      resource_type: "video",
    }
  );

  // Remove the lecture from the array
  course.lectures.splice(lectureIndex, 1);

  // update the number of lectures based on lectres array length
  course.numberOfLectures = course.lectures.length;

  // Save the course object
  await course.save();

  // Return response
  res.status(200).json({
    success: true,
    message: "Course lecture removed successfully",
  });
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

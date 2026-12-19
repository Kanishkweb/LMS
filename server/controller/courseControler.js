import crypto from "crypto";
import cloudinary from "cloudinary";
import fs from "fs/promises";
import jwt from "jsonwebtoken";

import Course from "../models/courseModel.js";
import User from "../models/userModel.js";
import { runUploadPipeline } from "../utils/aiService.js";
import AppError from "../utils/errorUtils.js";

async function resolveOptionalUser(req) {
  try {
    const authHeader = req.headers?.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : null;
    const token = req.cookies?.token || bearerToken;
    if (!token) return null;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(decoded.id);
  } catch {
    return null;
  }
}

function userHasCourseAccess(user, courseId) {
  if (!user) return false;
  if (user.role === "ADMIN") return true;
  if (user.subscription?.status === "active") return true;
  return (user.purchasedCourses || []).some(
    (id) => id.toString() === courseId.toString()
  );
}

const getCourses = async (req, res, next) => {
  try {
    const rawCourses = await Course.find({}).lean();
    const courses = rawCourses.map((course) => {
      const lectureList = Array.isArray(course.lectures) ? course.lectures : [];
      const freePreviewCount = lectureList.filter((l) => l.isFreePreview).length;
      const lectureCount =
        lectureList.length || course.numberOfLectures || course.numberofLecture || 0;
      const { lectures, ...rest } = course;
      return {
        ...rest,
        numberOfLectures: lectureCount,
        freePreviewCount,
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
    const course = await Course.findById(id).lean();
    if (!course) {
      return next(new AppError("Invalid course ID", 404));
    }

    const user = req.user
      ? await User.findById(req.user.id)
      : await resolveOptionalUser(req);
    const hasFullAccess = userHasCourseAccess(user, id);

    // Strip direct raw URLs on locked lectures; clients use /stream for signed URLs
    const lectures = (course.lectures || []).map((lec) => {
      const unlocked = hasFullAccess || lec.isFreePreview;
      return {
        ...lec,
        locked: !unlocked,
        lecture: unlocked
          ? lec.lecture
          : { public_id: "locked", secure_url: "", hls_url: "" },
      };
    });

    res.status(200).json({
      success: true,
      message: "Course lectures fetched successfully",
      lectures,
      hasFullAccess,
    });
  } catch (error) {
    next(new AppError(error?.message || "Failed to load lectures", 400));
  }
};

const getSignedLectureStream = async (req, res, next) => {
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

    const user = await resolveOptionalUser(req);
    const unlocked =
      lecture.isFreePreview || userHasCourseAccess(user, courseId);

    if (!unlocked) {
      return next(
        new AppError(
          "Subscribe or purchase this course to stream this lecture",
          403
        )
      );
    }

    const expiresAt = Date.now() + 5 * 60 * 1000; // 5-minute signed window
    const secret = process.env.JWT_SECRET || "coursify-stream-secret";
    const signature = crypto
      .createHmac("sha256", secret)
      .update(`${courseId}:${lectureId}:${user?._id || "preview"}:${expiresAt}`)
      .digest("hex")
      .slice(0, 24);

    let streamUrl = lecture.lecture?.hls_url || lecture.lecture?.secure_url || "";
    let streamType = lecture.lecture?.hls_url ? "hls" : "mp4";

    if (
      lecture.lecture?.public_id &&
      lecture.lecture.public_id !== "Dummy" &&
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_SECRET
    ) {
      try {
        if (lecture.lecture.hls_url) {
          streamUrl = cloudinary.v2.url(lecture.lecture.public_id, {
            resource_type: "video",
            format: "m3u8",
            streaming_profile: "hd",
            sign_url: true,
            secure: true,
          });
          streamType = "hls";
        } else {
          streamUrl = cloudinary.v2.url(lecture.lecture.public_id, {
            resource_type: "video",
            sign_url: true,
            secure: true,
          });
        }
      } catch {
        // fallback to stored secure_url
      }
    }

    res.status(200).json({
      success: true,
      streamType,
      streamUrl,
      fallbackUrl: lecture.lecture?.secure_url || "",
      subtitlesVtt: lecture.subtitlesVtt || "",
      signedToken: signature,
      expiresAt,
      watermarkIdentity: user
        ? `${user.email} • #${user._id.toString().slice(-6)}`
        : "FREE PREVIEW",
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to generate signed stream", 500)
    );
  }
};

const createCourse = async (req, res, next) => {
  try {
    const { title, description, createdBy, category, price } = req.body;

    if (!title || !description || !category || !createdBy) {
      return next(new AppError("All fields are required", 400));
    }

    const parsedPrice =
      price !== undefined && price !== "" ? Number(price) : 299;
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return next(new AppError("Price must be a non-negative number", 400));
    }

    const course = await Course.create({
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      createdBy: createdBy.trim(),
      price: parsedPrice,
      thumbnail: {
        public_id: "Dummy",
        secure_url: "Dummy",
      },
    });

    if (!course) {
      return next(
        new AppError("Course could not be created, please try again", 500)
      );
    }

    if (req.file) {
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

    const { title, description, category, createdBy, price } = req.body;
    if (title !== undefined) course.title = title.trim();
    if (description !== undefined) course.description = description.trim();
    if (category !== undefined) course.category = category.trim();
    if (createdBy !== undefined) course.createdBy = createdBy.trim();
    if (price !== undefined && price !== "") {
      const parsedPrice = Number(price);
      if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
        return next(new AppError("Price must be a non-negative number", 400));
      }
      course.price = parsedPrice;
    }

    if (req.file) {
      if (
        course.thumbnail?.public_id &&
        course.thumbnail.public_id !== "Dummy"
      ) {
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

const addLectureToCourseById = async (req, res, next) => {
  try {
    const {
      title,
      description,
      isFreePreview = false,
      gateType = "quiz",
      durationSeconds = 360,
      runAiPipeline = "true",
    } = req.body;
    const { id } = req.params;

    if (!title || !description) {
      return next(new AppError("Title and Description are required", 400));
    }

    const course = await Course.findById(id);
    if (!course) {
      return next(new AppError("Invalid course id or course not found.", 400));
    }

    const lectureData = {
      public_id: "Dummy",
      secure_url: "",
      hls_url: "",
    };

    let detectedDuration = Number(durationSeconds) || 360;

    if (req.file) {
      try {
        const result = await cloudinary.v2.uploader.upload(req.file.path, {
          folder: "lms",
          chunk_size: 50000000,
          resource_type: "video",
          eager: [{ streaming_profile: "hd", format: "m3u8" }],
          eager_async: true,
        });

        if (result) {
          lectureData.public_id = result.public_id;
          lectureData.secure_url = result.secure_url;
          lectureData.hls_url =
            result.eager?.[0]?.secure_url ||
            result.playback_url ||
            "";
          if (result.duration) {
            detectedDuration = Math.round(result.duration);
          }
        }
        await fs.rm(req.file.path).catch(() => {});
      } catch (error) {
        await fs.rm(req.file.path).catch(() => {});
        return next(
          new AppError(
            error?.message || "File not uploaded, please try again",
            400
          )
        );
      }
    }

    let aiAssets = {
      chapters: [],
      transcript: [],
      subtitlesVtt: "",
      notesMarkdown: "",
      quiz: [],
    };

    if (String(runAiPipeline) !== "false") {
      aiAssets = await runUploadPipeline({
        courseTitle: course.title,
        courseCategory: course.category,
        lectureTitle: title,
        lectureDescription: description,
        durationSeconds: detectedDuration,
      });
    }

    course.lectures.push({
      title,
      description,
      isFreePreview: String(isFreePreview) === "true" || isFreePreview === true,
      gateType,
      durationSeconds: detectedDuration,
      lecture: lectureData,
      chapters: aiAssets.chapters,
      transcript: aiAssets.transcript,
      subtitlesVtt: aiAssets.subtitlesVtt,
      notesMarkdown: aiAssets.notesMarkdown,
      quiz: aiAssets.quiz,
    });

    course.numberOfLectures = course.lectures.length;
    await course.save();

    res.status(200).json({
      success: true,
      message: "Course lecture added with AI chapters, notes & quiz",
      course,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to add lecture", 500));
  }
};

const toggleLecturePreview = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) return next(new AppError("Course not found", 404));

    const lecture = course.lectures.id(lectureId);
    if (!lecture) return next(new AppError("Lecture not found", 404));

    lecture.isFreePreview = !lecture.isFreePreview;
    await course.save();

    res.status(200).json({
      success: true,
      message: lecture.isFreePreview
        ? "Lecture set as Free Preview"
        : "Lecture locked for enrolled learners",
      isFreePreview: lecture.isFreePreview,
      lectures: course.lectures,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to update lecture preview", 500)
    );
  }
};

const removeLectureFromCourse = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.query;

    if (!courseId) return next(new AppError("Course ID is required", 400));
    if (!lectureId) return next(new AppError("Lecture ID is required", 400));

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
    if (lecturePublicId && lecturePublicId !== "Dummy") {
      await cloudinary.v2.uploader
        .destroy(lecturePublicId, { resource_type: "video" })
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
    return next(
      new AppError(error?.message || "Failed to remove lecture", 500)
    );
  }
};

export {
  getCourses,
  getLecturesByCourseId,
  getSignedLectureStream,
  createCourse,
  updateCourse,
  removeCourse,
  addLectureToCourseById,
  toggleLecturePreview,
  removeLectureFromCourse,
};

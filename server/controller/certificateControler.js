import crypto from "crypto";
import Certificate from "../models/certificateModel.js";
import Course from "../models/courseModel.js";
import LearningProgress from "../models/learningProgressModel.js";
import User from "../models/userModel.js";
import AppError from "../utils/errorUtils.js";

export const issueCertificate = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const [course, user, progress] = await Promise.all([
      Course.findById(courseId),
      User.findById(userId),
      LearningProgress.findOne({ userId, courseId }),
    ]);

    if (!course) return next(new AppError("Course not found", 404));
    if (!user) return next(new AppError("User not found", 404));

    const existing = await Certificate.findOne({ userId, courseId });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: "Certificate already issued",
        certificate: existing,
      });
    }

    const totalLectures = course.lectures.length;
    const completedCount = (progress?.lectures || []).filter(
      (l) => l.completed
    ).length;

    if (totalLectures > 0 && completedCount < totalLectures && user.role !== "ADMIN") {
      return next(
        new AppError(
          `Complete all ${totalLectures} lectures & checkpoints before claiming your certificate (${completedCount}/${totalLectures} completed).`,
          400
        )
      );
    }

    const quizScores = (progress?.lectures || [])
      .map((l) => l.quizScore)
      .filter((s) => s > 0);
    const vivaScores = (progress?.lectures || [])
      .map((l) => l.vivaScore)
      .filter((s) => s > 0);

    const averageQuizScore = quizScores.length
      ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
      : 100;
    const averageVivaScore = vivaScores.length
      ? Math.round(vivaScores.reduce((a, b) => a + b, 0) / vivaScores.length)
      : 0;

    const completedProjects = (progress?.lectures || [])
      .filter((l) => l.projectSubmitted && l.projectUrl)
      .map((l) => {
        const lec = course.lectures.find(
          (cl) => cl._id.toString() === l.lectureId.toString()
        );
        return {
          lectureTitle: lec?.title || "Capstone Checkpoint",
          projectUrl: l.projectUrl,
        };
      });

    const certificateId = `CRS-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

    const certificate = await Certificate.create({
      certificateId,
      userId,
      courseId,
      studentName: user.fullName,
      studentEmail: user.email,
      courseTitle: course.title,
      courseCategory: course.category,
      instructorName: course.createdBy,
      averageQuizScore,
      averageVivaScore,
      completedProjects,
    });

    res.status(201).json({
      success: true,
      message: "Verified certificate issued!",
      certificate,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to issue certificate", 500)
    );
  }
};

export const verifyCertificate = async (req, res, next) => {
  try {
    const { certificateId } = req.params;
    const normalizedId = String(certificateId || "").trim().toUpperCase();
    const certificate = await Certificate.findOne({
      certificateId: normalizedId,
    }).lean();

    if (!certificate) {
      return next(new AppError("Certificate not found or invalid ID", 404));
    }

    res.status(200).json({
      success: true,
      certificate,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Certificate verification failed", 500)
    );
  }
};

export const getMyCertificates = async (req, res, next) => {
  try {
    const certificates = await Certificate.find({ userId: req.user.id })
      .sort({ issuedAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      certificates,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to load certificates", 500)
    );
  }
};

import { model, Schema } from "mongoose";

const certificateSchema = new Schema(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    studentName: { type: String, required: true },
    studentEmail: { type: String, required: true },
    courseTitle: { type: String, required: true },
    courseCategory: { type: String, default: "" },
    instructorName: { type: String, required: true },
    averageQuizScore: { type: Number, default: 0 },
    averageVivaScore: { type: Number, default: 0 },
    completedProjects: [
      {
        lectureTitle: String,
        projectUrl: String,
      },
    ],
    issuedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

certificateSchema.index({ userId: 1, courseId: 1 }, { unique: true });

const Certificate = model("Certificate", certificateSchema);

export default Certificate;

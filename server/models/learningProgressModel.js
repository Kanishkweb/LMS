import { model, Schema } from "mongoose";

const lectureProgressSchema = new Schema(
  {
    lectureId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    lastTimestamp: {
      type: Number,
      default: 0,
    },
    duration: {
      type: Number,
      default: 0,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: Date,
    quizPassed: {
      type: Boolean,
      default: false,
    },
    quizScore: {
      type: Number,
      default: 0,
    },
    vivaPassed: {
      type: Boolean,
      default: false,
    },
    vivaScore: {
      type: Number,
      default: 0,
    },
    projectSubmitted: {
      type: Boolean,
      default: false,
    },
    projectUrl: {
      type: String,
      default: "",
    },
    projectNotes: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const learningProgressSchema = new Schema(
  {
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
    lectures: {
      type: [lectureProgressSchema],
      default: [],
    },
    lastLectureId: {
      type: Schema.Types.ObjectId,
    },
    lastWatchedAt: {
      type: Date,
      default: Date.now,
    },
    completionPercent: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

learningProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

const LearningProgress = model("LearningProgress", learningProgressSchema);

export default LearningProgress;

import { model, Schema } from "mongoose";

const lectureAnalyticsSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lectureId: { type: Schema.Types.ObjectId, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    bucketSeconds: { type: Number, required: true }, // 10-second bucket (e.g. 0, 10, 20, ...)
    eventType: {
      type: String,
      enum: ["view", "rewind", "dropoff"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

lectureAnalyticsSchema.index({ courseId: 1, lectureId: 1, bucketSeconds: 1 });

const LectureAnalytics = model("LectureAnalytics", lectureAnalyticsSchema);

export default LectureAnalytics;

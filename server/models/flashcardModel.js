import { model, Schema } from "mongoose";

const flashcardSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lectureId: { type: Schema.Types.ObjectId, required: true },
    lectureTitle: { type: String, default: "" },
    front: { type: String, required: true },
    back: { type: String, required: true },
    intervalDays: {
      type: Number,
      enum: [1, 3, 7],
      default: 1,
    },
    nextReviewAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
    lastReviewedAt: Date,
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

flashcardSchema.index({ userId: 1, nextReviewAt: 1 });

const Flashcard = model("Flashcard", flashcardSchema);

export default Flashcard;

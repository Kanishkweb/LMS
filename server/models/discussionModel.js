import { model, Schema } from "mongoose";

const replySchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    userAvatar: { type: String, default: "" },
    userRole: { type: String, default: "USER" },
    body: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const discussionSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lectureId: { type: Schema.Types.ObjectId, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    userAvatar: { type: String, default: "" },
    userRole: { type: String, default: "USER" },
    timestampSeconds: { type: Number, default: 0 },
    question: { type: String, required: true, trim: true },
    replies: { type: [replySchema], default: [] },
    upvotes: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true,
  }
);

discussionSchema.index({ courseId: 1, lectureId: 1, timestampSeconds: 1 });

const Discussion = model("Discussion", discussionSchema);

export default Discussion;

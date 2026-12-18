import { model, Schema } from "mongoose";

const transcriptSegmentSchema = new Schema(
  {
    startSeconds: { type: Number, required: true },
    endSeconds: { type: Number, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const chapterSchema = new Schema(
  {
    timeSeconds: { type: Number, required: true },
    title: { type: String, required: true },
  },
  { _id: false }
);

const quizQuestionSchema = new Schema(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
    concept: { type: String, default: "Core Concept" },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const courseSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      minLength: [8, "Title must be at least 8 characters"],
      maxLength: [120, "Title should be under 120 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      minLength: [8, "Description must be at least 8 characters"],
      maxLength: [800, "Description should be under 800 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
    },
    price: {
      type: Number,
      default: 299,
      min: 0,
    },
    thumbnail: {
      public_id: {
        type: String,
        required: true,
      },
      secure_url: {
        type: String,
        required: true,
      },
    },
    lectures: [
      {
        title: String,
        description: String,
        isFreePreview: {
          type: Boolean,
          default: false,
        },
        gateType: {
          type: String,
          enum: ["none", "quiz", "project", "quiz_and_project"],
          default: "quiz",
        },
        durationSeconds: {
          type: Number,
          default: 0,
        },
        lecture: {
          public_id: {
            type: String,
            required: true,
          },
          secure_url: {
            type: String,
            required: true,
          },
          hls_url: {
            type: String,
            default: "",
          },
        },
        transcript: {
          type: [transcriptSegmentSchema],
          default: [],
        },
        chapters: {
          type: [chapterSchema],
          default: [],
        },
        subtitlesVtt: {
          type: String,
          default: "",
        },
        notesMarkdown: {
          type: String,
          default: "",
        },
        quiz: {
          type: [quizQuestionSchema],
          default: [],
        },
      },
    ],
    numberOfLectures: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Course = model("Course", courseSchema);

export default Course;

import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "dotenv";
import express from "express";
import morgan from "morgan";

import errorMiddleware from "./middlewares/errorMiddleware.js";
import aiRoutes from "./routes/aiRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import learningRoutes from "./routes/learningRoutes.js";
import miscellaneousRoute from "./routes/miscellaneousRoute.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import userRoutes from "./routes/userRoutes.js";

config();

const app = express();

app.set("trust proxy", 1);

app.use(
  express.json({
    verify: (req, _res, buf) => {
      if (req.originalUrl?.includes("/payments/webhook")) {
        req.rawBody = buf.toString("utf8");
      }
    },
  })
);

app.use(express.urlencoded({ extended: true }));

const envOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((u) => u.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://lms-zeta-liard.vercel.app",
  ...envOrigins,
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(cookieParser());
app.use(morgan("dev"));

app.use("/ping", function (req, res) {
  res.send("pong");
});

app.get("/health", function (req, res) {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/v1/user", userRoutes);
app.use("/api/v1/courses", courseRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/miss", miscellaneousRoute);
app.use("/api/v1/learning", learningRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/certificates", certificateRoutes);

app.all("*", function (req, res) {
  res.status(404).send("Oops! 404 Not found");
});

app.use(errorMiddleware);

export default app;

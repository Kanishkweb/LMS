import cookieParser from "cookie-parser";
import { config } from "dotenv";
config();
import express from "express";
import cors from "cors";
import morgan from "morgan";
import userRoutes from "./routes/userRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import miscellaneousRoute from "./routes/miscellaneousRoute.js"
import errorMiddleware from "./middlewares/errorMiddleware.js";
const app = express();

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.FRONTEND_URL?.replace(/\/+$/, ""),
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(cookieParser());

app.use(morgan("dev"));

app.use("/ping", function (req, res) {
  res.send("pong");
});

app.use("/api/v1/user", userRoutes);
app.use("/api/v1/courses", courseRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/miss",miscellaneousRoute)
// Routes of three modules

app.all("*", function (req, res) {
  res.status(404).send('"Oops! 404 Not found');
});

app.use(errorMiddleware);

export default app;

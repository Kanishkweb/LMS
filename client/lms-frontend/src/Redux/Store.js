import { configureStore } from "@reduxjs/toolkit";

import authSlice from "./Slices/authSlice.js";
import CourseSlice from "./Slices/CourseSlice.js";
import LectureSlice from "./Slices/LectureSlice.js";
import RazorpaySlice from "./Slices/RazorpaySlice.js";
import StatsSlice from "./Slices/StatsSlice.js";
const store = configureStore({
  reducer: {
    auth: authSlice,
    course:CourseSlice,
    razorpay:RazorpaySlice,
    lecture:LectureSlice,
    stat:StatsSlice
  },
  devTools: true,
});

export default store;

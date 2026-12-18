import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

import axiosInstance from "../../Helpers/axiosInstance";

const initialState = {
  lectures: [],
  loading: false,
  error: null,
};

export const getCourseLectures = createAsyncThunk(
  "course/lecture/get",
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/courses/${courseId}`);
      return response.data;
    } catch (error) {
      const message =
        error?.response?.data?.message || "Failed to fetch lectures";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const addCourseLecture = createAsyncThunk(
  "course/lecture/add",
  async (data, { rejectWithValue }) => {
    const formData = new FormData();
    formData.append("lecture", data.lecture);
    formData.append("title", data.title);
    formData.append("description", data.description);

    try {
      const promise = axiosInstance.post(`/courses/${data.id}`, formData);
      toast.promise(promise, {
        loading: "Uploading lecture video...",
        success: (res) => res?.data?.message || "Lecture added successfully",
        error: (err) =>
          err?.response?.data?.message || "Failed to add lecture",
      });
      const response = await promise;
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to add lecture"
      );
    }
  }
);

export const deleteCourseLecture = createAsyncThunk(
  "course/lecture/delete",
  async (data, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.delete(
        `/courses/?courseId=${data.courseId}&lectureId=${data.lectureId}`
      );
      toast.promise(promise, {
        loading: "Removing lecture...",
        success: (res) =>
          res?.data?.message || "Lecture deleted successfully",
        error: (err) =>
          err?.response?.data?.message || "Failed to delete lecture",
      });
      const response = await promise;
      return { ...response.data, deletedLectureId: data.lectureId };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to delete lecture"
      );
    }
  }
);

const lectureSlice = createSlice({
  name: "lecture",
  initialState,
  reducers: {
    clearLectures: (state) => {
      state.lectures = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCourseLectures.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCourseLectures.fulfilled, (state, action) => {
        state.loading = false;
        state.lectures = action?.payload?.lectures || [];
      })
      .addCase(getCourseLectures.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load lectures";
      })
      .addCase(addCourseLecture.fulfilled, (state, action) => {
        if (action?.payload?.course?.lectures) {
          state.lectures = action.payload.course.lectures;
        }
      })
      .addCase(deleteCourseLecture.fulfilled, (state, action) => {
        if (action?.payload?.lectures) {
          state.lectures = action.payload.lectures;
        } else if (action?.payload?.deletedLectureId) {
          state.lectures = state.lectures.filter(
            (l) => l._id !== action.payload.deletedLectureId
          );
        }
      });
  },
});

export const { clearLectures } = lectureSlice.actions;
export default lectureSlice.reducer;

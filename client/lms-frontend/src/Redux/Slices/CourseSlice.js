import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

import axiosInstance from "../../Helpers/axiosInstance";

const initialState = {
  courseData: [],
  loading: false,
  error: null,
};

export const getAllCourses = createAsyncThunk(
  "course/getAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/courses");
      return response.data.courses || [];
    } catch (error) {
      const message =
        error?.response?.data?.message || "Failed to load courses";
      return rejectWithValue(message);
    }
  }
);

export const createNewCourse = createAsyncThunk(
  "course/create",
  async (data, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("title", data?.title);
      formData.append("description", data?.description);
      formData.append("category", data?.category);
      formData.append("createdBy", data?.createdBy);
      formData.append("price", data?.price ?? 299);
      if (data?.thumbnail) {
        formData.append("thumbnail", data.thumbnail);
      }

      const promise = axiosInstance.post("/courses", formData);
      toast.promise(promise, {
        loading: "Creating new course...",
        success: (res) => res?.data?.message || "Course created successfully",
        error: (err) =>
          err?.response?.data?.message || "Failed to create course",
      });

      const response = await promise;
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to create course"
      );
    }
  }
);

export const updateCourse = createAsyncThunk(
  "course/update",
  async ([courseId, formData], { rejectWithValue }) => {
    try {
      const promise = axiosInstance.put(`/courses/${courseId}`, formData);
      toast.promise(promise, {
        loading: "Updating course...",
        success: (res) => res?.data?.message || "Course updated successfully",
        error: (err) =>
          err?.response?.data?.message || "Failed to update course",
      });
      const response = await promise;
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to update course"
      );
    }
  }
);

export const deleteCourse = createAsyncThunk(
  "course/delete",
  async (id, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.delete(`/courses/${id}`);
      toast.promise(promise, {
        loading: "Deleting course...",
        success: (res) => res?.data?.message || "Course deleted successfully",
        error: (err) =>
          err?.response?.data?.message || "Failed to delete course",
      });
      const response = await promise;
      return { ...response.data, deletedId: id };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to delete course"
      );
    }
  }
);

const courseSlice = createSlice({
  name: "courses",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllCourses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courseData = Array.isArray(action.payload)
          ? [...action.payload]
          : [];
      })
      .addCase(getAllCourses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Could not fetch courses";
      })
      .addCase(deleteCourse.fulfilled, (state, action) => {
        if (action.payload?.deletedId) {
          state.courseData = state.courseData.filter(
            (c) => c._id !== action.payload.deletedId
          );
        }
      });
  },
});

export default courseSlice.reducer;

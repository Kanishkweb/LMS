import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import axiosInstance from "../../Helpers/axiosInstance";

const initialState = {
  allUserCount: 0,
  subscribedUsersCount: 0,
  loading: false,
};

export const getStatsData = createAsyncThunk(
  "stats/get",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("miss/stats");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to load user stats"
      );
    }
  }
);

const statSlice = createSlice({
  name: "stats",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getStatsData.pending, (state) => {
        state.loading = true;
      })
      .addCase(getStatsData.fulfilled, (state, action) => {
        state.loading = false;
        state.allUserCount = action?.payload?.allUserCount ?? 0;
        state.subscribedUsersCount = action?.payload?.subscribedUsersCount ?? 0;
      })
      .addCase(getStatsData.rejected, (state) => {
        state.loading = false;
      });
  },
});

export default statSlice.reducer;

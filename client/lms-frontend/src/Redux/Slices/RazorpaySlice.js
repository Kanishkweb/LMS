import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

import axiosInstance from "../../Helpers/axiosInstance";

const initialState = {
  key: "",
  subscription_id: "",
  order_id: "",
  pricing: null,
  isPaymentVerified: false,
  allPayments: {},
  finalMonths: {},
  monthlySalesRecord: [],
  loading: false,
};

export const getRazorPayId = createAsyncThunk(
  "razorpay/getId",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/payments/razorpay-key");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to load payment key"
      );
    }
  }
);

export const purchaseCourseBundle = createAsyncThunk(
  "razorpay/purchaseCourse",
  async (payload = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        "/payments/subscription",
        payload
      );
      return response.data;
    } catch (error) {
      const message =
        error?.response?.data?.message || "Could not initialize checkout";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const verifyUserPayment = createAsyncThunk(
  "payments/verify",
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/payments/verify", data);
      return response.data;
    } catch (error) {
      const message =
        error?.response?.data?.message || "Payment verification failed";
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const getPaymentRecord = createAsyncThunk(
  "payments/record",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/payments/");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to load payment records"
      );
    }
  }
);

export const cancelCourseBundle = createAsyncThunk(
  "payments/cancel",
  async (_, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.post("/payments/unsubscribe");
      toast.promise(promise, {
        loading: "Cancelling subscription...",
        success: (res) => res?.data?.message || "Subscription cancelled",
        error: (err) =>
          err?.response?.data?.message || "Failed to cancel subscription",
      });
      const response = await promise;
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to cancel subscription"
      );
    }
  }
);

const razorpaySlice = createSlice({
  name: "razorpay",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getRazorPayId.fulfilled, (state, action) => {
        state.key = action?.payload?.key || "";
      })
      .addCase(purchaseCourseBundle.pending, (state) => {
        state.loading = true;
      })
      .addCase(purchaseCourseBundle.fulfilled, (state, action) => {
        state.loading = false;
        state.subscription_id = action?.payload?.subscription_id || "";
        state.order_id = action?.payload?.order_id || "";
        state.pricing = action?.payload?.pricing || null;
      })
      .addCase(purchaseCourseBundle.rejected, (state) => {
        state.loading = false;
      })
      .addCase(verifyUserPayment.fulfilled, (state, action) => {
        if (action?.payload?.message) {
          toast.success(action.payload.message);
        }
        state.isPaymentVerified = Boolean(action?.payload?.success);
      })
      .addCase(verifyUserPayment.rejected, (state) => {
        state.isPaymentVerified = false;
      })
      .addCase(getPaymentRecord.fulfilled, (state, action) => {
        state.allPayments = action?.payload?.allPayments || {};
        state.finalMonths = action?.payload?.finalMonths || {};
        state.monthlySalesRecord = action?.payload?.monthlySalesRecord || [];
      });
  },
});

export default razorpaySlice.reducer;

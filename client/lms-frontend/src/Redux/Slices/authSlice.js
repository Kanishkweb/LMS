import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

import axiosInstance from "../../Helpers/axiosInstance";
// This piece of the code the code update from the logic
const storedData = localStorage.getItem("data");
const parsedData =
  storedData && storedData !== "undefined" ? JSON.parse(storedData) : {};

const initialState = {
  isLoggedIn: localStorage.getItem("isLoggedIn") === "true",
  data: parsedData,
  role: localStorage.getItem("role") || "",
};

export const createAccount = createAsyncThunk("/auth/signup", async (data) => {
  try {
    const res = axiosInstance.post("user/register", data);
    toast.promise(res, {
      loading: "Wait! creating your account",
      success: (data) => {
        return data?.data?.message;
      },
      error: "Failed to create account",
    });

    return (await res).data;
  } catch (error) {
    toast.error(error?.response?.data?.message);
  }
});
export const login = createAsyncThunk("/auth/login", async (data) => {
  try {
    const res = axiosInstance.post("user/login", data);
    toast.promise(res, {
      loading: "Wait! Somewhile while loggein in your account",
      success: (data) => {
        return data?.data?.message;
      },
      error: "Failed to Login account",
    });

    return (await res).data;
  } catch (error) {
    toast.error(error?.response?.data?.message);
  }
});
export const logout = createAsyncThunk("/auth/logout", async () => {
  try {
    const res = axiosInstance.get("user/logout");
    toast.promise(res, {
      loading: "Logging Out",
      success: (data) => {
        return data?.data?.message;
      },
      error: "Failed to Logout account",
    });

    return (await res).data;
  } catch (error) {
    toast.error(error?.response?.data?.message);
  }
});

export const updateProfile = createAsyncThunk(
  "/user/upadate/profile",
  async (data) => {
    try {
      const res = axiosInstance.put(`user/update/${data[0]}`, data[1]);

      toast.promise(res, {
        loading: "Wait profile update in progress...",
        success: (data) => {
          return data?.data?.message;
        },
        error: "Failed to update profile",
      });

      return (await res).data;
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  }
);

export const getUserData = createAsyncThunk("/user/details", async () => {
  try {
    const res = axiosInstance.get(`user/me`);
    return (await res).data;
  } catch (error) {
    toast.error(error?.response?.data?.message);
  }
});

/**
 * changeUserRole
 * @adminRoute
 */
export const changeUserRole = createAsyncThunk(
  "/user/role/change",
  async (data) => {
    try {
      console.dir(data);
      const res = await axiosInstance.post(`user/role`, data);
      toast.promise(res, {
        loading: "Wait while update in progress...",
        success: (data) => {
          return data?.data?.message;
        },
        error: "Failed to update role",
      });
      return (await res).data;
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  }
);

export const changePassword = createAsyncThunk(
  "/user/changePassword",
  async (data) => {
    try {
      const res = axiosInstance.post(`user/changed-password`, data);
      toast.promise(res, {
        loading: "Sending Request",
        success: (data) => {
          return data?.data?.message;
        },
        error: "Try Again ",
      });
      return (await res).data;
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  }
);

const authSliceReducer = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        localStorage.setItem("data", JSON.stringify(action?.payload?.user));
        localStorage.setItem("isLoggedIn", true);
        localStorage.setItem("role", action?.payload?.user?.role);
        state.isLoggedIn = true;
        state.data = action?.payload?.user;
        state.role = action?.payload?.user?.role;
      })
      .addCase(logout.fulfilled, (state) => {
        localStorage.clear();
        state.data = {};
        state.isLoggedIn = false;
        state.role = "";
      })
      .addCase(getUserData.fulfilled, (state, action) => {
        if (!action?.payload?.user) return;
        localStorage.setItem("data", JSON.stringify(action?.payload?.user));
        localStorage.setItem("isLoggedIn", true);
        localStorage.setItem("role", action?.payload?.user?.role);
        state.isLoggedIn = true;
        state.data = action?.payload?.user;
        state.role = action?.payload?.user?.role;
      });
  },
});

export default authSliceReducer.reducer;

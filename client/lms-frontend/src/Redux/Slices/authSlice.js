import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";

import axiosInstance from "../../Helpers/axiosInstance";

function getStoredUser() {
  try {
    const raw = localStorage.getItem("data");
    return raw && raw !== "undefined" ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const initialState = {
  isLoggedIn: localStorage.getItem("isLoggedIn") === "true",
  data: getStoredUser(),
  role: localStorage.getItem("role") || "",
  loading: false,
};

function persistUser(state, user, token) {
  if (!user) return;
  localStorage.setItem("data", JSON.stringify(user));
  localStorage.setItem("isLoggedIn", "true");
  localStorage.setItem("role", user.role || "USER");
  if (token) {
    localStorage.setItem("token", token);
  }
  state.isLoggedIn = true;
  state.data = user;
  state.role = user.role || "USER";
}

function clearSession(state) {
  localStorage.removeItem("data");
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("role");
  localStorage.removeItem("token");
  state.data = {};
  state.isLoggedIn = false;
  state.role = "";
}

export const createAccount = createAsyncThunk(
  "auth/signup",
  async (data, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.post("user/register", data);
      toast.promise(promise, {
        loading: "Creating your account...",
        success: (res) => res?.data?.message || "Account created successfully",
        error: (err) =>
          err?.response?.data?.message || "Failed to create account",
      });
      const res = await promise;
      return res.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Signup failed");
    }
  }
);

export const googleAuthLogin = createAsyncThunk(
  "auth/google",
  async ({ credential, referralCode }, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.post("user/google-auth", {
        credential,
        referralCode,
      });
      toast.promise(
        promise,
        {
          loading: "Signing in with Google...",
          success: (res) =>
            res?.data?.message || "Signed in with Google successfully",
          error: (err) =>
            err?.response?.data?.message || "Google sign-in failed",
        },
        { id: "google-auth" }
      );
      const res = await promise;
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Google sign-in failed"
      );
    }
  }
);

export const login = createAsyncThunk(
  "auth/login",
  async (data, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.post("user/login", data);
      toast.promise(promise, {
        loading: "Signing you in...",
        success: (res) => res?.data?.message || "Welcome back!",
        error: (err) => err?.response?.data?.message || "Invalid credentials",
      });
      const res = await promise;
      return res.data;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Login failed");
    }
  }
);

export const logout = createAsyncThunk("auth/logout", async () => {
  try {
    const promise = axiosInstance.get("user/logout");
    toast.promise(promise, {
      loading: "Signing out...",
      success: (res) => res?.data?.message || "Signed out",
      error: "Signed out locally",
    });
    const res = await promise;
    return res.data;
  } catch {
    return { success: true };
  }
});

export const updateProfile = createAsyncThunk(
  "user/updateProfile",
  async ([userId, formData], { rejectWithValue }) => {
    try {
      const promise = axiosInstance.put(`user/update/${userId}`, formData);
      toast.promise(promise, {
        loading: "Updating profile...",
        success: (res) => res?.data?.message || "Profile updated",
        error: (err) =>
          err?.response?.data?.message || "Failed to update profile",
      });
      const res = await promise;
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to update profile"
      );
    }
  }
);

export const getUserData = createAsyncThunk(
  "user/details",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get("user/me");
      return res.data;
    } catch (error) {
      return rejectWithValue(error?.response?.status || 401);
    }
  }
);

export const changeUserRole = createAsyncThunk(
  "user/role/change",
  async (data, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.post("user/role", data);
      toast.promise(promise, {
        loading: "Updating user role...",
        success: (res) => res?.data?.message || "Role updated successfully",
        error: (err) => err?.response?.data?.message || "Failed to update role",
      });
      const res = await promise;
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to update role"
      );
    }
  }
);

export const setPassword = createAsyncThunk(
  "user/setPassword",
  async ({ newPassword }, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.post("user/set-password", { newPassword });
      toast.promise(promise, {
        loading: "Creating your password...",
        success: (res) =>
          res?.data?.message || "Password created successfully!",
        error: (err) =>
          err?.response?.data?.message || "Failed to create password",
      });
      const res = await promise;
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to create password"
      );
    }
  }
);

export const changePassword = createAsyncThunk(
  "user/changePassword",
  async (data, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.post("user/changed-password", data);
      toast.promise(promise, {
        loading: "Updating password...",
        success: (res) =>
          res?.data?.message || "Password changed successfully",
        error: (err) =>
          err?.response?.data?.message || "Failed to change password",
      });
      const res = await promise;
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to change password"
      );
    }
  }
);

export const forgotPassword = createAsyncThunk(
  "user/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.post("user/reset", { email });
      toast.promise(promise, {
        loading: "Sending reset link...",
        success: (res) => res?.data?.message || "Reset email sent",
        error: (err) =>
          err?.response?.data?.message || "Failed to send reset link",
      });
      const res = await promise;
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to send reset link"
      );
    }
  }
);

export const resetPassword = createAsyncThunk(
  "user/resetPassword",
  async ({ resetToken, password }, { rejectWithValue }) => {
    try {
      const promise = axiosInstance.post(`user/reset/${resetToken}`, {
        password,
      });
      toast.promise(promise, {
        loading: "Resetting password...",
        success: (res) =>
          res?.data?.message || "Password reset successfully",
        error: (err) =>
          err?.response?.data?.message || "Failed to reset password",
      });
      const res = await promise;
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to reset password"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    forceLogout: (state) => {
      clearSession(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createAccount.pending, (state) => {
        state.loading = true;
      })
      .addCase(createAccount.fulfilled, (state, action) => {
        state.loading = false;
        persistUser(state, action?.payload?.user, action?.payload?.token);
      })
      .addCase(createAccount.rejected, (state) => {
        state.loading = false;
      })
      .addCase(googleAuthLogin.pending, (state) => {
        state.loading = true;
      })
      .addCase(googleAuthLogin.fulfilled, (state, action) => {
        state.loading = false;
        persistUser(state, action?.payload?.user, action?.payload?.token);
      })
      .addCase(googleAuthLogin.rejected, (state) => {
        state.loading = false;
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        persistUser(state, action?.payload?.user, action?.payload?.token);
      })
      .addCase(login.rejected, (state) => {
        state.loading = false;
      })
      .addCase(logout.fulfilled, (state) => {
        clearSession(state);
      })
      .addCase(getUserData.fulfilled, (state, action) => {
        persistUser(state, action?.payload?.user);
      })
      .addCase(getUserData.rejected, (state, action) => {
        if (action.payload === 401) {
          clearSession(state);
        }
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        persistUser(state, action?.payload?.user);
      })
      .addCase(setPassword.fulfilled, (state, action) => {
        persistUser(state, action?.payload?.user);
      })
      .addCase(changePassword.fulfilled, (state, action) => {
        if (action?.payload?.user) {
          persistUser(state, action.payload.user);
        }
      });
  },
});

export const { forceLogout } = authSlice.actions;
export default authSlice.reducer;

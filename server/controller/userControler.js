import User from "../models/userModel.js";
import AppError from "../utils/errorUtils.js";
import cloudinary from "cloudinary";
import sendEmail from "../utils/sendMail.js";
import fs from "fs/promises";
import crypto from "crypto";
const isProduction = process.env.NODE_ENV === "production";
const cookieOptions = {
  maxAge: 7 * 24 * 60 * 60 * 1000,
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

const register = async (req, res, next) => {
  try {
    const { fullName, email, password, avatar } = req.body;

    if (!fullName || !email || !password) {
      return next(new AppError("All fields are required", 400));
    }
    const userExists = await User.findOne({ email });

    if (userExists) {
      console.log(userExists);
      return next(new AppError("Email already exist", 400));
    }

    const user = await User.create({
      fullName,
      email,
      password,
      avatar: {
        public_id: email,
        secure_url:
          "https://media.licdn.com/dms/image/C4E03AQGfSxBUwRzq7Q/profile-displayphoto-shrink_800_800/0/1642192647380?e=2147483647&v=beta&t=xB6IguoQStKv5FRrC82zyt6ExYdVysivYOTMwzIFoKo",
      },
    });

    if (!user) {
      return next(
        new AppError("User registration failed please try again", 400)
      );
    }

    // Todo : File Upload
    console.log("File Details", JSON.stringify(req.file));
    if (req.file) {
      try {
        const result = await cloudinary.v2.uploader.upload(req.file.path, {
          folder: "lms",
          width: 250,
          height: 250,
          gravity: "faces",
          crop: "fill",
        });

        if (result) {
          user.avatar.public_id = result.public_id;
          user.avatar.secure_url = result.secure_url;
        }

        // Remove file from server
        await fs.rm(req.file.path).catch(() => {});
      } catch (error) {
        await fs.rm(req.file.path).catch(() => {});
        return next(
          new AppError(error?.message || "File not uploaded, please try again", 500)
        );
      }
    }

    await user.save();

    user.password = undefined;

    const token = await user.generateJWTToken();

    res.cookie("token", token, cookieOptions);

    res
      .status(201)
      .json({ success: true, message: "User Created Successfully", user });
  } catch (error) {
    return next(new AppError(error?.message || "Registration failed", 500));
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError("Please Enter Email & Password", 400));
    }
    const user = await User.findOne({
      email,
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError("Email or password does not match", 400));
    }

    const token = await user.generateJWTToken();
    user.password = undefined;

    res.cookie("token", token, cookieOptions);

    res.status(200).json({
      success: true,
      message: "User logged in successfully",
      user,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Login failed", 500));
  }
};
const logout = (req, res) => {
  res.cookie("token", null, {
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 0,
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: "User logged out successfully",
  });
};
const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "User Details",
      user,
    });
  } catch (error) {
    return next(new AppError("Failed to fetch user details", 400));
  }
};

// Admin Route
const changeUserRole = async (req, res, next) => {
  try {
    let email = req.body.email;
    const Userxyz = await User.findOneAndUpdate(
      { email },
      {
        role: "ADMIN",
      }
    );
    if (!email || !Userxyz) {
      return next(new AppError("Cannot Find Email or Update Role", 400));
    }
    res.status(200).json({
      success: true,
      message: "User role updated successfully",
    });
  } catch (error) {
    return next(new AppError("Failed to change the role of user", 400));
  }
};

// Forgot Password
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return next(new AppError("Email is required", 400));
    }

    const user = await User.findOne({ email });

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    const resetToken = await user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    const frontendBaseUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
    const resetPasswordUrl = `${frontendBaseUrl}/password/reset/${resetToken}`;

    const message = `You can reset your password by clicking the link below:\n\n${resetPasswordUrl}\n\nIf you did not request this, please ignore this email.`;

    try {
      await sendEmail({
        email: user.email,
        subject: "Coursify Password Recovery",
        message,
      });

      res.status(200).json({
        success: true,
        message: `Password reset email sent to ${user.email}`,
      });
    } catch (error) {
      user.forgotPasswordToken = undefined;
      user.forgotPasswordExpiry = undefined;
      await user.save({ validateBeforeSave: false });

      return next(new AppError(error?.message || "Failed to send email", 500));
    }
  } catch (error) {
    return next(new AppError(error?.message || "Failed to process request", 500));
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { resetToken } = req.params;
    const { password } = req.body;

    if (!password) {
      return next(new AppError("Password is required", 400));
    }

    const forgotPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const user = await User.findOne({
      forgotPasswordToken,
      forgotPasswordExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return next(
        new AppError("Token is invalid or expired, please try again", 400)
      );
    }

    user.password = password;
    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpiry = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to reset password", 500));
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user?.id || req.body._id;

    if (!oldPassword || !newPassword) {
      return next(new AppError("Please enter old and new passwords", 400));
    }

    const user = await User.findById(userId).select("+password");

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    const isPasswordValid = await user.comparePassword(oldPassword);

    if (!isPasswordValid) {
      return next(new AppError("Invalid old password", 400));
    }

    user.password = newPassword;

    await user.save();

    user.password = undefined;

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to change password", 500));
  }
};

/**
 *
 * @UpdateUserProfile
 *  @EditProfile
 */
const updateUser = async (req, res, next) => {
  try {
    const { fullName } = req.body;
    const { id } = req.user;

    const user = await User.findById(id);

    if (!user) {
      return next(new AppError("User not found", 400));
    }

    if (fullName) {
      user.fullName = fullName;
    }

    if (req.file) {
      if (user.avatar?.public_id && user.avatar.public_id !== user.email) {
        await cloudinary.v2.uploader
          .destroy(user.avatar.public_id)
          .catch(() => {});
      }

      try {
        const result = await cloudinary.v2.uploader.upload(req.file.path, {
          folder: "lms",
          width: 250,
          height: 250,
          gravity: "faces",
          crop: "fill",
        });

        if (result) {
          user.avatar.public_id = result.public_id;
          user.avatar.secure_url = result.secure_url;
        }

        await fs.rm(req.file.path).catch(() => {});
      } catch (error) {
        await fs.rm(req.file.path).catch(() => {});
        return next(
          new AppError(error?.message || "File not uploaded, please try again", 500)
        );
      }
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to update profile", 500));
  }
};

export {
  register,
  login,
  logout,
  getProfile,
  changeUserRole,
  forgotPassword,
  resetPassword,
  changePassword,
  updateUser,
};

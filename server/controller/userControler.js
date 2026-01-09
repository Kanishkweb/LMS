import User from "../models/userModel.js";
import AppError from "../utils/errorUtils.js";
import cloudinary from "cloudinary";
import sendEmail from "../utils/sendMail.js";
import fs from "fs/promises";
import crypto from "crypto";
const cookieOptions = {
  maxAge: 7 * 24 * 60 * 1000,
  httpOnly: true,
  secure: true,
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

        fs.rm(`uploads/${req.file.filename}`);
      } catch (error) {
        return next(
          new AppError(error || "File not uploaded, please try again", 500)
        );
      }
    }

    await user.save();

    user.password = undefined;

    const token = await user.generateJWTToken();

    res.cookie("token", token.cookieOptions);

    res
      .status(201)
      .json({ success: true, message: "User Created Successfully", user });
  } catch (error) {
    console.log(error);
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

    const a = await user.comparePassword(password); // for testing purpose
    console.log(`Response of a is ${a}`);
    if (!user || !a) {
      return next(new AppError("Email or password does not match", 400));
    }

    const token = await user.generateJWTToken();
    user.password = undefined;

    res.cookie("token", token, cookieOptions);

    res.status(200).json({
      success: true,
      message: "User logged in succesfully",
      user,
    });
  } catch (error) {
    return next(new AppError(error, 500));
  }
};
const logout = (req, res) => {
  res.cookie("token", null, {
    secure: true,
    maxAge: 0,
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: "User logout successfully",
  });
};
const getProfile = async (req, res) => {
  try {
    /**
     * @Todo
     */
    // const test = await User.find({ email: "nirjalasingh609@gmail.com" });
    // console.log(test);
    const userId = req.user.id;
    const user = await User.findById(userId);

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
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(new ErrorHander("User not found", 404));
  }

  // Get ResetPassword Token
  const resetToken = user.getResetPasswordToken();

  await user.save({ validateBeforeSave: false });

  const resetPasswordUrl = `${process.env.FRONTEND_URL}/password/reset/${resetToken}`;

  const message = `Your password reset Token is -: \n\n${resetPasswordUrl} \n\n If you have not requested Email then Please ignore it.`;

  try {
    await sendEmail({
      email: user.email,
      subject: `Ecommerce Password Recovery`,
      message,
    });

    res.status(200).json({
      success: true,
      message: `Email sent to ${user.email} successfully`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    return next(new ErrorHander(error.message, 500));
  }
};

const resetPassword = async (req, res, next) => {
  const { resetToken } = req.params;

  const { password } = req.body;

  const forgotPasswordToken = crypto
    .createHash(sha256)
    .update(resetToken)
    .digst("hex");

  const user = await User.findOne({
    forgotPasswordToken,
    forgotPasswordExpiry: { $gt: Date.now() },
  });

  if (!user) {
    next(
      new AppError("Token is invalid or expired,please try again later", 400)
    );
  }

  user.password = password;
  user.forgotPasswordToken = undefined;
  user.forgotPasswordExpiry = undefined;

  user.save();

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
  });
};

const changePassword = async (req, res, next) => {
  const { oldPassword, newPassword, _id } = req.body;
  console.log(`The ID of the user is : ${_id}`);

  if (!oldPassword || !newPassword) {
    return next(new AppError("Please Enter the Password to begin", 400));
  }

  const user = await User.findById(_id).select("+password");

  if (!user) {
    return next(new AppError("User not found", 400));
  }

  const isPasswordValid = await user.comparePassword(oldPassword);

  if (!isPasswordValid) {
    return next(new AppError("Invalid Password", 400));
  }

  user.password = newPassword;

  await user.save();

  user.password = undefined;

  res.status(200).json({
    success: true,
    message: "Password Changed Successfully",
  });
};

/**
 *
 * @UpdateUserProfile
 *  @EditProfile
 */
const updateUser = async (req, res, next) => {
  const { fullName, avatar } = req.body;
  console.log(req.body);
  console.log(`The name is : ${fullName}`);
  const { id } = req.user;

  const user = await User.findById(id);

  if (!user) {
    return next(new AppError("User not found", 400));
  }

  if (req.body.fullName) {
    user.fullName = fullName;
  }

  if (req.file) {
    console.log(req.file);
    await cloudinary.v2.uploader.destroy(user.avatar.public_id);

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

      fs.rm(`uploads/${req.file.filename}`);
    } catch (error) {
      return next(
        new AppError(error || "File not uploaded, please try again", 500)
      );
    }
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: "User updated successfully",
    user,
  });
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

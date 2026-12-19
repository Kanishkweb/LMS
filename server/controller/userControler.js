import User from "../models/userModel.js";
import AppError from "../utils/errorUtils.js";
import cloudinary from "cloudinary";
import sendEmail from "../utils/sendMail.js";
import fs from "fs/promises";
import crypto from "crypto";
import jwt from "jsonwebtoken";

function sanitizeUserResponse(user, hasPasswordOverride = undefined) {
  const obj = typeof user.toObject === "function" ? user.toObject() : { ...user };
  const hasPassword =
    hasPasswordOverride !== undefined
      ? Boolean(hasPasswordOverride)
      : Boolean(obj.password) || obj.authProvider !== "google";
  delete obj.password;
  return {
    ...obj,
    hasPassword,
  };
}

function getCookieOptions(req) {
  const isHttps =
    Boolean(req?.secure) ||
    req?.headers?.["x-forwarded-proto"] === "https" ||
    process.env.NODE_ENV === "production";

  return {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
  };
}

let cachedGoogleKeys = null;
let cachedGoogleKeysExpiry = 0;

async function getGooglePublicKeys() {
  if (cachedGoogleKeys && Date.now() < cachedGoogleKeysExpiry) {
    return cachedGoogleKeys;
  }
  const response = await fetch("https://www.googleapis.com/oauth2/v3/certs");
  if (!response.ok) {
    throw new Error("Unable to fetch Google JWKS certificates");
  }
  const data = await response.json();
  cachedGoogleKeys = data.keys || [];
  cachedGoogleKeysExpiry = Date.now() + 60 * 60 * 1000;
  return cachedGoogleKeys;
}

async function verifyGoogleIdToken(idToken) {
  const parts = idToken.split(".");
  if (parts.length !== 3) {
    throw new Error("Malformed Google ID token");
  }

  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  const keys = await getGooglePublicKeys();
  const matchingJwk = keys.find((k) => k.kid === header.kid);

  if (!matchingJwk) {
    throw new Error("Google signing key not found");
  }

  const publicKey = crypto.createPublicKey({ key: matchingJwk, format: "jwk" });
  const payload = jwt.verify(idToken, publicKey, {
    algorithms: ["RS256"],
    issuer: ["https://accounts.google.com", "accounts.google.com"],
  });

  const expectedClientId = process.env.GOOGLE_CLIENT_ID;
  if (expectedClientId && payload.aud !== expectedClientId) {
    throw new Error("Google token audience mismatch");
  }

  return payload;
}

const register = async (req, res, next) => {
  try {
    const { fullName, email, password, referralCode } = req.body;

    if (!fullName || !email || !password) {
      return next(new AppError("All fields are required", 400));
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return next(new AppError("Email already exists", 400));
    }

    let startingCredits = 0;
    let referredByCode = "";

    if (referralCode && referralCode.trim()) {
      const referrer = await User.findOne({
        referralCode: referralCode.trim().toUpperCase(),
      });
      if (referrer) {
        referrer.referralCredits = (referrer.referralCredits || 0) + 100;
        await referrer.save({ validateBeforeSave: false });
        startingCredits = 100;
        referredByCode = referrer.referralCode;
      }
    }

    const user = await User.create({
      fullName,
      email,
      password,
      authProvider: "local",
      referredBy: referredByCode,
      referralCredits: startingCredits,
      avatar: {
        public_id: email,
        secure_url:
          "https://api.dicebear.com/7.x/initials/svg?seed=" +
          encodeURIComponent(fullName),
      },
    });

    if (!user) {
      return next(
        new AppError("User registration failed, please try again", 400)
      );
    }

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
        await fs.rm(req.file.path).catch(() => {});
      } catch (error) {
        await fs.rm(req.file.path).catch(() => {});
        return next(
          new AppError(
            error?.message || "File not uploaded, please try again",
            500
          )
        );
      }
    }

    await user.save();
    user.password = undefined;

    const token = await user.generateJWTToken();
    res.cookie("token", token, getCookieOptions(req));

    res.status(201).json({
      success: true,
      message: "User Created Successfully",
      user: sanitizeUserResponse(user, true),
      token,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Registration failed", 500));
  }
};

const googleAuth = async (req, res, next) => {
  try {
    const { credential, referralCode } = req.body;
    if (!credential) {
      return next(new AppError("Google credential token is required", 400));
    }

    const payload = await verifyGoogleIdToken(credential);
    const { sub: googleId, email, name, picture, email_verified } = payload;

    if (!email || email_verified === false) {
      return next(new AppError("Google email is not verified", 400));
    }

    let user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    if (!user) {
      let startingCredits = 0;
      let referredByCode = "";

      if (referralCode && referralCode.trim()) {
        const referrer = await User.findOne({
          referralCode: referralCode.trim().toUpperCase(),
        });
        if (referrer) {
          referrer.referralCredits = (referrer.referralCredits || 0) + 100;
          await referrer.save({ validateBeforeSave: false });
          startingCredits = 100;
          referredByCode = referrer.referralCode;
        }
      }

      user = await User.create({
        fullName: name || email.split("@")[0],
        email: email.toLowerCase(),
        authProvider: "google",
        googleId,
        referredBy: referredByCode,
        referralCredits: startingCredits,
        avatar: {
          public_id: `google_${googleId}`,
          secure_url:
            picture ||
            "https://api.dicebear.com/7.x/initials/svg?seed=" +
              encodeURIComponent(name || email),
        },
      });
    } else {
      if (!user.googleId) {
        user.googleId = googleId;
      }
      if (picture && (!user.avatar?.secure_url || user.avatar.public_id === user.email)) {
        user.avatar.secure_url = picture;
      }
      await user.save({ validateBeforeSave: false });
    }

    const hasPwd = Boolean(user.password);
    const token = await user.generateJWTToken();
    res.cookie("token", token, getCookieOptions(req));

    res.status(200).json({
      success: true,
      message: "Signed in with Google successfully",
      user: sanitizeUserResponse(user, hasPwd),
      token,
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Google authentication failed", 401)
    );
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError("Please Enter Email & Password", 400));
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return next(new AppError("Email or password does not match", 400));
    }

    if (user.authProvider === "google" && !user.password) {
      return next(
        new AppError(
          "This account uses Google Sign-In. Please continue with Google.",
          400
        )
      );
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError("Email or password does not match", 400));
    }

    const token = await user.generateJWTToken();
    user.password = undefined;

    res.cookie("token", token, getCookieOptions(req));

    res.status(200).json({
      success: true,
      message: "User logged in successfully",
      user: sanitizeUserResponse(user, true),
      token,
    });
  } catch (error) {
    return next(new AppError(error?.message || "Login failed", 500));
  }
};

const logout = (req, res) => {
  const opts = getCookieOptions(req);
  res.cookie("token", null, {
    ...opts,
    maxAge: 0,
  });

  res.status(200).json({
    success: true,
    message: "User logged out successfully",
  });
};

const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("+password");

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    const hasPwd = Boolean(user.password);
    res.status(200).json({
      success: true,
      message: "User Details",
      user: sanitizeUserResponse(user, hasPwd),
    });
  } catch (error) {
    return next(new AppError("Failed to fetch user details", 400));
  }
};

const changeUserRole = async (req, res, next) => {
  try {
    const email = req.body.email;
    const updatedUser = await User.findOneAndUpdate(
      { email },
      { role: "ADMIN" },
      { new: true }
    );
    if (!email || !updatedUser) {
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

    const frontendBaseUrl = (
      process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");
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

const setPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    const userId = req.user.id;

    if (!newPassword || newPassword.length < 8) {
      return next(new AppError("Password must be at least 8 characters", 400));
    }

    const user = await User.findById(userId).select("+password");
    if (!user) {
      return next(new AppError("User not found", 404));
    }

    if (user.password) {
      return next(
        new AppError(
          "A password is already set. Please use Change Password instead.",
          400
        )
      );
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password created successfully! You can now sign in with email or Google.",
      user: sanitizeUserResponse(user, true),
    });
  } catch (error) {
    return next(
      new AppError(error?.message || "Failed to create password", 500)
    );
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user?.id || req.body._id;

    const user = await User.findById(userId).select("+password");
    if (!user) {
      return next(new AppError("User not found", 404));
    }

    if (!user.password) {
      return next(
        new AppError(
          "No password set for this Google account yet. Please create a password first.",
          400
        )
      );
    }

    if (!oldPassword || !newPassword) {
      return next(new AppError("Please enter old and new passwords", 400));
    }

    if (newPassword.length < 8) {
      return next(new AppError("New password must be at least 8 characters", 400));
    }

    const isPasswordValid = await user.comparePassword(oldPassword);
    if (!isPasswordValid) {
      return next(new AppError("Invalid old password", 400));
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
      user: sanitizeUserResponse(user, true),
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to change password", 500));
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { fullName } = req.body;
    const { id } = req.user;

    const user = await User.findById(id).select("+password");
    if (!user) {
      return next(new AppError("User not found", 400));
    }

    if (fullName) {
      user.fullName = fullName;
    }

    if (req.file) {
      if (
        user.avatar?.public_id &&
        user.avatar.public_id !== user.email &&
        !user.avatar.public_id.startsWith("google_")
      ) {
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
          new AppError(
            error?.message || "File not uploaded, please try again",
            500
          )
        );
      }
    }

    await user.save();

    const hasPwd = Boolean(user.password);
    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: sanitizeUserResponse(user, hasPwd),
    });
  } catch (error) {
    return next(new AppError(error?.message || "Failed to update profile", 500));
  }
};

export {
  register,
  googleAuth,
  login,
  logout,
  getProfile,
  changeUserRole,
  forgotPassword,
  resetPassword,
  setPassword,
  changePassword,
  updateUser,
};

import jwt from "jsonwebtoken";
import AppError from "../utils/errorUtils.js";

const isLoggedIn = async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return next(new AppError("Unauthenticaed, please login again", 401));
  }

  const userDetails = await jwt.verify(token, process.env.JWT_SECRET);

  req.user = userDetails;

  next();
};

const authorizedRoles =
  (...roles) =>
  async (req, res, next) => {
    const currentUserRoles = req.user.role;
    if (!roles.includes(currentUserRoles)) {
      return next(
        new AppError("You have not permission to access to route", 403)
      );
    }
    next();
  };

const authorizedSubscriber = async (req, res, next) => {
  const subscription = req.user.subscription;
  const currentUserRoles = req.user.role;

  if (currentUserRoles !== "admin" && subscription.status !== "active") {
    return next(new AppError("Subscribe to acess this route", 403));
  }
  next();
};

export { isLoggedIn, authorizedRoles , authorizedSubscriber };

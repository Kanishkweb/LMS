import jwt from "jsonwebtoken";
import AppError from "../utils/errorUtils.js";

function extractToken(req) {
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers?.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

const isLoggedIn = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return next(new AppError("Unauthenticated, please login again", 401));
    }

    const userDetails = await jwt.verify(token, process.env.JWT_SECRET);
    req.user = userDetails;
    next();
  } catch (error) {
    return next(new AppError("Invalid or expired session, please login again", 401));
  }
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

  if (currentUserRoles !== "ADMIN" && subscription?.status !== "active") {
    return next(new AppError("Subscribe to acess this route", 403));
  }
  next();
};

export { isLoggedIn, authorizedRoles , authorizedSubscriber };

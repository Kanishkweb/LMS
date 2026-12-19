import { Router } from "express";

import {
  changePassword,
  changeUserRole,
  forgotPassword,
  getProfile,
  googleAuth,
  login,
  logout,
  register,
  resetPassword,
  setPassword,
  updateUser,
} from "../controller/userControler.js";
import { authorizedRoles, isLoggedIn } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/multerMiddleware.js";

const router = Router();

router.post("/register", upload.single("avatar"), register);
router.post("/google-auth", googleAuth);
router.post("/login", login);
router.get("/logout", logout);
router.get("/me", isLoggedIn, getProfile);
router.post("/reset", forgotPassword);
router.post("/reset/:resetToken", resetPassword);
router.post("/set-password", isLoggedIn, setPassword);
router.post("/changed-password", isLoggedIn, changePassword);
router.put("/update/:id", isLoggedIn, upload.single("avatar"), updateUser);
router.post("/role", isLoggedIn, authorizedRoles("ADMIN"), changeUserRole);

export default router;

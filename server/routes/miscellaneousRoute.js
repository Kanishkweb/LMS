import { Router } from "express";
import { contactUs, userStats } from "../controller/miscellaneousControler.js";
import { authorizedRoles, isLoggedIn } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/stats", isLoggedIn, authorizedRoles("ADMIN"), userStats);
router.post("/contact", contactUs);

export default router;

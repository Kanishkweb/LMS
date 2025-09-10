import { Router } from "express";
import { contactUs, userStats } from "../controller/miscellaneousControler.js";

const router = Router();

router.get("/stats", userStats);
router.post("/contact", contactUs);

export default router;

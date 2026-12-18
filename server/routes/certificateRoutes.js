import { Router } from "express";

import {
  getMyCertificates,
  issueCertificate,
  verifyCertificate,
} from "../controller/certificateControler.js";
import { isLoggedIn } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/verify/:certificateId", verifyCertificate);
router.get("/my", isLoggedIn, getMyCertificates);
router.post("/issue/:courseId", isLoggedIn, issueCertificate);

export default router;

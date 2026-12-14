import { Router } from "express";
import { verifyAccessToken } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";
import {
  changePassword,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
} from "../controllers/auth.controller.js";

const router = Router();

// public routes
router.route("/register").post(
  upload.fields([
    {
      name: "avatar",
      maxCount: 1,
    },
    {
      name: "coverImage",
      maxCount: 1,
    },
  ]),
  registerUser
);

router.route("/login").post(loginUser);

// token-authenticated routes (refresh token supplied by cookie or request body).
router.route("/refresh").post(refreshAccessToken);

// Protected routes (require a valid access token).
router.route("/logout").post(verifyAccessToken, logoutUser);
router.route("/change-password").patch(verifyAccessToken, changePassword);

export default router;

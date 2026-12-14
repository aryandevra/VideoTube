import { Router } from "express";
import {
  optionalVerifyAccessToken,
  verifyAccessToken,
} from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";
import {
  updateAccountDetails,
  checkUsername,
  getMe,
  changeAvatar,
  changeCoverImage,
  getUserChannel,
  getWatchHistory,
  deleteAccount,
} from "../controllers/user.controller.js";

const router = Router();

// Public routes
router.route("/check-username/:username").get(checkUsername);

router.route("/c/:username").get(optionalVerifyAccessToken, getUserChannel);

// Protected routes
router.route("/get-me").get(verifyAccessToken, getMe);

router
  .route("/update-account-details")
  .patch(verifyAccessToken, updateAccountDetails);

router
  .route("/change-avatar")
  .patch(verifyAccessToken, upload.single("avatar"), changeAvatar);

router
  .route("/change-coverimage")
  .patch(verifyAccessToken, upload.single("coverImage"), changeCoverImage);

router.route("/history").get(verifyAccessToken, getWatchHistory);

router.route("/delete-account").delete(verifyAccessToken, deleteAccount);

export default router;

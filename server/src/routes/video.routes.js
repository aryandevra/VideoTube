import { Router } from "express";
import {
  deleteVideo,
  getAllVideos,
  getVideoById,
  publishVideo,
  updateVideo,
} from "../controllers/video.controller.js";
import {
  optionalVerifyAccessToken,
  verifyAccessToken,
} from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.middleware.js";

const router = Router();

// Public route
router.route("/").get(getAllVideos);

router.route("/v/:videoId").get(optionalVerifyAccessToken, getVideoById);

// Protected route
router.route("/publish").post(
  verifyAccessToken,
  upload.fields([
    {
      name: "thumbnail",
      maxCount: 1,
    },
    {
      name: "video",
      maxCount: 1,
    },
  ]),
  publishVideo
);

router
  .route("/v/:videoId")
  .patch(verifyAccessToken, upload.single("thumbnail"), updateVideo)
  .delete(verifyAccessToken, deleteVideo);

export default router;

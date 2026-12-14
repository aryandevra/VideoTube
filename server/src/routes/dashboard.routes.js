import { Router } from "express";
import { verifyAccessToken } from "../middlewares/auth.middleware.js";
import {
  getChannelStats,
  getChannelVideos,
} from "../controllers/dashboard.controller.js";

const router = Router();

// protected routes
router.use(verifyAccessToken);

router.route("/stats").get(getChannelStats);

router.route("/videos").get(getChannelVideos);

export default router;

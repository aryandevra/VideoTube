import { Router } from "express";
import {
  addComment,
  deleteComment,
  getVideoComments,
  updateComment,
} from "../controllers/comment.controller.js";
import {
  optionalVerifyAccessToken,
  verifyAccessToken,
} from "../middlewares/auth.middleware.js";

const router = Router();

// public routes
router.route("/:videoId").get(optionalVerifyAccessToken, getVideoComments);

// protected routes
router.route("/:videoId").post(verifyAccessToken, addComment);

router
  .route("/c/:commentId")
  .patch(verifyAccessToken, updateComment)
  .delete(verifyAccessToken, deleteComment);

export default router;

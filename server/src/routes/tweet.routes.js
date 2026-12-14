import { Router } from "express";
import {
  createTweet,
  deleteTweet,
  getUserTweets,
  updateTweet,
} from "../controllers/tweet.controller.js";
import {
  optionalVerifyAccessToken,
  verifyAccessToken,
} from "../middlewares/auth.middleware.js";

const router = Router();

// public routes
router.route("/u/:userId").get(optionalVerifyAccessToken, getUserTweets);

// protected routes
router.route("/").post(verifyAccessToken, createTweet);

router
  .route("/t/:tweetId")
  .patch(verifyAccessToken, updateTweet)
  .delete(verifyAccessToken, deleteTweet);

export default router;

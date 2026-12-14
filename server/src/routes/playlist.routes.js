import { Router } from "express";
import {
  addVideoToPlaylist,
  createPlaylist,
  deletePlaylist,
  getPlaylistById,
  getUserPlaylists,
  removeVideoFromPlaylist,
  updatePlaylist,
} from "../controllers/playlist.controller.js";
import {
  optionalVerifyAccessToken,
  verifyAccessToken,
} from "../middlewares/auth.middleware.js";

const router = Router();

// public routes
router.route("/user/:userId").get(optionalVerifyAccessToken, getUserPlaylists);

router.route("/p/:playlistId").get(optionalVerifyAccessToken, getPlaylistById);

// protected routes
router.route("/").post(verifyAccessToken, createPlaylist);

router
  .route("/p/:playlistId")
  .patch(verifyAccessToken, updatePlaylist)
  .delete(verifyAccessToken, deletePlaylist);

router
  .route("/add/:videoId/:playlistId")
  .patch(verifyAccessToken, addVideoToPlaylist);

router
  .route("/remove/:videoId/:playlistId")
  .patch(verifyAccessToken, removeVideoFromPlaylist);

export default router;

import { isValidObjectId } from "mongoose";
import User from "../models/User.model.js";
import Playlist from "../models/Playlist.model.js";
import Video from "../models/Video.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  hasAccess,
  isTextExists,
  maxTextLengthValidation,
} from "../validations/common.validation.js";

/**
 * Lists playlists belonging to the requested user, newest first.
 *
 * @param {object} req - Authenticated request containing the user ID parameter.
 * @param {object} res - Express response used to return the playlist list.
 * @returns {Promise<object>} Sends a 200 response containing the user's playlists.
 * @throws {ApiError} When the user ID is invalid.
 */
export const getUserPlaylists = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!isValidObjectId(userId)) {
    throw new ApiError(404, "invalid userId");
  }

  const user = await User.findById(userId).select("_id");

  if (!user) {
    throw new ApiError(404, "user not found");
  }

  const playlists = await Playlist.find({ owner: userId })
    .sort({
      createdAt: -1,
    })
    .select("-__v");

  return res
    .status(200)
    .json(
      new ApiResponse(200, playlists, "user playlists fetched successfully")
    );
});

/**
 * Fetches a playlist and populates its videos with public owner details.
 *
 * @param {object} req - Authenticated request containing the playlist ID.
 * @param {object} res - Express response used to return the playlist.
 * @returns {Promise<object>} Sends a 200 response containing the playlist.
 * @throws {ApiError} When the playlist ID is invalid or no playlist exists.
 */
export const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(404, "invalid playlistId");
  }

  const playlist = await Playlist.findById(playlistId)
    .populate({
      path: "videos",
      select: "title thumbnail duration owner views createdAt",
      populate: {
        path: "owner",
        select: "name username avatar",
      },
    })
    .select("-__v");

  if (!playlist) {
    throw new ApiError(404, "playlist not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, playlist, "playlist fetched successfully"));
});

/**
 * Creates a playlist owned by the authenticated user.
 *
 * @param {object} req - Authenticated request containing the playlist name and description.
 * @param {object} res - Express response used to return the created playlist.
 * @returns {Promise<object>} Sends a 201 response containing the new playlist.
 * @throws {ApiError} When required playlist fields are invalid.
 */
export const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  isTextExists(name, "playlist name");
  maxTextLengthValidation(name, "playlist name", 100);
  maxTextLengthValidation(description, "playlist description", 500);

  const playlist = await Playlist.create({
    name: name.trim(),
    description: description.trim(),
    owner: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, playlist, "playlist created successfully"));
});

/**
 * Updates the name or description of a playlist owned by the authenticated user.
 *
 * @param {object} req - Authenticated request containing the playlist ID and update fields.
 * @param {object} res - Express response used to return the updated playlist.
 * @returns {Promise<object>} Sends a 200 response containing the updated playlist.
 * @throws {ApiError} When the playlist is invalid, access is denied, or no valid field is supplied.
 */
export const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description } = req.body;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(404, "invalid playlistId");
  }

  const playlist = await Playlist.findById(playlistId).select("-__v");

  if (!playlist) {
    throw new ApiError(404, "playlist not found");
  }

  hasAccess(playlist, req);

  const update = {};

  if (name !== undefined) {
    isTextExists(name, "playlist name");
    maxTextLengthValidation(name, "playlist name", 100);
    update.name = name.trim();
  }

  if (description !== undefined) {
    isTextExists(description, "playlist description");
    maxTextLengthValidation(description, "playlist description", 500);
    update.description = description.trim();
  }

  if (Object.keys(update).length === 0) {
    throw new ApiError(400, "at least one field is required");
  }

  const updatedPlaylist = await Playlist.findByIdAndUpdate(
    playlistId,
    { $set: update },
    { returnDocument: "after", runValidators: true }
  ).select("-__v");

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedPlaylist, "playlist updated successfully")
    );
});

/**
 * Deletes a playlist owned by the authenticated user.
 *
 * @param {object} req - Authenticated request containing the playlist ID.
 * @param {object} res - Express response used to confirm deletion.
 * @returns {Promise<object>} Sends a 200 response after deletion.
 * @throws {ApiError} When the playlist ID is invalid, no playlist exists, or access is denied.
 */
export const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(404, "invalid playlistId");
  }

  const playlist = await Playlist.findById(playlistId).select("-__v");

  if (!playlist) {
    throw new ApiError(404, "playlist not found");
  }

  hasAccess(playlist, req);

  await Playlist.findByIdAndDelete(playlistId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "playlist deleted successfully"));
});

/**
 * Adds an existing video to a playlist owned by the authenticated user.
 *
 * @param {object} req - Authenticated request containing video and playlist IDs.
 * @param {object} res - Express response used to return the updated playlist.
 * @returns {Promise<object>} Sends a 200 response containing the playlist.
 * @throws {ApiError} When either record is invalid, access is denied, or the video is already present.
 */
export const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(404, "invalid playlistId");
  }

  if (!isValidObjectId(videoId)) {
    throw new ApiError(404, "invalid videoId");
  }

  const playlist = await Playlist.findById(playlistId).select("-__v");

  if (!playlist) {
    throw new ApiError(404, "playlist not found");
  }

  hasAccess(playlist, req);

  const video = await Video.findById(videoId).select("_id");

  if (!video) {
    throw new ApiError(404, "video not found");
  }

  const alreadyExists = playlist.videos.some(
    item => item.toString() === videoId
  );

  if (alreadyExists) {
    throw new ApiError(409, "video already exists in playlist");
  }

  playlist.videos.push(videoId);
  await playlist.save();

  return res
    .status(200)
    .json(
      new ApiResponse(200, playlist, "video added to playlist successfully")
    );
});

/**
 * Removes a video from a playlist owned by the authenticated user.
 *
 * @param {object} req - Authenticated request containing video and playlist IDs.
 * @param {object} res - Express response used to return the updated playlist.
 * @returns {Promise<object>} Sends a 200 response containing the playlist.
 * @throws {ApiError} When either record is invalid, access is denied, or the video is not present.
 */
export const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(404, "invalid playlistId");
  }

  if (!isValidObjectId(videoId)) {
    throw new ApiError(404, "invalid videoId");
  }

  const playlist = await Playlist.findById(playlistId).select("-__v");

  if (!playlist) {
    throw new ApiError(404, "playlist not found");
  }

  hasAccess(playlist, req);

  const videos = playlist.videos.filter(item => item.toString() !== videoId);

  if (videos.length === playlist.videos.length) {
    throw new ApiError(404, "video not found in playlist");
  }

  playlist.videos = videos;
  await playlist.save();

  return res
    .status(200)
    .json(
      new ApiResponse(200, playlist, "video removed from playlist successfully")
    );
});

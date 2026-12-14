import { isValidObjectId } from "mongoose";
import User from "../models/User.model.js";
import Subscription from "../models/Subscription.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Lists a channel's subscribers with their public profile details.
 *
 * @param {object} req - Authenticated request containing the channel ID.
 * @param {object} res - Express response used to return subscriber profiles.
 * @returns {Promise<object>} Sends a 200 response containing the subscribers.
 * @throws {ApiError} When the channel ID is invalid or the channel does not exist.
 */
export const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!isValidObjectId(channelId)) {
    throw new ApiError(404, "invalid channelId");
  }

  const channel = await User.findById(channelId).select("_id");

  if (!channel) {
    throw new ApiError(404, "channel not found");
  }

  const subscribers = await Subscription.find({ channel: channelId })
    .populate("subscriber", "name username avatar -__v")
    .sort({ createdAt: -1 })
    .select("-__v");

  return res.status(200).json(
    new ApiResponse(
      200,
      subscribers.map(item => item.subscriber),
      "channel subscribers fetched successfully"
    )
  );
});

/**
 * Toggles the authenticated user's subscription to a channel.
 *
 * @param {object} req - Authenticated request containing the channel ID.
 * @param {object} res - Express response used to return the subscription state.
 * @returns {Promise<object>} Sends a 200 or 201 response with the new state.
 * @throws {ApiError} When the channel ID is invalid, the channel is missing, or the user subscribes to themselves.
 */
export const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!isValidObjectId(channelId)) {
    throw new ApiError(404, "invalid channelId");
  }

  if (channelId === req.user._id.toString()) {
    throw new ApiError(400, "you cannot subscribe to your own channel");
  }

  const channel = await User.findById(channelId).select("_id");

  if (!channel) {
    throw new ApiError(404, "channel not found");
  }

  const existingSubscription = await Subscription.findOne({
    channel: channelId,
    subscriber: req.user._id,
  }).select("-__v");

  if (existingSubscription) {
    await Subscription.findByIdAndDelete(existingSubscription._id);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { subscribed: false },
          "subscription removed successfully"
        )
      );
  }

  const subscription = await Subscription.create({
    channel: channelId,
    subscriber: req.user._id,
  });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { subscribed: true, subscription },
        "subscription added successfully"
      )
    );
});

/**
 * Lists channels subscribed to by the requested user.
 *
 * @param {object} req - Authenticated request containing the subscriber ID.
 * @param {object} res - Express response used to return channel profiles.
 * @returns {Promise<object>} Sends a 200 response containing subscribed channels.
 * @throws {ApiError} When the subscriber ID is invalid or the user does not exist.
 */
export const getSubscribedChannels = asyncHandler(async (req, res) => {
  const { subscriberId } = req.params;

  if (!isValidObjectId(subscriberId)) {
    throw new ApiError(404, "invalid subscriberId");
  }

  const user = await User.findById(subscriberId).select("_id");

  if (!user) {
    throw new ApiError(404, "user not found");
  }

  const subscriptions = await Subscription.find({ subscriber: subscriberId })
    .populate("channel", "name username avatar -__v")
    .sort({ createdAt: -1 })
    .select("-__v");

  return res.status(200).json(
    new ApiResponse(
      200,
      subscriptions.map(item => item.channel),
      "subscribed channels fetched successfully"
    )
  );
});

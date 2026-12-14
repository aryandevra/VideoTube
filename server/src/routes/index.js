import { Router } from "express";
import authRoutes from "./auth.routes.js";
import commentRoutes from "./comment.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import likeRoutes from "./like.routes.js";
import playlistRoutes from "./playlist.routes.js";
import subscriptionRoutes from "./subscription.routes.js";
import tweetRoutes from "./tweet.routes.js";
import userRoutes from "./user.routes.js";
import videoRoutes from "./video.routes.js";

const router = Router();

// Returns the service health status and process uptime.
router.get("/health", (_req, res) => {
  res.status(200).json({
    status: "OK",
    uptime: process.uptime(),
  });
});

const defaultRoutes = [
  {
    path: "/auth",
    route: authRoutes,
  },
  {
    path: "/comment",
    route: commentRoutes,
  },
  {
    path: "/dashboard",
    route: dashboardRoutes,
  },
  {
    path: "/like",
    route: likeRoutes,
  },
  {
    path: "/playlist",
    route: playlistRoutes,
  },
  {
    path: "/subscription",
    route: subscriptionRoutes,
  },
  {
    path: "/tweet",
    route: tweetRoutes,
  },
  {
    path: "/users",
    route: userRoutes,
  },
  {
    path: "/video",
    route: videoRoutes,
  },
];

defaultRoutes.forEach(route => {
  router.use(route.path, route.route);
});

// Handles requests that do not match a registered endpoint.
router.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "route not found",
  });
});

export default router;

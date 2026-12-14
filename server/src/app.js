import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import env from "./config/env.js";
import routes from "./routes/index.js";
import errorHandler from "./middlewares/error.middleware.js";
import { API_VERSION } from "./constants/index.js";

const app = express();

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser(env.COOKIE_SECRET));
app.use(express.static("public"));

// Handles the public root request.
app.get("/", (_req, res) => {
  res.send("welcome to videotube-server");
});

app.use(`/api/${API_VERSION}`, routes);

app.use(errorHandler);

export default app;

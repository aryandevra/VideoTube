const requiredEnv = [
  "NODE_ENV",
  "MONGO_URI",
  "CORS_ORIGIN",
  "COOKIE_SECRET",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`${key} is not defined`);
  }
}

const optionalEnv = ["PORT", "JWT_ACCESS_EXPIRES_IN", "JWT_REFRESH_EXPIRES_IN"];

for (const key of optionalEnv) {
  if (!process.env[key]) {
    console.warn(`${key} is not defined`);
  }
}

const env = Object.freeze({
  NODE_ENV: String(process.env.NODE_ENV),
  PORT: Number(process.env.PORT || 5000),

  MONGO_URI: String(process.env.MONGO_URI),

  CORS_ORIGIN: String(process.env.CORS_ORIGIN || "http://localhost:5173"),

  COOKIE_SECRET: String(process.env.COOKIE_SECRET),

  JWT_ACCESS_SECRET: String(process.env.JWT_ACCESS_SECRET),
  JWT_ACCESS_EXPIRES_IN: String(process.env.JWT_ACCESS_EXPIRES_IN || "15m"),
  JWT_REFRESH_SECRET: String(process.env.JWT_REFRESH_SECRET),
  JWT_REFRESH_EXPIRES_IN: String(process.env.JWT_REFRESH_EXPIRES_IN || "7d"),

  CLOUDINARY_CLOUD_NAME: String(process.env.CLOUDINARY_CLOUD_NAME),
  CLOUDINARY_API_KEY: String(process.env.CLOUDINARY_API_KEY),
  CLOUDINARY_API_SECRET: String(process.env.CLOUDINARY_API_SECRET),
});

export default env;

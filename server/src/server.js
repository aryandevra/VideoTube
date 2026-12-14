import "dotenv/config";
import env from "./config/env.js";
import connectDB from "./config/db.js";
import app from "./app.js";

await connectDB();

// Reports an application-level server error.
app.on("error", error => {
  console.error(`APP ERROR: ${error}`);
  throw error;
});

// Starts the HTTP server and reports its listening port.
app.listen(env.PORT, () => {
  console.log(`Server is running at port ${env.PORT}`);
});

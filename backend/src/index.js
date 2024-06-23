import { connectDB } from "./db/index.js";
import { app } from "./app.js";

const PORT = process.env.PORT || 8000;

// connect to mongo db
connectDB().then(() => {
  // listen to server
  app.listen(PORT, () => {
    console.log(`Server is running on PORT: ${PORT}`);
  });
});

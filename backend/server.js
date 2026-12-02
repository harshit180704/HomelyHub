
import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`HomelyHub API running on port ${PORT}`);
    console.log(`http://localhost:${PORT}`);
  });
};

startServer();

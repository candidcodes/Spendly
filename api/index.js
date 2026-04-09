const app = require("./app");
const connectDB = require("./config/db");
const { PORT } = require("./config/env");

app.listen(PORT, async () => {
  await connectDB();
  console.log(`Server started at http://localhost:${PORT} ✅`);
});
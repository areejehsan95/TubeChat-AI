const cors = require("cors");
const express = require("express");
const { env } = require("./src/config/env");
const { chatRoutes } = require("./src/routes/chat.routes");
const { sessionRoutes } = require("./src/routes/session.routes");

const app = express();

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.json({ message: "TubeTalk AI Backend is running!" });
});

app.use("/api", chatRoutes);
app.use("/api", sessionRoutes);

app.listen(env.PORT, () => {
  console.log(`Server is running on http://localhost:${env.PORT}`);
});

module.exports = { app };

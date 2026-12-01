require("dotenv").config();
const express = require("express");
const app = express();
const mongoDb = require("./db");

//db connection
mongoDb(); 

app.get("/test", (req, res) => {
  res.send("Server is working fine");
});

app.listen(3000, () => {
  console.log("server is listen on port 3000");
});

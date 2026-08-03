// server.js
// Local dev entrypoint: serves the static frontend and mounts the API app.
// Run with: node server.js  (after `npm install` and creating .env)

require("dotenv").config();
const path = require("path");
const express = require("express");
const app = require("./app");

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`\n  Title Generator running:  http://localhost:${PORT}\n`);
  if (!process.env.DEEPSEEK_API_KEY) {
    console.log("  ⚠  No DEEPSEEK_API_KEY found. Copy .env.example to .env and add your key.\n");
  }
});

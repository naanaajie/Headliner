// api/index.js
// Vercel serverless entrypoint. Vercel wraps this Express app as a function;
// static files under /public are served directly by Vercel (see vercel.json).
module.exports = require("../app");

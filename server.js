/* ==========================================================================
   PARROT AI — Local Development Server & Serverless Module Entry
   Run locally:  node server.js
   Vercel API:   api/index.js -> exports requestHandler
   ========================================================================== */

require("./server/env");
const http = require("node:http");
const { execFile } = require("node:child_process");
const { requestHandler } = require("./server/router");
const { evaluateStudentResponse } = require("./server/rubric-engine");

const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || "127.0.0.1";

const server = http.createServer(requestHandler);

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    const url = `http://${HOST === "0.0.0.0" ? "127.0.0.1" : HOST}:${PORT}`;
    console.log(`Parrot AI Full-Stack Server running at ${url}`);
    if (process.argv.includes("--open") && process.platform === "win32") {
      execFile("cmd.exe", ["/c", "start", "", url], { windowsHide: true });
    }
  });
}

module.exports = { server, requestHandler, evaluateStudentResponse };

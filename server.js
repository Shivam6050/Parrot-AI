/* ==========================================================================
   PARROT AI — Local Development Server & Serverless Module Entry
   Run locally:  node server.js
   Vercel API:   api/index.js -> exports requestHandler
   ========================================================================== */

require("./api/_server/env");
const http = require("node:http");
const { execFile } = require("node:child_process");
const { requestHandler } = require("./api/_server/router");
const { evaluateStudentResponse } = require("./api/_server/rubric-engine");

const DEFAULT_PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || "127.0.0.1";

const server = http.createServer(requestHandler);

// Hardened HTTP socket & header timeouts against Slowloris / connection exhaustion
server.headersTimeout = 12_000;
server.requestTimeout = 15_000;
server.keepAliveTimeout = 5_000;
server.maxHeadersCount = 64;

function startServer(port, attemptsLeft = 5) {
  const onError = (err) => {
    if (err && err.code === "EADDRINUSE") {
      if (!process.env.PORT && attemptsLeft > 0) {
        const nextPort = port + 1;
        console.log(`Note: Port ${port} is already in use — trying port ${nextPort}...`);
        server.removeListener("error", onError);
        startServer(nextPort, attemptsLeft - 1);
        return;
      }
      console.error(
        `Port ${port} is already in use by another running server.\n` +
          `Stop the other terminal running 'node server.js', or run with a custom port:\n` +
          `  $env:PORT=${port + 1}; node server.js`
      );
      process.exit(1);
    }
    console.error("Server failed to start:", err ? err.message : err);
    process.exit(1);
  };

  server.once("error", onError);
  server.listen(port, HOST, () => {
    server.removeListener("error", onError);
    const url = `http://${HOST === "0.0.0.0" ? "127.0.0.1" : HOST}:${port}`;
    console.log(`Parrot AI Full-Stack Server running at ${url}`);
    if (process.argv.includes("--open") && process.platform === "win32") {
      execFile("cmd.exe", ["/c", "start", "", url], { windowsHide: true });
    }
  });
}

if (require.main === module) {
  startServer(DEFAULT_PORT);
}

module.exports = { server, requestHandler, evaluateStudentResponse };

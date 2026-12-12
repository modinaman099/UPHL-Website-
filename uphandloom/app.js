// Phusion Passenger startup file for cPanel's "Setup Node.js App".
//
// Application root:  /uphandloom_app
// Domain:             uphandloom.com
// Deployment env:      Production
//
// Passenger's Node integration looks for a file named app.js (or app.cjs /
// app.mjs) at the application root and expects it to start listening on the
// port Passenger assigns via process.env.PORT. This file does not implement
// a server itself — Next's own `output: "standalone"` build already produces
// a complete, minimal server at .next/standalone/server.js (see next.config.ts
// and DEPLOYMENT.md). Writing a second, hand-rolled server here would
// duplicate that server and is explicitly unsupported together with
// standalone output (Next's custom-server docs: "When using standalone
// output mode, it does not trace custom server files... These cannot be
// used together"). So app.js simply requires the generated server so
// Passenger has the exact filename it looks for.
//
// This file assumes .next/standalone/server.js already exists, i.e. that
// `npm run build` (which runs the postbuild copy step automatically) has
// already been run on THIS server, with dependencies installed on THIS
// server via `npm install`. See DEPLOYMENT.md for the exact steps.
"use strict";

const { existsSync } = require("node:fs");
const path = require("node:path");

const serverEntry = path.join(__dirname, ".next", "standalone", "server.js");

if (!existsSync(serverEntry)) {
  throw new Error(
    "[app.js] .next/standalone/server.js not found. Run `npm install` and `npm run build` " +
      "on this server first (see DEPLOYMENT.md) before starting the Passenger app.",
  );
}

// Passenger sets process.env.PORT itself; the standalone server.js reads it
// (and optional HOSTNAME) directly, matching Next's documented behavior for
// `node server.js`. Nothing else needs to be set here.
require(serverEntry);

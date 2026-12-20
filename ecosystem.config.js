/* eslint-disable @typescript-eslint/no-require-imports */
// pm2 process definition for the VPS. deploy.sh starts or reloads it.
//
// Keep instances at 1: the rate limits in lib/rateLimit.ts live in process
// memory, so a second process would have its own separate counters.

const fs = require("fs");
const path = require("path");

// Reads KEY=VALUE lines from the server's .env (blank lines and # comments are skipped).
function readEnv(file) {
  if (!fs.existsSync(file)) return {};
  const env = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    let value = m[2];
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    env[m[1]] = value;
  }
  return env;
}

module.exports = {
  apps: [
    {
      name: "blakash",
      cwd: path.join(__dirname, "release"),
      script: "server.js",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
        HOSTNAME: "0.0.0.0",
        // Values in .env win, so PORT can be changed there.
        ...readEnv(path.join(__dirname, ".env")),
      },
    },
  ],
};

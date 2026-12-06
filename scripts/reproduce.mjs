import { spawnSync } from "node:child_process";

const commands = [
  ["npm", ["ci"]],
  ["npx", ["playwright", "install", "chromium"]],
  ["npm", ["run", "verify"]],
];

for (const [program, args] of commands) {
  // These are fixed commands, not user input. cmd.exe runs npm's .cmd shim on Windows.
  const windows = process.platform === "win32";
  const result = windows
    ? spawnSync(
        process.env.ComSpec ?? "cmd.exe",
        ["/d", "/s", "/c", [program, ...args].join(" ")],
        { stdio: "inherit" },
      )
    : spawnSync(program, args, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(scriptDir, "..");
const nextBin = resolve(projectDir, "node_modules", "next", "dist", "bin", "next");

const [command, ...forwardedArgs] = process.argv.slice(2);

if (!command) {
  console.error("Missing Next.js command.");
  process.exit(1);
}

const child = spawn(
  process.execPath,
  [nextBin, command, projectDir, ...forwardedArgs],
  {
    cwd: projectDir,
    stdio: "inherit",
  }
);

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 0);
});

child.on("error", (error) => {
  console.error(error);
  process.exit(1);
});

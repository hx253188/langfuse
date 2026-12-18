// Recreates the langfuse-ai-gateway container from its current env, replacing
// LANGFUSE_LLM_CONNECTION_ALLOWED_HOSTS with the value in the repo .env.
//
// The gateway container does NOT read .env (it was started with explicit -e
// flags), so after changing the allowlist in .env, run:
//   node setup-audit-2026-12-09/start-gateway.mjs
// The container keeps every other env var (SERVICE_KEY, JWT keys, web/redis
// URLs) exactly as the running container has them.
//
// Local tooling — not part of the upstream repo.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const name = "langfuse-ai-gateway";
const image = "docker.langfuse.com/langfuse/ai-gateway:4";
const envKey = "LANGFUSE_LLM_CONNECTION_ALLOWED_HOSTS";

const envFile = readFileSync(new URL("../.env", import.meta.url), "utf8");
const match = envFile.match(new RegExp(`^${envKey}=(.*)$`, "m"));
if (!match) {
  throw new Error(`.env has no ${envKey}= line`);
}
const allowedHosts = match[1].trim();

const envs = JSON.parse(
  execSync(`docker inspect ${name} --format "{{json .Config.Env}}"`, {
    encoding: "utf8",
  }),
);
if (!envs.some((v) => v.startsWith("LANGFUSE_AI_GATEWAY_SERVICE_KEY="))) {
  throw new Error(
    "SERVICE_KEY missing from container env; refusing to recreate",
  );
}

const replaced = envs.some((v) => v.startsWith(`${envKey}=`))
  ? envs.map((v) =>
      v.startsWith(`${envKey}=`) ? `${envKey}=${allowedHosts}` : v,
    )
  : [...envs, `${envKey}=${allowedHosts}`];

// Single-quote for bash; escape embedded single quotes the POSIX way.
const q = (v) => "'" + v.replaceAll("'", `'\\''`) + "'";
const envArgs = replaced.map((v) => `-e ${q(v)}`).join(" ");

const script = `set -e
docker rm -f ${name}
docker run -d --name ${name} \\
  --restart unless-stopped \\
  --network langfuse-network \\
  -p 3031:3031 \\
  ${envArgs} \\
  ${image}
`;
const runScript = new URL("./start-gateway-run.sh", import.meta.url);
writeFileSync(runScript, script);
// file:///D:/... -> D:/..., which Git Bash accepts as-is.
const bashPath = runScript.pathname.replace(/^\/(?=[A-Za-z]:)/, "");
execSync(`bash "${bashPath}"`, { stdio: "inherit" });
console.log(`gateway recreated with ${envKey}=${allowedHosts}`);

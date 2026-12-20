import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { api } from "../api.js";
import { readConfig, projectId, FILE } from "../yaml.js";
import { fail } from "../out.js";

// Reading the project on disk: repository, stack, and the local config file.

const STACKS: [string, string][] = [
  ["next", "Next.js"], ["nuxt", "Nuxt"], ["@remix-run/react", "Remix"], ["astro", "Astro"],
  ["svelte", "Svelte"], ["vue", "Vue"], ["react-native", "React Native"], ["expo", "Expo"],
  ["react", "React"], ["electron", "Electron"], ["fastify", "Fastify"], ["express", "Express"],
  ["hono", "Hono"], ["typescript", "TypeScript"],
];

export function gitRemote(): string | undefined {
  try {
    return execSync("git remote get-url origin", { stdio: ["pipe", "pipe", "pipe"] }).toString().trim()
      .replace(/^git@github\.com:/, "https://github.com/").replace(/\.git$/, "");
  } catch { return undefined; }
}

export function detectProject(): {
  name: string; kind: string; description?: string; stack: string[]; repo?: string; readme?: string;
} {
  const pkg = existsSync("package.json") ? JSON.parse(readFileSync("package.json", "utf8")) : null;
  const deps = { ...(pkg?.dependencies ?? {}), ...(pkg?.devDependencies ?? {}) };
  const other = [["Cargo.toml", "Rust crate"], ["pyproject.toml", "Python project"], ["go.mod", "Go module"],
    ["Gemfile", "Ruby project"], ["pubspec.yaml", "Flutter app"]].find(([f]) => existsSync(f));
  return {
    name: pkg?.name ?? process.cwd().split("/").pop() ?? "app",
    kind: pkg ? (pkg.bin ? "a command-line tool" : "a Node package")
      : other ? `a ${other[1].toLowerCase()}` : "a project with no manifest — I am going by the folder name",
    description: pkg?.description,
    stack: STACKS.filter(([dep]) => dep in deps).map(([, label]) => label),
    repo: gitRemote(),
    readme: readdirSync(".").find((f) => /^readme(\.md|\.mdx|\.rst|\.txt)?$/i.test(f)),
  };
}

// getuser.yaml is the source of truth: push it before the agent decides anything.
export async function syncConfig(pid: string): Promise<void> {
  const { sdk: _sdk, ...config } = readConfig() ?? {};
  await api(`/v1/projects/${pid}/config`, {
    method: "POST", body: { config, repository: gitRemote() },
  });
}

export function needProject(): string {
  const pid = existsSync(FILE) ? projectId() : null;
  if (!pid) fail(2, `No ${FILE} in this folder — run getuser init inside your project.`);
  return pid;
}

export const yamlFile = (pid: string, token: string): string => `# getuser.yaml — how Getuser distributes this product.
# Written by \`getuser init\`. Every value is a default; change it and the
# agent follows on its next discovery scan or \`getuser release\`.

# Your project. Safe to commit.
project: ${pid}

# Publishable key for the tracking SDK. It is designed to ship in client
# code and can only send anonymous events. Unused until you install the SDK
# (\`getuser instrument\`) — the agent asks for it when it needs measurements.
sdk:
  token: ${token}

distribution:
  budget:
    # Spending ceiling for paid channels, in EUR. 0 = free channels only:
    # the agent cannot commit money until you raise this AND add credits.
    monthly: 0
  # true = spread an intervention over up to 3 channels and measure which converts.
  test: false
  # Publish at a chosen time instead of right after you approve:
  # schedule:
  #   at: 2030-01-15T09:00:00Z

# Manual review is the default. Setting distribution.approval to auto
# allows eligible zero-cost actions to publish without a confirmation.

# What you already did by hand (written by the init interview). The agent
# records prior channels separately from account access. Add history
# inside the existing distribution block, not as a second distribution key.
#   history:
#     - provider: devto
#       url: https://dev.to/you/your-first-post
`;

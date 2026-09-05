#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { buildExport, loadInputs } from "./trajectory-exporter.mjs";

const args = Object.fromEntries(process.argv.slice(2).map((entry) => {
  const [key, ...rest] = entry.replace(/^--/, "").split("=");
  return [key, rest.join("=")];
}));

for (const required of ["tasks", "trajectories", "evaluation", "output"]) {
  if (!args[required]) {
    console.error("Usage: npm run export:trajectories -- --tasks=... --trajectories=... --evaluation=... --output=... [--failure-analysis=...]");
    process.exit(2);
  }
}

const inputs = await loadInputs({
  tasksPath: resolve(args.tasks),
  trajectoriesPath: resolve(args.trajectories),
  evaluationPath: resolve(args.evaluation),
  failureAnalysisPath: args["failure-analysis"] ? resolve(args["failure-analysis"]) : undefined,
});
const artifact = buildExport(inputs);
const output = resolve(args.output);
await mkdir(dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(artifact, null, 2)}\n`);
if (args["summary-output"]) {
  const summaryOutput = resolve(args["summary-output"]);
  const summary = {
    benchmark: artifact.benchmark,
    tasks: artifact.tasks.map(({ task_id, difficulty, prompt, stats }) => ({ task_id, difficulty, prompt, stats })),
  };
  await mkdir(dirname(summaryOutput), { recursive: true });
  await writeFile(summaryOutput, `${JSON.stringify(summary, null, 2)}\n`);
}
console.log(`Exported ${artifact.tasks.length} tasks and ${artifact.benchmark.attempts} attempts to ${output}`);

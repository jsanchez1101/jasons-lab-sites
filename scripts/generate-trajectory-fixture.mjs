#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseTaskYaml } from "./trajectory-exporter.mjs";
import { readFile } from "node:fs/promises";

const [outputDirArg, taskPathArg, evaluationPathArg] = process.argv.slice(2);
if (!outputDirArg || !taskPathArg || !evaluationPathArg) {
  console.error("Usage: npm run fixture:trajectories -- <output-dir> <tasks.yaml> <evaluation.json>");
  process.exit(2);
}
const outputDir = resolve(outputDirArg);
const taskPath = resolve(taskPathArg);
const evaluationPath = resolve(evaluationPathArg);
const [taskSource, evaluationSource] = await Promise.all([readFile(taskPath, "utf8"), readFile(evaluationPath, "utf8")]);
const tasks = parseTaskYaml(taskSource);
const evaluation = JSON.parse(evaluationSource);
const lines = [];
function passingAnswer(task) {
  if (task.check !== "regex") return Array.isArray(task.expect) ? task.expect.join(" ") : String(task.expect);
  const wholeNumber = String(task.expect).match(/\\b(\d+)\\b/);
  return wholeNumber ? wholeNumber[1] : "2026.06";
}
for (const task of tasks) {
  const passes = evaluation.posttrain.per_task_passes[task.id];
  for (let attempt = 0; attempt < evaluation.protocol.runs; attempt += 1) {
    const passed = attempt < passes;
    const answer = passed ? `Fixture answer: ${passingAnswer(task)}` : "Fixture answer without a match.";
    lines.push(JSON.stringify({
      id: `fixture-${task.id}-${attempt + 1}`,
      ts: 1_780_000_000 + attempt,
      model: evaluation.model,
      task: `  ${task.task.replace(/ /g, "  ")}  `,
      success: passed,
      iterations: 1,
      messages: [{ role: "assistant", content: answer }],
    }));
  }
}
await mkdir(outputDir, { recursive: true });
await writeFile(resolve(outputDir, "trajectories.jsonl"), `${lines.join("\n")}\n`);
await writeFile(resolve(outputDir, "FIXTURE_ONLY"), "Synthetic data. Never publish.\n");
console.log(`Wrote ${lines.length} synthetic trajectories to ${outputDir}`);

import assert from "node:assert/strict";
import test from "node:test";
import { assertHeadline, assertSanitized, buildExport, grade, normalizePrompt, parseTaskYaml, promptHash } from "../scripts/trajectory-exporter.mjs";

const tasks = [{ id: "t01", difficulty: "easy", task: "How many neighbors?", check: "contains", expect: "2" }];
const evaluation = {
  evaluation_date: "2026-08-18", benchmark_version: "eval-v1", model: "model:latest",
  protocol: { runs: 2, tasks_per_run: 1 },
  posttrain: { mean: 1, stdev: 0, per_task_passes: { t01: 2 } },
};
const trajectories = [1, 2].map((attempt) => ({
  id: `run-${attempt}`, ts: 1_780_000_000 + attempt, model: "model:latest", task: "  How   many neighbors? ", success: true, iterations: 1,
  messages: [
    { role: "assistant", tool_calls: [{ id: `call-${attempt}`, function: { name: "run_vyos_command", arguments: '{"device":"R1","command":"show ip ospf neighbor"}' } }] },
    { role: "tool", tool_call_id: `call-${attempt}`, content: "Neighbor count is 2" },
    { role: "assistant", content: "R1 has 2 neighbors." },
  ],
}));

test("normalizes and hashes prompts deterministically", () => {
  assert.equal(normalizePrompt("  a\n b  "), "a b");
  assert.equal(promptHash("a b"), promptHash(" a\n b "));
});

test("parses the frozen task YAML subset", () => {
  const parsed = parseTaskYaml('tasks:\n  - id: t05\n    difficulty: medium\n    task: "Question here"\n    check: contains_all\n    expect: ["ospf", "1.1.1.1"]\n');
  assert.deepEqual(parsed[0].expect, ["ospf", "1.1.1.1"]);
});

test("exports reconstructed runs and validates headline", () => {
  assert.deepEqual(assertHeadline(evaluation), { passes: 2, attempts: 2, mean_score: 1 });
  const artifact = buildExport({ tasks, trajectories, evaluation });
  assert.equal(artifact.tasks[0].runs[0].commands[0].raw_output, "Neighbor count is 2");
  assert.equal(artifact.tasks[0].stats.pass_rate, 1);
  assert.equal(artifact.tasks[0].runs[0].grader.source, "stored_frozen_verdict");
});

test("fails on aggregate drift, unmatched prompts, leaked CGNAT, and fixture publication", () => {
  assert.throws(() => buildExport({ tasks, trajectories: [{ ...trajectories[0], success: false }, trajectories[1]], evaluation }), /aggregate says/);
  assert.throws(() => buildExport({ tasks, trajectories: [{ ...trajectories[0], task: "Different" }, trajectories[1]], evaluation }), /Unmatched prompt/);
  assert.throws(() => assertSanitized({ output: "peer 100.100.10.4" }), /Sanitizer gate failed/);
  assert.throws(() => assertSanitized({ output: "link 50:01:00:01:00:01" }), /Sanitizer gate failed/);
  assert.throws(() => buildExport({ tasks, trajectories, evaluation, fixture: true }), /rejected fixture/);
  assert.throws(() => buildExport({ tasks, trajectories: trajectories.map((run) => ({ ...run, id: `fixture-${run.id}` })), evaluation }), /rejected fixture/);
  assert.equal(grade(null, "contains", "x").reason_code, "NO_FINAL_ANSWER");
});

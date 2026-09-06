import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

const TAILSCALE_CGNAT = /100\.(?:6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\.(?:\d{1,3})\.(?:\d{1,3})/g;
const MAC_ADDRESS = /\b(?:[0-9a-f]{2}:){5}[0-9a-f]{2}\b/gi;

export function normalizePrompt(value) {
  return String(value).trim().replace(/\s+/g, " ");
}

export function promptHash(value) {
  return createHash("sha256").update(normalizePrompt(value)).digest("hex");
}

function scalar(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') || trimmed.startsWith("[")) return JSON.parse(trimmed);
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) return trimmed.slice(1, -1).replace(/''/g, "'");
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) return Number(trimmed);
  return trimmed;
}

export function parseTaskYaml(source) {
  const tasks = [];
  let current;
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.replace(/\s+#.*$/, "");
    const first = line.match(/^\s*-\s+id:\s*(.+)$/);
    if (first) {
      current = { id: scalar(first[1]) };
      tasks.push(current);
      continue;
    }
    const field = line.match(/^\s{4}([a-z_]+):\s*(.+)$/);
    if (field && current) current[field[1]] = scalar(field[2]);
  }
  if (!tasks.length) throw new Error("No tasks found in benchmark YAML");
  for (const task of tasks) {
    for (const key of ["id", "difficulty", "task", "check", "expect"]) {
      if (task[key] === undefined) throw new Error(`Task ${task.id ?? "<unknown>"} is missing ${key}`);
    }
  }
  return tasks;
}

export function parseJsonl(source) {
  return source.split(/\r?\n/).filter((line) => line.trim()).map((line, index) => {
    try {
      return JSON.parse(line);
    } catch (error) {
      throw new Error(`Invalid JSONL on line ${index + 1}: ${error.message}`);
    }
  });
}

export function grade(answer, checkType, expected) {
  if (typeof answer !== "string") {
    return { check_type: checkType, expected, passed: false, reason_code: "NO_FINAL_ANSWER" };
  }
  const lower = answer.toLowerCase();
  let passed;
  if (checkType === "contains") passed = lower.includes(String(expected).toLowerCase());
  else if (checkType === "contains_all") passed = expected.every((item) => lower.includes(String(item).toLowerCase()));
  else if (checkType === "regex") passed = new RegExp(expected, "i").test(answer);
  else throw new Error(`Unknown grader check type: ${checkType}`);
  return {
    check_type: checkType,
    expected,
    passed,
    reason_code: passed ? "EXPECTED_MATCH" : checkType === "regex" ? "REGEX_MISMATCH" : "EXPECTED_TEXT_MISSING",
  };
}

function finalAnswer(messages) {
  return [...messages].reverse().find((message) => message.role === "assistant" && typeof message.content === "string" && !message.tool_calls)?.content ?? null;
}

function commandTrace(messages) {
  const outputs = new Map(messages.filter((message) => message.role === "tool").map((message) => [message.tool_call_id, message.content]));
  return messages.flatMap((message) => {
    if (message.role !== "assistant" || !Array.isArray(message.tool_calls)) return [];
    return message.tool_calls.map((call) => {
      let args;
      try {
        args = JSON.parse(call.function?.arguments ?? "{}");
      } catch {
        throw new Error(`Malformed tool arguments in call ${call.id ?? "<unknown>"}`);
      }
      if (!outputs.has(call.id)) throw new Error(`No tool output found for call ${call.id ?? "<unknown>"}`);
      return { call_id: call.id, tool: call.function?.name, arguments: args, raw_output: outputs.get(call.id) };
    });
  });
}

export function assertSanitized(value) {
  const serialized = JSON.stringify(value);
  const matches = [...serialized.matchAll(TAILSCALE_CGNAT)].map((match) => match[0]);
  if (matches.length) throw new Error(`Sanitizer gate failed: ${matches.length} Tailscale CGNAT address(es) remain`);
  const macMatches = [...serialized.matchAll(MAC_ADDRESS)].map((match) => match[0]);
  if (macMatches.length) throw new Error(`Sanitizer gate failed: ${macMatches.length} MAC address(es) remain`);
}

export function assertHeadline(evaluation) {
  const { runs, tasks_per_run: taskCount } = evaluation.protocol;
  const passes = Object.values(evaluation.posttrain.per_task_passes).reduce((sum, value) => sum + value, 0);
  const computed = passes / runs;
  if (Object.keys(evaluation.posttrain.per_task_passes).length !== taskCount) throw new Error("Headline gate failed: task count does not match protocol");
  if (Math.abs(computed - evaluation.posttrain.mean) > 1e-9) throw new Error(`Headline gate failed: per-task passes produce ${computed}, not ${evaluation.posttrain.mean}`);
  return { passes, attempts: runs * taskCount, mean_score: computed };
}

export function buildExport({ tasks, trajectories, evaluation, failureAnalysis = {}, sourceHashes = {}, fixture = false }) {
  if (fixture || trajectories.some((record) => String(record.id).startsWith("fixture-"))) {
    throw new Error("Production export rejected fixture data");
  }
  const headline = assertHeadline(evaluation);
  const byHash = new Map(tasks.map((task) => [promptHash(task.task), task]));
  const selected = trajectories.filter((record) => record.model === evaluation.model);
  if (!selected.length) throw new Error(`No trajectories found for model ${evaluation.model}`);
  const grouped = new Map(tasks.map((task) => [task.id, []]));

  for (const record of selected) {
    const hash = promptHash(record.task);
    const task = record.task_id
      ? tasks.find((candidate) => candidate.id === record.task_id)
      : byHash.get(hash);
    if (!task) throw new Error(`Unmatched prompt ${hash.slice(0, 12)}; export aborted`);
    if (promptHash(task.task) !== hash) throw new Error(`Prompt drift for ${task.id}; export aborted`);
    if (typeof record.success !== "boolean") throw new Error(`Trajectory ${record.id} has no frozen grader result`);
    const answer = finalAnswer(record.messages ?? []);
    const grader = {
      check_type: task.check,
      expected: task.expect,
      passed: record.success,
      reason_code: record.failure_reason ?? (record.success ? "passed" : "reason_unavailable"),
      source: "stored_frozen_verdict",
    };
    grouped.get(task.id).push({
      run_id: record.id,
      timestamp: new Date(record.ts * 1000).toISOString(),
      iterations: record.iterations,
      commands: commandTrace(record.messages ?? []),
      final_answer: answer,
      grader,
    });
  }

  const taskExports = tasks.map((task) => {
    const runs = grouped.get(task.id);
    const expectedAttempts = evaluation.protocol.runs;
    const expectedPasses = evaluation.posttrain.per_task_passes[task.id];
    if (runs.length !== expectedAttempts) throw new Error(`${task.id} has ${runs.length} runs; expected ${expectedAttempts}`);
    const passes = runs.filter((run) => run.grader.passed).length;
    if (passes !== expectedPasses) throw new Error(`${task.id} has ${passes} reconstructed passes; aggregate says ${expectedPasses}`);
    return {
      task_id: task.id,
      difficulty: task.difficulty,
      prompt: task.task,
      prompt_sha256: promptHash(task.task),
      stats: { passes, attempts: runs.length, pass_rate: passes / runs.length },
      failure_analysis: failureAnalysis[task.id] ?? null,
      runs,
    };
  });

  const strongTasks = taskExports.filter((task) => task.stats.passes >= 9).length;
  const neverPassingTasks = taskExports.filter((task) => task.stats.passes === 0).length;
  const artifact = {
    schema_version: 1,
    source: "frozen-benchmark",
    benchmark: {
      version: evaluation.benchmark_version,
      model: evaluation.model,
      evaluation_date: evaluation.evaluation_date,
      ...headline,
      runs_per_task: evaluation.protocol.runs,
      stdev: evaluation.posttrain.stdev,
      distribution: { strong_tasks: strongTasks, never_passing_tasks: neverPassingTasks },
      source_hashes: sourceHashes,
    },
    tasks: taskExports,
  };
  assertSanitized(artifact);
  return artifact;
}

export async function loadInputs({ tasksPath, trajectoriesPath, evaluationPath, failureAnalysisPath }) {
  const [taskSource, trajectorySource, evaluationSource, failureSource] = await Promise.all([
    readFile(tasksPath, "utf8"),
    readFile(trajectoriesPath, "utf8"),
    readFile(evaluationPath, "utf8"),
    failureAnalysisPath ? readFile(failureAnalysisPath, "utf8") : Promise.resolve("{}"),
  ]);
  return {
    tasks: tasksPath.endsWith(".json") ? JSON.parse(taskSource).tasks : parseTaskYaml(taskSource),
    trajectories: parseJsonl(trajectorySource),
    evaluation: JSON.parse(evaluationSource),
    failureAnalysis: JSON.parse(failureSource),
    sourceHashes: {
      tasks_sha256: createHash("sha256").update(taskSource).digest("hex"),
      trajectories_sha256: createHash("sha256").update(trajectorySource).digest("hex"),
      evaluation_sha256: createHash("sha256").update(evaluationSource).digest("hex"),
    },
  };
}

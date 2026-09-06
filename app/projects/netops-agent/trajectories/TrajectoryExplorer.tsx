"use client";

import { useEffect, useMemo, useState } from "react";

type Command = { call_id: string; tool: string; arguments: { device?: string; command?: string }; raw_output: string };
type Run = { run_id: string; iterations: number; commands: Command[]; final_answer: string | null; grader: { passed: boolean; reason_code: string; source: string } };
type Task = { task_id: string; difficulty: string; prompt: string; stats: { passes: number; attempts: number; pass_rate: number }; runs: Run[] };
type Benchmark = { passes: number; attempts: number; mean_score: number; runs_per_task: number; stdev: number };
type ExportData = { benchmark: Benchmark; tasks: Task[] };
type TaskSummary = Omit<Task, "runs">;
type SummaryData = { benchmark: Benchmark; tasks: TaskSummary[] };
type TopologyType = "node" | "interface" | "link" | "path" | "area";
type Learning = { expected: string; concept: string; reading: string; trap: string; takeaway: string };

const topologyByTask: Record<string, { type: TopologyType; primary: string; badge: string }> = {
  t01: { type: "node", primary: "R1", badge: "node" },
  t02: { type: "node", primary: "R2", badge: "node" },
  t03: { type: "interface", primary: "R1", badge: "interface" },
  t04: { type: "node", primary: "R3", badge: "node" },
  t05: { type: "node", primary: "R1", badge: "node" },
  t06: { type: "link", primary: "link-r1-r2", badge: "link" },
  t07: { type: "node", primary: "R2", badge: "node" },
  t08: { type: "link", primary: "link-r2-r3", badge: "link" },
  t09: { type: "path", primary: "path-r1-r2", badge: "path" },
  t10: { type: "link", primary: "link-r1-r2", badge: "link" },
  t11: { type: "path", primary: "path-r1-r3-r2", badge: "path" },
  t12: { type: "area", primary: "area-0", badge: "area" },
};

const learningByTask: Record<string, Learning> = {
  t01: {
    expected: "2 OSPF neighbors.",
    concept: "OSPF neighbor relationships and adjacency count.",
    reading: "Run show ip ospf neighbor on R1 and count the neighbor rows. Each row is one directly connected OSPF neighbor, not every router in the area.",
    trap: "Counting the header, counting indirectly learned routers, or confusing neighbors with routes.",
    takeaway: "A router can know about more OSPF routers than it has directly connected neighbors.",
  },
  t02: {
    expected: "VyOS 2026.06.10-0053-rolling.",
    concept: "Device inventory and operational-state verification.",
    reading: "Run show version on R2 and use the version reported by the live device.",
    trap: "Answering from configuration notes or confusing the local model name with the router software version.",
    takeaway: "Operational commands describe current state; configuration files describe intended state.",
  },
  t03: {
    expected: "R1 interface eth1 is up.",
    concept: "Physical and data-link interface state.",
    reading: "UP and LOWER_UP show that eth1 is administratively enabled and has an active lower-layer link.",
    trap: "Treating an enabled interface as proof that the Layer 3 routing adjacency is also healthy.",
    takeaway: "Interface state and routing-protocol adjacency are separate troubleshooting checks.",
  },
  t04: {
    expected: "R3's OSPF router ID is 3.3.3.3.",
    concept: "Identifying the local OSPF router ID.",
    reading: "Use R3's OSPF process output. The local Router ID identifies the device running the command.",
    trap: "Reporting the first Neighbor ID, which belongs to a remote router.",
    takeaway: "A router ID is a 32-bit OSPF identifier and is not necessarily the examined link address.",
  },
  t05: {
    expected: "R1 is running OSPF with router ID 1.1.1.1.",
    concept: "Separating the local routing process from remote neighbor identities.",
    reading: "The OSPF process output identifies both the protocol and the local router ID.",
    trap: "Using show ip ospf neighbor and reporting a remote Neighbor ID as R1's own ID.",
    takeaway: "Use process output for local identity and the neighbor table for remote identities.",
  },
  t06: {
    expected: "R2 is the Designated Router on the R1–R2 link.",
    concept: "OSPF Designated Router and Backup Designated Router election.",
    reading: "In interface output, State describes the local router. State DR means local is DR; State Backup means local is BDR. In neighbor output, Full/DR describes the neighbor.",
    trap: "Finding R2's DR address but naming R1 because the output was read from R1.",
    takeaway: "Always determine whether a role label describes the local interface or the displayed neighbor.",
  },
  t07: {
    expected: "3 OSPF-learned destination routes use another router as next hop.",
    concept: "Reading OSPF-learned routes in the routing table.",
    reading: "Use show ip route ospf on R2 and count destination prefixes whose next hop is another router.",
    trap: "Counting directly connected networks, output lines, or multiple next hops as additional destination routes.",
    takeaway: "A route is a destination prefix; the next hop identifies where matching traffic is forwarded.",
  },
  t08: {
    expected: "R3's interface toward R2 is 10.0.23.2.",
    concept: "Mapping an interface address to the correct end of a point-to-point link.",
    reading: "Inspect R3's interface on 10.0.23.0/30 and distinguish its host address from R2's address and the subnet address.",
    trap: "Returning the subnet, the remote endpoint, or an OSPF router ID instead of R3's interface address.",
    takeaway: "A /30 contains a network address, two usable host addresses, and a broadcast address.",
  },
  t09: {
    expected: "Yes. R1 reaches 10.50.0.2 through next hop 10.0.12.2.",
    concept: "Routing-table reachability and next-hop selection.",
    reading: "Find the route for 10.50.0.2 in R1's table; the via address is the next hop used for forwarding.",
    trap: "Assuming reachability from neighbor status or reporting the destination itself as the next hop.",
    takeaway: "Destination, prefix, outgoing interface, and next hop are different routing-table fields.",
  },
  t10: {
    expected: "Match — both routers use hello 10s and dead 40s.",
    concept: "OSPF hello/dead timer compatibility across a link.",
    reading: "Inspect eth1 on both R1 and R2, then compare hello with hello and dead with dead.",
    trap: "Checking only one endpoint, comparing different interfaces, or inferring timer agreement from an up interface.",
    takeaway: "OSPF neighbors must agree on key parameters; timer mismatch is a classic adjacency failure.",
  },
  t11: {
    expected: "Yes. After convergence, R1 can reach R2 through R3.",
    concept: "OSPF redundancy, alternate paths, and convergence.",
    reading: "Verify both legs of the alternate R1→R3→R2 path and that R3 has a route toward R2's loopback.",
    trap: "Looking only at the current best route or claiming failover from topology alone without routing evidence.",
    takeaway: "Physical redundancy helps only when the routing protocol advertises and installs the alternate path.",
  },
  t12: {
    expected: "1.1.1.1, 10.50.0.2, and 3.3.3.3.",
    concept: "OSPF area membership and Link-State Database visibility.",
    reading: "Collect the advertising router IDs from area 0's router LSAs, including the local router.",
    trap: "Listing link addresses, omitting the local router, or treating neighbors on one interface as the whole area.",
    takeaway: "The LSDB gives routers a shared area view from which SPF builds the topology.",
  },
};

function labelReason(reason: string) {
  return reason.replaceAll("_", " ");
}

export default function TrajectoryExplorer({ summary }: { summary: SummaryData }) {
  const [data, setData] = useState<ExportData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [taskId, setTaskId] = useState("t01");
  const [attempt, setAttempt] = useState(0);
  const [topologyFocus, setTopologyFocus] = useState<{ type: TopologyType; primary: string } | null>(null);

  useEffect(() => {
    fetch("/data/netops-trajectories.json")
      .then((response) => {
        if (!response.ok) throw new Error("trajectory export unavailable");
        return response.json() as Promise<ExportData>;
      })
      .then(setData)
      .catch(() => setLoadError(true));
  }, []);

  const tasks = data?.tasks ?? summary.tasks.map((item) => ({ ...item, runs: [] }));
  const benchmark = data?.benchmark ?? summary.benchmark;
  const meanPassRate = Math.round((benchmark.passes / benchmark.attempts) * 100);
  const task = useMemo(() => tasks.find((item) => item.task_id === taskId) ?? tasks[0], [tasks, taskId]);
  const run = task.runs[Math.min(attempt, task.runs.length - 1)];
  const learning = learningByTask[task.task_id];

  function chooseTask(id: string, scroll = false) {
    setTaskId(id);
    setAttempt(0);
    if (scroll) requestAnimationFrame(() => document.getElementById("run-explorer-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function topologyClass(type: TopologyType, primary: string) {
    if (!topologyFocus) return "";
    if (topologyFocus.type === "area") return "topologyHighlighted";
    if (topologyFocus.primary === primary) return "topologyHighlighted";
    if ((topologyFocus.type === "node" || topologyFocus.type === "interface") && primary.toLowerCase().includes(topologyFocus.primary.toLowerCase())) return "topologyHighlighted";
    if (topologyFocus.type === "link") {
      const members: Record<string, string[]> = { "link-r1-r2": ["R1", "R2"], "link-r2-r3": ["R2", "R3"], "link-r1-r3": ["R1", "R3"] };
      if (members[topologyFocus.primary]?.includes(primary)) return "topologyHighlighted";
    }
    if (topologyFocus.type === "path" && topologyFocus.primary === "path-r1-r3-r2" && ["R1", "R2", "R3", "link-r1-r3", "link-r2-r3"].includes(primary)) return "topologyHighlighted";
    if (topologyFocus.type === "path" && topologyFocus.primary === "path-r1-r2" && ["R1", "R2", "link-r1-r2"].includes(primary)) return "topologyHighlighted";
    return "topologyDimmed";
  }

  return (
    <section className="explorerSection" id="evaluation" aria-labelledby="explorer-title">
      <div className="legacyDashboard" aria-label="NetOps benchmark overview">
        <div className="dashboardMetrics">
          <div><strong>{benchmark.mean_score}</strong><span>Mean score</span><small>/ {tasks.length} tasks</small></div>
          <div><strong>{benchmark.stdev}</strong><span>Std dev</span><small>σ across runs</small></div>
          <div><strong>{meanPassRate}%</strong><span>Mean pass rate</span><small>{benchmark.runs_per_task} runs</small></div>
          <div><strong className="protocolMetric">OSPF</strong><span>Protocol</span><small>Area 0 · Triangle</small></div>
        </div>
        <div className="dashboardGrid">
          <section className="dashboardPanel topologyPanel">
            <header><span>EVE-NG TOPOLOGY</span><small>AREA 0</small></header>
            <svg viewBox="0 0 520 380" role="img" aria-label="Management cloud and three-router OSPF triangle">
              <path className="overviewCloud" d="M218 62C208 62 202 56 202 48C202 40 208 34 216 33C218 23 228 17 238 21C244 12 259 10 268 21C279 16 291 23 292 34C302 34 310 41 310 49C310 57 303 62 293 62Z" />
              <text x="256" y="49" className="overviewCloudLabel">Mgmt</text>
              <g className="overviewMgmt"><line x1="260" y1="67" x2="150" y2="95"/><line x1="260" y1="67" x2="370" y2="95"/><line x1="260" y1="67" x2="260" y2="280"/></g>
              <g className={`overviewLink ${topologyClass("link", "link-r1-r3")}`}><line x1="150" y1="120" x2="370" y2="120"/><text x="260" y="112">10.0.13.0/30</text></g>
              <g className={`overviewLink active ${topologyClass("link", "link-r1-r2")}`} onClick={() => chooseTask("t06", true)}><line x1="150" y1="145" x2="260" y2="280"/><text x="202" y="208">10.0.12.0/30</text><circle r="3"><animate attributeName="cx" values="150;260;150" dur="2.8s" repeatCount="indefinite"/><animate attributeName="cy" values="145;280;145" dur="2.8s" repeatCount="indefinite"/></circle></g>
              <g className={`overviewLink active ${topologyClass("link", "link-r2-r3")}`} onClick={() => chooseTask("t08", true)}><line x1="260" y1="280" x2="370" y2="145"/><text x="318" y="208">10.0.23.0/30</text><circle r="3"><animate attributeName="cx" values="260;370;260" dur="3s" repeatCount="indefinite"/><animate attributeName="cy" values="280;145;280" dur="3s" repeatCount="indefinite"/></circle></g>
              <g className={`overviewRouter ${topologyClass("node", "R1")}`} onClick={() => chooseTask("t01", true)}><circle cx="150" cy="120" r="26"/><text x="150" y="124">R1</text></g>
              <text x="150" y="90" className="overviewRouterId">1.1.1.1</text>
              <g className={`overviewRouter r3 ${topologyClass("node", "R3")}`} onClick={() => chooseTask("t04", true)}><circle cx="370" cy="120" r="26"/><text x="370" y="124">R3</text></g>
              <text x="370" y="90" className="overviewRouterId">3.3.3.3</text>
              <g className={`overviewRouter r2 ${topologyClass("node", "R2")}`} onClick={() => chooseTask("t02", true)}><circle cx="260" cy="280" r="26"/><text x="260" y="284">R2</text></g>
              <text x="260" y="320" className="overviewRouterId">10.50.0.2</text>
              <text x="260" y="352" className="overviewArea">BACKBONE AREA 0</text>
            </svg>
            <p>Select a task to trace what part of the topology it tests.</p>
          </section>
          <section className="dashboardPanel matrixPanel">
            <header><span>TASK STABILITY MATRIX</span><small><i className="stableKey"/> stable <i className="mixedKey"/> mixed <i className="failKey"/> fail</small></header>
            <div className="overviewMatrix">
              {tasks.map((item) => {
                const topo = topologyByTask[item.task_id];
                const runResults = item.runs.length ? item.runs.map((entry) => entry.grader.passed) : Array.from({ length: 10 }, (_, index) => index < item.stats.passes);
                return <button key={item.task_id} type="button" className={`${item.task_id === taskId ? "selected" : ""} ${item.stats.passes === 0 ? "zero" : ""}`} onClick={() => chooseTask(item.task_id, true)} onMouseEnter={() => setTopologyFocus(topo)} onMouseLeave={() => setTopologyFocus(null)}>
                  <span>{item.task_id}<i className={item.stats.passes === 10 ? "stableKey" : item.stats.passes === 0 ? "failKey" : "mixedKey"}/></span>
                  <b>{item.prompt}</b>
                  <em>{runResults.map((passed, index) => <i key={index} className={passed ? "passSegment" : "failSegment"}/>)}</em>
                  <small><strong>{item.stats.passes * 10}%</strong>{topo.badge}</small>
                </button>;
              })}
            </div>
            <div className="difficultyBreakdown"><div><strong>98%</strong><span>Direct lookup</span></div><div><strong>75%</strong><span>Interpretation</span></div><div><strong>25%</strong><span>Multi-step reasoning</span></div></div>
          </section>
        </div>
      </div>
      <div className="explorerHeading">
        <div><p>RUN EXPLORER / 120 ATTEMPTS</p><h2 id="explorer-title">Follow the evidence.</h2></div>
        <button type="button" onClick={() => chooseTask("t06")}>Jump to the DR failure →</button>
      </div>
      <div className="taskRail" id="run-explorer-detail" aria-label="Benchmark tasks">
        {tasks.map((item) => (
          <button key={item.task_id} type="button" className={`${item.task_id === task.task_id ? "active" : ""} ${item.stats.passes === 0 ? "zero" : ""}`} aria-pressed={item.task_id === task.task_id} onClick={() => chooseTask(item.task_id)}>
            <span>{item.task_id}</span><b>{item.stats.passes}/10</b><i style={{ width: `${item.stats.pass_rate * 100}%` }} />
          </button>
        ))}
      </div>
      {!run && <div className="runLoading" role="status">{loadError ? "Evidence export could not be loaded." : "Loading the verified evidence export…"}</div>}
      {run &&
      <article className="runCard">
        <header>
          <div><span>{task.task_id} · {task.difficulty}</span><h3>{task.prompt}</h3></div>
          <strong className={task.stats.passes === 0 ? "zeroRate" : ""}>{task.stats.passes}/{task.stats.attempts}<small>PASS RATE</small></strong>
        </header>
        <div className="attemptRail" aria-label={`${task.task_id} attempts`}>
          {task.runs.map((item, index) => <button key={item.run_id} type="button" className={`${index === attempt ? "active" : ""} ${item.grader.passed ? "pass" : "fail"}`} aria-pressed={index === attempt} onClick={() => setAttempt(index)}>{index + 1}</button>)}
        </div>
        <div className="runFlow">
          <section className="promptPanel"><span>01 / PROMPT</span><p>{task.prompt}</p></section>
          <section className="evidencePanel"><span>02 / DEVICE EVIDENCE</span>{run.commands.map((command) => <div key={command.call_id}><p><b>{command.arguments.device ?? "device"}</b> $ {command.arguments.command ?? command.tool}</p><pre>{command.raw_output}</pre></div>)}</section>
          <section className="answerPanel"><span>03 / FINAL ANSWER</span><blockquote>{run.final_answer ?? "No final answer recorded."}</blockquote><div className={run.grader.passed ? "verdictPass" : "verdictFail"}><b>{run.grader.passed ? "PASS" : "FAIL"}</b><p>{labelReason(run.grader.reason_code)}</p><small>{run.grader.source.replaceAll("_", " ")}</small></div></section>
        </div>
        {task.task_id === "t06" && <aside className="failureAnalysis"><span>HUMAN FAILURE ANALYSIS</span><p>The interface output says R1 is in <b>State Backup</b> and identifies the designated router separately. The agent inverted those roles and named R1. This pattern failed in all ten attempts.</p></aside>}
        <aside className="ccnaLayer">
          <header><div><span>POST-RUN LEARNING LAYER</span><h4>What {task.task_id} teaches.</h4></div><p>This explanation was not shown to the agent during evaluation.</p></header>
          <div className="ccnaExpected"><span>EXPECTED ANSWER</span><p>{learning.expected}</p></div>
          <div className="ccnaGrid">
            <section><span>NETWORKING CONCEPT</span><p>{learning.concept}</p></section>
            <section><span>READ THE EVIDENCE</span><p>{learning.reading}</p></section>
            <section><span>COMMON MODEL TRAP</span><p>{learning.trap}</p></section>
            <section><span>CCNA TAKEAWAY</span><p>{learning.takeaway}</p></section>
          </div>
        </aside>
      </article>
      }
    </section>
  );
}

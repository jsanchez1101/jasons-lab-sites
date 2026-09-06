import trajectorySummary from "../../public/data/netops-summary.json";

export type ProjectSlug = "netops-agent" | "dns-exfiltration" | "lif-snake";

export type Project = {
  slug: ProjectSlug;
  eyebrow: string;
  title: string;
  result: string;
  summary: string;
  repo: string;
  status: string;
  stack: string[];
  problem: string;
  build: string;
  proof: string;
  metrics: { value: string; label: string }[];
  notes: string[];
  visualization: "network" | "dns" | "lif";
};

const netopsBenchmark = trajectorySummary.benchmark;
const netopsScore = `${netopsBenchmark.mean_score} ± ${netopsBenchmark.stdev}`;

export const projects: Project[] = [
  {
    slug: "netops-agent",
    eyebrow: "LOCAL LLM · NETWORK AUTOMATION",
    title: "Homelab NetOps Agent",
    result: `7.1 → ${netopsBenchmark.mean_score} / ${trajectorySummary.tasks.length}`,
    summary:
      "A framework-free Qwen2.5-3B agent that selects allowlisted VyOS commands, queries a live three-router OSPF lab, and answers from device evidence.",
    repo: "https://github.com/jsanchez1101/Homelab-netops-agent",
    status: "COMPLETE · LOCALLY DEPLOYED",
    stack: ["Python", "Qwen2.5-3B", "Ollama", "Netmiko", "VyOS", "EVE-NG"],
    problem:
      "Network assistants become risky when they invent topology facts or can execute arbitrary commands. The project needed useful live diagnosis without giving the model broad control of the lab.",
    build:
      "The agent chooses from a code-enforced read-only command allowlist, connects over SSH, and composes answers only from returned device evidence. Model traffic remains private-network-only.",
    proof:
      "A frozen evaluation harness separates answer correctness from safe abstention, repeats runs to expose variance, and removes topology metadata that previously leaked benchmark answers.",
    metrics: [
      { value: "3", label: "VyOS routers" },
      { value: "59", label: "sanitized trajectories" },
      { value: netopsScore, label: `fine-tuned score / ${trajectorySummary.tasks.length}` },
    ],
    notes: ["Code-level command allowlist", "Frozen graders and repeated runs", "LoRA fine-tune + Q4_K_M export"],
    visualization: "network",
  },
  {
    slug: "dns-exfiltration",
    eyebrow: "DETECTION ENGINEERING · DNS",
    title: "DNS Exfiltration Detector",
    result: "99.98% detection",
    summary:
      "A leakage-audited Random Forest pipeline built around windowed query-name behavior, validated at a fixed 5% false-positive rate.",
    repo: "https://github.com/jsanchez1101/DNS-Exfiltration-Detector",
    status: "COMPLETE · VALIDATED",
    stack: ["Python", "scikit-learn", "Scapy", "tcpdump", "Wireshark"],
    problem:
      "Response-side metadata missed the behavior that actually distinguishes DNS exfiltration. The original feature design detected only 18.5% of malicious windows at the target operating point.",
    build:
      "Windowed query-name features capture entropy, label shape, volume, and timing behavior. Live traffic is captured with tcpdump and parsed through Scapy into the same schema used for training.",
    proof:
      "The result was tested against duplicate-window leakage, a permutation null, and leave-one-payload-type-out validation before being reported on the held-out set.",
    metrics: [
      { value: "51,536", label: "held-out windows" },
      { value: "5%", label: "fixed false-positive rate" },
      { value: "99.98%", label: "detection rate" },
    ],
    notes: ["Query-side behavioral windows", "Permutation-null validation", "Real-vs-lab traffic drift analysis"],
    visualization: "dns",
  },
  {
    slug: "lif-snake",
    eyebrow: "SPIKING NEURAL NETWORKS · PYGAME",
    title: "LIF Snake",
    result: "0 → 19.52 avg score",
    summary:
      "A reward-trained Snake controller built from leaky integrate-and-fire neurons, plastic synapses, and recurrent winner-take-all motor populations—without ML frameworks.",
    repo: "https://github.com/jsanchez1101/LIF_Snake",
    status: "COMPLETE · REWARD-TRAINED",
    stack: ["Python", "Pygame", "Matplotlib", "LIF neurons", "R-STDP"],
    problem:
      "Most game agents hide decision-making behind high-level ML libraries. This project asks what a controller looks like when the computation is built at the individual neuron and synapse level.",
    build:
      "Eleven state features become sensory spikes. Sixteen heading × food populations feed left, straight, and right LIF motors through reward-modulated synapses; danger channels inhibit unsafe moves and recurrent competition selects one action.",
    proof:
      "Across 40 fixed unseen seeds, the trained controller averaged 19.52 ± 9.85 food against an untrained score of zero, reached 45 on its best run, and passed 28 neuron-to-game tests.",
    metrics: [
      { value: "19.52 ± 9.85", label: "score across 40 seeds" },
      { value: "48", label: "plastic motor synapses" },
      { value: "45", label: "best evaluation score" },
    ],
    notes: ["Reward-modulated spike-timing plasticity", "Saved weights + fixed-seed evaluation", "28 neuron-to-game tests"],
    visualization: "lif",
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

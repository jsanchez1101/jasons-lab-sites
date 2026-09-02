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

export const projects: Project[] = [
  {
    slug: "netops-agent",
    eyebrow: "LOCAL LLM · NETWORK AUTOMATION",
    title: "Homelab NetOps Agent",
    result: "7.1 → 7.9 / 12",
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
      { value: "7.9 ± 0.32", label: "fine-tuned score / 12" },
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
    result: "From-scratch SNN",
    summary:
      "A biologically inspired Snake controller built from leaky integrate-and-fire neurons, synapses, recurrent circuits, and winner-take-all motor decisions—without ML frameworks.",
    repo: "https://github.com/jsanchez1101/LIF_Snake",
    status: "IN PROGRESS · ACTIVE BUILD",
    stack: ["Python", "Pygame", "Matplotlib", "LIF neurons", "Synapses"],
    problem:
      "Most game agents hide decision-making behind high-level ML libraries. This project asks what a controller looks like when the computation is built at the individual neuron and synapse level.",
    build:
      "Each neuron accumulates current, leaks toward resting voltage, fires at threshold, resets, and enters a refractory period. Excitatory and inhibitory synapses form recurrent and winner-take-all circuits.",
    proof:
      "Live voltage traces make the dynamics observable: recurrent neurons reinforce one another, while mutually inhibitory motor neurons produce a categorical left-versus-right decision.",
    metrics: [
      { value: "−65 mV", label: "resting voltage" },
      { value: "−50 mV", label: "firing threshold" },
      { value: "2", label: "working circuit demos" },
    ],
    notes: ["No neural-network framework", "Recurrent excitation demo", "Winner-take-all motor circuit"],
    visualization: "lif",
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

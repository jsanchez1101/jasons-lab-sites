import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projects, type Project } from "../project-data";
import CaseThemeShell from "./CaseThemeShell";
import LifLiveTelemetry from "./LifLiveTelemetry";
import TrajectoryExplorer from "../netops-agent/trajectories/TrajectoryExplorer";
import trajectorySummary from "../../../public/data/netops-summary.json";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  const title = `${project.title} — Jason's Lab`;
  const images = project.slug === "lif-snake"
    ? [{
        url: new URL(
          "/lif-snake-gameplay.gif",
          process.env.SITE_ORIGIN ?? "https://jasons-lab.jjsanchez1101.chatgpt.site",
        ).toString(),
        alt: "Trained LIF controller playing Snake with live motor telemetry",
      }]
    : [];
  return {
    title,
    description: project.summary,
    openGraph: { title, description: project.summary, type: "article", images },
    twitter: { card: "summary_large_image", title, description: project.summary, images },
  };
}

function NetworkVisualization() {
  return (
    <div className="visualStage networkStage" aria-label="EVE-NG topology with Cloud0 and three VyOS routers in an OSPF area 0 full mesh">
      <div className="topologyCanvas">
        <svg className="topologyLinks" viewBox="0 0 700 520" preserveAspectRatio="none" role="img" aria-label="Cloud0 management network above a full-mesh triangle of R1, R2, and R3">
          <path className="managementLink" d="M350 49V72H110V145M350 72H590V145M350 72V395" />
          <path className="ospfLink" d="M176 190H524M146 235L305 395M554 235L395 395" />
        </svg>
        <div className="eveCloud"><b>Cloud0</b><small>pnet0 · management</small></div>
        <span className="subnetLabel subnet12">eth1 · 10.0.12.0/30 · eth1</span>
        <span className="subnetLabel subnet13">eth2 · 10.0.13.0/30 · eth2</span>
        <span className="subnetLabel subnet23">eth2 · 10.0.23.0/30 · eth1</span>
        <div className="routerNode node1"><b>R1</b><small>lo · 1.1.1.1/32</small><i>VyOS · OSPF FULL</i></div>
        <div className="routerNode node2"><b>R2</b><small>lo · 2.2.2.2/32</small><i>VyOS · OSPF FULL</i></div>
        <div className="routerNode node3"><b>R3</b><small>lo · 3.3.3.3/32</small><i>VyOS · OSPF FULL</i></div>
      </div>
      <div className="agentConsole"><p>$ agent.py</p><span>target → R1</span><span>tool → show ip ospf neighbor</span><span>evidence → 2 adjacencies / FULL</span><strong>answer grounded ✓</strong><small>EVE-NG · AREA 0 · PRIVATE TAILSCALE MGMT</small></div>
      <div className="visualLegend"><span><i className="safeDot" /> allowlisted command</span><span><i className="liveDot" /> live device evidence</span></div>
    </div>
  );
}

function DnsVisualization() {
  return (
    <div className="visualStage dnsStage" aria-label="Detection comparison between response metadata and windowed query-name features">
      <div className="chartHeader"><span>HELD-OUT DETECTION @ 5% FPR</span><b>51,536 WINDOWS</b></div>
      <div className="barChart">
        <div className="chartScale"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
        <div className="barGroup weakBar"><div className="bar"><i /></div><strong>18.5%</strong><p>Response metadata</p></div>
        <div className="barGroup strongBar"><div className="bar"><i /></div><strong>99.98%</strong><p>Windowed query behavior</p></div>
      </div>
      <div className="auditStrip"><span>NO DUPLICATE WINDOWS</span><span>PERMUTATION NULL</span><span>PAYLOAD HOLDOUT</span></div>
    </div>
  );
}

function ProjectVisualization({ project }: { project: Project }) {
  if (project.visualization === "network") return <NetworkVisualization />;
  if (project.visualization === "dns") return <DnsVisualization />;
  return <div className="visualStage lifStage"><LifLiveTelemetry /></div>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const projectIndex = projects.findIndex(({ slug }) => slug === project.slug);
  const nextProject = projects[(projectIndex + 1) % projects.length];

  return (
    <CaseThemeShell visualization={project.visualization}>
      <nav className="caseNav" aria-label="Project navigation"><a className="wordmark" href="/">JS<span>/SAFE SPACE</span></a><a href="/#projects">← Back to the room</a></nav>
      <header className="caseHero">
        <div className="caseAmbient" aria-hidden="true" />
        <p>0{projectIndex + 1} · {project.eyebrow}</p><span>{project.status}</span>
        <h1>{project.title}</h1><div className="caseResult"><small>MEASURED RESULT</small><strong>{project.result}</strong></div><p className="caseSummary">{project.summary}</p>
        <div className="stackRow">{project.stack.map((item) => <span key={item}>{item}</span>)}</div>
      </header>
      {project.slug === "netops-agent" ? (
        <>
          <TrajectoryExplorer summary={trajectorySummary.tasks} />
          <section className="evaluationCode">
            <div><p>EVALUATOR CODE / FROZEN LOGIC</p><h2>The answer alone is not enough.</h2><p>A run passes only when the response is correct and the recorded live-device evidence satisfies the task-specific rule.</p></div>
            <pre><code>{`def evaluate(task, result):
    answer = result.get("answer")
    if is_abstention(answer):
        return False, "abstained"
    if not check(answer, task["check"], task["expect"]):
        return False, "wrong_answer"
    if not check_evidence(result.get("messages", []), task.get("evidence")):
        return False, "missing_or_invalid_evidence"
    return True, None`}</code></pre>
          </section>
        </>
      ) : <section className="visualSection">
        <div className="visualLabel"><span>SYSTEM VIEW / 01</span><p>A visual explanation of the system&apos;s core behavior.</p></div>
        <ProjectVisualization project={project} />
      </section>}
      <section className="caseMetrics">{project.metrics.map((metric) => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}</section>
      <section className="caseNarrative">
        <article><span>01 / PROBLEM</span><h2>What had to change.</h2><p>{project.problem}</p></article>
        <article><span>02 / BUILD</span><h2>How the system works.</h2><p>{project.build}</p></article>
        <article><span>03 / PROOF</span><h2>Why the result holds up.</h2><p>{project.proof}</p></article>
      </section>
      <section className="sourceSection">
        <div><p>IMPLEMENTATION NOTES</p><ul>{project.notes.map((note) => <li key={note}>{note}</li>)}</ul></div>
        <div className="sourceCta">
          {project.slug === "netops-agent" && <a className="evidenceCta" href="#evaluation">Inspect the frozen benchmark <span>↑</span></a>}
          <p>Want the code and full documentation?</p><a href={project.repo}>View source on GitHub <span>↗</span></a>
        </div>
      </section>
      <footer className="caseFooter"><a href="/">Jason&apos;s Safe Space</a><a className="nextProject" href={`/projects/${nextProject.slug}`}><small>NEXT PROJECT</small>{nextProject.title} →</a></footer>
    </CaseThemeShell>
  );
}

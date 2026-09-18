"use client";

import { useEffect, useState } from "react";
import { getEasternRoomState, type EasternRoomState } from "./eastern-time";
import { projects } from "./projects/project-data";

export default function Home() {
  const [roomState, setRoomState] = useState<EasternRoomState>(getEasternRoomState);

  useEffect(() => {
    const updateRoom = () => setRoomState(getEasternRoomState());
    updateRoom();
    const timer = window.setInterval(updateRoom, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main>
      <a className="skipLink" href="#projects">Skip to projects</a>
      <section className={`roomHero ${roomState.mode}`} id="top" suppressHydrationWarning>
        <div className="roomWrap" aria-label={`Jason's Safe Space, shown in ${roomState.mode} lighting based on Eastern Time`}>
          <div className="room">
            <div className="ledStrip" aria-hidden="true" />
            <div className="wallGlow" aria-hidden="true" />
            <div className="windowSpill" aria-hidden="true" />
            <div className="floorPool" aria-hidden="true" />
            <nav className="roomNav" aria-label="Primary navigation">
              <a className="wordmark" href="#top" aria-label="Jason's Safe Space home">JS<span>/SAFE SPACE</span></a>
              <div className="navLinks"><a href="#projects">Projects</a><a href="#resumes">Resumes</a><a href="#about">About</a><a href="mailto:jjsanchez1101@gmail.com">Contact</a></div>
            </nav>
            <div className="safeSpaceCopy">
              <p className="kicker"><span /> NEW JERSEY · PERSONAL LAB</p>
              <h1>Jason&apos;s <em>safe space.</em></h1>
              <p className="intro">Where networks, machine learning, and strange little experiments come alive. Open a rack unit to explore what I&apos;ve built.</p>
            </div>
            <div className="window" aria-hidden="true"><span className="sun" /><span className="moon" /><span className="star s1" /><span className="star s2" /><span className="star s3" /><i /><i /></div>
            <div className="poster topologyPrint" aria-hidden="true">
              <svg viewBox="0 0 100 82" role="presentation">
                <path d="M24 21 L76 25 L51 62 Z" />
                <circle cx="24" cy="21" r="5" /><circle cx="76" cy="25" r="5" /><circle cx="51" cy="62" r="5" />
                <text x="15" y="12">R1</text><text x="77" y="16">R2</text><text x="53" y="76">R3</text>
              </svg>
              <small>OSPF lab / area 0</small>
            </div>
            <div className="shelf" aria-hidden="true"><span className="books"><i /><i /><i /><i /><i /></span></div>
            <div className="desk" aria-hidden="true">
              <div className="monitor monitorOne">
                <span className="monitorTitle"><i /> EVE-NG / AREA 0</span>
                <svg className="miniTopology" viewBox="0 0 120 62" role="presentation">
                  <path d="M24 17 L96 17 L60 50 Z" />
                  <circle cx="24" cy="17" r="9" /><circle cx="96" cy="17" r="9" /><circle cx="60" cy="50" r="9" />
                  <text x="24" y="20">R1</text><text x="96" y="20">R2</text><text x="60" y="53">R3</text>
                </svg>
                <small className="adjacencyStatus"><b>3/3</b> ADJACENCIES FULL</small>
              </div>
              <div className="monitor monitorTwo"><span>$ agent.py</span><small>show ip ospf neighbor<br /><b>2 neighbors</b></small></div>
              <div className="keyboard" /><div className="wifiRouter"><i /></div><div className="deskTop" /><div className="drawer" />
            </div>
            <div className="lamp" aria-hidden="true"><span /><i /></div>
            <nav className="rack" aria-label="Projects in Jason's lab">
              <a className="rackProject" href="/projects/netops-agent" aria-label="Open the Homelab NetOps Agent case study"><span><small>01</small> NETOPS AGENT</span><b aria-hidden="true" /></a>
              <a className="rackProject" href="/projects/dns-exfiltration" aria-label="Open the DNS Exfiltration Detector case study"><span><small>02</small> DNS DETECTOR</span><b aria-hidden="true" /></a>
              <a className="rackProject" href="/projects/lif-snake" aria-label="Open the LIF Snake case study"><span><small>03</small> LIF SNAKE</span><b aria-hidden="true" /></a>
            </nav>
            <div className="rug" aria-hidden="true" />
            <div className="roomStatus">
              <p><span className="online" /> AVAILABLE FOR JUNIOR ROLES</p>
              <p suppressHydrationWarning><span className="timeDot" /> {roomState.label} · {roomState.mode.toUpperCase()} LIGHTING</p>
            </div>
          </div>
          <p className="roomHint"><span>●</span> Eastern Time lighting · project rack is live</p>
        </div>
      </section>
      <section className="projectsSection" id="projects">
        <div className="sectionHeading"><p>SELECTED BUILDS / 2026</p><h2>Work from the lab.</h2></div>
        <div className="projectGrid">
          {projects.map((project, index) => (
            <a className="projectCard" href={`/projects/${project.slug}`} key={project.title}>
              <div className="cardTop"><span>0{index + 1}</span><b>→</b></div><p>{project.eyebrow}</p><h3>{project.title}</h3><strong>{project.result}</strong><small>{project.summary}</small>
            </a>
          ))}
        </div>
      </section>
      <section className="resumesSection" id="resumes">
        <div className="sectionHeading"><p>DOWNLOAD / 2026</p><h2>Resumes.</h2></div>
        <p className="resumeIntro">Two role-focused views of the same work: finding useful signals in noisy data, testing where systems fail, and grounding decisions in evidence. One emphasizes AI and data evaluation; the other emphasizes detection and network analysis.</p>
        <div className="resumeGrid">
            <article className="resumeCard">
              <h3>Data Analyst | AI Evaluation</h3>
              <a className="resumePreview" href="/resumes/Jason_Sanchez_Data_AI_Resume.pdf" target="_blank" rel="noopener noreferrer" aria-label="View Data Analyst and AI Evaluation resume PDF">
                <img src="/resumes/Jason_Sanchez_Data_AI_Resume.webp" alt="First page of Jason Sanchez's Data Analyst and AI Evaluation resume" width={1082} height={1400} loading="lazy" />
              </a>
              <div className="resumeActions">
                <a href="/resumes/Jason_Sanchez_Data_AI_Resume.pdf" target="_blank" rel="noopener noreferrer">View PDF ↗</a>
                <a href="/resumes/Jason_Sanchez_Data_AI_Resume.docx" download>Download DOCX ↓</a>
              </div>
            </article>
            <article className="resumeCard">
              <h3>SOC Analyst | Security Operations</h3>
              <a className="resumePreview" href="/resumes/Jason_Sanchez_Security_Resume.pdf" target="_blank" rel="noopener noreferrer" aria-label="View SOC Analyst and Security Operations resume PDF">
                <img src="/resumes/Jason_Sanchez_Security_Resume.webp" alt="First page of Jason Sanchez's SOC Analyst and Security Operations resume" width={1082} height={1400} loading="lazy" />
              </a>
              <div className="resumeActions">
                <a href="/resumes/Jason_Sanchez_Security_Resume.pdf" target="_blank" rel="noopener noreferrer">View PDF ↗</a>
                <a href="/resumes/Jason_Sanchez_Security_Resume.docx" download>Download DOCX ↓</a>
              </div>
            </article>
        </div>
      </section>
      <section className="aboutSection" id="about">
        <p>ABOUT THE BUILDER</p>
        <h2>I work where security, data, and AI evaluation meet.</h2>
        <div className="aboutCopy">
          <p>I’m a Rutgers Computer Science graduate who builds and evaluates systems for messy, real-world conditions. My projects span DNS exfiltration detection, network automation, and AI evaluation, but they share one question: when a system raises a signal or gives an answer, how do we know it is worth trusting?</p>
          <p>In detection work, I’ve tuned thresholds against a false-positive budget and tested benign traffic that could trigger alerts. In the NetOps agent, I grounded answers in live router output and measured whether performance held up across repeated trials. I’m looking for an entry-level role in security operations or AI/data evaluation where I can use that same discipline to investigate, measure, and improve systems people depend on.</p>
        </div>
        <div className="aboutLinks"><a href="mailto:jjsanchez1101@gmail.com">Email ↗</a><a href="https://github.com/jsanchez1101" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="https://linkedin.com/in/jsanchez1101" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></div>
      </section>
    </main>
  );
}

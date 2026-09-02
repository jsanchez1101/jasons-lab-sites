import { projects } from "./projects/project-data";

export default function Home() {
  return (
    <main>
      <section className="hero" id="top">
        <nav className="nav" aria-label="Primary navigation">
          <a className="wordmark" href="#top" aria-label="Jason's Lab home">JS<span>/LAB</span></a>
          <div className="navLinks">
            <a href="#projects">Projects</a><a href="#about">About</a><a href="mailto:jjsanchez1101@gmail.com">Contact</a>
          </div>
        </nav>
        <div className="heroCopy roomTitle">
          <p className="kicker"><span /> BEDROOM LAB · NEW JERSEY</p>
          <h1>Jason&apos;s<br /><em>bedroom lab.</em></h1>
          <p className="intro">Three systems live in this room. Explore the highlighted objects to open each build.</p>
        </div>
        <div className="roomWrap" aria-label="Interactive bedroom lab">
          <div className="room">
            <div className="wallGlow" />
            <div className="window" aria-hidden="true"><span className="moon" /><span className="star s1" /><span className="star s2" /><span className="star s3" /><i /><i /></div>
            <div className="poster" aria-hidden="true"><b>OSPF</b><span>AREA 0</span></div>
            <div className="shelf" aria-hidden="true"><i /><i /><i /><i /><i /></div>
            <div className="bed" aria-hidden="true"><span /><i /></div>
            <div className="desk" aria-hidden="true">
              <div className="monitor monitorOne"><span>R1 ─ R2</span><small>╲ │ ╱<br /> R3</small></div>
              <div className="monitor monitorTwo"><span>$ agent.py</span><small>show ip ospf<br /><b>2 neighbors</b></small></div>
              <div className="keyboard" /><div className="deskTop" /><div className="drawer" />
            </div>
            <div className="lamp" aria-hidden="true"><span /><i /></div>
            <div className="rack" aria-hidden="true"><i><b /></i><i><b /></i><i><b /></i></div>
            <div className="rug" aria-hidden="true" />
            <a className="hotspot hNetops" href="/projects/netops-agent" aria-label="Open the Homelab NetOps Agent case study"><span className="pulse" /><b>01</b><small>NETOPS AGENT</small></a>
            <a className="hotspot hDns" href="/projects/dns-exfiltration" aria-label="Open the DNS Exfiltration Detector case study"><span className="pulse" /><b>02</b><small>DNS DETECTOR</small></a>
            <a className="hotspot hLif" href="/projects/lif-snake" aria-label="Open the LIF Snake case study"><span className="pulse" /><b>03</b><small>LIF SNAKE</small></a>
          </div>
          <p className="roomHint"><span>●</span> Explore the highlighted objects</p>
        </div>
        <div className="statusRail" aria-label="Current status">
          <p><span className="online" /> AVAILABLE FOR JUNIOR ROLES</p><p>ML SECURITY · DETECTION ENGINEERING · NETWORK AUTOMATION</p>
        </div>
      </section>
      <section className="projectsSection" id="projects">
        <div className="sectionHeading"><p>SELECTED BUILDS / 2026</p><h2>Work from the lab.</h2></div>
        <div className="projectGrid">
          {projects.map((project, index) => (
            <a className="projectCard" href={`/projects/${project.slug}`} key={project.title}>
              <div className="cardTop"><span>0{index + 1}</span><b>→</b></div><p>{project.eyebrow}</p><h3>{project.title}</h3><strong>{project.result}</strong><div className="meter"><i /></div><small>{project.summary}</small>
            </a>
          ))}
        </div>
      </section>
      <section className="aboutSection" id="about">
        <p>ABOUT THE BUILDER</p><h2>Computer Science graduate focused on the intersection of applied machine learning and network security.</h2>
        <div className="aboutLinks"><a href="mailto:jjsanchez1101@gmail.com">Email ↗</a><a href="https://linkedin.com/in/jason-sanchez-b82687275">LinkedIn ↗</a></div>
      </section>
    </main>
  );
}

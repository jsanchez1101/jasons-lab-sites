"use client";

import { useEffect, useState } from "react";
import { projects } from "./projects/project-data";

type RoomState = { mode: "day" | "night"; label: string };

function getEasternRoomState(): RoomState {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    weekday: "short",
  }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 12);
  const period = parts.find((part) => part.type === "dayPeriod")?.value ?? "PM";
  const hour24 = (hour % 12) + (period === "PM" ? 12 : 0);
  return {
    mode: hour24 >= 7 && hour24 < 19 ? "day" : "night" as "day" | "night",
    label: new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    }).format(now),
  };
}

export default function Home() {
  const [roomState, setRoomState] = useState<RoomState>(getEasternRoomState);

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
              <div className="navLinks"><a href="#projects">Projects</a><a href="#about">About</a><a href="mailto:jjsanchez1101@gmail.com">Contact</a></div>
            </nav>
            <div className="safeSpaceCopy">
              <p className="kicker"><span /> NEW JERSEY · PERSONAL LAB</p>
              <h1>Jason&apos;s <em>safe space.</em></h1>
              <p className="intro">Where networks, machine learning, and strange little experiments come alive. Pick an object and explore what I&apos;ve built.</p>
            </div>
            <div className="window" aria-hidden="true"><span className="sun" /><span className="moon" /><span className="star s1" /><span className="star s2" /><span className="star s3" /><i /><i /></div>
            <div className="poster topologyPrint" aria-hidden="true">
              <svg viewBox="0 0 100 82" role="presentation">
                <path d="M24 21 L76 25 L51 62 Z" />
                <circle cx="24" cy="21" r="5" /><circle cx="76" cy="25" r="5" /><circle cx="51" cy="62" r="5" />
                <text x="15" y="12">R1</text><text x="77" y="16">R2</text><text x="53" y="76">R3</text>
              </svg>
              <small>home network / 03</small>
            </div>
            <div className="shelf" aria-hidden="true"><span className="books"><i /><i /><i /><i /><i /></span></div>
            <div className="bed" aria-hidden="true">
              <span className="headboard" />
              <span className="mattress"><i className="pillow" /><i className="quilt" /></span>
              <span className="bedFrame" />
            </div>
            <div className="desk" aria-hidden="true">
              <div className="monitor monitorOne"><span>R1 ─ R2</span><small>╲ │ ╱<br /> R3</small></div>
              <div className="monitor monitorTwo"><span>$ agent.py</span><small>show ip ospf<br /><b>2 neighbors</b></small></div>
              <div className="keyboard" /><div className="deskTop" /><div className="drawer" />
            </div>
            <div className="lamp" aria-hidden="true"><span /><i /></div>
            <div className="rack" aria-hidden="true"><i><b /></i><i><b /></i><i><b /></i></div>
            <div className="rug" aria-hidden="true" />
            <a className="hotspot hNetops" href="/projects/netops-agent" aria-label="Open the Homelab NetOps Agent case study"><span className="pulse" aria-hidden="true" /><b>01</b><small>NETOPS AGENT</small></a>
            <a className="hotspot hDns" href="/projects/dns-exfiltration" aria-label="Open the DNS Exfiltration Detector case study"><span className="pulse" aria-hidden="true" /><b>02</b><small>DNS DETECTOR</small></a>
            <a className="hotspot hLif" href="/projects/lif-snake" aria-label="Open the LIF Snake case study"><span className="pulse" aria-hidden="true" /><b>03</b><small>LIF SNAKE</small></a>
            <div className="roomStatus">
              <p><span className="online" /> AVAILABLE FOR JUNIOR ROLES</p>
              <p suppressHydrationWarning><span className="timeDot" /> {roomState.label} · {roomState.mode.toUpperCase()} LIGHTING</p>
            </div>
          </div>
          <p className="roomHint"><span>●</span> The room follows Eastern Time · select a glowing object</p>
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
      <section className="aboutSection" id="about">
        <p>ABOUT THE BUILDER</p><h2>Computer Science graduate focused on the intersection of applied machine learning and network security.</h2>
        <div className="aboutLinks"><a href="mailto:jjsanchez1101@gmail.com">Email ↗</a><a href="https://linkedin.com/in/jason-sanchez-b82687275">LinkedIn ↗</a></div>
      </section>
    </main>
  );
}

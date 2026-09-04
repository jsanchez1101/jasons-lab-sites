"use client";

import { useEffect, useState, type ReactNode } from "react";
import { getEasternRoomState, type EasternRoomState } from "../../eastern-time";

export default function CaseThemeShell({
  children,
  visualization,
}: {
  children: ReactNode;
  visualization: string;
}) {
  const [roomState, setRoomState] = useState<EasternRoomState>(getEasternRoomState);

  useEffect(() => {
    const updateRoom = () => setRoomState(getEasternRoomState());
    updateRoom();
    const timer = window.setInterval(updateRoom, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main
      className={`caseMain case-${visualization} case-${roomState.mode}`}
      data-eastern-time={roomState.label}
      suppressHydrationWarning
    >
      {children}
    </main>
  );
}

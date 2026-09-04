export type EasternRoomState = { mode: "day" | "night"; label: string };

export function getEasternRoomState(date = new Date()): EasternRoomState {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    weekday: "short",
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 12);
  const period = parts.find((part) => part.type === "dayPeriod")?.value ?? "PM";
  const hour24 = (hour % 12) + (period === "PM" ? 12 : 0);

  return {
    mode: hour24 >= 7 && hour24 < 19 ? "day" : "night",
    label: new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZoneName: "short",
    }).format(date),
  };
}

export interface CalendarSlotOption {
  cet: string;
  fi: string;
}

export const CALENDAR_TIME_SLOTS: readonly CalendarSlotOption[] = [
  { cet: "09:00", fi: "10:00" },
  { cet: "10:00", fi: "11:00" },
  { cet: "11:00", fi: "12:00" },
  { cet: "13:00", fi: "14:00" },
  { cet: "14:00", fi: "15:00" },
  { cet: "15:00", fi: "16:00" },
  { cet: "16:00", fi: "17:00" },
] as const;

export const DEFAULT_SERVER_DATE = "2026-12-21";
export const DEFAULT_SERVER_MIN_DATE = "2026-12-18";

export function subscribeNoop(): () => void {
  return () => {};
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatLocalIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

let cachedTodayIso: string | null = null;
let cachedNextWeekdayIso: string | null = null;

export function getClientTodayIso(): string {
  if (typeof window === "undefined") return DEFAULT_SERVER_MIN_DATE;
  if (cachedTodayIso !== null) return cachedTodayIso;
  cachedTodayIso = formatLocalIsoDate(new Date());
  return cachedTodayIso;
}

export function getClientNextWeekday(): string {
  if (typeof window === "undefined") return DEFAULT_SERVER_DATE;
  if (cachedNextWeekdayIso !== null) return cachedNextWeekdayIso;
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  cachedNextWeekdayIso = formatLocalIsoDate(d);
  return cachedNextWeekdayIso;
}

function lastSundayOfMonth(year: number, monthIndex: number): number {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0));
  return lastDay.getUTCDate() - lastDay.getUTCDay();
}

/**
 * Pure deterministic EU DST check (CET/EET vs. CEST/EEST).
 * Applies from the last Sunday of March through the day before the last Sunday
 * of October (all 09:00–16:00 CET slots fall after the 01:00 UTC transition).
 */
export function isEuDst(year: number, month: number, day: number): boolean {
  if (month < 3 || month > 10) return false;
  if (month > 3 && month < 10) return true;
  if (month === 3) {
    return day >= lastSundayOfMonth(year, 2);
  }
  return day < lastSundayOfMonth(year, 9);
}

function parseIsoDate(iso: string): {
  year: number;
  month: number;
  day: number;
} {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) {
    return { year: 2026, month: 12, day: 21 };
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return { year: 2026, month: 12, day: 21 };
  }
  return { year, month, day };
}

function parseHourMinute(raw: string): { hour: number; minute: number } {
  const m = /^(\d{1,2}):(\d{2})$/.exec(raw.trim());
  if (!m) return { hour: 10, minute: 0 };
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return { hour: 10, minute: 0 };
  }
  return { hour, minute };
}

function formatUtcCompact(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function formatUtcIso(date: Date): string {
  return (
    `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}:${pad2(date.getUTCMinutes())}:${pad2(date.getUTCSeconds())}Z`
  );
}

export function getSlotTimes(
  slotCet: string,
  dst: boolean,
): { cet: string; fi: string; th: string } {
  const { hour, minute } = parseHourMinute(slotCet);
  const mm = pad2(minute);
  return {
    cet: `${pad2(hour)}:${mm}`,
    fi: `${pad2((hour + 1) % 24)}:${mm}`,
    th: `${pad2((hour + (dst ? 5 : 6)) % 24)}:${mm}`,
  };
}

export interface BuiltCalendarInvite {
  googleUrl: string;
  outlook365Url: string;
  outlookLiveUrl: string;
  utcStart: string;
  utcEnd: string;
  tzAbbr: "CET" | "CEST";
  fiTzAbbr: "EET" | "EEST";
  fiTime: string;
  thTzAbbr: "ICT";
  thTime: string;
}

export function buildCalendarInviteLinks(params: {
  dateStr: string;
  timeCet: string;
  title: string;
  details: string;
  organizerEmail: string;
}): BuiltCalendarInvite {
  const { year, month, day } = parseIsoDate(params.dateStr);
  const { hour, minute } = parseHourMinute(params.timeCet);
  const dst = isEuDst(year, month, day);
  const cetOffsetHours = dst ? 2 : 1;
  const tzAbbr: "CET" | "CEST" = dst ? "CEST" : "CET";
  const fiTzAbbr: "EET" | "EEST" = dst ? "EEST" : "EET";
  const fiTime = `${pad2((hour + 1) % 24)}:${pad2(minute)}`;

  const startUtc = new Date(
    Date.UTC(year, month - 1, day, hour - cetOffsetHours, minute, 0),
  );
  const endUtc = new Date(startUtc.getTime() + 15 * 60 * 1000);
  const thTime = `${pad2((startUtc.getUTCHours() + 7) % 24)}:${pad2(startUtc.getUTCMinutes())}`;

  const utcStart = formatUtcCompact(startUtc);
  const utcEnd = formatUtcCompact(endUtc);
  const startIso = formatUtcIso(startUtc);
  const endIso = formatUtcIso(endUtc);

  const googleParams = new URLSearchParams({
    action: "TEMPLATE",
    text: params.title,
    dates: `${utcStart}/${utcEnd}`,
    details: params.details,
    location: "Online Video Call",
    add: params.organizerEmail,
  });

  const outlookQuery = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: params.title,
    startdt: startIso,
    enddt: endIso,
    body: params.details,
    location: "Online Video Call",
    to: params.organizerEmail,
  }).toString();

  const buildOutlookUrl = (host: string) =>
    `https://${host}/calendar/deeplink/compose?${outlookQuery}`;

  return {
    googleUrl: `https://calendar.google.com/calendar/render?${googleParams.toString()}`,
    outlook365Url: buildOutlookUrl("outlook.office.com"),
    outlookLiveUrl: buildOutlookUrl("outlook.live.com"),
    utcStart,
    utcEnd,
    tzAbbr,
    fiTzAbbr,
    fiTime,
    thTzAbbr: "ICT",
    thTime,
  };
}

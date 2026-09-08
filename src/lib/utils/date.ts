const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export interface FormatDateOptions {
  includeTime?: boolean;
  includeSeconds?: boolean;
  monthYearOnly?: boolean;
}

export function formatDate(
  isoString: string | Date | null | undefined,
  options: FormatDateOptions = { includeTime: true }
): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return "—";

  const day = d.getDate();
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();

  if (options.monthYearOnly) {
    return `${month} ${year}`;
  }

  if (!options.includeTime) {
    return `${day} ${month} ${year}`;
  }

  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  const hoursStr = hours.toString().padStart(2, "0");

  if (options.includeSeconds) {
    const seconds = d.getSeconds().toString().padStart(2, "0");
    return `${day} ${month} ${year}, ${hoursStr}:${minutes}:${seconds} ${ampm}`;
  }

  return `${day} ${month} ${year}, ${hoursStr}:${minutes} ${ampm}`;
}

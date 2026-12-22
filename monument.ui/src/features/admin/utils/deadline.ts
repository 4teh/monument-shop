const DAY = 24 * 60 * 60 * 1000;

/** Calendar days from today to the deadline; negative when it has passed. */
export const daysUntil = (deadline: string, now = new Date()) => {
  const [year, month, day] = deadline.slice(0, 10).split('-').map(Number);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Rounding hides the one-hour shift of daylight saving time.
  return Math.round((new Date(year, month - 1, day).getTime() - today.getTime()) / DAY);
};

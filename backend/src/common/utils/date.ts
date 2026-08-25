/**
 * Safely parses flexible date inputs such as:
 * - "2026-8-15", "2026-08-15" (YYYY-M-D)
 * - "15-8-2026", "15/08/2026" (D-M-YYYY)
 * - ISO strings ("2026-08-15T12:00:00.000Z")
 * - Timestamp numbers
 * 
 * @param dateInput Raw input string, number, or Date
 * @param isEnd If true, sets time to 23:59:59.999 (end of day)
 */
export const parseFlexibleDate = (dateInput: any, isEnd: boolean = false): Date | null => {
  if (!dateInput) return null;

  if (dateInput instanceof Date) {
    return !isNaN(dateInput.getTime()) ? dateInput : null;
  }

  const str = String(dateInput).trim();
  if (!str || str === 'null' || str === 'undefined') return null;

  let year: number, month: number, day: number;

  // Pattern: YYYY-M-D or YYYY/M/D (e.g. 2026-8-15, 2026-08-15)
  const ymdMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (ymdMatch) {
    year = parseInt(ymdMatch[1], 10);
    month = parseInt(ymdMatch[2], 10) - 1;
    day = parseInt(ymdMatch[3], 10);
  } else {
    // Pattern: D-M-YYYY or D/M/YYYY (e.g. 15-8-2026, 15/08/2026)
    const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
    if (dmyMatch) {
      day = parseInt(dmyMatch[1], 10);
      month = parseInt(dmyMatch[2], 10) - 1;
      year = parseInt(dmyMatch[3], 10);
    } else {
      const d = new Date(str);
      if (!isNaN(d.getTime())) {
        return d;
      }
      return null;
    }
  }

  const dateObj = isEnd
    ? new Date(Date.UTC(year, month, day, 23, 59, 59, 999))
    : new Date(Date.UTC(year, month, day, 0, 0, 0, 0));

  return !isNaN(dateObj.getTime()) ? dateObj : null;
};

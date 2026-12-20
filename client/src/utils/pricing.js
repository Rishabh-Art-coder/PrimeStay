export const CHECK_IN_TIMES = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '06:00 PM',
  '08:00 PM',
];

export const CHECK_OUT_TIMES = [
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
];

export function buildDailyBreakdown(checkInDate, checkOutDate, basePrice) {
  if (!checkInDate || !checkOutDate) return { days: [], nights: 0, subtotal: 0 };
  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return { days: [], nights: 0, subtotal: 0 };
  }

  const cur = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const endUTC = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));

  const days = [];
  let dayNumber = 1;
  let subtotal = 0;

  const labelFmt = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

  while (cur < endUTC && dayNumber <= 60) {
    const dow = cur.getUTCDay();
    const isWeekend = dow === 5 || dow === 6;
    const rate = isWeekend ? Math.round(basePrice * 1.15) : basePrice;
    days.push({
      dayNumber,
      date: cur.toISOString().split('T')[0],
      label: labelFmt.format(cur),
      dayType: isWeekend ? 'weekend' : 'weekday',
      rate,
    });
    subtotal += rate;
    cur.setUTCDate(cur.getUTCDate() + 1);
    dayNumber += 1;
  }

  return { days, nights: days.length, subtotal };
}

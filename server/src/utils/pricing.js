export function buildDailyBreakdown(checkInDate, checkOutDate, basePrice) {
  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  // Normalize to UTC midnight to avoid timezone day drift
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
    const dow = cur.getUTCDay(); // 0=Sun, 5=Fri, 6=Sat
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

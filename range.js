// Percentages are whole points. Round only at the display boundary.
function estimate(rated, start, end, efficiency) {
  if (![rated, start, end, efficiency].every(Number.isFinite) ||
      rated <= 0 || end < 0 || start > 100 || end > start || efficiency < 0) {
    throw new RangeError('Invalid range assumptions');
  }
  const usable = start - end;
  const percent = usable * efficiency / 100;
  return { usable, percent, distance: rated * usable * efficiency / 10000 };
}

if (typeof module !== 'undefined') module.exports = estimate;

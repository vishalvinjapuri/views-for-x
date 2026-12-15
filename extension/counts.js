const formatViews = (() => {
  const short = new Intl.NumberFormat('en-US', {notation:'compact', maximumFractionDigits:1});
  const full = new Intl.NumberFormat('en-US');
  return (count, actions, time, now = Date.now()) => {
    const hours = (now - Date.parse(time)) / 3600000;
    const pace = hours >= 1/60 ? Math.round(count / hours) : null;
    const rate = count && actions != null ? 100 * actions / count : null;
    const percent = rate === null ? null : rate > 0 && rate < .01 ? '<0.01%' : Number(rate.toFixed(2)) + '%';
    const lines = [full.format(count) + (count === 1 ? ' view' : ' views')];
    if (pace !== null) lines.push(full.format(pace) + ' views/hour on average since posting');
    if (percent) lines.push(percent + ' engagement (likes + reposts + replies) / views');
    return {views: short.format(count), pace: pace === null ? null : short.format(pace) + '/h', percent, title:lines.join('\n')};
  };
})();

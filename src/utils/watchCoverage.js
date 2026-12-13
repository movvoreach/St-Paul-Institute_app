// Merge overlapping playback intervals so replaying a section only counts once.
export function watchCoverage() {
  const ranges = []
  return (start, end, duration) => {
    if (!(end > start && start >= 0 && Number.isFinite(duration) && duration > 0)) return 0
    let i = 0
    while (i < ranges.length && ranges[i][1] < start) i++
    while (i < ranges.length && ranges[i][0] <= end) {
      const [left, right] = ranges.splice(i, 1)[0]
      start = Math.min(left, start)
      end = Math.max(right, end)
    }
    ranges.splice(i, 0, [start, end])
    return Math.min(100, ranges.reduce((sum, [a, b]) => sum + b - a, 0) / duration * 100)
  }
}

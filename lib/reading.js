// Starts are distances from the reading line. A short final section might
// never reach that line, even when the reader has reached the bottom.
export function readingPosition(starts, remaining, endTarget=-1) {
  if (remaining<=1) return {index:endTarget<0 ? starts.length-1 : endTarget, fraction:1}
  const index=Math.max(0,starts.findLastIndex(top=>top<=0))
  const end=Math.min(starts[index+1] ?? remaining,remaining)
  const read=Math.max(0,-starts[index])
  return {index,fraction:read/(read+end)}
}

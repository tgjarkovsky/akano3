// Rozestoupí svislé pozice (seřazené shora dolů), aby mezi nimi bylo aspoň `gap`
// a vešly se do [min, max]. Kdo se s nikým nepřekrývá, zůstane na místě.
export function spread(ys: number[], gap: number, min: number, max: number): number[] {
  const out: number[] = []
  for (const y of ys) out.push(Math.max(y, out.length ? out[out.length - 1] + gap : min))
  let limit = max
  for (let i = out.length - 1; i >= 0 && out[i] > limit; i--) { out[i] = limit; limit -= gap }
  return out
}

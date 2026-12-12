export function verificationStage(r: {
  errors: string[]; considered: number; deferred: number; outcomes: Record<string, number>;
}) {
  if (r.errors.length) return 'partial';
  if (!r.considered) return r.deferred ? 'deferred' : 'empty';
  if (r.outcomes.unresolved_governance === r.considered) return 'blocked';
  if (Object.entries(r.outcomes).some(([key,n]) => key.startsWith("unresolved_") && n > 0)) return 'partial';
  return r.deferred ? 'deferred' : 'completed';
}

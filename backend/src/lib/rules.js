// Business rules shared by the backend — same rules as the frontend
// (frontend/src/lib/analytics.js) and the Supabase reserve_slot() function.
export const STATUS_FLOW = ['PLACED', 'ACCEPTED', 'PREPARING', 'READY', 'COLLECTED']

export const ALLOWED_TRANSITIONS = {
  PLACED: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
  ACCEPTED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY'],
  READY: ['COLLECTED'],
  COLLECTED: [],
  CANCELLED: [],
  REJECTED: []
}

export function canTransition(from, to) {
  return (ALLOWED_TRANSITIONS[from] || []).includes(to)
}

let tokenCounter = 1042
export function nextToken() {
  return `QP-${tokenCounter++}`
}

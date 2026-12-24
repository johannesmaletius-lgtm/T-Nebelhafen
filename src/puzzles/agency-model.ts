/** Original case-specific puzzles. All answers derive from visible evidence; no clock or RNG. */
export const ARCHIVE_CARDS = [
  { id: 'receipt', title: 'Morning receipt', source: '29 Dec 1978 · receiving record', detail: 'Forty-one lamp crates received at the quay. Onward delivery outstanding.', icon: 'crate' },
  { id: 'incident', title: 'Afternoon incident', source: '29 Dec 1978 · incident record', detail: 'The transfer failed after the morning receipt. The contents were not received by Department IV.', icon: 'snow' },
  { id: 'recovery', title: 'Recovery note', source: '29 Dec 1978 · recovery record', detail: 'After the incident, one empty crate was recovered: number 17. Recovery time not recorded.', icon: 'tag' },
  { id: 'notice', title: 'Cancellation notice', source: '29 Dec 1978 · office memorandum', detail: 'Issued after the incident; the afternoon is cancelled from noon. No issue time recorded.', icon: 'letter' },
  { id: 'repeat', title: 'First carry-forward', source: '1979 · storage docket', detail: 'Both earlier 1978 records predate this entry. Case 41/78 is still open.', icon: 'ledger' },
  { id: 'rumour', title: 'All lamps recovered?', source: 'Unconfirmed recollection', detail: 'Someone at the quay said all the lamps had been recovered. There is no receipt or inspection record.', icon: 'question' },
] as const;
export type ArchiveCard = typeof ARCHIVE_CARDS[number]['id'];
export const ARCHIVE_REQUIREMENTS: [ArchiveCard, ArchiveCard, string][] = [
  ['receipt', 'incident', 'The incident was after the morning receipt.'],
  ['incident', 'recovery', 'The empty crate was recovered after the incident.'],
  ['incident', 'notice', 'The notice was issued after the incident.'],
  ['recovery', 'repeat', 'The recovery note is from 1978, before the next year.'],
  ['notice', 'repeat', 'The cancellation was in 1978, before the next year.'],
];
export function checkArchive(order: readonly (string | null)[], relation: string | null): { solved: boolean; message: string } {
  if (order.length !== 5 || order.some((x) => !x) || new Set(order).size !== 5)
    return { solved: false, message: 'Place five different records on the board.' };
  if (order.includes('rumour') || order.some((id) => !ARCHIVE_CARDS.some((card) => card.id === id)))
    return { solved: false, message: 'One card is an unverified claim, not an observed event. The records never establish that the lamps were recovered.' };
  for (const [a, b, message] of ARCHIVE_REQUIREMENTS) if (order.indexOf(a) >= order.indexOf(b))
    return { solved: false, message };
  if (relation !== 'unknown') return { solved: false, message: 'Both the recovery note and cancellation notice lack an exact issue time. Can the available evidence settle their relative order?' };
  return { solved: true, message: 'The record is consistent. One crate was recovered; the order of the recovery and cancellation remains unknown.' };
}

export const PRESS_JOBS = [
  { id: 'news', name: 'Ordinary news bulletin', duration: 3, label: 'Approved', icon: 'NEWS', detail: 'The rest of the town still has news worth printing.' },
  { id: 'correction', name: 'Corrected freight story', duration: 2, label: 'Approved', icon: '41', detail: 'Print the verified cargo story, not the passenger rumour.' },
  { id: 'audit', name: 'Audit proof copy', duration: 2, label: 'After correction', icon: '08', detail: 'Contains the corrected story. It must start after that story is printed.' },
  { id: 'cancel', name: 'Friday cancellation notice', duration: 2, label: 'Pending verification', icon: 'FR', detail: 'Ruth has suspended this notice until the independent hearing. Keep it in the HOLD tray.' },
] as const;
export type Job = typeof PRESS_JOBS[number]['id'];
export type Placement = { lane: 0 | 1; start: number };
export type PressBoard = Partial<Record<Job, Placement | 'hold'>>;
export const SLOTS = 4;
const length = (job: Job) => PRESS_JOBS.find((x) => x.id === job)!.duration;
export function canPlace(board: PressBoard, job: Job, place: Placement): boolean {
  if (!Number.isInteger(place.start) || place.start < 0 || place.start + length(job) > SLOTS || ![0, 1].includes(place.lane)) return false;
  return !PRESS_JOBS.some(({ id }) => {
    const other = board[id];
    return id !== job && other && other !== 'hold' && other.lane === place.lane &&
      place.start < other.start + length(id) && other.start < place.start + length(job);
  });
}
export function checkPress(board: PressBoard): { solved: boolean; message: string } {
  if (board.cancel !== 'hold') return { solved: false, message: 'Ruth paused one notice until it can be checked. Set it in the HOLD tray rather than send it to the press.' };
  for (const { id } of PRESS_JOBS) {
    if (id === 'cancel') continue;
    const p = board[id];
    if (!p || p === 'hold') return { solved: false, message: 'All three authorised jobs need a place on the press schedule.' };
    if (!canPlace(board, id, p)) return { solved: false, message: 'A job runs past the edge or overlaps another. Move it to an open stretch.' };
  }
  const story = board.correction as Placement, proof = board.audit as Placement;
  if (story.start + length('correction') > proof.start)
    return { solved: false, message: 'The audit copy contains the corrected story. It cannot start until that story has finished.' };
  return { solved: true, message: 'All three authorised jobs fit. The disputed notice stays on hold.' };
}

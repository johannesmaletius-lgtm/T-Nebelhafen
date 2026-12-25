import { printSchedule } from '../../puzzles/agency-views';
import '../../puzzles/agency.css';
import { board, compare, lines, match, order, sort, strips } from '../../puzzles/kit';
import type { Builder } from '../../ui/panels';
import { NZ4 } from './docs';

export const views: Record<string, Builder> = {
  claims: sort({ head: 'Phoned in since midnight', go: 'Hand the board to Ruth' }),
  message: strips({
    start: { received: 'fri', header: 'thu', means: 'stopped' },
    under: { received: 'Printed by the receiver', header: 'Typed by the sender', means: 'For page one' },
    go: 'Read it to Ruth',
  }),
  quotes: match({
    cards: {
      gangway: { title: 'Nobody came off the passenger gangway.' },
      all_ice: { title: 'All forty-one crates were full of ice.' },
      freight: { title: 'A freight trip. Forty-one crates, no passengers.' },
      never: { title: 'The Henriette never arrived.' },
      opened: { title: 'Forty-one sealed crates came in. The one I saw opened held ice.' },
    },
    go: 'Read the quotes back',
  }),
  receipt: compare({
    left: 'Register',
    right: 'Parcel label',
    pairs: {
      mark: [NZ4, NZ4],
      to: ['Custodian, Department IV', 'Custodian, Department IV'],
      status: ['Delivered, Fri 12 Nov, 00:15', 'Tomorrow'],
      where: ['Old Pier 4', "Under Mara's arm"],
      sign: ['(blank)', '(blank)'],
    },
    go: 'Those are the same',
  }),
  evidence: match({
    cards: {
      names: { title: 'Passenger list', src: 'Ferry Henriette', text: '41 names, all on cargo tags' },
      entry: { title: 'Certified extract', src: 'Lost Property register', text: '"Delivered, Fri 12 Nov, 00:15"' },
      phone: { title: 'Telephone answer', src: 'Harbour Office', text: '"The delivery has been recorded."' },
      cert: { title: 'Certificate 23-b', src: 'Department IV', text: 'Lighthouse maintenance, approved' },
      parcel: { title: 'Sealed parcel', src: "In Mara's hands", text: 'Never opened, never signed for' },
    },
    go: 'Put it to Ruth',
  }),
  schedule: board(printSchedule),
  proof: lines({
    head: 'Nebelhafen Gazette',
    sub: 'Page one, first proof. Not for sale.',
    start: { arrival: 'late', aboard: 'people', custody: 'resigned', audit: 'eight', date: 'fri' },
    go: 'Sign off the proof',
    cls: 'kit-news',
  }),
  agenda: order({
    cards: {
      authority: { title: "Establish Mr Klee's authority", text: 'Who may sign for Department IV?' },
      receipt: { title: 'Have the recipient sign', text: 'A receipt for the parcel, with a name on it.' },
      parcel: { title: 'Open and read the record', text: 'Whatever the parcel contains.' },
      notice: { title: 'Decide on the closure notice', text: 'It stands or it falls.' },
    },
    start: ['notice', 'parcel', 'receipt', 'authority'],
    go: "Put it in Ms Sommer's diary",
  }),
};

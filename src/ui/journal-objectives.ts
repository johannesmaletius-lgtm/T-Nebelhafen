/** Investigative questions, rather than a walkthrough, belong in the notebook.
 * Goal ids already carry all availability/finished conditions from the engine.
 * Grouping those ids preserves live progress without leaking the next object or action.
 * Concrete directions stay in the player's three opt-in hint stages. */
interface Objective { ids: readonly string[]; text: string }
const objective = (ids: string, text: string): Objective => ({ ids: ids.split(' '), text });
export const investigation: Readonly<Record<number, readonly Objective[]>> = {
  1: [
    objective('z_paket z_plan z_telefon', 'What has changed at the harbour tonight?'),
    objective('z_a1 z_a2', 'Mara and Bodo: establish the parcel’s intended recipient and origin.'),
    objective('z_b1 z_b2', 'Ada: recover an independent account of the timing of events.'),
    objective('z_c1 z_c2a z_c2b z_d z_turm', 'Bodo: gain legitimate access to the lighthouse.'),
    objective('z_e1 z_e2 z_e3', 'Everyone: determine which official record cannot be true.'),
  ],
  2: [
    objective('z_rein z_licht', 'Find out whose responsibility the parcel is.'),
    objective('z_a1 z_a1b z_a2 z_a3', 'Mara: trace what happened to the absent recipient’s delivery.'),
    objective('z_b1 z_b2a z_b2b z_b2', 'Ada: establish what the town hall communicated tonight.'),
    objective('z_c1 z_c1b z_c2', 'Bodo: find a legitimate way to examine the records of his old department.'),
    objective('z_d z_e', 'Find the basis on which Friday was cancelled.'),
  ],
  3: [
    objective('z3_salon z3_ordnung z3_tide z3_ansage', 'Bodo: establish when the Henriette arrived.'),
    objective('z3_liste z3_kasse', 'Mara: determine who or what filled the ferry’s passenger list.'),
    objective('z3_echo z3_luke z3_doppel z3_streifen', 'Ada: reconstruct the voyage and unloading.'),
    objective('z3_boysen z3_laderaum z3_pumpe z3_kran z3_block', 'Establish where the cargo went after the ferry arrived.'),
    objective('z3_paket z3_uebergabe', 'Mara: settle the question of the parcel’s rightful recipient.'),
  ],
  4: [
    objective('z_a1 z_a2 z_a3', 'Bodo: establish whether the recorded cargo matches the real cargo.'),
    objective('z_b1 z_b2', 'Ada: reconstruct the movement of goods in the fish hall.'),
    objective('z_c1 z_c2 z_c3', 'Mara: trace the original consignment among the newer crates.'),
    objective('z_d1 z_d2 z_d3 z_frei', 'Discover what the original crate can tell us.'),
    objective('z_q0 z_q1 z_q2', 'Establish who can account for tonight’s events.'),
  ],
  5: [
    objective('z_akten z_papers z_index z_glas z_licht', 'Determine whether Bodo’s resignation is genuine.'),
    objective('z_rux z_kopie z_kater z_reg z_zeit z_sign', 'Establish how the documents circulated and who remains responsible for case 41/78.'),
    objective('z_tide z_juer z_einspruch z_telefon', 'Make sure Bodo’s evidence is recognised.'),
  ],
  6: [
    objective('z_p1 z_p2', 'Find someone who knows the old equipment.'),
    objective('z_a1 z_a2 z_a3', 'Ada: establish whether the signal or its timestamp can be trusted.'),
    objective('z_b1 z_b3 z_b4 z_b2', 'Reconstruct the original technical record.'),
    objective('z_c1 z_c2 z_c3 z_c4 z_c5', 'Establish how the official clock differs from real time.'),
    objective('z_d z_e', 'Bring the technical findings together into a defensible account.'),
  ],
  7: [
    objective('g_a1 g_a2 g_a3 g_a4 g_a6 g_a7 g_a5', 'Recover physical and commercial evidence from the original consignment.'),
    objective('g_b1 g_b5 g_b2 g_b6 g_b3 g_b4', 'Separate the memories and surviving records of the original incident.'),
    objective('g_c1 g_c5 g_c2 g_c3 g_c4', 'Establish whether the official record is complete.'),
    objective('g_s g_d g_e', 'Turn the evidence into a reliable account that can reach the public.'),
  ],
  8: [
    objective('g_a g_b', 'Establish which parts of tonight’s story can be independently verified.'),
    objective('g_c', 'Determine whether the closure notice is trustworthy.'),
    objective('g_p g_d g_s', 'Get a truthful account into print and in front of someone with authority.'),
  ],
  9: [
    objective('z_b1 z_b2 z_b2b z_b3w z_b3g z_b3r z_b4 z_b4t z_b4s z_b5', 'Bodo: ensure the objection is recognised as valid.'),
    objective('z_m1 z_m2 z_m3 z_m4 z_m5', 'Mara: establish the truth of the parcel’s delivery and complete it lawfully.'),
    objective('z_t1 z_t2 z_t3', 'Ada: preserve the recorded evidence against alteration.'),
    objective('z_z', 'Secure an official hearing with the inspector.'),
  ],
  10: [
    objective('z_f z_f2 z_f2b z_f3 z_f4 z_g z_l z_v', 'Bodo: establish what really happened to the original consignment and put the truth on record.'),
    objective('z_a1 z_a3 z_k0 z_k1 z_k2 z_a2 z_a4', 'Ada and Bodo: restore the town’s instruments without losing the evidence.'),
    objective('z_n1', 'Mara: learn how the people of Nebelhafen will recognise the return of Friday.'),
    objective('z_e', 'Bring the findings and the town’s clocks together.'),
  ],
};

export function journalObjectives(chapter: number, activeIds: readonly string[]): string[] {
  const active = new Set(activeIds);
  const rules = investigation[chapter] ?? [];
  const result = rules.filter(({ ids }) => ids.some((id) => active.has(id))).map(({ text }) => text);
  // New goals from future revisions should remain visible without silently exposing a walkthrough.
  const known = new Set(rules.flatMap(({ ids }) => ids));
  if (activeIds.some((id) => !known.has(id))) result.push('There are further leads to investigate.');
  return result;
}

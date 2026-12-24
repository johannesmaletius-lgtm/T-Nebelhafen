import type { Content } from '../../core/types';

// What the three say when nothing in particular applies.
export const fallbacks: Content['fallbacks'] = {
  ansehen: {
    mara: ['Nothing there that needs delivering.'],
    bodo: ['Unremarkable. I mean that as praise.'],
    ada: ['No power, no signal, no reason.'],
  },
  nehmen: {
    mara: ['Big bag. Not that big.', "I don't carry anything without a docket.", 'That lives here. Pity.'],
    bodo: ["I'd need a slip for that, and I'd have to sign it out to myself.", 'It has stood there for years. Correctly.'],
    ada: ["Don't need it. And you've seen my workshop.", 'Too heavy, too wet or screwed down.'],
  },
  benutzen: {
    mara: ["I wouldn't know how. Or why.", "That won't get us any further."],
    bodo: ['Without instructions? At my age?', "That isn't what it's intended for."],
    ada: ["I could. It wouldn't do anything.", "Doesn't turn, doesn't blink, doesn't help."],
  },
  reden: {
    mara: ['No answer. I get that from recipients.'],
    bodo: ['No reply. I shall take it as noted.'],
    ada: ['No signal.'],
  },
  oeffnen: {
    mara: ["Shut. So's most of the town at this hour."],
    bodo: ['Locked. Somebody has done their duty.'],
    ada: ['Nothing there to unscrew.'],
  },
  geben: {
    mara: ['Delivery refused. It happens.', "I won't get a signature for that here."],
    bodo: ["That isn't accepted here.", 'Wrong recipient. The paper stays with me.'],
    ada: ["Nobody wants it. I don't blame them."],
  },
};

export const combine: Content['combine'] = {
  mara: ["Those two don't go together. I know the feeling from addresses.", 'No. Worth a try.'],
  bodo: ["There's no form for that combination, which tells you something.", 'Two sensible things, wrongly connected.'],
  ada: ['Wrong socket.', "Doesn't fit. Not even by force, and I brought some."],
};

export const handover: Content['handover'] = {
  mara: "Here. You don't have to sign tonight.",
  bodo: 'For your further attention. Carefully, please.',
  ada: "Here. Don't drop it.",
};

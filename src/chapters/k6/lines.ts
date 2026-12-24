import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: {
    mara: ['Nothing here that still has to be delivered tonight.'],
    bodo: ['Unremarkable. I mean that as praise.'],
    ada: ['No power, no signal, no reason to stay.'],
  },
  nehmen: {
    mara: ['My bag is big. It has its pride, though.', 'I don’t carry anything without a delivery slip.', 'That lives here.'],
    bodo: ['Taking things requires a withdrawal slip. I know, I designed it.', 'It has stood in the right place for years.', 'I’d only have to bring it back.'],
    ada: ['I don’t need it. And you’ve seen my workshop.', 'Too heavy, too old, or screwed down.', 'I’ll leave it. It’s working.'],
  },
  benutzen: {
    mara: ['I wouldn’t know how. Or why.', 'That doesn’t get us any further.', 'No. I’ve got a delivery.'],
    bodo: ['Without instructions? At my age?', 'That isn’t the intended use.', 'I’d rather read about it first.'],
    ada: ['I could. It wouldn’t tell us anything.', 'Doesn’t turn, doesn’t blink, doesn’t help.', 'It’s already in use. As decoration.'],
  },
  reden: {
    mara: ['No answer. I’m used to that from recipients.', 'It keeps quiet. I like it.'],
    bodo: ['No reply. I’ll note it as no objection.', 'It has no comment on the matter.'],
    ada: ['No signal.', 'I do talk to equipment. Only my own.'],
  },
  oeffnen: {
    mara: ['Won’t open. Most doors won’t at this hour.', 'Shut.'],
    bodo: ['That isn’t meant to be opened.', 'Locked. Somebody did their duty.'],
    ada: ['Nothing there to unscrew.', 'Shut, and it should stay shut.'],
  },
  geben: {
    mara: ['Delivery refused. Happens to me a lot.', 'I won’t get a signature for that here.'],
    bodo: ['They don’t accept that here.', 'Wrong recipient. The paper stays with me.'],
    ada: ['Nobody wants it. I understand.', 'Doesn’t fit. I’ll keep it.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Those two don’t belong together. I know that from addresses.', 'No. But I’ve tried it now.', 'That wouldn’t help anybody.'],
  bodo: ['There is no form for this combination. That usually means something.', 'Two correct things, wrongly connected.', 'I’d have to refuse that, and I’d be sorry about it.'],
  ada: ['Wrong connection.', 'That wouldn’t even short-circuit.', 'Doesn’t fit. Not with force either, and I brought some.'],
};

export const handover: Content['handover'] = {
  mara: 'Here. Signature optional, just this once.',
  bodo: 'For your further attention. Carefully, please.',
  ada: 'Here. Don’t drop it.',
};

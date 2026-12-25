import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: {
    mara: ['Nothing there that needs delivering.'],
    bodo: ['Unremarkable. I mean that kindly.'],
    ada: ['No power, no signal, no reason to look twice.'],
  },
  nehmen: {
    mara: ['My bag is large. It has limits.', 'Nothing leaves here without a delivery note.', 'That belongs here. Pity.'],
    bodo: ['I would need a withdrawal slip for that.', 'It has stood there correctly for years.', 'Taking things is a different department.'],
    ada: ['I don’t need it. And I have a workshop full of things I don’t need.', 'Too heavy, too wet or screwed down.', 'It works where it is.'],
  },
  benutzen: {
    mara: ['I wouldn’t know how. Or what for.', 'That won’t get us any further tonight.', 'Not now. I still have a delivery.'],
    bodo: ['Without instructions? At my age?', 'That is not its intended purpose.', 'I am not responsible for that. It feels odd to say so.'],
    ada: ['I could. It wouldn’t tell us anything.', 'Doesn’t turn, doesn’t light up, doesn’t help.', 'Leave it. It’s fine.'],
  },
  reden: {
    mara: ['No answer. I get that from recipients too.', 'Quiet. I like that.'],
    bodo: ['It makes no statement on the matter.', 'No reply. I shall note the date.'],
    ada: ['No signal.', 'I do talk to equipment. Only mine, though.'],
  },
  oeffnen: {
    mara: ['Shut. Like most things at this hour.', 'Doesn’t open. I tried the friendly way.'],
    bodo: ['That is not meant to be opened.', 'Closed. Somebody did their duty.'],
    ada: ['Nothing to unscrew.', 'Shut, and better off that way.'],
  },
  geben: {
    mara: ['Refused. It happens to me a lot.', 'I won’t get a signature for that here.'],
    bodo: ['That is not accepted here.', 'Wrong recipient. The paper stays with me.'],
    ada: ['Nobody wants it. I see why.', 'Doesn’t fit. I’ll keep it.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Those two don’t belong together. I know that from addresses.', 'No. Worth a try.', 'That wouldn’t help anybody.'],
  bodo: ['There is no form for that combination. That usually means something.', 'Two correct things, incorrectly joined.', 'I would rather not.'],
  ada: ['Wrong connection.', 'That wouldn’t even short-circuit.', 'Doesn’t fit. Force won’t help, and I did bring some.'],
};

export const handover: Content['handover'] = {
  mara: 'Here. The signature is optional tonight.',
  bodo: 'For your further attention. Carefully, please.',
  ada: 'Here. Don’t drop it.',
};

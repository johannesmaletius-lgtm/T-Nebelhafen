import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: {
    mara: ['Nothing on it that needs delivering.'],
    bodo: ['In order. I say that with some affection.'],
    ada: ['No current, no signal, no reason.'],
  },
  nehmen: {
    mara: ['No delivery note, no lifting.', 'My bag is big. It has limits.', 'That lives here.'],
    bodo: ['I retired with a clear conscience. I should like to keep it.', 'Not without a removal slip.', 'It has stood there correctly for years.'],
    ada: ['I have three of those. None of them work either.', 'Screwed down. Properly, too.', 'I would only have to bring it back.'],
  },
  benutzen: {
    mara: ['I can see it. I can’t see what for.', 'That won’t get anyone’s signature.', 'No. I’m working.'],
    bodo: ['I was never trained on this one.', 'That isn’t its intended purpose.', 'I would need the instructions. And an afternoon.'],
    ada: ['I could. It wouldn’t tell us anything.', 'Does nothing. Reliably.', 'Already in use. As furniture.'],
  },
  reden: {
    mara: ['No answer. I get that at a lot of doors.', 'Quiet. I like it.'],
    bodo: ['It has no comment on the matter.', 'No objection, then.'],
    ada: ['No signal.', 'I do talk to equipment. Only to mine.'],
  },
  oeffnen: {
    mara: ['Shut. Like most things at this hour.', 'It isn’t addressed to me.'],
    bodo: ['Closed. Somebody did their job.', 'That isn’t meant to be opened.'],
    ada: ['No screws, no hinge, no point.', 'Shut. Fine by me.'],
  },
  geben: {
    mara: ['Refused. It happens.', 'I won’t get a signature for that here.'],
    bodo: ['That isn’t accepted at this counter.', 'Wrong recipient. I’ll hold on to it.'],
    ada: ['Nobody wants it. I understand that.', 'Wrong fit. I’ll keep it.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Those two don’t belong on the same van.', 'No. Worth a try, though.', 'That helps nobody.'],
  bodo: ['There is no form for that combination. That tells us something.', 'Two correct things, wrongly joined.', 'I don’t believe those have met.'],
  ada: ['Wrong connection.', 'That wouldn’t even blow a fuse.', 'Doesn’t fit. I’m not going to force it.'],
};

export const handover: Content['handover'] = {
  mara: 'Here. No signature needed, for once.',
  bodo: 'For your attention. Please mind the corners.',
  ada: 'Here. Hold it by the edges.',
};

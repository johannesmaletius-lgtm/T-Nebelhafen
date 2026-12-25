import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: {
    mara: ['Nothing on it about Bodo or the parcel.'],
    bodo: ['That’s in order, and it has nothing to do with my letter.'],
    ada: ['Nothing unusual about that one.'],
  },
  nehmen: {
    mara: ['I’m carrying a parcel already. That can stay where it is.', 'We don’t need that to find out who signed the letter.', 'It belongs here, and it wouldn’t help us.'],
    bodo: ['That belongs to the office. I shouldn’t take it without a good reason.', 'I can’t think what we’d need it for tonight.', 'Better leave it. We’re here to clear my name, after all.'],
    ada: ['It’s fixed in place, and we don’t need it.', 'I can’t use that for comparing papers.', 'Leave it. It’d only be one more thing to carry back.'],
  },
  benutzen: {
    mara: ['I don’t see how that gets us closer to the letter.', 'That won’t tell us who copied Bodo’s name.', 'Not like that. Something’s still missing.'],
    bodo: ['I’m not sure what that would do for us.', 'That isn’t what it’s for. Though tonight that may not be an argument.', 'It doesn’t help with the letter, I’m afraid.'],
    ada: ['I could, but it wouldn’t show us anything new.', 'Works fine. It just doesn’t help us with the letter.', 'Not on its own. Perhaps with something else.'],
  },
  reden: {
    mara: ['It won’t answer. Rux, Mrs Jürgens and Miss Tidemann will.'],
    bodo: ['I’d better ask somebody who can answer.'],
    ada: ['It can’t talk. The people here can.'],
  },
  oeffnen: {
    mara: ['It doesn’t open, and nothing we need is in there.', 'Shut. We need Bodo’s papers, not this.'],
    bodo: ['That isn’t ours to open, and my papers aren’t in there.', 'It’s closed, and I think it may stay closed.'],
    ada: ['It doesn’t open.', 'Nothing in there that would help us.'],
  },
  geben: {
    mara: ['No, they’ve got no use for that.', 'Wrong person for this one.'],
    bodo: ['I don’t think that’s what they need from us.', 'That would only confuse matters. I’ll keep it.'],
    ada: ['They can’t do anything with it. I’ll hold on to it.', 'Wrong person. I’ll keep it for now.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Those two don’t do anything for each other.', 'No. But something has to fit.', 'That doesn’t work. Let’s think about what each one is made of.'],
  bodo: ['Those two don’t belong together, I’m afraid.', 'No, that leads nowhere. It was worth a try.', 'That doesn’t help us with the letter.'],
  ada: ['Those don’t fit together.', 'No. Think about what each of them is actually good at.', 'That does nothing. Next idea.'],
};

export const handover: Content['handover'] = {
  mara: 'Here, you take this one.',
  bodo: 'For you. Please mind the corners.',
  ada: 'Here. You’ll need it more than I do.',
};

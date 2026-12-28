// ✏️  EVERYTHING YOU MIGHT WANT TO EDIT LIVES HERE: words, trivia, links.
// The plain profile page is separate: edit it in index.html (search for id="profile").

export const config = {
  linkedin: 'https://www.linkedin.com/in/snigdha-c-4296b6a7/',
  // Paste a form endpoint here (for example https://formspree.io/f/abcdwxyz) and the
  // "leave your details" form appears at the end of the walk and on the profile page.
  contactEndpoint: '',
  relicsToOpenGate: 6,
};

export const heroes = [
  { id: 'chai', name: 'Cutting chai', bio: 'Half a glass, as tradition demands. Brisk on foot.', speed: 1.12 },
  { id: 'kaapi', name: 'Filter kaapi', bio: 'Best poured from a height. The fastest of the six.', speed: 1.25 },
  { id: 'book', name: 'The paperback', bio: 'Goes over water instead of through it.', speed: 1.05, flies: true },
  { id: 'buzzer', name: 'The quiz buzzer', bio: 'Lights up whenever a relic is close.', speed: 1, senses: true },
  { id: 'goggles', name: 'The goggles', bio: 'Reluctant on land. Very quick in the sea.', speed: 0.95, swim: 1.9 },
  { id: 'ring', name: 'The swim ring', bio: 'In no particular hurry. Floats beautifully.', speed: 1.05, swim: 1.45, bouncy: true },
];

// kind: 'work' relics tell a career story, 'heart' relics are things I love.
// `say` is the headline on the card. `place` is the label used by the map and the guide.
export const relics = {
  plate: { city: 'lucknow', kind: 'heart', name: 'The Refillable Plate', place: 'The kebab and chaat stalls', hint: 'Follow the smoke.', say: 'Let me do the ordering.',
    text: "I have a standing order in every city I love. Here it’s kebabs, with chaat for balance. In Goa it’s prawns and cheese garlic naan.",
    more: "If there’s something on the menu that neither of us can identify, we’re having that too." },
  sarod: { city: 'lucknow', kind: 'heart', name: 'The Fretless Sarod', place: 'The fountain garden', hint: 'Someone is practising by the water.', say: "I’ve taken up the sarod. Bear with me.",
    text: "It has no frets, so when a note goes wrong there’s nobody to blame but me. I’m getting somewhere, though. Some of the notes are now on purpose.",
    more: "The rest of the time I’m happily in the audience: Bollywood, pop, ghazals, classical, sometimes all in one evening." },
  rabbit: { city: 'lucknow', kind: 'heart', name: 'The Map of Tangents', place: 'The labyrinth', hint: 'Easy to enter, tempting to stay.', say: "Quick question. It won’t be quick.",
    text: 'Trivia gets me every time. I look something up, fully intending to be ten minutes. History is the worst for it. I go in to check one date and come out with opinions about an entire empire.' },

  flask: { city: 'goa', kind: 'work', name: 'The Twin Flask', place: 'The academy', hint: 'The professor is outside.', say: 'Yes, two degrees. At the same time.',
    text: "Computer science and chemistry, at BITS Pilani in Goa. It was a long course, but it was near a beach, so I’m not asking for sympathy.",
    more: 'I interned at NVIDIA in Pune, wrote software at Walmart in Bangalore, then went to business school at ISB in Hyderabad. Product management came after that, and it stuck.' },
  pearl: { city: 'goa', kind: 'heart', name: 'The Pearl of Five More Minutes', place: 'The swimming spot', hint: 'Out between the red buoys.', say: "If there’s water, I’m already in it.",
    text: 'Pool, sea, hotel plunge pool with ideas above its station. Swimming is the easy part. Getting me out again is more of a negotiation.' },
  atlas: { city: 'goa', kind: 'heart', name: 'The Annotated Atlas', place: 'The lighthouse', hint: 'The best view of the horizon.', say: "I’ve made a list. And a backup list.",
    text: 'I plan my trips around meals and let the sights fit in between. Everything is scheduled, including the part where we do nothing.',
    more: 'The places I still want to see have a list of their own. That one only ever gets longer.' },

  lamp: { city: 'bangalore', kind: 'work', name: 'The Wishing Lamp', place: 'The quiet walk by the gate', hint: 'Something is glowing on the path.', say: 'So, what do I do all day?',
    text: "I’m a product manager at Microsoft, building the generative AI platform behind administration in Microsoft Teams. It turns what an admin wants into specialised work, done safely.",
    more: ["Unlike most lamps, mine gets tested. I spend my time on grounding, on evals that tell us if it’s really getting better, and on guardrails that keep people in control.",
      'Before this I worked on meeting rooms in Teams, so that meetings run well for everyone.'] },
  library: { city: 'bangalore', kind: 'heart', name: 'The Optimistic Bookshelf', place: 'The bookshop', hint: 'Go slowly. Everyone here does.', say: "No, I haven’t read them all.",
    text: "The unread pile stopped being a pile some time ago. It’s furniture now. It’s mostly fiction, and I bought all of it with excellent intentions.",
    more: "Call it a library instead and I’m doing rather well." },
  iced: { city: 'bangalore', kind: 'heart', name: 'The Persuasive Iced Coffee', place: 'The coffee house', hint: 'You may not be asked twice. Or once.', say: 'You look like you need an iced coffee.',
    text: "A dosa first, or something Japanese, and then we’re going. Yes, we. You may have had other plans, and I’m sure they were lovely." },
};

export const cities = {
  lucknow: { name: 'Lucknow', title: 'For the kebabs, and the evenings', welcome: 'It is evening, and nobody is in a hurry.' },
  goa: { name: 'Goa', title: 'Five years of lectures and sea', welcome: 'Lectures on one side, sea on the other. I had to choose daily.' },
  bangalore: { name: 'Bangalore', title: 'Where I work, and buy books', welcome: 'Where I work, eat dosas and run out of shelf space.' },
};

// The characters only talk about themselves. Anything about me is on the relic cards, in my own words.
// `about` is shown under the name and says who they are named after.
// `gift` is handed over after `lines`. From then on the character says `after`.
export const talk = {
  cat: { name: 'Wajid', about: 'Named after Wajid Ali Shah, the last Nawab of Awadh', lines: ['Aadaab. After you. No, please, after you. I insist.', 'There are three relics here, three in Goa and three in Bangalore. No hurry. Hurrying is so visible.', 'If you would like company, choose “Guide me” and follow the lights. Or open the map and pick a place you like the sound of.'], after: ['Still here? How gracious. “Guide me” will show you the way whenever you wish.'] },
  bear: { name: 'Escoffier', about: 'Named after the chef who wrote the rules of French cooking', gift: 'plate', lines: ['You are just in time. You would have been just in time an hour ago, too. That is how kebabs work.', 'With my name, people expect sauces. A good kebab has never needed one. Chaat is next door. Here, take a plate.'], after: ['Finished already? Hold out the plate. There. An empty plate is only a question.'] },
  parrot: { name: 'Flaubert', about: 'Named after the novelist, who once borrowed a stuffed parrot to write about', gift: 'sarod', lines: ['Hush. That long note, sliding about? That is a sarod. No frets at all. Terrifying, is it not?', 'Here, hold this one. If it makes a noise, look as if you meant it.'], after: ['Again, from the beginning. I have been working on this one note since Tuesday.'] },
  otter: { name: 'Professor Curie', about: 'Named after Marie Curie, who won Nobel Prizes in two sciences', gift: 'flask', lines: ['Welcome to the academy. Computer science in this hand, chemistry in the other.', 'People ask if two subjects at once is wise. I find that one gets lonely. Take this flask, and do keep it upright.'], after: ['Do not mix the two sides. Or do, and write down what happens. That is called research.'] },
  turtle: { name: 'Zeno', about: 'Named after the philosopher who argued that Achilles could never catch a tortoise', lines: ['No rush. To reach the water, you must first get halfway there. Then halfway again. You see the problem.', 'There is a pearl between the red buoys, just past the shallows. I set off for it this morning.'], after: ['Breathe out slowly. The sea does the rest.'] },
  crab: { name: 'Karkinos', about: 'Named after the crab that took on Hercules and became a constellation', lines: ['Hungry? Speaking as a crab, I recommend the prawns. Firmly.', 'Have them with cheese garlic naan. I know how it sounds. I have also seen how the plates come back.'], after: ['Prawns. Cheese garlic naan. Do not overthink it.'] },
  loris: { name: 'Borges', about: 'Named after the writer who imagined an endless library, then ran a real one', gift: 'library', lines: ['Take your time. The shelves go on for longer than you would think.', 'People come in for one book and leave with six. I say nothing. Here, have a shelf. You will need it.'], after: ['Buying one book is impossible. I have watched people try.'] },
  squirrel: { name: 'Kaldi', about: 'Named after the goatherd who, the story goes, discovered coffee', gift: 'iced', lines: ['Dosa first? Sensible. Japanese? Also sensible. I only care about what happens afterwards.', 'Which is iced coffee. I have already poured it, so it would be rude to discuss it.'], after: ['Another? Of course. The goats never stopped at one, either.'] },
  dog: { name: 'Argos', about: 'Named after the dog who waited twenty years for Odysseus', lines: ['Where to? No hurry. My namesake waited twenty years, and that was without Bangalore traffic.', 'The Gate of Meetings is up the road and to the right, above the shops. Honestly, you will get there faster on foot.'], after: ['Still waiting. I am told it is what I am known for.'] },
};

// Optional trivia: each city’s owl asks three. `a` is the index of the right answer.
export const quiz = {
  lucknow: { name: 'Minerva', about: 'Named after the Roman goddess of wisdom, who kept an owl', intro: 'I only come out at dusk, so this suits me nicely. I collect questions. Three are yours, if you fancy. A wrong answer costs nothing.', q: [
    { q: 'The Bara Imambara was begun in 1784, partly to give people work during what?', o: ['A famine', 'A royal wedding', 'A chess tournament'], a: 0, f: 'Nawab Asaf-ud-Daula commissioned it as a relief project. Its famous labyrinth sits above the great hall.' },
    { q: 'The sarod is widely thought to descend from which older instrument?', o: ['The veena', 'The Afghan rubab', 'The violin'], a: 1, f: 'The rubab has frets and a wooden fingerboard. The sarod lost the frets and gained a metal one, which is why its notes can glide.' },
    { q: 'Tunday Kababi is said to be named after its founder. Why was he called “Tunday”?', o: ['He was very tall', 'He had only one arm', 'He only cooked on Tuesdays'], a: 1, f: 'Haji Murad Ali is said to have lost an arm, and still perfected a kebab soft enough to melt.' },
  ] },
  goa: { name: 'Minerva', about: 'Named after the Roman goddess of wisdom, who kept an owl', intro: 'We meet again. Yes, I flew. Three more, if you have a moment.', q: [
    { q: 'Vindaloo began as a Portuguese dish. Its name comes from the words for which ingredients?', o: ['Wine and garlic', 'Potato and chilli', 'Vinegar and coconut'], a: 0, f: 'From “carne de vinha d’alhos”. The “aloo” sound has fooled people into adding potatoes ever since.' },
    { q: 'Which competitive swimming stroke starts with the swimmer already in the water?', o: ['Butterfly', 'Breaststroke', 'Backstroke'], a: 2, f: 'Backstrokers push off from the wall. Everyone else dives in from a block.' },
    { q: 'In 1958, Mihir Sen became the first Indian to swim across which stretch of water?', o: ['The Palk Strait', 'The English Channel', 'The Strait of Gibraltar'], a: 1, f: 'He later swam both of the others too, in a single year: 1966.' },
  ] },
  bangalore: { name: 'Minerva', about: 'Named after the Roman goddess of wisdom, who kept an owl', intro: 'Last orders, last questions. I have saved the oddest for the end.', q: [
    { q: 'According to a popular legend, “Bengaluru” comes from a phrase meaning the town of what?', o: ['Flowering trees', 'Boiled beans', 'Endless traffic'], a: 1, f: 'A lost king was served boiled beans by an old woman and named the place in thanks. Historians have doubts. The beans do not.' },
    { q: 'Which writer invented the South Indian town of Malgudi?', o: ['R. K. Narayan', 'Ruskin Bond', 'Arundhati Roy'], a: 0, f: 'Malgudi first appeared in Swami and Friends in 1935.' },
    { q: 'On English Wikipedia, if you keep clicking the first proper link in each article, where do you usually end up?', o: ['Cats', 'Philosophy', 'Ancient Greece'], a: 1, f: 'It works for most articles. There goes your evening.' },
  ] },
};

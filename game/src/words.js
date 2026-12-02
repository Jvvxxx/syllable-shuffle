// The word list, written for this game: each word split into its spoken
// syllables, with a one-line clue the round shows. The game deals 2-syllable
// words first and 4-syllable words last, so the list is grouped by length.

/** { word, parts, clue } — parts joined make the word, in order. */
export const WORDS = [
  // ---- 2 syllables ----
  { word: 'tiger', parts: ['ti', 'ger'], clue: 'A striped big cat' },
  { word: 'rocket', parts: ['rock', 'et'], clue: 'It blasts off to space' },
  { word: 'guitar', parts: ['gui', 'tar'], clue: 'A six-string instrument' },
  { word: 'castle', parts: ['cas', 'tle'], clue: "A king's stone home" },
  { word: 'garden', parts: ['gar', 'den'], clue: 'Where flowers grow' },
  { word: 'puzzle', parts: ['puz', 'zle'], clue: 'Pieces that fit together' },
  { word: 'jungle', parts: ['jun', 'gle'], clue: 'A dense, wild forest' },
  { word: 'magnet', parts: ['mag', 'net'], clue: 'It pulls metal close' },
  { word: 'silver', parts: ['sil', 'ver'], clue: 'A shiny grey metal' },
  { word: 'planet', parts: ['plan', 'et'], clue: 'Earth is one' },
  { word: 'window', parts: ['win', 'dow'], clue: 'Glass you look through' },
  { word: 'rabbit', parts: ['rab', 'bit'], clue: 'A hopping pet with long ears' },
  { word: 'turtle', parts: ['tur', 'tle'], clue: 'Slow, and it carries its home' },
  { word: 'monkey', parts: ['mon', 'key'], clue: 'It swings through the trees' },
  { word: 'pencil', parts: ['pen', 'cil'], clue: 'It writes — and erases' },
  { word: 'sunset', parts: ['sun', 'set'], clue: "The day's last light" },
  { word: 'rainbow', parts: ['rain', 'bow'], clue: 'Colours in the sky after rain' },
  { word: 'popcorn', parts: ['pop', 'corn'], clue: 'A movie snack that pops' },
  { word: 'cupcake', parts: ['cup', 'cake'], clue: 'A tiny frosted cake' },
  { word: 'dolphin', parts: ['dol', 'phin'], clue: 'A clever swimmer of the sea' },
  { word: 'lantern', parts: ['lan', 'tern'], clue: 'A portable light' },
  { word: 'thunder', parts: ['thun', 'der'], clue: 'The sound that follows lightning' },
  { word: 'whisper', parts: ['whis', 'per'], clue: 'A very quiet voice' },
  { word: 'candle', parts: ['can', 'dle'], clue: 'Wax, a wick and a flame' },
  { word: 'giraffe', parts: ['gi', 'raffe'], clue: 'The tallest animal' },
  { word: 'balloon', parts: ['bal', 'loon'], clue: 'It floats when filled with air' },
  // ---- 3 syllables ----
  { word: 'banana', parts: ['ba', 'na', 'na'], clue: 'A yellow curved fruit' },
  { word: 'elephant', parts: ['el', 'e', 'phant'], clue: 'The biggest land animal' },
  { word: 'computer', parts: ['com', 'pu', 'ter'], clue: 'It runs programs' },
  { word: 'umbrella', parts: ['um', 'brel', 'la'], clue: 'It keeps the rain off' },
  { word: 'chocolate', parts: ['choc', 'o', 'late'], clue: 'A sweet brown treat' },
  { word: 'tornado', parts: ['tor', 'na', 'do'], clue: 'A spinning storm' },
  { word: 'pyramid', parts: ['pyr', 'a', 'mid'], clue: 'A stone tomb in Egypt' },
  { word: 'volcano', parts: ['vol', 'ca', 'no'], clue: 'A mountain that erupts' },
  { word: 'butterfly', parts: ['but', 'ter', 'fly'], clue: 'A caterpillar, grown wings' },
  { word: 'hospital', parts: ['hos', 'pi', 'tal'], clue: 'Where doctors work' },
  { word: 'library', parts: ['li', 'brar', 'y'], clue: 'A quiet home for books' },
  { word: 'octopus', parts: ['oc', 'to', 'pus'], clue: 'Eight arms, three hearts' },
  { word: 'strawberry', parts: ['straw', 'ber', 'ry'], clue: 'A red, heart-shaped berry' },
  { word: 'pineapple', parts: ['pine', 'ap', 'ple'], clue: 'Spiky, sweet and yellow' },
  { word: 'crocodile', parts: ['croc', 'o', 'dile'], clue: 'A snappy river reptile' },
  { word: 'kangaroo', parts: ['kan', 'ga', 'roo'], clue: 'An Australian hopper' },
  { word: 'adventure', parts: ['ad', 'ven', 'ture'], clue: 'An exciting journey' },
  { word: 'broccoli', parts: ['broc', 'co', 'li'], clue: 'A tiny green tree you can eat' },
  { word: 'jellyfish', parts: ['jel', 'ly', 'fish'], clue: 'A stinging drifter of the sea' },
  { word: 'sunflower', parts: ['sun', 'flow', 'er'], clue: 'A tall yellow bloom' },
  { word: 'hummingbird', parts: ['hum', 'ming', 'bird'], clue: 'It flaps faster than the eye' },
  // ---- 4 syllables ----
  { word: 'avocado', parts: ['av', 'o', 'ca', 'do'], clue: 'A green fruit with a big pit' },
  { word: 'watermelon', parts: ['wa', 'ter', 'mel', 'on'], clue: 'A giant summer fruit' },
  { word: 'helicopter', parts: ['hel', 'i', 'cop', 'ter'], clue: 'It flies with spinning blades' },
  { word: 'chameleon', parts: ['cha', 'me', 'le', 'on'], clue: 'It changes colour to hide' },
  { word: 'caterpillar', parts: ['cat', 'er', 'pil', 'lar'], clue: 'A future butterfly' },
  { word: 'alligator', parts: ['al', 'li', 'ga', 'tor'], clue: 'A cousin of the crocodile' },
  { word: 'television', parts: ['tel', 'e', 'vi', 'sion'], clue: 'The box that shows shows' },
  { word: 'celebration', parts: ['cel', 'e', 'bra', 'tion'], clue: 'A party for something good' },
  { word: 'dictionary', parts: ['dic', 'tion', 'ar', 'y'], clue: 'A book of word meanings' },
  { word: 'escalator', parts: ['es', 'ca', 'la', 'tor'], clue: 'Moving stairs' },
  { word: 'kindergarten', parts: ['kin', 'der', 'gar', 'ten'], clue: 'School for little kids' },
  { word: 'motorcycle', parts: ['mo', 'tor', 'cy', 'cle'], clue: 'A two-wheeled motorbike' },
  { word: 'invisible', parts: ['in', 'vis', 'i', 'ble'], clue: "It can't be seen" },
  { word: 'underwater', parts: ['un', 'der', 'wa', 'ter'], clue: 'Beneath the sea' },
];

/** The words with exactly `count` syllables, in list order. */
export function wordsWithSyllables(count) {
  return WORDS.filter((entry) => entry.parts.length === count);
}

export type Letter = {
  upper: string;
  lower: string;
  sound: string;
  example: string;
  exampleEn: string;
  group: "same" | "false-friend" | "new" | "sign";
};

// Hints follow the pronunciation chapter of Живая речь A1 (pp. 8–24).
export const ALPHABET: Letter[] = [
  { upper: "А", lower: "а", sound: "a in «father»", example: "ма́ма", exampleEn: "mom", group: "same" },
  { upper: "Б", lower: "б", sound: "b in «but»", example: "брат", exampleEn: "brother", group: "new" },
  { upper: "В", lower: "в", sound: "v in «visit»", example: "вода́", exampleEn: "water", group: "false-friend" },
  { upper: "Г", lower: "г", sound: "g in «go»", example: "го́род", exampleEn: "city", group: "new" },
  { upper: "Д", lower: "д", sound: "d in «day»", example: "дом", exampleEn: "house", group: "new" },
  { upper: "Е", lower: "е", sound: "ye in «yet»", example: "е́ду", exampleEn: "I'm going", group: "false-friend" },
  { upper: "Ё", lower: "ё", sound: "yo in «your» (always stressed)", example: "ёлка", exampleEn: "fir tree", group: "new" },
  { upper: "Ж", lower: "ж", sound: "s in «pleasure»", example: "жена́", exampleEn: "wife", group: "new" },
  { upper: "З", lower: "з", sound: "z in «zone»", example: "зо́на", exampleEn: "zone", group: "new" },
  { upper: "И", lower: "и", sound: "ee in «meet»", example: "и́мя", exampleEn: "name", group: "new" },
  { upper: "Й", lower: "й", sound: "y in «boy»", example: "чай", exampleEn: "tea", group: "new" },
  { upper: "К", lower: "к", sound: "k in «like»", example: "кот", exampleEn: "cat", group: "same" },
  { upper: "Л", lower: "л", sound: "l in «look»", example: "ла́мпа", exampleEn: "lamp", group: "new" },
  { upper: "М", lower: "м", sound: "m in «man»", example: "мир", exampleEn: "world / peace", group: "same" },
  { upper: "Н", lower: "н", sound: "n in «no»", example: "нос", exampleEn: "nose", group: "false-friend" },
  { upper: "О", lower: "о", sound: "o in «more» (stressed); like «a» when unstressed", example: "молоко́", exampleEn: "milk", group: "same" },
  { upper: "П", lower: "п", sound: "p in «pet»", example: "па́па", exampleEn: "dad", group: "new" },
  { upper: "Р", lower: "р", sound: "rolled r", example: "ры́ба", exampleEn: "fish", group: "false-friend" },
  { upper: "С", lower: "с", sound: "s in «sun»", example: "сок", exampleEn: "juice", group: "false-friend" },
  { upper: "Т", lower: "т", sound: "t in «table»", example: "там", exampleEn: "there", group: "same" },
  { upper: "У", lower: "у", sound: "oo in «boot»", example: "у́тро", exampleEn: "morning", group: "false-friend" },
  { upper: "Ф", lower: "ф", sound: "f in «fat»", example: "фо́то", exampleEn: "photo", group: "new" },
  { upper: "Х", lower: "х", sound: "ch in Scottish «loch»", example: "хлеб", exampleEn: "bread", group: "false-friend" },
  { upper: "Ц", lower: "ц", sound: "ts in «cats»", example: "центр", exampleEn: "center", group: "new" },
  { upper: "Ч", lower: "ч", sound: "ch in «chips»", example: "чай", exampleEn: "tea", group: "new" },
  { upper: "Ш", lower: "ш", sound: "hard sh in «shop»", example: "шко́ла", exampleEn: "school", group: "new" },
  { upper: "Щ", lower: "щ", sound: "long soft sh, as in «fresh sheep»", example: "борщ", exampleEn: "borscht", group: "new" },
  { upper: "Ъ", lower: "ъ", sound: "hard sign: a short break before е, ё, ю, я", example: "объе́кт", exampleEn: "object", group: "sign" },
  { upper: "Ы", lower: "ы", sound: "doesn't exist in English: say «ee» with the tongue pulled back", example: "ты", exampleEn: "you", group: "new" },
  { upper: "Ь", lower: "ь", sound: "soft sign: softens the consonant before it", example: "день", exampleEn: "day", group: "sign" },
  { upper: "Э", lower: "э", sound: "e in «edit»", example: "э́то", exampleEn: "this", group: "new" },
  { upper: "Ю", lower: "ю", sound: "you", example: "юг", exampleEn: "south", group: "new" },
  { upper: "Я", lower: "я", sound: "ya in «yard»", example: "я", exampleEn: "I", group: "new" },
];

export const GROUP_LABEL: Record<Letter["group"], string> = {
  same: "Looks and sounds like English",
  "false-friend": "Looks English, sounds different",
  new: "New letter",
  sign: "Sign (no sound of its own)",
};

import en from "./en.json";
import de from "./de.json";
import fr from "./fr.json";
import es from "./es.json";
import it from "./it.json";
import por from "./por.json";

const CREATORS_DICTIONARIES = {
  en,
  uk: en,
  us: en,
  de,
  fr,
  es,
  it,
  por,
  pt: por,
};

export function getCreatorsContent(locale = "en") {
  const norm = String(locale || "en").trim().toLowerCase();
  return CREATORS_DICTIONARIES[norm] || en;
}

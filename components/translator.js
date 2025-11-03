const americanOnly = require('./american-only.js');
const americanToBritishSpelling = require('./american-to-british-spelling.js');
const americanToBritishTitles = require('./american-to-british-titles.js');

// Cria versões inversas para tradução British → American
const britishToAmericanSpelling = Object.fromEntries(
  Object.entries(americanToBritishSpelling).map(([k, v]) => [v, k])
);
const britishToAmericanTitles = Object.fromEntries(
  Object.entries(americanToBritishTitles).map(([k, v]) => [v, k])
);

class Translator {
  translate(text, locale) {
    if (!text) return { error: 'No text to translate' };

    let translation = text;

    const highlight = (str) => `<span class="highlight">${str}</span>`;

    const replaceTitles = (map) => {
      for (const [key, value] of Object.entries(map)) {
        // Permite casar "Dr." ou "dr." sem considerar maiúsculas/minúsculas
        const regex = new RegExp(`\\b${key}`, 'gi');
        translation = translation.replace(regex, (match) => {
          const fixed =
            match[0] === match[0].toUpperCase()
              ? value.charAt(0).toUpperCase() + value.slice(1)
              : value;
          return highlight(fixed);
        });
      }
    };

    const replaceWords = (map) => {
      for (const [key, value] of Object.entries(map)) {
        const regex = new RegExp(`\\b${key}\\b`, 'gi');
        translation = translation.replace(regex, (match) => highlight(value));
      }
    };

    if (locale === 'american-to-british') {
      replaceTitles(americanToBritishTitles);
      replaceWords(americanOnly);
      replaceWords(americanToBritishSpelling);

      // Substituir horários 12:15 -> 12.15
      translation = translation.replace(
        /(\d{1,2}):(\d{2})/g,
        (_, h, m) => highlight(`${h}.${m}`)
      );
    } else if (locale === 'british-to-american') {
      replaceTitles(britishToAmericanTitles);
      replaceWords(britishToAmericanSpelling);

      // Substituir horários 12.15 -> 12:15
      translation = translation.replace(
        /(\d{1,2})\.(\d{2})/g,
        (_, h, m) => highlight(`${h}:${m}`)
      );
    } else {
      return { error: 'Invalid value for locale field' };
    }

    if (translation === text) {
      return { text, translation: 'Everything looks good to me!' };
    }

    return { text, translation };
  }
}

module.exports = Translator;

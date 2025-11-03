const americanOnly = require('./american-only.js');
const americanToBritishSpelling = require('./american-to-british-spelling.js');
const americanToBritishTitles = require('./american-to-british-titles.js');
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
    let changes = [];

    const translateWord = (wordMap, regexFlag = 'gi') => {
      for (const [key, value] of Object.entries(wordMap)) {
        const regex = new RegExp(`\\b${key}\\b`, regexFlag);
        if (regex.test(translation)) {
          translation = translation.replace(regex, `<span class="highlight">${value}</span>`);
          changes.push(value);
        }
      }
    };

    if (locale === 'american-to-british') {
      translateWord(americanOnly);
      translateWord(americanToBritishSpelling);
      translateWord(americanToBritishTitles, 'gi');

      // Substitui horários no formato americano (12:15 -> 12.15)
      translation = translation.replace(/(\d{1,2}):(\d{2})/g, '<span class="highlight">$1.$2</span>');
    } else if (locale === 'british-to-american') {
      translateWord(britishToAmericanSpelling);
      translateWord(britishToAmericanTitles, 'gi');

      // Substitui horários no formato britânico (12.15 -> 12:15)
      translation = translation.replace(/(\d{1,2})\.(\d{2})/g, '<span class="highlight">$1:$2</span>');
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

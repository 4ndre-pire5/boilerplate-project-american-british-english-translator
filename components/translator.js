const americanOnly = require('./american-only.js');
const americanToBritishSpelling = require('./american-to-british-spelling.js');
const americanToBritishTitles = require('./american-to-british-titles.js');
const britishOnly = require('./british-only.js'); // certifique-se deste arquivo
// inversos/transformações
const britishToAmericanSpelling = Object.fromEntries(
    Object.entries(americanToBritishSpelling).map(([k, v]) => [v, k])
);
const britishToAmericanTitles = Object.fromEntries(
    Object.entries(americanToBritishTitles).map(([k, v]) => [v, k])
);
// britishOnly já é britânico -> americano (no boilerplate do FCC)

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class Translator {
    translate(text, locale) {
        if (text === undefined || text === null) return { error: 'No text to translate' };

        let translation = text;
        const highlight = (s) => `<span class="highlight">${s}</span>`;

        // substitui títulos (Dr., Mr., etc.) preservando capitalização
        const replaceTitles = (map) => {
            const keys = Object.keys(map).sort((a, b) => b.length - a.length);
            for (const key of keys) {
                // remove o ponto para poder casar ambos os formatos
                const escaped = escapeRegExp(key.replace('.', ''));
                
                // casa "Mr." ou "Mr" seguido de espaço ou fim da string
                const regex = new RegExp(`\\b${escaped}\\.?(?=\\s|$)`, 'gi');

                translation = translation.replace(regex, (match) => {
                    const val = map[key];
                    const fixed =
                        match[0] === match[0].toUpperCase()
                            ? val.charAt(0).toUpperCase() + val.slice(1)
                            : val;
                    return highlight(fixed);
                });
            }
        };

        // substitui palavras/frases (map pode conter frases multi-word)
        const replaceWords = (map) => {
            // ordenar chaves por comprimento decrescente para priorizar frases longas
            const keys = Object.keys(map).sort((a, b) => b.length - a.length);
            for (const key of keys) {
                const escaped = escapeRegExp(key);
                // usar \\b para isolar palavras, mas alguns keys podem conter espaços/hífen; ainda funcionará
                const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
                translation = translation.replace(regex, (match) => {
                    const val = map[key];
                    // Preserve capitalização inicial quando fizer sentido
                    const fixed = match[0] === match[0].toUpperCase()
                        ? val.charAt(0).toUpperCase() + val.slice(1)
                        : val;
                    return highlight(fixed);
                });
            }
        };

        if (locale === 'american-to-british') {
            replaceTitles(americanToBritishTitles);
            replaceWords(americanOnly);
            replaceWords(americanToBritishSpelling);

            // horários 12:15 -> 12.15
            translation = translation.replace(/(\d{1,2}):(\d{2})/g, (_, h, m) => highlight(`${h}.${m}`));
        } else if (locale === 'british-to-american') {
            replaceTitles(britishToAmericanTitles);

            // primeiro traduções exclusivas britânicas -> americanas (ex: 'bicky' -> 'cookie', 'chippy' -> 'fish-and-chip shop')
            replaceWords(britishOnly);

            // depois ortografia britânica -> americana (caramelise -> caramelize)
            replaceWords(britishToAmericanSpelling);

            // horários 12.15 -> 12:15
            translation = translation.replace(/(\d{1,2})\.(\d{2})/g, (_, h, m) => highlight(`${h}:${m}`));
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

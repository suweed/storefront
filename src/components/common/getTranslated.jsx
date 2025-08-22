import translations from '../../i18n/translate.json';

export function getTranslated(key, language, vars = {}) {
  let text = translations[key]?.[language] || translations[key]?.['es'] || key;
  Object.entries(vars).forEach(([k, v]) => {
    text = text.replace(`\${${k}}`, v);
  });
  return text;
}
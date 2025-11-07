export function detectLanguage(req, res, next) {
  // 1) header explicit
  let lang = req.header('language');

  // 2) else try Accept-Language
  if (!lang) {
    const accept = req.header('accept-language') || req.header('Accept-Language') || '';
    lang = accept.split(',')[0]; // ex: "fr-FR,fr;q=0.9" -> "fr-FR"
    if (lang && lang.includes('-')) lang = lang.split('-')[0];
  }

  // default
  req.lang = (lang || 'fr').toLowerCase();
  // debug log temporaire
  console.log('Detected language:', req.lang, 'from headers:', { language: req.header('language'), accept: req.header('accept-language') });
  next();
}

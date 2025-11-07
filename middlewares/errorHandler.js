export default function errorHandler(err, req, res, next) {
  console.error('API Error', {
    endpoint: req.path,
    method: req.method,
    user: req.user ? req.user._id : null,
    error: err.message,
    stack: err.stack
  });

  // ne pas exposer les détails ; renvoyer message générique
  res.status(500).json({ success:false, message: "Une erreur interne s'est produite. Veuillez réessayer." });
}

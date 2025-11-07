// Vérifie app-mobile-version / platform vs current/min depuis env ou config
import dotenv from 'dotenv';
dotenv.config();

// on peut stocker config par platform dans env JSON ou fichier separate
const config = {
  android: { current_version: process.env.ANDROID_CURRENT_VERSION || '1.5.0', min_version: process.env.ANDROID_MIN_VERSION || '1.2.0' },
  ios: { current_version: process.env.IOS_CURRENT_VERSION || '1.5.0', min_version: process.env.IOS_MIN_VERSION || '1.2.0' }
};

export default function versionMiddleware(req, res, next) {
  const platform = (req.header('app-mobile-platform') || '').toLowerCase();
  const appVersion = req.header('app-mobile-version');
  const bypass = (req.header('bypass-update') || 'false').toLowerCase() === 'true';

  if (!platform || !appVersion) return next(); // header manquant: laisser passer (ou bloquer selon besoin)

  const cfg = config[platform];
  if (!cfg) return next();

  // helper to compare versions (semver simple)
  const cmp = (a, b) => {
    const pa = a.split('.').map(Number);
    const pb = b.split('.').map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const na = pa[i] || 0, nb = pb[i] || 0;
      if (na > nb) return 1;
      if (na < nb) return -1;
    }
    return 0;
  };

  // si version < min_version => bloquer (can_bypass = false)
  if (cmp(appVersion, cfg.min_version) < 0) {
    return res.status(410).json({
      success: false,
      message: 'Une mise à jour de l\'application est requise.',
      data: { platform, min_version: cfg.min_version, current_version: cfg.current_version, can_bypass: false }
    });
  }

  // si min_version <= version < current_version => possible bypass selon header
  if (cmp(appVersion, cfg.current_version) < 0) {
    const canBypass = !bypass ? true : true; // spec: can_bypass true but mobile may send bypass-update=true to allow
    // On peut proposer un 410 GONE si on veut forcer; spec parlait de status 410 GONE earlier, but maintenance used custom 600
    return res.status(410).json({
      success: false,
      message: 'Une mise à jour de l\'application est requise.',
      data: { platform, min_version: cfg.min_version, current_version: cfg.current_version, can_bypass: canBypass }
    });
  }

  // version >= current => ok
  return next();
}

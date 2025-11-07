import { verifyAccessToken } from '../utils/jwt.js';
import User from '../models/userModel.js';

export const protect = async (req, res, next) => {
  try {
    const auth = req.header('Authorization');
    if (!auth || !auth.startsWith('Bearer ')) {
      return res.status(401).json({ success:false, message:'Non autorisé, pas de token' });
    }
    const token = auth.split(' ')[1];
    const decoded = verifyAccessToken(token); // throws if invalid
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ success:false, message:'Utilisateur introuvable' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success:false, message:'Token invalide ou expiré' });
  }
};

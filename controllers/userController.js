import User from '../models/userModel.js';
import RefreshToken from '../models/refreshToken.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { success, error } from '../utils/response.js';
import { t } from '../helpers/translate.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

export const register = async (req, res, next) => {
  try {
    const { firstname, lastname, email, phone, password, language } = req.body;

      // --- Vérification du mot de passe ---
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return error(res, {
        message: t(req.lang, "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un symbole spécial. ex:Api@D@2025"),
        status: 422,
      });
    }
      // --- Fin vérification mot de passe ---
    if (!firstname ||!lastname || !email || !phone || !password) {
      return error(res, { message: t( req.lang,'Champs requis manquants'), errors: ['firstname/lastname/email/phone/password'], status: 422 });
    }
    const exists = await User.findOne({ email, phone });
    if (exists) return error(res, { message: t(req.lang,'Email ou numero de telephone déjà utilisé'), status: 422 });

    const user = await User.create({ firstname,lastname, email, phone, password, language });
    const accessToken = generateAccessToken({ id: user._id });
    const refreshToken = generateRefreshToken({ id: user._id });

    // Save refresh token to DB with expiry
    const decoded = jwt.decode(refreshToken);
    await RefreshToken.create({ user: user._id, token: refreshToken, expiresAt: new Date(decoded.exp * 1000) });

    return success(res, { message: t(req.lang, 'user_created'), data: { user: { id: user._id, firstname: user.firstname, lastname: user.lastname, email: user.email, phone: user.phone }, access_token: accessToken, refresh_token: refreshToken }, status: 201 });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return error(res, { message: t(req.lang,'missing_fields'), status: 422 });

    const user = await User.findOne({ phone });
    if (!user) return error(res, { message:t(req.lang,'Utilisateur non trouvé'), status: 401 });

    const match = await user.matchPassword(password);
    if (!match) return error(res, { message:t(req.lang,'Mot de passe incorrect'), status: 401 });

    const accessToken = generateAccessToken({ id: user._id });
    const refreshToken = generateRefreshToken({ id: user._id });
    const decoded = jwt.decode(refreshToken);
    await RefreshToken.create({ user: user._id, token: refreshToken, expiresAt: new Date(decoded.exp * 1000) });

    return success(res, { message: t( req.lang, 'Connexion réussie'), data: { user: { id: user._id, firstname: user.firstname, lastname: user.lastname, email: user.email, phone: user.phone }, access_token: accessToken, refresh_token: refreshToken } });
  } catch (err) {
    next(err);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { refresh_token } = req.body;
    if (!refresh_token) return error(res, { message: 'refresh_token requis', status: 422 });

    // Verify token signature & expiration
    let payload;
    try {
      payload = verifyRefreshToken(refresh_token);
    } catch (err) {
      return error(res, { message: t(req.lang,'Token d\'authentification invalide ou expiré.'), status: 422 });
    }

    // Ensure the token exists in DB (single-use)
    const dbToken = await RefreshToken.findOne({ token: refresh_token });
    if (!dbToken) {
      return error(res, { message: 'Refresh token invalide (déjà utilisé ou supprimé)', status: 422 });
    }

    // Remove/invalidate the used refresh token (critical step)
    await RefreshToken.deleteOne({ token: refresh_token });

    // Issue new tokens
    const newAccess = generateAccessToken({ id: payload.id });
    const newRefresh = generateRefreshToken({ id: payload.id });
    const decoded = jwt.decode(newRefresh);
    await RefreshToken.create({ user: payload.id, token: newRefresh, expiresAt: new Date(decoded.exp * 1000) });

    return success(res, { message: 'Tokens renouvelés avec succès', data: { access_token: newAccess, refresh_token: newRefresh }, status: 201 });
  } catch (err) {
    next(err);
  }
};

export const profile = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return error(res, { message: t(req.lang,'Utilisateur introuvable'), status: 401 });
    return success(res, { message: t(req.lang, 'Profil récupéré'), data: user });
  } catch (err) {
    next(err);
  }
};

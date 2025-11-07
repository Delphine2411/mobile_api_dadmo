export const success = (res, { message = 'OK', data = {}, status = 200 }) => {
  return res.status(status).json({ success: true, message, data });
};

export const error = (res, { message = 'Erreur', errors = [], status = 400 }) => {
  return res.status(status).json({ success: false, message, errors });
};

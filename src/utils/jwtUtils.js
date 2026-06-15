import jwt from 'jwt-simple';
import { config } from '../config/config.js';

export const generateToken = (userId) => {
  const payload = {
    id: userId,
    iat: Math.floor(Date.now() / 1000),
  };

  return jwt.encode(payload, config.jwtSecret);
};

export const verifyToken = (token) => {
  try {
    return jwt.decode(token, config.jwtSecret);
  } catch (error) {
    return null;
  }
};

export default generateToken;

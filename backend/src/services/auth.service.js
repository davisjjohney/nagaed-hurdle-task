const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const SALT_ROUNDS = 12;

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

const registerUser = async ({ username, email, password, address }) => {
  const [existingUsers] = await pool.query(
    'SELECT username, email FROM users WHERE email = ? OR username = ?',
    [email, username]
  );

  if (existingUsers.length > 0) {
    const conflict = existingUsers[0];
    if (conflict.email === email) {
      throw new AppError('Email already in use', 409);
    }
    throw new AppError('Username already taken', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const [result] = await pool.query(
    'INSERT INTO users (username, email, password_hash, address) VALUES (?, ?, ?, ?)',
    [username, email, passwordHash, address]
  );

  return {
    id: result.insertId,
    username,
    email,
    address,
  };
};

const loginUser = async ({ email, password }) => {
  const [rows] = await pool.query(
    'SELECT id, username, email, password_hash FROM users WHERE email = ?',
    [email]
  );

  if (rows.length === 0) {
    throw new AppError('Invalid credentials', 401);
  }

  const user = rows[0];
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  const payload = {
    sub: user.id,
    username: user.username,
    email: user.email,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
    },
  };
};

const getUserById = async (id) => {
  const [rows] = await pool.query(
    'SELECT id, username, email, address, created_at FROM users WHERE id = ?',
    [id]
  );

  if (rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  return rows[0];
};

module.exports = {
  registerUser,
  loginUser,
  getUserById,
  AppError,
};

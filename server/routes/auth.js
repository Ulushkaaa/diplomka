// server/routes/auth.js
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function signAuthToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function toUserResponse(user) {
  const u = { _id: user._id, name: user.name, email: user.email, role: user.role };
  if (user.role === 'admin' && user.adminRole) u.adminRole = user.adminRole;
  return u;
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ error: 'All fields required' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already taken' });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, role, authProvider: 'local' });
    const token = signAuthToken(user);
    res.json({ token, user: toUserResponse(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'User not found' });
    if (user.authProvider === 'google' && !user.password) {
      return res.status(400).json({ error: 'Use Google sign-in for this account' });
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: 'Wrong password' });
    const token = signAuthToken(user);
    res.json({ token, user: toUserResponse(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/google', async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: 'Google ID token required' });
    if (!process.env.GOOGLE_CLIENT_ID) return res.status(500).json({ error: 'Google auth is not configured' });

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    if (!payload?.email || !payload?.name) {
      return res.status(400).json({ error: 'Invalid Google token payload' });
    }

    let user = await User.findOne({ email: payload.email });
    if (!user) {
      user = await User.create({
        name: payload.name,
        email: payload.email,
        password: '',
        role: 'candidate',
        authProvider: 'google',
      });
    }

    const token = signAuthToken(user);
    res.json({ token, user: toUserResponse(user) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;

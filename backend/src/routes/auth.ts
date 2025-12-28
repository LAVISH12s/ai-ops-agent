import express from 'express';
import { signJwt } from '../utils/jwt';

const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const adminUser = process.env.ADMIN_USER || 'admin';
  const adminPass = process.env.ADMIN_PASS || 'password';
  if (username === adminUser && password === adminPass) {
    const token = signJwt({ id: 'admin', username, isAdmin: true });
    return res.json({ token });
  }
  return res.status(401).json({ error: 'invalid credentials' });
});

export default router;

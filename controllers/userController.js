import User from '../models/User.js';
import jwt from 'jsonwebtoken';

export const registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const existingPhone = await User.findOne({ where: { phone } });
    if (existingPhone) return res.status(400).json({ message: 'Phone already registered' });
    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      role: 'USER',
      lat: null,
      lng: null,
      available: null,
    });

    res.status(201).json({ message: 'User registered', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const registerProvider = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, lat, lng, available, companyName } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const existingPhone = await User.findOne({ where: { phone } });
    if (existingPhone) return res.status(400).json({ message: 'Phone already registered' });
    const provider = await User.create({
      companyName,
      firstName,
      lastName,
      email,
      phone,
      password,
      role: 'SERVICE_PROVIDER',
      lat,
      lng,
      available: true,
    });

    res.status(201).json({ message: 'Provider registered', user: provider });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { email: username } });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      'JWT_TOKEN_KEY',
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


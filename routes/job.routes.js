import express from 'express';
import Job from '../models/job.model.js';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

const router = express.Router();

// Middleware to protect routes
const protect = async (req, res, next) => {
  try {
    const header = req.header('Authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'No token' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) { return res.status(401).json({ message: 'Unauthorized' }); }
};

// Add job (recruiter)
router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter') return res.status(403).json({ message: 'Forbidden' });
    const job = await Job.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json(job);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// List jobs with simple search ?q=
router.get('/', async (req, res) => {
  const q = req.query.q;
  const filter = q ? { $text: { $search: q } } : {};
  const jobs = await Job.find(filter).populate('postedBy', 'name email');
  res.json(jobs);
});

// Get single job
router.get('/:id', async (req, res) => {
  const job = await Job.findById(req.params.id).populate('postedBy', 'name email');
  if (!job) return res.status(404).json({ message: 'Not found' });
  res.json(job);
});

export default router;

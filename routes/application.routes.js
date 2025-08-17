import express from 'express';
import Application from '../models/application.model.js';
import Job from '../models/job.model.js';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

const router = express.Router();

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

// Apply to job
router.post('/', protect, async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    const existing = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (existing) return res.status(409).json({ message: 'Already applied' });
    const app = await Application.create({ job: jobId, applicant: req.user._id, coverLetter });
    res.status(201).json(app);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// Get applications for job (recruiter only)
router.get('/job/:jobId', protect, async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (String(job.postedBy) !== String(req.user._id) && req.user.role !== 'recruiter') return res.status(403).json({ message: 'Forbidden' });
    const apps = await Application.find({ job: req.params.jobId }).populate('applicant', 'name email');
    res.json(apps);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

export default router;

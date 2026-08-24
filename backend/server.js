const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/job_tracker';

// Middleware
app.use(cors());
app.use(express.json());

// 1. Mongoose Schema & Model Validation
const applicationSchema = new mongoose.Schema({
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  position: {
    type: String,
    required: [true, 'Position title is required'],
    trim: true
  },
  status: {
    type: String,
    enum: ['Applied', 'Interviewing', 'Offered', 'Rejected'],
    default: 'Applied'
  },
  appliedDate: {
    type: Date,
    required: [true, 'Applied date is required'],
    default: Date.now
  }
}, { timestamps: true });

const Application = mongoose.model('Application', applicationSchema);

// 2. Database Connection
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.error('MongoDB connection error:', err));

// 3. REST API Routes

// GET /applications - Get all applications
app.get('/applications', async (req, res) => {
  try {
    const applications = await Application.find().sort({ appliedDate: -1 });
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error: error.message });
  }
});

// GET /applications/:id - Get single application
app.get('/applications/:id', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.status(200).json(application);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching application', error: error.message });
  }
});

// POST /applications - Create a new application
app.post('/applications', async (req, res) => {
  try {
    const { company, position, status, appliedDate } = req.body;
    const newApplication = new Application({ company, position, status, appliedDate });
    const savedApp = await newApplication.save();
    res.status(201).json(savedApp);
  } catch (error) {
    res.status(400).json({ message: 'Validation failed', error: error.message });
  }
});

// PUT /applications/:id - Update an existing application
app.put('/applications/:id', async (req, res) => {
  try {
    const updatedApp = await Application.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedApp) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.status(200).json(updatedApp);
  } catch (error) {
    res.status(400).json({ message: 'Update failed', error: error.message });
  }
});

// DELETE /applications/:id - Delete an application
app.delete('/applications/:id', async (req, res) => {
  try {
    const deletedApp = await Application.findByIdAndDelete(req.params.id);
    if (!deletedApp) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.status(200).json({ message: 'Application deleted successfully', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: 'Delete failed', error: error.message });
  }
});

// Start Server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
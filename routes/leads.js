const express = require('express');
const router = express.Router();
const { scoreLead } = require('../services/ai');
const {
  getAllLeads,
  getLeadById,
  saveLead,
  deleteLead,
  getLeadsByStatus,
  getLeadsSortedByScore,
  leadsToCSV
} = require('../services/scoring');

// Get all leads (with optional sorting and filtering)
router.get('/', async (req, res) => {
  try {
    const { status, sort } = req.query;

    let leads;
    if (status) {
      leads = await getLeadsByStatus(status);
    } else if (sort) {
      leads = await getLeadsSortedByScore(sort);
    } else {
      leads = await getLeadsSortedByScore('desc');
    }

    res.json({ success: true, leads });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single lead by ID
router.get('/:id', async (req, res) => {
  try {
    const lead = await getLeadById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, error: 'Lead not found' });
    }
    res.json({ success: true, lead });
  } catch (error) {
    console.error('Get lead error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create and score new lead
router.post('/', async (req, res) => {
  try {
    const leadData = {
      company: req.body.company,
      name: req.body.name,
      email: req.body.email,
      role: req.body.role,
      budget: req.body.budget,
      timeline: req.body.timeline,
      problem: req.body.problem,
      hasAuthority: req.body.hasAuthority === 'true' || req.body.hasAuthority === true,
      source: req.body.source
    };

    // Validate required fields
    const requiredFields = ['company', 'name', 'email', 'budget', 'timeline', 'problem'];
    for (const field of requiredFields) {
      if (!leadData[field]) {
        return res.status(400).json({ success: false, error: `Missing required field: ${field}` });
      }
    }

    // Score the lead using AI
    const scoreData = await scoreLead(leadData);

    // Save lead with score
    const newLead = await saveLead(leadData, scoreData);

    res.json({ success: true, lead: newLead });
  } catch (error) {
    console.error('Create lead error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete lead
router.delete('/:id', async (req, res) => {
  try {
    await deleteLead(req.params.id);
    res.json({ success: true, message: 'Lead deleted' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export leads to CSV
router.get('/export/csv', async (req, res) => {
  try {
    const leads = await getLeadsSortedByScore('desc');
    const csv = leadsToCSV(leads);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads-export.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

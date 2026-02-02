const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'leads.json');

async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, '[]', 'utf8');
  }
}

async function getAllLeads() {
  await ensureDataFile();
  const data = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

async function getLeadById(id) {
  const leads = await getAllLeads();
  return leads.find(lead => lead.id === id);
}

async function saveLead(leadData, scoreData) {
  const leads = await getAllLeads();

  const newLead = {
    id: generateId(),
    createdAt: new Date().toISOString(),
    ...leadData,
    score: scoreData
  };

  leads.push(newLead);
  await fs.writeFile(DATA_FILE, JSON.stringify(leads, null, 2), 'utf8');

  return newLead;
}

async function updateLead(id, updates) {
  const leads = await getAllLeads();
  const index = leads.findIndex(lead => lead.id === id);

  if (index === -1) {
    throw new Error('Lead not found');
  }

  leads[index] = { ...leads[index], ...updates, updatedAt: new Date().toISOString() };
  await fs.writeFile(DATA_FILE, JSON.stringify(leads, null, 2), 'utf8');

  return leads[index];
}

async function deleteLead(id) {
  const leads = await getAllLeads();
  const filtered = leads.filter(lead => lead.id !== id);

  if (filtered.length === leads.length) {
    throw new Error('Lead not found');
  }

  await fs.writeFile(DATA_FILE, JSON.stringify(filtered, null, 2), 'utf8');
  return true;
}

async function getLeadsByStatus(status) {
  const leads = await getAllLeads();
  return leads.filter(lead => lead.score && lead.score.status === status);
}

async function getLeadsSortedByScore(order = 'desc') {
  const leads = await getAllLeads();
  return leads.sort((a, b) => {
    const scoreA = a.score?.overallScore || 0;
    const scoreB = b.score?.overallScore || 0;
    return order === 'desc' ? scoreB - scoreA : scoreA - scoreB;
  });
}

function generateId() {
  return `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function leadsToCSV(leads) {
  if (leads.length === 0) {
    return 'No leads to export';
  }

  const headers = [
    'ID',
    'Created At',
    'Company',
    'Contact Name',
    'Email',
    'Role',
    'Budget',
    'Timeline',
    'Problem',
    'Has Authority',
    'Source',
    'Overall Score',
    'Budget Fit',
    'Timeline Urgency',
    'Problem Match',
    'Authority Score',
    'Status',
    'AI Reasoning'
  ];

  const rows = leads.map(lead => [
    lead.id,
    lead.createdAt,
    lead.company,
    lead.name,
    lead.email,
    lead.role,
    lead.budget,
    lead.timeline,
    `"${(lead.problem || '').replace(/"/g, '""')}"`,
    lead.hasAuthority ? 'Yes' : 'No',
    lead.source,
    lead.score?.overallScore || '',
    lead.score?.budgetFit || '',
    lead.score?.timelineUrgency || '',
    lead.score?.problemMatch || '',
    lead.score?.authorityScore || '',
    lead.score?.status || '',
    `"${(lead.score?.reasoning || '').replace(/"/g, '""')}"`
  ]);

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

module.exports = {
  getAllLeads,
  getLeadById,
  saveLead,
  updateLead,
  deleteLead,
  getLeadsByStatus,
  getLeadsSortedByScore,
  leadsToCSV
};

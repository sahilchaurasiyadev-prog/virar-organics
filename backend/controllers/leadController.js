const mongoose = require('mongoose');
const Lead = require('../models/Lead');

async function createLead(req, res, next) {
  try {
    const { name, phone, email, product, quantity, message } = req.body;
    if (!name || !phone || !product) {
      return res.status(400).json({ message: 'Name, phone, and product are required' });
    }
    const lead = await Lead.create({ name, phone, email, product, quantity, message });
    return res.status(201).json(lead);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
}

async function listLeads(req, res, next) {
  try {
    const filter = {};
    if (req.query.todayFollowUps === 'true') {
      const now = new Date();
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      filter.followUpDate = { $gte: start, $lt: end };
    }
    return res.json(await Lead.find(filter).sort({ createdAt: -1 }));
  } catch (error) {
    return next(error);
  }
}

async function updateLead(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Lead not found' });
    const { status, followUpDate, note } = req.body;
    const updates = {};
    if (status !== undefined) updates.status = status;
    if (followUpDate !== undefined) {
      const parsedDate = followUpDate === null || followUpDate === '' ? null : new Date(followUpDate);
      if (parsedDate && Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: 'followUpDate must be a valid date' });
      }
      updates.followUpDate = parsedDate;
    }
    if (note !== undefined && (typeof note !== 'string' || !note.trim())) {
      return res.status(400).json({ message: 'note must be a non-empty string' });
    }
    if (!Object.keys(updates).length && note === undefined) {
      return res.status(400).json({ message: 'Provide status, followUpDate, or note to update' });
    }

    const update = { $set: updates };
    if (note !== undefined) update.$push = { notes: { text: note.trim(), addedAt: new Date() } };
    const lead = await Lead.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    return res.json(lead);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
}

module.exports = { createLead, listLeads, updateLead };

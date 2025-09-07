import User from '../models/User.js';
import Breakdown from '../models/Breakdown.js';
import db from '../models/index.js';


export const createBreakdownRequest = async (req, res) => {
  try {
    const { issueType, description, lat, lng, providerId, amount } = req.body;

    if (!Array.isArray(issueType) || issueType.length === 0 || !lat || !lng || !providerId) {
      return res.status(400).json({
        message: 'issueType (array), lat, lng, and providerId are required',
      });
    }

    const existingPending = await Breakdown.findOne({
      where: {
        userId: req.user.id,
        status: 'pending',
      },
    });

    if (existingPending) {
      return res.status(400).json({
        message: 'You already have a pending breakdown request.',
      });
    }

    const provider = await User.findOne({
      where: {
        id: providerId,
        role: 'SERVICE_PROVIDER',
        available: true,
      },
    });

    if (!provider) {
      return res.status(404).json({ message: 'Selected provider is not available' });
    }

    const breakdown = await Breakdown.create({
      userId: req.user.id,
      providerId,
      issueDescription: description,
      lat,
      lng,
      providerLat: provider.lat,
      providerLng: provider.lng,
      amount,
      status: 'pending',
    });

    await breakdown.setIssueTypes(issueType);

    return res.status(201).json({
      message: 'Breakdown request created with selected provider and issue types',
      data: breakdown,
    });
  } catch (err) {
    console.error('createBreakdownRequest error:', err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
};


export const getBreakdownStatus = async (req, res) => {
  const { id } = req.params;

  try {
    const breakdown = await Breakdown.findByPk(id, {
      attributes: ['id', 'status'],
    });

    if (!breakdown) {
      return res.status(404).json({ message: 'Breakdown request not found' });
    }

    res.status(200).json({ data: breakdown });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



export const getUserBreakdownsList = async (req, res) => {
  try {
    const userId = req.user.id;

    const breakdowns = await Breakdown.findAll({
      where: { userId },
      attributes: [
        'id',
        'status',
        'requestedAt',
        'lat',
        'lng',
        'rating',
        'issueDescription',
        'amount',
        'feedback',
        'createdAt',
        'updatedAt',
      ],
      include: [
        {
          model: db.User,
          as: 'Provider',
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone'],
        },
        {
          model: db.IssueType,
          as: 'IssueTypes',
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      data: breakdowns,
    });
  } catch (err) {
    console.error('Error in getUserBreakdownsList:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch breakdowns',
    });
  }
};



export const getProviderDetailsByBreakdownId = async (req, res) => {
  try {
    const { id } = req.params;

    const breakdown = await Breakdown.findByPk(id, {
      include: [
        {
          model: User,
          as: 'Provider',
          attributes: ['id', 'firstName', 'lastName', 'phone', 'lat', 'lng'],
        }
      ]
    });

    if (!breakdown) {
      return res.status(404).json({ message: 'Breakdown not found' });
    }

    return res.json({ data: breakdown });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const submitFeedback = async (req, res) => {
  try {
    const breakdownId = req.params.id;
    const userId = req.user.id;

    const { rating, feedback } = req.body;

    if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be a number between 1 and 5' });
    }

    const breakdown = await Breakdown.findOne({
      where: {
        id: breakdownId,
        userId,
      },
    });

    if (!breakdown) {
      return res.status(404).json({ message: 'Breakdown request not found' });
    }

    if (breakdown.status !== 'resolved') {
      return res.status(400).json({ message: 'Cannot submit feedback until resolved' });
    }

    breakdown.rating = rating;
    breakdown.feedback = feedback || null;

    await breakdown.save();

    return res.status(200).json({ message: 'Feedback submitted successfully' });
  } catch (err) {
    console.error('Submit feedback error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};


export const getBreakdownSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const whereClause =
      user.role === 'SERVICE_PROVIDER'
        ? { providerId: userId, status: 'resolved' }
        : { userId: userId, status: 'resolved' };

    const breakdowns = await Breakdown.findAll({
      where: whereClause,
    });

    const totalAmountSpent = breakdowns.reduce(
      (acc, item) => acc + (item.amount || 0),
      0
    );

    res.json({
      name: `${user.firstName} ${user.lastName}`,
      totalBreakdowns: breakdowns.length,
      totalAmountSpent,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
};


export const updateProviderLocation = async (req, res) => {
  const { id } = req.params;
  const { lat, lng } = req.body;

  if (!lat || !lng) {
    return res.status(400).json({ message: 'lat and lng are required' });
  }

  try {
    const breakdown = await Breakdown.findByPk(id);

    if (!breakdown) {
      return res.status(404).json({ message: 'Breakdown not found' });
    }

    breakdown.providerLat = lat;
    breakdown.providerLng = lng;

    await breakdown.save();

    return res.status(200).json({ message: 'Provider location updated successfully' });
  } catch (err) {
    console.error('updateProviderLocation error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
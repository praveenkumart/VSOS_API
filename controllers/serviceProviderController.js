import { getDistance } from 'geolib';
import User from '../models/User.js';
import IssueType from '../models/IssueType.js';
import { Sequelize } from 'sequelize';
import db from '../models/index.js';
import Breakdown from '../models/Breakdown.js';

export const getNearbyProviders = async (req, res) => {
  try {
    const { lat, lng, radius = 10, issueType } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and Longitude are required.' });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    let baseAmount = 0;
    let selectedIssueTypes = [];

    if (issueType) {
      const issueTypeArray = Array.isArray(issueType)
        ? issueType
        : issueType.split(',');

      selectedIssueTypes = await IssueType.findAll({
        where: {
          id: {
            [Sequelize.Op.in]: issueTypeArray,
          },
        },
        attributes: ['id', 'name', 'amount'],
      });

      baseAmount = selectedIssueTypes.reduce((sum, item) => sum + item.amount, 0);
    }

    const providers = await User.findAll({
      where: {
        role: 'SERVICE_PROVIDER',
        available: true,
      },
      attributes: [
        'id',
        'firstName',
        'lastName',
        'email',
        'phone',
        'lat',
        'lng',
        'companyName',
      ],
    });

    const nearbyProviders = providers
      .map(provider => {
        const distanceMeters = getDistance(
          { latitude, longitude },
          { latitude: provider.lat, longitude: provider.lng }
        );

        const distanceKm = distanceMeters / 1000;
        const distanceCharge = Math.ceil(distanceKm) * 50;

        return {
          ...provider.toJSON(),
          distanceInKm: distanceKm.toFixed(2),
          distanceInMeters: distanceMeters,
          issueAmount: baseAmount,
          distanceCharge,
          totalPayable: baseAmount + distanceCharge,
        };
      })
      .filter(provider => provider.distanceInMeters <= radius * 1000);

    res.status(200).json({
      issueTypes: selectedIssueTypes,
      providers: nearbyProviders,
    });
  } catch (err) {
    console.error('Error in getNearbyProviders:', err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const getProviderBreakdownsList = async (req, res) => {
  try {
    const providerId = req.user.id;

    const breakdowns = await Breakdown.findAll({
      where: { providerId },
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
          as: 'User',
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
    console.error('Error in getProviderBreakdownsList:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch provider breakdowns',
    });
  }
};


export const acceptBreakdownRequest = async (req, res) => {
  try {
    const providerId = req.user.id;
    const { breakdownId } = req.params;

    const breakdown = await Breakdown.findOne({
      where: { id: breakdownId },
    });

    if (!breakdown) {
      return res.status(404).json({ message: 'Breakdown not found.' });
    }

    if (breakdown.status !== 'pending') {
      return res.status(400).json({ message: 'Breakdown already accepted or resolved.' });
    }

    breakdown.status = 'in_progress';
    breakdown.providerId = providerId;
    breakdown.updatedAt = new Date();

    await breakdown.save();

    return res.status(200).json({
      message: 'Breakdown accepted successfully.',
      data: breakdown,
    });
  } catch (err) {
    console.error('Error in acceptBreakdownRequest:', err);
    return res.status(500).json({ message: 'Something went wrong.' });
  }
};

export const resolveBreakdownRequest = async (req, res) => {
  try {
    const providerId = req.user.id;
    const { breakdownId } = req.params;

    const breakdown = await Breakdown.findOne({
      where: { id: breakdownId },
    });

    if (!breakdown) {
      return res.status(404).json({ message: 'Breakdown not found.' });
    }

    if (breakdown.providerId !== providerId) {
      return res.status(403).json({ message: 'Not authorized to resolve this request.' });
    }

    if (breakdown.status !== 'in_progress') {
      return res.status(400).json({ message: 'Breakdown must be in progress to resolve.' });
    }

    breakdown.status = 'resolved';
    breakdown.updatedAt = new Date();

    await breakdown.save();

    return res.status(200).json({
      message: 'Breakdown resolved successfully.',
      data: breakdown,
    });
  } catch (err) {
    console.error('Error in resolveBreakdownRequest:', err);
    return res.status(500).json({ message: 'Something went wrong.' });
  }
};


export const getUserDetailsByBreakdownId = async (req, res) => {
  try {
    const { id } = req.params;

    const breakdown = await Breakdown.findByPk(id, {
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'firstName', 'lastName', 'phone'],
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


export const getPendingBreakdownForProvider = async (req, res) => {
  try {
    const providerId = req.user.id;

    const pendingBreakdown = await Breakdown.findOne({
      where: {
        status: 'pending',
        providerId: providerId,
      },
      include: [
        {
          model: User,
          as: 'User', 
          attributes: ['firstName', 'lastName', 'phone'],
        },
      ],
      order: [['createdAt', 'ASC']],
    });

    if (!pendingBreakdown) {
      return res.status(204).send();
    }

    return res.status(200).json(pendingBreakdown);
  } catch (err) {
    console.error('Error fetching provider\'s pending request:', err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
};

import Breakdown from '../models/Breakdown.js';
import User from '../models/User.js';

export const getAdminDashboardSummary = async (req, res) => {
  try {
    const [totalBreakdowns, totalUsers, totalProviders] = await Promise.all([
      Breakdown.count(),
      User.count({ where: { role: 'USER' } }),
      User.count({ where: { role: 'SERVICE_PROVIDER' } }),
    ]);

    res.json({
      totalBreakdowns,
      totalUsers,
      totalProviders,
    });
  } catch (error) {
    console.error('Error fetching admin dashboard summary:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};


export const getAllBreakdowns = async (req, res) => {
  try {
    const breakdowns = await Breakdown.findAll({
      include: [
        {
          model: User,
          as: 'User',
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
        },
        {
          model: User,
          as: 'Provider',
          attributes: ['id', 'firstName', 'lastName', 'email', 'phone']
        }
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(breakdowns);
  } catch (error) {
    console.error('Error fetching breakdowns:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: [
        'id',
        'firstName',
        'lastName',
        'email',
        'phone',
        'role',
        'companyName',
        'createdAt'
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

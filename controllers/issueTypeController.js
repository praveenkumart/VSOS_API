import IssueType from '../models/IssueType.js';


export const getAllIssueTypes = async (req, res) => {
    try {
        const issueTypes = await IssueType.findAll();
        res.json(issueTypes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


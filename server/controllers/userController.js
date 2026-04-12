const { Op } = require('sequelize');
const User = require('../models/User.js');
const { isUserOnline } = require('../socket/index.js');

exports.searchUsers = async (req, res) => {
    try {
        const { q } = req.query;
        const currentUserId = req.user.id;

        if (!q) {
            return res.status(400).json({ message: "Search query 'q' is required" });
        }

        const users = await User.findAll({
            where: {
                id: { [Op.ne]: currentUserId },
                [Op.or]: [
                    { username: { [Op.like]: `%${q}%` } },
                    { phone: { [Op.like]: `%${q}%` } }
                ]
            },
            attributes: ['id', 'username', 'phone', 'profilePicture', 'lastSeen']
        });

        const result = users.map(u => ({
            ...u.toJSON(),
            isOnline: isUserOnline(u.id)
        }));

        res.status(200).json({ message: "Users fetched successfully", result });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

exports.getCurrentUser = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findOne({
            where: { id: userId },
            attributes: ['id', 'username', 'phone', 'profilePicture', 'lastSeen']
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const userData = {
            ...user.toJSON(),
            isOnline: isUserOnline(user.id)
        };

        res.status(200).json({ user: userData });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const userId = req.user.id;
        const { username, profilePicture, phone } = req.body;

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (username && username !== user.username) {
            // Check if username is already taken
            const existing = await User.findOne({ where: { username } });
            if (existing) {
                return res.status(400).json({ message: "Username stands already taken." });
            }
            user.username = username;
        }

        if (profilePicture !== undefined) {
            user.profilePicture = profilePicture;
        }

        if (phone !== undefined) {
            user.phone = phone;
        }

        await user.save();

        res.status(200).json({ message: "Profile updated successfully", user: {
            id: user.id,
            username: user.username,
            phone: user.phone,
            profilePicture: user.profilePicture
        } });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

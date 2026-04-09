const Message = require('../models/Message.js');

exports.getMessages = async (req, res) => {
    try {

        const { conversationId, page = 1, limit = 20 } = req.query;

        const messages = await Message.findAll({
            where: { conversationId },
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: (parseInt(page) - 1) * parseInt(limit)
        });

        res.status(200).json({ message: "Messages fetched successfully", messages: messages.reverse() });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error" });
    }

}
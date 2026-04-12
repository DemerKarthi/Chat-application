const { Op } = require('sequelize');
const Conversation = require('../models/Conversation.js');
const Participant = require('../models/Participant.js');
const Message = require('../models/Message.js');
const User = require('../models/User.js');
const { isUserOnline } = require('../socket/index.js');

exports.getOrCreateConversation = async (req, res) => {
    const { userId1, userId2 } = req.body;

    //1.find existing conversation
    const existing = await Conversation.findOne({
        include: {
            model: Participant,
            where: {
                userId: [userId1, userId2]
            }
        }
    });

    if (existing) return res.status(200).json({ message: "Conversation found", existing });

    //2. create new convo

    const convo = await Conversation.create();

    await Participant.bulkCreate([
        { userId: userId1, conversationId: convo.id },
        { userId: userId2, conversationId: convo.id }
    ]);

    return res.status(200).json({ message: "Conversation created successfully", convo });

};



exports.getUserConversations = async (req, res) => {
    try {
        const userId = req.user.id;

        const participants = await Participant.findAll({
            where: { userId }
        });

        const result = [];

        for (p of participants) {
            const conversationId = p.conversationId;

            // last message
            const lastMessage = await Message.findOne({
                where: {
                    conversationId
                },
                order: [['createdAt', 'DESC']]
            });

            const unreadCount = await Message.count({
                where: {
                    conversationId,
                    status: ['sent', 'delivered'],
                    senderId: {
                        [Op.ne]: userId
                    }
                }
            });

            const allParticipants = await Participant.findAll({
                where: { conversationId }
            });
            const pUserIds = allParticipants.map(p => p.userId);
            const users = await User.findAll({
                where: { id: pUserIds },
                attributes: ['id', 'username', 'profilePicture', 'lastSeen']
            });

            const participantsWithStatus = users.map(u => ({
                ...u.toJSON(),
                isOnline: isUserOnline(u.id)
            }));

            result.push({
                conversationId,
                lastMessage: lastMessage ? { content: lastMessage.content, createdAt: lastMessage.createdAt } : null,
                unreadCount,
                participants: participantsWithStatus
            });
        }
        res.status(200).json({ message: "Conversation fetched successfully", result });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}

exports.startConversation = async (req, res) => {
    try {
        const userId1 = req.user.id;
        const userId2 = req.body.userId;

        if (!userId2) {
            return res.status(400).json({ message: "Target userId is required" });
        }

        // Find all conversations for user1
        const user1Participants = await Participant.findAll({ where: { userId: userId1 } });
        const user1ConvoIds = user1Participants.map(p => p.conversationId);

        // Find all conversations for user2
        const user2Participants = await Participant.findAll({ where: { userId: userId2 } });
        const user2ConvoIds = user2Participants.map(p => p.conversationId);

        // Find common conversation IDs
        const commonConvoIds = user1ConvoIds.filter(id => user2ConvoIds.includes(id));
        
        let targetConvoId = null;

        // Ensure it's a direct conversation type
        if (commonConvoIds.length > 0) {
            const conversations = await Conversation.findAll({
                where: {
                    id: commonConvoIds,
                    type: 'direct'
                }
            });

            if (conversations.length > 0) {
                targetConvoId = conversations[0].id;
                
                const lastMessage = await Message.findOne({
                    where: { conversationId: targetConvoId },
                    order: [['createdAt', 'DESC']]
                });

                const unreadCount = await Message.count({
                    where: {
                        conversationId: targetConvoId,
                        status: ['sent', 'delivered'],
                        senderId: { [Op.ne]: userId1 }
                    }
                });

                const allParticipants = await Participant.findAll({ where: { conversationId: targetConvoId } });
                const pUserIds = allParticipants.map(p => p.userId);
                const users = await User.findAll({
                    where: { id: pUserIds },
                    attributes: ['id', 'username', 'profilePicture', 'lastSeen']
                });

                const participantsWithStatus = users.map(u => ({
                    ...u.toJSON(),
                    isOnline: isUserOnline(u.id)
                }));

                return res.status(200).json({ 
                    message: "Conversation found", 
                    convo: {
                        conversationId: targetConvoId,
                        lastMessage: lastMessage ? { content: lastMessage.content, createdAt: lastMessage.createdAt } : null,
                        unreadCount,
                        participants: participantsWithStatus
                    } 
                });
            }
        }

        // If no direct conversation exists, create a new one
        const convo = await Conversation.create({ type: 'direct' });

        await Participant.bulkCreate([
            { userId: userId1, conversationId: convo.id },
            { userId: userId2, conversationId: convo.id }
        ]);

        const newUsers = await User.findAll({
            where: { id: [userId1, userId2] },
            attributes: ['id', 'username', 'profilePicture', 'lastSeen']
        });

        const newParticipantsWithStatus = newUsers.map(u => ({
            ...u.toJSON(),
            isOnline: isUserOnline(u.id)
        }));

        return res.status(201).json({ 
            message: "Conversation created successfully", 
            convo: {
                conversationId: convo.id,
                lastMessage: null,
                unreadCount: 0,
                participants: newParticipantsWithStatus
            } 
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}
const { Op } = require('sequelize');
const Message = require('../models/Message.js');
const Participant = require('../models/Participant.js');
const User = require('../models/User.js');

const userSocketMap = new Map();
// userId => set of socket.id

const socketHandler = (io) => {
    io.on('connection', (socket) => {

        const userId = socket.userId;
        if (!userSocketMap.has(userId)) {
            userSocketMap.set(userId, new Set());
        }

        userSocketMap.get(userId).add(socket.id);
        
        // Emit updated list of all online users
        io.emit('onlineUsers', Array.from(userSocketMap.keys()));

        console.log("user connected:", userId);

        socket.on("joinConversation", ({ conversationId }) => {
            socket.join(conversationId);
            console.log(`User joined room: ${conversationId}`);
        });

        socket.on('typing', ({ conversationId }) => {
            // const receiverSocketId = userSocketMap.get(receiverId);

            if (conversationId) {
                io.to(conversationId).emit('typing', {
                    conversationId,
                    userId: socket.userId
                });
            }
        });

        socket.on('stopTyping', ({ conversationId }) => {
            // const receiverSocketId = userSocketMap.get(receiverId);

            if (conversationId) {
                io.to(conversationId).emit('stopTyping', {
                    conversationId,
                    userId: socket.userId
                });
            }
        });

        //send Message
        socket.on('sendMessage', async ({ conversationId, content }) => {
            try {

                console.log("message", conversationId, content);
                //1. save the message
                const message = await Message.create({
                    senderId: socket.userId,
                    conversationId,
                    content,
                    status: 'sent'
                });

                // get all participants

                const participants = await Participant.findAll({
                    where: { conversationId }
                });

                for (let p of participants) {
                    if (p.userId === socket.userId) continue;
                    //2. check user is online
                    const receiverSocketId = userSocketMap.get(p.userId);

                    if (receiverSocketId) {
                        for (const socketId of receiverSocketId) {
                            io.to(socketId).emit("receiveMessage", {
                                ...message.toJSON(),
                                status: 'delivered'
                            });
                        }

                    }
                }
                await message.update({ status: 'delivered' });

                //3. send acknowledgement to sender
                socket.emit('receiveMessage', message); // this will send the message to the sender
            } catch (error) {
                console.log("Error at sendMessage", error);
            }
        });

        //read message
        socket.on('markAsRead', async ({ conversationId }) => {
            console.log("MarkAsRead", conversationId);
            try {
                //update all messages
                await Message.update(
                    { status: 'read' },
                    {
                        where: {
                            conversationId,
                            status: {
                                [Op.ne]: 'read'
                            },
                            senderId: {
                                [Op.ne]: socket.userId
                            }
                        }
                    }
                );

                //notify sender that message is read
                // const senderSocketId = userSocketMap.get(senderId);
                console.log("messagesRead111111111111111111", conversationId);
                io.to(conversationId).emit('messagesRead', {
                    conversationId
                });
                console.log("messagesRead22222222222222", conversationId);

            } catch (error) {
                console.log("Error at MarkAsRead", error);
            }

        })

        socket.on('disconnect', async () => {
            if (userSocketMap.has(userId)) {
                userSocketMap.get(userId).delete(socket.id);
                if (userSocketMap.get(userId).size === 0) {
                    userSocketMap.delete(userId);
                    
                    try {
                        const now = new Date();
                        await User.update(
                            { lastSeen: now },
                            { where: { id: userId } }
                        );
                        socket.broadcast.emit('userLastSeenUpdated', {
                            userId: userId,
                            lastSeen: now
                        });
                    } catch (error) {
                        console.error("Error updating lastSeen", error);
                    }
                }
                
                // Emit updated list
                io.emit('onlineUsers', Array.from(userSocketMap.keys()));
            }
            console.log("user disconnected", userId);
        });

    });
};

socketHandler.isUserOnline = (userId) => {
    return userSocketMap.has(userId);
};

module.exports = socketHandler;
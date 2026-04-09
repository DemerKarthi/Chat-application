const express = require('express');
const sequelize = require('./config/db.js');
const cors = require('cors');
const app = express();
const http = require('http');
const { Server } = require('socket.io');
const authRoutes = require('./routes/authRoutes.js');
const conversationRoutes = require('./routes/conversationRoutes.js');
const messageRoutes = require('./routes/messageRoutes.js');
const userRoutes = require('./routes/userRoutes.js');
const socketAuth = require('./socket/auth.js');
const server = http.createServer(app);
const Conversation = require("./models/Conversation");
const Participant = require("./models/Participant");

//  Define relation manually
Conversation.hasMany(Participant, { foreignKey: "conversationId" });
Participant.belongsTo(Conversation, { foreignKey: "conversationId" });

const io = new Server(server, {
    cors: {
        origin: '*'
    }
});

io.use(socketAuth);

app.use(express.json());
app.use(cors());

app.use('/api/auth', authRoutes);
app.use('/api/conversation', conversationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);

async function init() {
    const socketHandler = require('./socket/index.js');
    const setupSocket = require('./socket/setup.js');
    // await setupSocket(io);
    socketHandler(io);

    sequelize.sync().then(() => {
        console.log("Database connected");
        server.listen(3000, () => {
            console.log("Server is running on port : 3000");
        });
    }).catch((err) => {
        console.log(err);
    })
}

init();
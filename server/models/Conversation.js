const sequelize = require('../config/db.js');
const { DataTypes } = require('sequelize');

const Conversation = sequelize.define('Conversation', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    type: {
        type: DataTypes.ENUM('direct', 'group'),
        defaultValue: 'direct'
    },
    timestamp: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }

});

module.exports = Conversation;
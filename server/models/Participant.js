const sequelize = require('../config/db.js');
const { DataTypes } = require('sequelize');

const Participant = sequelize.define('Participant', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false
    },
    conversationId: {
        type: DataTypes.UUID,
        allowNull: false
    }
});

module.exports = Participant;
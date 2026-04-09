const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('chat_application', 'root', 'root', {
    host: 'localhost',
    dialect: 'mysql'
})

module.exports = sequelize;
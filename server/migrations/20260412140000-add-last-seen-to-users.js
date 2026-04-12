'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('users');
    
    // We check for both camelCase and snake_case to be completely safe, 
    // but default to 'lastSeen' which matches the User model key schema seamlessly.
    if (!tableInfo.last_seen && !tableInfo.lastSeen) {
      await queryInterface.addColumn('users', 'lastSeen', {
        type: Sequelize.DATE,
        allowNull: true
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('users');
    if (tableInfo.lastSeen) {
      await queryInterface.removeColumn('users', 'lastSeen');
    } else if (tableInfo.last_seen) {
      await queryInterface.removeColumn('users', 'last_seen');
    }
  }
};

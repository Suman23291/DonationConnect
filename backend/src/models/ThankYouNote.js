const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ThankYouNote = sequelize.define('ThankYouNote', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    donation_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true, // Typically one note per donation
    },
    message_text: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
}, {
    timestamps: true,
});

module.exports = ThankYouNote;

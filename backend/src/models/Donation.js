const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Donation = sequelize.define('Donation', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    donor_id: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    ngo_id: {
        type: DataTypes.UUID,
        allowNull: false,
    },
    amount_or_items: {
        type: DataTypes.JSONB,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'COMPLETED'),
        defaultValue: 'PENDING',
    },
}, {
    timestamps: true,
});

module.exports = Donation;

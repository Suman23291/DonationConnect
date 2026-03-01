const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const NGOProfile = sequelize.define('NGOProfile', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true, // One-to-one with User
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    lat: {
        type: DataTypes.FLOAT,
        allowNull: true,
    },
    lng: {
        type: DataTypes.FLOAT,
        allowNull: true,
    },
    service_radius: {
        type: DataTypes.INTEGER, // in meters
        allowNull: true,
    },
    urgency_level: {
        type: DataTypes.ENUM('FLEXIBLE', 'NEEDED_SOON', 'URGENT'),
        defaultValue: 'FLEXIBLE',
    },
    required_items: {
        type: DataTypes.JSONB,
        defaultValue: [],
    },
    member_demographics: {
        type: DataTypes.JSONB,
        defaultValue: {},
    },
}, {
    timestamps: true,
});

module.exports = NGOProfile;

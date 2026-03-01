const { Op } = require('sequelize');
const { NGOProfile, User } = require('../models');
const { sequelize } = require('../config/database');

const getNGOs = async (req, res) => {
    try {
        const { lat, lng, radius, urgency } = req.query;
        let whereClause = {};

        if (urgency) {
            whereClause.urgency_level = urgency;
        }

        if (lat && lng && radius) {
            // Haversine formula in raw SQL to avoid requiring PostGIS extension
            const haversine = `(
                6371000 * acos(
                    cos(radians(${parseFloat(lat)})) * cos(radians("NGOProfile"."lat")) * 
                    cos(radians("NGOProfile"."lng") - radians(${parseFloat(lng)})) + 
                    sin(radians(${parseFloat(lat)})) * sin(radians("NGOProfile"."lat"))
                )
            )`;

            const distanceCondition = sequelize.where(
                sequelize.literal(haversine),
                '<=',
                parseInt(radius, 10)
            );

            whereClause = {
                ...whereClause,
                [Op.and]: [distanceCondition]
            };
        }

        const ngos = await NGOProfile.findAll({
            where: whereClause,
            include: [{ model: User, as: 'user', attributes: ['email', 'phone'] }]
        });

        res.json(ngos);
    } catch (err) {
        console.error('getNGOs Error:', err);
        res.status(500).json({ error: 'Failed to fetch NGOs' });
    }
};

const getNGOById = async (req, res) => {
    try {
        const ngo = await NGOProfile.findByPk(req.params.id, {
            include: [{ model: User, as: 'user', attributes: ['email', 'phone'] }]
        });

        if (!ngo) return res.status(404).json({ error: 'NGO not found' });
        res.json(ngo);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

const updateNGOProfile = async (req, res) => {
    // Requires NGO role
    try {
        const { name, lat, lng, service_radius, urgency_level, required_items, member_demographics } = req.body;

        let profile = await NGOProfile.findOne({ where: { user_id: req.user.id } });
        if (!profile) return res.status(404).json({ error: 'Profile not found' });

        profile.name = name || profile.name;
        if (lat !== undefined) profile.lat = parseFloat(lat);
        if (lng !== undefined) profile.lng = parseFloat(lng);
        if (service_radius !== undefined) profile.service_radius = service_radius;
        if (urgency_level !== undefined) profile.urgency_level = urgency_level;
        if (required_items !== undefined) profile.required_items = required_items;
        if (member_demographics !== undefined) profile.member_demographics = member_demographics;

        await profile.save();
        res.json({ message: 'Profile updated successfully', profile });
    } catch (err) {
        console.error('updateNGOProfile Error:', err);
        res.status(500).json({ error: 'Failed to update profile' });
    }
};

const getNGOMe = async (req, res) => {
    try {
        const ngo = await NGOProfile.findOne({
            where: { user_id: req.user.id },
            include: [{ model: User, as: 'user', attributes: ['email', 'phone'] }]
        });
        if (!ngo) return res.status(404).json({ error: 'NGO profile not found' });
        res.json(ngo);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = { getNGOs, getNGOById, updateNGOProfile, getNGOMe };

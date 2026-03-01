const { Donation, ThankYouNote, NGOProfile, User } = require('../models');

const createDonation = async (req, res) => {
    // Requires Donor role
    try {
        const { ngo_id, amount_or_items } = req.body;
        if (!ngo_id || !amount_or_items) {
            return res.status(400).json({ error: 'ngo_id and amount_or_items are required' });
        }

        const donation = await Donation.create({
            donor_id: req.user.id,
            ngo_id,
            amount_or_items,
            status: 'PENDING'
        });

        res.status(201).json({ message: 'Donation placed successfully', donation });
    } catch (err) {
        res.status(500).json({ error: 'Failed to place donation' });
    }
};

const getDonorDonations = async (req, res) => {
    // Requires Donor role
    try {
        const donations = await Donation.findAll({
            where: { donor_id: req.user.id },
            include: [
                { model: User, as: 'ngo', include: [{ model: NGOProfile, as: 'ngoProfile', attributes: ['name'] }] },
                { model: ThankYouNote, as: 'thankYouNote' }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(donations);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch donations' });
    }
};

const getNGODonations = async (req, res) => {
    // Requires NGO role
    try {
        const donations = await Donation.findAll({
            where: { ngo_id: req.user.id },
            include: [
                { model: User, as: 'donor', attributes: ['phone', 'email'] },
                { model: ThankYouNote, as: 'thankYouNote' }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(donations);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch donations' });
    }
};

const addThankYouNote = async (req, res) => {
    // Requires NGO role
    try {
        const { donation_id } = req.params;
        const { message_text } = req.body;

        if (!message_text) {
            return res.status(400).json({ error: 'Message text is required' });
        }

        const donation = await Donation.findOne({ where: { id: donation_id, ngo_id: req.user.id } });
        if (!donation) return res.status(404).json({ error: 'Donation not found or unauthorized' });

        const note = await ThankYouNote.create({
            donation_id,
            message_text
        });

        res.status(201).json({ message: 'Thank you note added', note });
    } catch (err) {
        // Unique constraint might trigger if a note already exists
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'A thank you note already exists for this donation' });
        }
        res.status(500).json({ error: 'Failed to add thank you note' });
    }
};

const getDonorBadges = async (req, res) => {
    try {
        const donations = await Donation.findAll({
            where: { donor_id: req.user.id },
            include: [
                { model: User, as: 'ngo', include: [{ model: NGOProfile, as: 'ngoProfile' }] }
            ]
        });

        const badges = [];
        const itemsDonated = new Set();
        const demographicsServed = new Set();

        donations.forEach(d => {
            const profile = d.ngo?.ngoProfile;
            if (profile) {
                if (profile.required_items) {
                    profile.required_items.forEach(item => itemsDonated.add(item));
                }
                if (profile.member_demographics && profile.member_demographics.targetDesc) {
                    const desc = profile.member_demographics.targetDesc.toLowerCase();
                    if (desc.includes('child')) demographicsServed.add('children');
                    if (desc.includes('old') || desc.includes('elderly')) demographicsServed.add('elderly');
                }
            }
        });

        if (itemsDonated.has('Food')) badges.push({ id: 'hunger_fighter', name: 'Hunger Fighter', icon: '🍲' });
        if (itemsDonated.has('Medicines')) badges.push({ id: 'health_warrior', name: 'Health Warrior', icon: '💊' });
        if (itemsDonated.has('Books')) badges.push({ id: 'edu_supporter', name: 'Education Supporter', icon: '📚' });
        if (demographicsServed.has('children')) badges.push({ id: 'child_hero', name: 'Child Hero', icon: '👶' });
        if (demographicsServed.has('elderly')) badges.push({ id: 'old_age_caretaker', name: 'Old-age Caretaker', icon: '👵' });

        res.json(badges);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch badges' });
    }
};

module.exports = { createDonation, getDonorDonations, getNGODonations, addThankYouNote, getDonorBadges };

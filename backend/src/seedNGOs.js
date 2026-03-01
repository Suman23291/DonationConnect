require('dotenv').config();
const { sequelize } = require('./config/database');
const { User, NGOProfile } = require('./models');

const ngosData = [
    { name: 'NGO 1', lat: 21.342, lng: 84.021, items: ['Books'], membersMsg: '20 children', urgency: 'NEEDED_SOON' },
    { name: 'NGO 2', lat: 21.343, lng: 84.019, items: ['Essentials'], membersMsg: '50 people', urgency: 'NEEDED_SOON' },
    { name: 'NGO 3', lat: 21.345, lng: 84.023, items: ['Food'], membersMsg: '45 children', urgency: 'URGENT' },
    { name: 'NGO 4', lat: 21.338, lng: 84.018, items: ['Food'], membersMsg: '25 members', urgency: 'FLEXIBLE' },
    { name: 'NGO 5', lat: 21.341, lng: 84.024, items: ['Medicines'], membersMsg: '40 members', urgency: 'FLEXIBLE' },
    { name: 'NGO 6', lat: 21.339, lng: 84.022, items: ['Clothes'], membersMsg: '35 people', urgency: 'NEEDED_SOON' },
    { name: 'NGO 7', lat: 21.346, lng: 84.020, items: ['Medicines'], membersMsg: '60 people', urgency: 'URGENT' },
    { name: 'NGO 8', lat: 21.347, lng: 84.019, items: ['Books'], membersMsg: '15 children', urgency: 'FLEXIBLE' },
    { name: 'NGO 9', lat: 21.335, lng: 84.025, items: ['Essentials'], membersMsg: '30 people', urgency: 'NEEDED_SOON' },
    { name: 'NGO 10', lat: 21.336, lng: 84.017, items: ['Food'], membersMsg: '20 members', urgency: 'FLEXIBLE' },
    { name: 'NGO 11', lat: 21.348, lng: 84.026, items: ['Medicines'], membersMsg: '25 people', urgency: 'NEEDED_SOON' },
    { name: 'NGO 12', lat: 21.340, lng: 84.027, items: ['Clothes'], membersMsg: '30 members', urgency: 'URGENT' },
    { name: 'NGO 13', lat: 21.337, lng: 84.028, items: ['Clothes'], membersMsg: '40 members', urgency: 'FLEXIBLE' },
    { name: 'NGO 14', lat: 21.344, lng: 84.016, items: ['Books'], membersMsg: '10 children', urgency: 'NEEDED_SOON' },
    { name: 'NGO 15', lat: 21.349, lng: 84.015, items: ['Essentials'], membersMsg: '20 people', urgency: 'FLEXIBLE' },
    { name: 'NGO 16', lat: 21.350, lng: 84.018, items: ['Food'], membersMsg: '50 members', urgency: 'NEEDED_SOON' },
    { name: 'NGO 17', lat: 21.351, lng: 84.021, items: ['Medicines'], membersMsg: '30 people', urgency: 'FLEXIBLE' },
    { name: 'NGO 18', lat: 21.352, lng: 84.022, items: ['Clothes'], membersMsg: '25 members', urgency: 'NEEDED_SOON' },
    { name: 'NGO 19', lat: 21.353, lng: 84.019, items: ['Books'], membersMsg: '15 children', urgency: 'FLEXIBLE' },
    { name: 'NGO 20', lat: 21.354, lng: 84.023, items: ['Essentials'], membersMsg: '35 people', urgency: 'NEEDED_SOON' },
    { name: 'NGO 21', lat: 21.355, lng: 84.024, items: ['Food'], membersMsg: '40 members', urgency: 'FLEXIBLE' },
    { name: 'NGO 22', lat: 21.356, lng: 84.020, items: ['Medicines'], membersMsg: '50 people', urgency: 'NEEDED_SOON' },
    { name: 'NGO 23', lat: 21.357, lng: 84.016, items: ['Clothes'], membersMsg: '30 members', urgency: 'FLEXIBLE' },
    { name: 'NGO 24', lat: 21.358, lng: 84.025, items: ['Books'], membersMsg: '20 children', urgency: 'NEEDED_SOON' },
    { name: 'NGO 25', lat: 21.359, lng: 84.017, items: ['Essentials'], membersMsg: '25 people', urgency: 'FLEXIBLE' }
];

async function seed() {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB');

        for (const ngo of ngosData) {
            const email = `${ngo.name.toLowerCase().replace(' ', '')}@example.com`;

            // Upsert User
            const [user] = await User.findOrCreate({
                where: { email },
                defaults: { role: 'NGO', password_hash: 'seed_pass' }
            });

            // Upsert Profile
            await NGOProfile.findOrCreate({
                where: { user_id: user.id },
                defaults: {
                    name: ngo.name,
                    lat: ngo.lat,
                    lng: ngo.lng,
                    service_radius: 5000,
                    urgency_level: ngo.urgency,
                    required_items: ngo.items,
                    member_demographics: { targetDesc: ngo.membersMsg }
                }
            });
        }

        console.log('Successfully seeded 25 NGOs.');
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seed();

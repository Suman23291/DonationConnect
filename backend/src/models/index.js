const User = require('./User');
const NGOProfile = require('./NGOProfile');
const Donation = require('./Donation');
const ThankYouNote = require('./ThankYouNote');

// User <-> NGOProfile (One-to-One)
User.hasOne(NGOProfile, { foreignKey: 'user_id', as: 'ngoProfile' });
NGOProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User (Donor) <-> Donation (One-to-Many)
User.hasMany(Donation, { foreignKey: 'donor_id', as: 'donations' });
Donation.belongsTo(User, { foreignKey: 'donor_id', as: 'donor' });

// User (NGO) <-> Donation (One-to-Many)
User.hasMany(Donation, { foreignKey: 'ngo_id', as: 'receivedDonations' });
Donation.belongsTo(User, { foreignKey: 'ngo_id', as: 'ngo' });

// Donation <-> ThankYouNote (One-to-One)
Donation.hasOne(ThankYouNote, { foreignKey: 'donation_id', as: 'thankYouNote' });
ThankYouNote.belongsTo(Donation, { foreignKey: 'donation_id', as: 'donation' });

module.exports = {
    User,
    NGOProfile,
    Donation,
    ThankYouNote
};

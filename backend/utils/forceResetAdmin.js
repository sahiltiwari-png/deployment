const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config({ path: './.env' });

const forceResetAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB...');

        const email = 'admin@gmail.com';
        const password = 'adminpassword';

        // Delete any existing user with this email
        await User.deleteOne({ email });
        console.log('Deleted existing admin if any.');

        // Create fresh admin
        // We use new User() and .save() to ensure pre-save hook runs
        const admin = new User({
            name: 'Admin User',
            email: email,
            password: password,
            role: 'admin',
            phone: '8888888888',
            address: 'Admin Office'
        });

        await admin.save();
        console.log('Fresh admin created with proper hashing.');

        // Verify immediately
        const verifiedUser = await User.findOne({ email }).select('+password');
        const isMatch = await verifiedUser.matchPassword(password);
        
        console.log('\n--- VERIFICATION RESULT ---');
        console.log(`Email: ${verifiedUser.email}`);
        console.log(`Hashed Password: ${verifiedUser.password}`);
        console.log(`Match with "${password}": ${isMatch}`);
        console.log('---------------------------\n');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

forceResetAdmin();

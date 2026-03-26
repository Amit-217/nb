import mongoose from 'mongoose';
import User from './src/models/userModel.js';
import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

const checkAdmins = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        const users = await User.find({ email: 'admin@niitndt.com' });
        if (users.length > 0) {
          console.log("FOUND_ADMIN::" + users[0].email);
        } else {
          console.log("NOT_FOUND");
        }
        process.exit(0);
    } catch (err) {
        process.exit(1);
    }
};

checkAdmins();

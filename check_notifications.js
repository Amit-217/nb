import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/userModel.js';
import Notification from './src/models/notificationModel.js';

dotenv.config();

const run = async () => {
    try {
        const uri = process.env.MONGO_URI || process.env.MONGO_URL || process.env.MONGODB_URI;
        if (!uri) throw new Error('No Mongo URI found in .env');
        
        await mongoose.connect(uri);
        console.log('Connected to DB');

        const user = await User.findOne({ name: /Amit/i });
        if (!user) {
            console.log('User Amit not found');
            return;
        }
        console.log('Found User:', user.name, 'ID:', user._id);

        const notifications = await Notification.find({ recipientId: user._id });
        console.log('Total notifications for user:', notifications.length);
        
        if (notifications.length > 0) {
            console.log('Last notification:', JSON.stringify(notifications[0], null, 2));
        }

        const allNotifications = await Notification.find({}).limit(5);
        console.log('Sample of all notifications in DB:', JSON.stringify(allNotifications.map(n => ({ 
            recipientId: n.recipientId, 
            type: n.type,
            title: n.title,
            message: n.message
        })), null, 2));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

run();

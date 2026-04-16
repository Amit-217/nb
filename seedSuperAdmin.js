import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import User from './src/models/userModel.js';
import { generateEmpId } from './src/utils/idGenerator.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;
const EMAIL = process.env.SUPER_ADMIN_EMAIL;
const PASSWORD = process.env.SUPER_ADMIN_PASSWORD;

const seedSuperAdmin = async () => {
    if (!MONGO_URI || !EMAIL || !PASSWORD) {
        console.error("❌ Missing required environment variables: MONGO_URI, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD");
        process.exit(1);
    }

    try {
        await mongoose.connect(MONGO_URI);
        console.log("✅ Connected to MongoDB");

        // Check if ANY super admin exists OR if this specific email exists
        let user = await User.findOne({ email: EMAIL.trim().toLowerCase() });

        if (user) {
            console.log("⚠️ Super Admin with this email already exists.");
            // Optionally, update password if it changed in ENV
            const isMatch = await bcrypt.compare(PASSWORD, user.passwordHash);
            if (!isMatch) {
                user.passwordHash = await bcrypt.hash(PASSWORD, 10);
                await user.save();
                console.log("✅ Updated Super Admin password to match .env file.");
            }
        } else {
            console.log("⚙️ Creating new Super Admin...");
            const empId = await generateEmpId();
            const passwordHash = await bcrypt.hash(PASSWORD, 10);
            
            user = await User.create({
                empId,
                name: "System Super Admin",
                mobile: "0000000000",
                email: EMAIL.trim().toLowerCase(),
                passwordHash,
                role: "SUPER_ADMIN",
                isActive: true
            });
            console.log("🚀 Super Admin created successfully!");
            console.log(`Email: ${user.email}`);
            console.log(`EmpID: ${user.empId}`);
        }
    } catch (err) {
        console.error("❌ Error seeding Super Admin:", err);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 Disconnected from MongoDB");
        process.exit(0);
    }
};

seedSuperAdmin();

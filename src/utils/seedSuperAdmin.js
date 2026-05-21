import bcrypt from 'bcrypt';
import User from '../models/userModel.js';
import { generateEmpId } from './idGenerator.js';

export const seedSuperAdminIfNotExists = async () => {
    const EMAIL = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
    const PASSWORD = process.env.SUPER_ADMIN_PASSWORD;

    if (!EMAIL || !PASSWORD) {
        console.warn("⚠️ SUPER_ADMIN_EMAIL or SUPER_ADMIN_PASSWORD not set in .env");
        return;
    }

    try {
        // Check if super admin with this email exists
        let user = await User.findOne({ email: EMAIL });

        if (user) {
            console.log("✅ Super Admin already exists with email:", EMAIL);
            
            // Update password if it changed in ENV
            const isMatch = await bcrypt.compare(PASSWORD, user.passwordHash);
            if (!isMatch) {
                user.passwordHash = await bcrypt.hash(PASSWORD, 10);
                await user.save();
                console.log("✅ Updated Super Admin password");
            }
        } else {
            console.log("⚙️ Creating new Super Admin...");
            const empId = await generateEmpId();
            const passwordHash = await bcrypt.hash(PASSWORD, 10);
            
            user = await User.create({
                empId,
                name: "System Super Admin",
                mobile: "0000000000",
                email: EMAIL,
                passwordHash,
                role: "SUPER_ADMIN",
                isActive: true
            });
            console.log("🚀 Super Admin created successfully!");
            console.log(`   Email: ${user.email}`);
            console.log(`   EmpID: ${user.empId}`);
        }
    } catch (err) {
        console.error("❌ Error seeding Super Admin:", err.message);
        // Don't exit, allow the server to continue
    }
};

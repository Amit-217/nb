import SalaryConfig from '../models/salaryConfigModel.js';
import User from '../models/userModel.js';
import AppError from '../utils/AppError.js';

export const createSalaryConfigService = async (body, adminId) => {
    const { employeeId, monthlySalary, effectiveFrom } = body;
    const effectiveDate = new Date(effectiveFrom);
    effectiveDate.setUTCHours(0, 0, 0, 0);

    // Validate Employee Extra Check
    const employee = await User.findById(employeeId);
    if (!employee) {
        throw new AppError("Employee not found", 404);
    }

    // Deactivate all previous active configs for this employee
    await SalaryConfig.updateMany(
        { employeeId, isActive: true },
        { $set: { isActive: false } }
    );

    // Create new active config
    const newConfig = await SalaryConfig.create({
        employeeId,
        monthlySalary,
        effectiveFrom: effectiveDate,
        isActive: true,
        createdBy: adminId,
    });

    return newConfig;
};

export const getCurrentSalaryConfigService = async (employeeId) => {
    const currentConfig = await SalaryConfig.findOne({
        employeeId,
        isActive: true,
    }).populate('createdBy', 'name empId role');

    if (!currentConfig) {
        throw new AppError("No active salary configuration found for this employee", 404);
    }

    return currentConfig;
};

export const getSalaryHistoryService = async (employeeId) => {
    const history = await SalaryConfig.find({ employeeId })
        .sort({ effectiveFrom: -1 })
        .populate('createdBy', 'name empId role');

    return history;
};

/**
 * Utility function to fetch the applicable salary for a SPECIFIC date in the past.
 * Used for dynamic salary calculations (e.g., month-end payroll).
 */
export const getSalaryForDateService = async (employeeId, targetDate) => {
    const dateObj = new Date(targetDate);

    const applicableConfig = await SalaryConfig.findOne({
        employeeId,
        effectiveFrom: { $lte: dateObj }
    }).sort({ effectiveFrom: -1 });

    return applicableConfig || null;
};

export const getAllSalaryConfigsService = async () => {
    const configs = await SalaryConfig.find({ isActive: true })
        .populate('employeeId', 'name empId email')
        .populate('createdBy', 'name empId role');
    return configs;
};

export const toggleSalaryConfigService = async (configId) => {
    const config = await SalaryConfig.findById(configId);
    if (!config) throw new AppError("Configuration not found", 404);

    config.isActive = !config.isActive;
    await config.save();
    return config;
};

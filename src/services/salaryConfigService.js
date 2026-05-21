import SalaryConfig from '../models/salaryConfigModel.js';
import User from '../models/userModel.js';
import AppError from '../utils/AppError.js';

export const createSalaryConfigService = async (body, adminId) => {
    const { employeeId, monthlySalary, effectiveFrom } = body;
    const effectiveDate = new Date(effectiveFrom);
    // Normalize effective date to the first day of the month (month-level granularity)
    effectiveDate.setUTCDate(1);
    effectiveDate.setUTCHours(0, 0, 0, 0);

    // Validate Employee Extra Check
    const employee = await User.findById(employeeId);
    if (!employee) {
        throw new AppError("Employee not found", 404);
    }

    // Determine whether this config should become active immediately.
    // A config is active for the whole month stated in `effectiveFrom`.
    const now = new Date();
    const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    let newConfig;
    if (effectiveDate <= currentMonthStart) {
        // Activate now: deactivate previous active configs
        await SalaryConfig.updateMany(
            { employeeId, isActive: true },
            { $set: { isActive: false } }
        );

        newConfig = await SalaryConfig.create({
            employeeId,
            monthlySalary,
            effectiveFrom: effectiveDate,
            isActive: true,
            createdBy: adminId,
        });
    } else {
        // Future-dated config: keep it inactive until its month arrives
        newConfig = await SalaryConfig.create({
            employeeId,
            monthlySalary,
            effectiveFrom: effectiveDate,
            isActive: false,
            createdBy: adminId,
        });
    }

    return newConfig;
};

export const getCurrentSalaryConfigService = async (employeeId) => {
    // Return the salary config applicable for the current month.
    const now = new Date();
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const currentConfig = await SalaryConfig.findOne({
        employeeId,
        effectiveFrom: { $lte: monthStart }
    })
        // If multiple configs exist for the same effective month, prefer the latest active + newest.
        .sort({ effectiveFrom: -1, isActive: -1, createdAt: -1 })
        .populate('createdBy', 'name empId role');

    if (!currentConfig) {
        throw new AppError("No applicable salary configuration found for this employee in the current month", 404);
    }

    return currentConfig;
};

export const getSalaryHistoryService = async (employeeId) => {
    const history = await SalaryConfig.find({ employeeId })
        .sort({ effectiveFrom: -1 })
        .populate('createdBy', 'name empId role');

    return history;
};

export const getFutureSalaryConfigsService = async (employeeId) => {
    const now = new Date();
    const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const futureConfigs = await SalaryConfig.find({
        employeeId,
        effectiveFrom: { $gt: currentMonthStart },
    })
        .sort({ effectiveFrom: 1 })
        .populate('createdBy', 'name empId role');

    return futureConfigs;
};

export const getSalaryConfigOverviewService = async (employeeId) => {
    const now = new Date();
    const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const activeConfig = await SalaryConfig.findOne({
        employeeId,
        effectiveFrom: { $lte: currentMonthStart },
    })
        // If multiple configs exist for the same effective month, prefer the latest active + newest.
        .sort({ effectiveFrom: -1, isActive: -1, createdAt: -1 })
        .populate('createdBy', 'name empId role');

    const futureConfigs = await SalaryConfig.find({
        employeeId,
        effectiveFrom: { $gt: currentMonthStart },
    })
        .sort({ effectiveFrom: 1 })
        .populate('createdBy', 'name empId role');

    return { activeConfig, futureConfigs };
};

/**
 * Utility function to fetch the applicable salary for a SPECIFIC date in the past.
 * Used for dynamic salary calculations (e.g., month-end payroll).
 */
export const getSalaryForDateService = async (employeeId, targetDate) => {
    const dateObj = new Date(targetDate);
    // Normalize to month start to ensure month-level matching
    const monthStart = new Date(Date.UTC(dateObj.getUTCFullYear(), dateObj.getUTCMonth(), 1));

    // Payroll and preview logic use month-based lookup only.
    // `isActive` is used only for the current live config view, while month-based salary
    // calculation is based on the most recent config with effectiveFrom <= monthStart.
    const applicableConfig = await SalaryConfig.findOne({
        employeeId,
        effectiveFrom: { $lte: monthStart }
    }).sort({ effectiveFrom: -1, createdAt: -1 });

    return applicableConfig || null;
};

export const getAllSalaryConfigsService = async () => {
    // Payroll "Config" table should show ONE row per employee (current applicable config),
    // while full salary history remains available via `/history/:employeeId`.
    const now = new Date();
    const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const configs = await SalaryConfig.find()
        .sort({ employeeId: 1, effectiveFrom: -1, createdAt: -1 })
        .populate('employeeId', 'name empId email department')
        .populate('createdBy', 'name empId role');

    const selectedByEmployee = new Map();
    const nearestFutureByEmployee = new Map();

    for (const config of configs) {
        const employeeKey = String(config.employeeId?._id || config.employeeId);

        // If we already found an applicable (current/past) config for this employee, skip.
        if (selectedByEmployee.has(employeeKey)) continue;

        const effectiveFrom = config.effectiveFrom ? new Date(config.effectiveFrom) : null;
        if (effectiveFrom && effectiveFrom.getTime() <= currentMonthStart.getTime()) {
            selectedByEmployee.set(employeeKey, config);
            continue;
        }

        // Keep a fallback for employees who have only future configs.
        // We prefer the nearest future config (smallest effectiveFrom > currentMonthStart).
        if (effectiveFrom && effectiveFrom.getTime() > currentMonthStart.getTime()) {
            const existing = nearestFutureByEmployee.get(employeeKey);
            if (!existing) {
                nearestFutureByEmployee.set(employeeKey, config);
            } else {
                const existingEffective = existing.effectiveFrom ? new Date(existing.effectiveFrom) : null;
                if (existingEffective && effectiveFrom.getTime() < existingEffective.getTime()) {
                    nearestFutureByEmployee.set(employeeKey, config);
                }
            }
        }
    }

    // Fill in employees that had no current/past config with the nearest future config (if any).
    for (const [employeeKey, futureConfig] of nearestFutureByEmployee.entries()) {
        if (!selectedByEmployee.has(employeeKey)) {
            selectedByEmployee.set(employeeKey, futureConfig);
        }
    }

    // Stable ordering for UI: latest effective month first
    return Array.from(selectedByEmployee.values()).sort((a, b) => {
        const aTime = a?.effectiveFrom ? new Date(a.effectiveFrom).getTime() : 0;
        const bTime = b?.effectiveFrom ? new Date(b.effectiveFrom).getTime() : 0;
        return bTime - aTime;
    });
};

export const toggleSalaryConfigService = async (configId) => {
    const config = await SalaryConfig.findById(configId);
    if (!config) throw new AppError("Configuration not found", 404);

    config.isActive = !config.isActive;
    await config.save();
    return config;
};

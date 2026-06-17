import cron from 'node-cron';
import Batch from '../models/batchModel.js';
import { cascadeBatchCompletion } from '../utils/batchCascade.js';

/**
 * Auto-updates all batch statuses based on today's date:
 *   today < startDate              → "Upcoming"
 *   startDate <= today <= endDate  → "Running"
 *   today > endDate                → "Completed" + cascade
 */
export const runBatchCompletion = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const batches = await Batch.find({ isDeleted: false, status: { $ne: 'Completed' } });

    let completedCount = 0;
    let runningCount = 0;
    let upcomingCount = 0;

    for (const batch of batches) {
        const start = batch.startDate ? new Date(batch.startDate) : null;
        const end = batch.endDate ? new Date(batch.endDate) : null;

        if (end && today > end) {
            // Past end date → Completed + cascade
            if (batch.status !== 'Completed') {
                batch.status = 'Completed';
                batch.isActive = false;
                await batch.save();
                await cascadeBatchCompletion(batch._id);
                completedCount++;
            }
        } else if (start && today >= start) {
            // Started but not ended → Running
            if (batch.status !== 'Running') {
                batch.status = 'Running';
                await batch.save();
                runningCount++;
            }
        } else if (start && today < start) {
            // Not started yet → Upcoming
            if (batch.status !== 'Upcoming') {
                batch.status = 'Upcoming';
                await batch.save();
                upcomingCount++;
            }
        }
    }

    if (completedCount) console.log(`[AutoStatusUpdater] Completed ${completedCount} batch(es).`);
    if (runningCount)   console.log(`[AutoStatusUpdater] Marked ${runningCount} batch(es) as Running.`);
    if (upcomingCount)  console.log(`[AutoStatusUpdater] Marked ${upcomingCount} batch(es) as Upcoming.`);
};

/**
 * Starts the daily cron job at midnight to auto-update all batch statuses.
 */
export const startAutoStatusUpdater = () => {
    // Runs every day at midnight: "0 0 * * *"
    cron.schedule('0 0 * * *', async () => {
        console.log('[AutoStatusUpdater] Running daily batch status check...');
        try {
            await runBatchCompletion();
        } catch (err) {
            console.error('[AutoStatusUpdater] Error:', err.message);
        }
    });

    console.log('[AutoStatusUpdater] Scheduled daily batch status check at midnight.');
};

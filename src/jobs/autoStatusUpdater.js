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

    const toComplete = [];
    const toRunningIds = [];
    const toUpcomingIds = [];

    for (const batch of batches) {
        const start = batch.startDate ? new Date(batch.startDate) : null;
        const end = batch.endDate ? new Date(batch.endDate) : null;

        if (end && today > end) {
            if (batch.status !== 'Completed') {
                toComplete.push(batch);
            }
        } else if (start && today >= start) {
            if (batch.status !== 'Running') {
                toRunningIds.push(batch._id);
            }
        } else if (start && today < start) {
            if (batch.status !== 'Upcoming') {
                toUpcomingIds.push(batch._id);
            }
        }
    }

    // Bulk update Running and Upcoming
    if (toRunningIds.length > 0) {
        await Batch.updateMany(
            { _id: { $in: toRunningIds } },
            { $set: { status: 'Running' } }
        );
    }

    if (toUpcomingIds.length > 0) {
        await Batch.updateMany(
            { _id: { $in: toUpcomingIds } },
            { $set: { status: 'Upcoming' } }
        );
    }

    // Process batches that need to be completed (with cascade)
    let completedCount = 0;
    for (const batch of toComplete) {
        batch.status = 'Completed';
        batch.isActive = false;
        await batch.save();
        await cascadeBatchCompletion(batch._id);
        completedCount++;
    }

    if (completedCount) console.log(`[AutoStatusUpdater] Completed ${completedCount} batch(es).`);
    if (toRunningIds.length) console.log(`[AutoStatusUpdater] Marked ${toRunningIds.length} batch(es) as Running.`);
    if (toUpcomingIds.length) console.log(`[AutoStatusUpdater] Marked ${toUpcomingIds.length} batch(es) as Upcoming.`);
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

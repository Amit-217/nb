import catchAsync from '../utils/catchAsync.js';
import * as notificationService from '../services/notificationService.js';

export const getMyNotifications = catchAsync(async (req, res) => {
    const unreadOnly = req.query.unread === 'true' || req.query.unread === '1';
    const limit = req.query.limit || 20;

    const notifications = await notificationService.getMyNotificationsService(req.user, {
        unreadOnly,
        limit,
    });

    res.status(200).json({
        success: true,
        message: 'Notifications fetched successfully',
        data: notifications,
    });
});

export const markNotificationRead = catchAsync(async (req, res) => {
    const notification = await notificationService.markNotificationReadService(req.params.id, req.user);

    res.status(200).json({
        success: true,
        message: 'Notification marked as read',
        data: notification,
    });
});

export const markAllNotificationsRead = catchAsync(async (req, res) => {
    await notificationService.markAllNotificationsReadService(req.user);

    res.status(200).json({
        success: true,
        message: 'All notifications marked as read',
        data: null,
    });
});

import { FastifyRequest, FastifyReply } from 'fastify';
import { Notification } from '../models/Notification.js';

export const getNotifications = async (request: FastifyRequest, reply: FastifyReply) => {
  const user = (request as any).user;
  const notifications = await Notification.find({ user: user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return reply.send(notifications);
};

export const markAsRead = async (request: FastifyRequest, reply: FastifyReply) => {
  const { id } = request.params as { id: string };
  const user = (request as any).user;

  const notification = await Notification.findOneAndUpdate(
    { _id: id, user: user.id },
    { isRead: true },
    { new: true }
  ).lean();

  return reply.send(notification);
};

export const createNotification = async (request: FastifyRequest, reply: FastifyReply) => {
  const { title, message, type, audience } = request.body as any;
  const { User } = await import('../models/User.js');
  
  let targetFilter: any = {};
  if (audience === 'STUDENTS') {
    targetFilter = { role: 'STUDENT' };
  } else if (audience === 'STAFF') {
    targetFilter = { role: 'STAFF' };
  }

  const targetUsers = await User.find(targetFilter).select('_id').lean();

  const notifications = targetUsers.map(u => ({
    user: u._id,
    content: `**${title}**\n${message}`,
    type: type || 'EVENT',
    isRead: false
  }));

  if (notifications.length > 0) {
    await Notification.insertMany(notifications);
  }

  return reply.send({ success: true, sentTo: notifications.length });
};

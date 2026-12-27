import { FastifyRequest, FastifyReply } from 'fastify';
import { Leave } from '../models/Leave.js';
import { Notification } from '../models/Notification.js';
import { globalIo } from '../sockets/index.js';
import { sendPushNotification } from '../utils/push.js';
import { User } from '../models/User.js';

export const getLeaves = async (request: FastifyRequest, reply: FastifyReply) => {
  const user = (request as any).user;
  let filter = {};

  if (user.role !== 'HOD') {
    filter = { staff: user.id };
  } // HOD sees all

  const leaves = await Leave.find(filter).populate('staff', 'name').sort({ createdAt: -1 }).lean();
  return reply.send(leaves);
};

export const createLeave = async (request: FastifyRequest, reply: FastifyReply) => {
  const { date, reason, proofImage } = request.body as any;
  const user = (request as any).user;

  const leave = new Leave({ staff: user.id, date, reason, proofImage });
  await leave.save();

  const [hods, sender] = await Promise.all([
    User.find({ role: 'HOD' }).select('_id').lean(),
    User.findById(user.id).select('name').lean()
  ]);

  if (hods.length > 0) {
    const notifications = hods.map(hod => ({
      user: hod._id,
      type: 'leave_request',
      content: `New leave request from Staff`,
      relatedId: leave._id
    }));
    await Notification.insertMany(notifications);

    if (globalIo) {
      globalIo.to(`role:hod`).emit('new_notification', notifications[0]);
    }

    Promise.all(hods.map(hod =>
      sendPushNotification(hod._id.toString(), {
        title: 'New Leave Request',
        body: `${sender?.name || 'Staff'} has requested a leave`,
        url: '/leaves'
      }).catch(() => {})
    )).catch(() => {});
  }

  return reply.code(201).send(leave);
};

export const updateLeave = async (request: FastifyRequest, reply: FastifyReply) => {
  const { id } = request.params as { id: string };
  const { status } = request.body as any;

  const leave = await Leave.findByIdAndUpdate(id, { status }, { new: true });
  if (!leave) return reply.code(404).send({ error: 'Leave not found' });

  // Notify staff safely without blocking reply
  if (leave.staff) {
    try {
      const staffId = (leave.staff as any)._id || leave.staff;
      const notification = await Notification.create({
        user: staffId,
        type: 'leave_status',
        content: `Your leave request has been ${status}`,
        relatedId: leave._id
      });

      if (globalIo) {
        globalIo.to(`user:${staffId}`).emit('new_notification', notification);
        globalIo.to('role:hod').emit('new_notification', notification);
      }

      sendPushNotification(staffId.toString(), {
        title: 'Leave Request Update',
        body: `Your leave request for ${new Date(leave.date).toLocaleDateString()} has been ${status}`,
        url: '/leaves'
      }).catch(() => {});
    } catch (err) {
      console.error('Failed to send leave notification:', err);
    }
  }

  return reply.send(leave);
};

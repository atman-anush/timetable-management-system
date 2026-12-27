import { FastifyRequest, FastifyReply } from 'fastify';
import { verifyPassword } from '../utils/password.js';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import mongoose from 'mongoose';

export const login = async (request: FastifyRequest, reply: FastifyReply) => {
  const { username, email, password } = request.body as any;

  if (!password || (!username && !email)) {
    return reply.code(400).send({ message: 'Username/Email and password are required' });
  }

  // Fast-fail if MongoDB is not connected instead of buffering and timing out for 10s
  if (mongoose.connection.readyState !== 1) {
    return reply.code(503).send({
      message: 'Database is offline: MongoDB Atlas authentication failed. Please update your Atlas password or whitelist your IP (0.0.0.0/0) in backend/.env'
    });
  }

  const queryConditions: any[] = [];
  let userIdentifier = '';
  if (username) {
    userIdentifier = username.trim().toLowerCase();
    queryConditions.push({ username: userIdentifier });
  }
  if (email) {
    userIdentifier = email.trim().toLowerCase();
    queryConditions.push({ email: userIdentifier });
  }

  try {
    let user = await User.findOne({ $or: queryConditions });

    // On-the-fly student creation if it matches pattern (e.g., 111925cw01001)
    if (!user && userIdentifier.length >= 10 && userIdentifier.startsWith('1119')) {
      const passwordMatch = password === userIdentifier.slice(-4);
      if (passwordMatch) {
        const { hashPassword } = await import('../utils/password.js');
        const hashedPassword = await hashPassword(password);
        user = await User.create({
          username: userIdentifier,
          email: `${userIdentifier}@student.college.edu`,
          name: `Student ${userIdentifier.toUpperCase()}`,
          password: hashedPassword,
          role: 'STUDENT',
        });
      }
    }

    if (!user) {
      return reply.code(401).send({ message: 'Invalid username or password' });
    }

    const isValid = await verifyPassword(user.password, password);
    if (!isValid) {
      return reply.code(401).send({ message: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' }
    );

    return reply.send({
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        role: user.role
      }
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return reply.code(500).send({
      message: `Database error: ${err.message || 'Failed to query database'}`
    });
  }
};

export const getMe = async (request: FastifyRequest, reply: FastifyReply) => {
  const reqUser = (request as any).user;

  if (mongoose.connection.readyState !== 1) {
    return reply.code(503).send({ message: 'Database disconnected' });
  }

  try {
    const user = await User.findById(reqUser.id).select('-password').lean();
    if (!user) {
      return reply.code(404).send({ message: 'User not found' });
    }
    return reply.send({ 
      user: {
        id: (user as any)._id,
        name: (user as any).name,
        username: (user as any).username,
        role: (user as any).role
      } 
    });
  } catch (err: any) {
    return reply.code(500).send({ message: err.message || 'Database error' });
  }
};

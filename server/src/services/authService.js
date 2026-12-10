const User = require('../models/User');
const crypto = require('crypto');
const { sendVerificationEmail } = require('./emailService');
const config = require('../config');

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  emailVerified: user.emailVerified !== false,
  createdAt: user.createdAt,
});

class AuthService {
  async sendAccountVerification(user) {
    const rawToken = user.generateEmailVerificationToken();
    await user.save();

    const verificationUrl = `${config.clientURL}/verify-email?token=${rawToken}`;
    return sendVerificationEmail({
      email: user.email,
      name: user.name,
      verificationUrl,
    });
  }
  /**
   * Register a new user
   */
  async register({ name, email, password, role }) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const error = new Error('A user with that email already exists');
      error.statusCode = 400;
      throw error;
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user',
      emailVerified: true,
    });

    const token = user.getSignedJwtToken();

    return {
      user: serializeUser(user),
      token,
    };
  }

  /**
   * Login user with email and password
   */
  async login({ email, password }) {
    if (!email || !password) {
      const error = new Error('Please provide an email and password');
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    const token = user.getSignedJwtToken();

    return {
      user: serializeUser(user),
      token,
    };
  }

  /**
   * Get current logged-in user
   */
  async getMe(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    return serializeUser(user);
  }

  async verifyEmail(rawToken) {
    if (!rawToken) {
      const error = new Error('Verification token is required');
      error.statusCode = 400;
      throw error;
    }

    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpiresAt: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpiresAt');

    if (!user) {
      const error = new Error('Verification link is invalid or has expired');
      error.statusCode = 400;
      throw error;
    }

    user.emailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpiresAt = null;
    await user.save();

    return {
      user: serializeUser(user),
      token: user.getSignedJwtToken(),
    };
  }

  async resendVerificationEmail(email) {
    const user = await User.findOne({ email });
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    if (user.emailVerified !== false) {
      const error = new Error('Email address is already verified');
      error.statusCode = 400;
      throw error;
    }

    await this.sendAccountVerification(user);
    return { email: user.email };
  }

  async updateProfile({ userId, name, email, password }) {
    const user = await User.findById(userId).select('+emailVerificationToken +emailVerificationExpiresAt');
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    if (name?.trim()) {
      user.name = name.trim();
    }

    if (email && email.toLowerCase().trim() !== user.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase().trim(), _id: { $ne: userId } });
      if (existingUser) {
        const error = new Error('That email address is already in use');
        error.statusCode = 400;
        throw error;
      }
      user.email = email.toLowerCase().trim();
      user.emailVerified = true;
    }

    if (password) {
      user.password = password;
    }

    await user.save();

    return {
      user: serializeUser(user),
      verificationRequired: false,
    };
  }

  async updateUserRole({ targetUserId, role, actorUserId }) {
    const user = await User.findById(targetUserId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    if (user._id.toString() === actorUserId.toString() && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        const error = new Error('You cannot remove the last admin account');
        error.statusCode = 400;
        throw error;
      }
    }

    user.role = role;
    await user.save();

    return serializeUser(user);
  }

  async deleteUser({ targetUserId, actorUserId }) {
    const user = await User.findById(targetUserId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    if (user._id.toString() === actorUserId.toString()) {
      const error = new Error('You cannot delete the account currently in use');
      error.statusCode = 400;
      throw error;
    }

    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        const error = new Error('You cannot delete the last admin account');
        error.statusCode = 400;
        throw error;
      }
    }

    await User.findByIdAndDelete(targetUserId);
    return { id: targetUserId };
  }
}

module.exports = new AuthService();

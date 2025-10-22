const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const qrcode = require('qrcode');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const Event = require('../models/Event');
const Attendee = require('../models/Attendee');

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';

const Ticket = require('../models/Ticket');

const resolvers = {
  Query: {
    me: async (_, __, { user }) => user || null,
    users: async () => User.find().select('-password'),
    events: async () => Event.find().populate('organizer'),
    event: async (_, { id }) => Event.findById(id).populate('organizer'),
    attendees: async (_, { eventId }) => Attendee.find({ event: eventId }).populate('user').populate('event'),
    myTickets: async (_, __, { user }) => {
      if (!user) throw new Error('Authentication required');
      return Ticket.find({ user: user.id })
        .populate('event')
        .populate('user')
        .sort('-createdAt');
    },
    eventTickets: async (_, { eventId }, { user }) => {
      if (!user) throw new Error('Authentication required');
      const event = await Event.findById(eventId);
      if (!event) throw new Error('Event not found');
      // Only organizer or admin can see all tickets
      if (user.role !== 'ADMIN' && event.organizer.toString() !== user.id) {
        throw new Error('Not authorized');
      }
      return Ticket.find({ event: eventId })
        .populate('event')
        .populate('user')
        .sort('-createdAt');
    }
  },

  Mutation: {
    signup: async (_, { name, email, password }) => {
      console.log('Signup attempt:', { name, email });
      try {
        const existing = await User.findOne({ email });
        if (existing) {
          console.log('Signup failed: Email already exists', { email });
          throw new Error('Email already in use');
        }
        
        const hashed = await bcrypt.hash(password, 10);
        console.log('Password hashed successfully');
        
        const user = await User.create({ name, email, password: hashed });
        console.log('User created successfully:', { userId: user.id, name: user.name });
        
        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
        console.log('JWT token generated');
        
        return { token, user };
      } catch (error) {
        console.error('Signup error:', {
          message: error.message,
          stack: error.stack,
          code: error.code
        });
        throw error;
      }
    },

    login: async (_, { email, password }) => {
      const user = await User.findOne({ email });
      if (!user) throw new Error('Invalid credentials');
      const ok = await bcrypt.compare(password, user.password);
      if (!ok) throw new Error('Invalid credentials');
      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
      return { token, user };
    },

    createEvent: async (_, { input }, { user }) => {
      if (!user) throw new Error('Authentication required');
      const event = await Event.create({ ...input, organizer: user.id });
      return event.populate('organizer');
    },

    registerForEvent: async (_, { input }, { user }) => {
      const { eventId, name, email } = input;
      const event = await Event.findById(eventId);
      if (!event) throw new Error('Event not found');
      // optional: check capacity
      if (event.capacity && event.attendeesCount >= event.capacity) {
        throw new Error('Event is full');
      }

      // create attendee
      const attendeeData = {
        event: event.id,
        user: user ? user.id : undefined,
        name: name || (user ? user.name : undefined),
        email: email || (user ? user.email : undefined),
      };
      const attendee = await Attendee.create(attendeeData);

      // generate QR code containing a minimal payload (attendee id and event id)
      const payload = JSON.stringify({ attendeeId: attendee.id, eventId: event.id });
      const qrDataUrl = await qrcode.toDataURL(payload);
      attendee.qrCode = qrDataUrl;
      await attendee.save();

      // increment attendees count
      event.attendeesCount = (event.attendeesCount || 0) + 1;
      await event.save();

      // Send confirmation email with QR code image attachment
      if (attendee.email) {
        try {
          // Extract base64 from data URL
          const matches = qrDataUrl.match(/^data:image\/png;base64,(.+)$/);
          const qrBase64 = matches ? matches[1] : null;

          // Configure transporter (use env vars for real deployment)
          const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.example.com',
            port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
            secure: false,
            auth: {
              user: process.env.SMTP_USER || 'user@example.com',
              pass: process.env.SMTP_PASS || 'password',
            },
          });

          await transporter.sendMail({
            from: process.env.MAIL_FROM || 'noreply@example.com',
            to: attendee.email,
            subject: `Registration Confirmation for ${event.title}`,
            text: `Hello ${attendee.name || ''},\n\nThank you for registering for ${event.title}. Attached is your QR code for event check-in.`,
            attachments: qrBase64 ? [{
              filename: 'qrcode.png',
              content: qrBase64,
              encoding: 'base64',
              contentType: 'image/png',
            }] : [],
            html: `<p>Hello ${attendee.name || ''},</p>
              <p>Thank you for registering for <b>${event.title}</b>.</p>
              <p>Attached is your QR code for event check-in.</p>
              <img src="cid:qrcode" alt="QR Code" /><br />`,
          });
        } catch (err) {
          // Log but don't fail registration
          console.error('Failed to send confirmation email:', err);
        }
      }

      return attendee.populate('user').populate('event');
    },

    checkIn: async (_, { attendeeId }, { user }) => {
      // only organizer or admin can check in
      const attendee = await Attendee.findById(attendeeId).populate('event');
      if (!attendee) throw new Error('Attendee not found');
      const event = attendee.event;
      const organizerId = event.organizer.toString();
      if (!user) throw new Error('Authentication required');
      if (user.role !== 'ADMIN' && user.id !== organizerId) {
        throw new Error('Not authorized');
      }
      attendee.checkedIn = true;
      await attendee.save();
      return attendee.populate('user').populate('event');
    },

    purchaseTicket: async (_, { eventId }, { user }) => {
      if (!user) throw new Error('Authentication required');

      const event = await Event.findById(eventId);
      if (!event) throw new Error('Event not found');

      // Check if user already has a ticket for this event
      const existingTicket = await Ticket.findOne({ 
        event: eventId, 
        user: user.id,
        status: 'VALID'
      });
      
      if (existingTicket) {
        throw new Error('You already have a valid ticket for this event');
      }

      // Check event capacity
      const ticketCount = await Ticket.countDocuments({ 
        event: eventId, 
        status: 'VALID'
      });

      if (event.capacity && ticketCount >= event.capacity) {
        throw new Error('Event is sold out');
      }

      // Create ticket
      const ticket = await Ticket.create({
        event: eventId,
        user: user.id
      });

      // Generate QR Code for the ticket
      const qrPayload = JSON.stringify({
        ticketId: ticket.id,
        ticketNumber: ticket.ticketNumber,
        eventId: event.id
      });
      
      const qrCode = await qrcode.toDataURL(qrPayload);

      // Send confirmation email
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.example.com',
          port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
          secure: false,
          auth: {
            user: process.env.SMTP_USER || 'user@example.com',
            pass: process.env.SMTP_PASS || 'password',
          },
        });

        await transporter.sendMail({
          from: process.env.MAIL_FROM || 'noreply@evently.com',
          to: user.email,
          subject: `Ticket Confirmation - ${event.title}`,
          html: `
            <h2>Your Ticket for ${event.title}</h2>
            <p>Ticket Number: ${ticket.ticketNumber}</p>
            <p>Event Details:</p>
            <ul>
              <li>Date: ${new Date(event.start).toLocaleDateString()}</li>
              <li>Time: ${new Date(event.start).toLocaleTimeString()}</li>
              <li>Location: ${event.location}</li>
            </ul>
            <p>Please present this QR code at the event:</p>
            <img src="${qrCode}" alt="Ticket QR Code" />
          `,
        });
      } catch (err) {
        console.error('Failed to send ticket confirmation email:', err);
      }

      return {
        ticket: await ticket.populate(['event', 'user']),
        success: true,
        message: 'Ticket purchased successfully'
      };
    },

    cancelTicket: async (_, { ticketId }, { user }) => {
      if (!user) throw new Error('Authentication required');

      const ticket = await Ticket.findById(ticketId).populate('event');
      if (!ticket) throw new Error('Ticket not found');

      // Only ticket owner or event organizer can cancel
      const event = await Event.findById(ticket.event.id);
      if (ticket.user.toString() !== user.id && 
          event.organizer.toString() !== user.id && 
          user.role !== 'ADMIN') {
        throw new Error('Not authorized to cancel this ticket');
      }

      // Check if ticket is already used or cancelled
      if (ticket.status !== 'VALID') {
        throw new Error('Ticket is no longer valid');
      }

      ticket.status = 'CANCELLED';
      await ticket.save();

      // Send cancellation email
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.example.com',
          port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
          secure: false,
          auth: {
            user: process.env.SMTP_USER || 'user@example.com',
            pass: process.env.SMTP_PASS || 'password',
          },
        });

        await transporter.sendMail({
          from: process.env.MAIL_FROM || 'noreply@evently.com',
          to: user.email,
          subject: `Ticket Cancelled - ${event.title}`,
          html: `
            <h2>Ticket Cancellation Confirmation</h2>
            <p>Your ticket (${ticket.ticketNumber}) for ${event.title} has been cancelled.</p>
          `,
        });
      } catch (err) {
        console.error('Failed to send cancellation email:', err);
      }

      return {
        ticket: await ticket.populate(['event', 'user']),
        success: true,
        message: 'Ticket cancelled successfully'
      };
    }
  }
};

module.exports = resolvers;

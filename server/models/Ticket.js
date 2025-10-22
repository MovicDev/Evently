const mongoose = require('mongoose');
const { Schema } = mongoose;

const ticketSchema = new Schema({
  event: { 
    type: Schema.Types.ObjectId, 
    ref: 'Event', 
    required: true 
  },
  user: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  purchaseDate: { 
    type: Date, 
    default: Date.now 
  },
  status: { 
    type: String, 
    enum: ['VALID', 'USED', 'CANCELLED'], 
    default: 'VALID' 
  },
  ticketNumber: { 
    type: String, 
    required: true,
    unique: true 
  }
}, { timestamps: true });

// Generate unique ticket number before saving
ticketSchema.pre('save', async function(next) {
  if (!this.ticketNumber) {
    // Format: EVT-{eventId last 4}-{random 6 digits}-{userId last 4}
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    this.ticketNumber = `EVT-${this.event.toString().slice(-4)}-${random}-${this.user.toString().slice(-4)}`;
  }
  next();
});

module.exports = mongoose.model('Ticket', ticketSchema);
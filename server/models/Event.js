const mongoose = require('mongoose');
const { Schema } = mongoose;

const eventSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  location: { type: String },
  start: { type: Date, required: true },
  end: { type: Date },
  capacity: { type: Number, default: 0 },
  organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  attendeesCount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);

const mongoose = require('mongoose');
const { Schema } = mongoose;

const attendeeSchema = new Schema({
  event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  name: { type: String },
  email: { type: String },
  qrCode: { type: String }, // store data URL or filename
  checkedIn: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Attendee', attendeeSchema);

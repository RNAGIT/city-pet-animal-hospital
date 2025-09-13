import mongoose from 'mongoose';

const AppointmentSchema = new mongoose.Schema({
  petName: {
    type: String,
    required: true,
  },
  serviceType: {
    type: String,
    required: true,
    enum: ['checkup', 'vaccination', 'grooming', 'dental', 'surgery', 'emergency']
  },
  date: {
    type: Date,
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
  notes: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    default: 'pending',
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'rejected']
  },
  ownerId: {
    type: String,
    required: true,
  },
  ownerName: {
    type: String,
    required: true,
  },
  ownerEmail: {
    type: String,
    required: true,
  },
  // Add these optional fields for admin use
  veterinarian: {
    type: String,
    default: '',
  },
  room: {
    type: String,
    default: '',
  },
  duration: {
    type: Number,
    default: 30, // default 30 minutes
  }
}, {
  timestamps: true,
});

// Check if the model already exists to prevent OverwriteModelError
export default mongoose.models.Appointment || mongoose.model('Appointment', AppointmentSchema);
import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  initials: {
    type: String,
  },
}, {
  timestamps: true,
});

// Generate initials before saving
ReviewSchema.pre('save', function(next) {
  if (this.name && !this.initials) {
    this.initials = this.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
  next();
});

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema);
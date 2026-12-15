import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    skillId: { type: String, required: true },
    skillTitle: { type: String, required: true },
    mentorId: { type: String, required: true, index: true },
    mentorName: { type: String, required: true },
    learnerId: { type: String, required: true, index: true },
    learnerName: { type: String, required: true },
    slotId: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    credits: { type: Number, required: true, min: 1, max: 5 },
    status: { type: String, enum: ['Booked', 'Completed', 'Cancelled'], default: 'Booked' },
    rated: { type: Boolean, default: false },
    ratingScore: { type: Number },
    earnedCredited: { type: Boolean, default: false },
    refundAmount: { type: Number },
    createdAt: { type: String, required: true },
    completedAt: { type: String },
    cancelledAt: { type: String },
  },
  { timestamps: true }
);

export const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    isBooked: { type: Boolean, default: false },
    bookingId: { type: String, default: null },
  },
  { _id: false }
);

const ratingSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    bookingId: { type: String, required: true },
    learnerId: { type: String, required: true },
    learnerName: { type: String, required: true },
    score: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '' },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

const skillOfferSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    mentorId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
    durationMinutes: { type: Number, enum: [30, 45, 60, 90], required: true },
    creditCost: { type: Number, required: true, min: 1, max: 5 },
    ratings: [ratingSchema],
    slots: [slotSchema],
  },
  { timestamps: true }
);

export const SkillOffer =
  mongoose.models.SkillOffer || mongoose.model('SkillOffer', skillOfferSchema);

import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    memberId: { type: String, required: true, index: true },
    type: {
      type: String,
      enum: ['Initial Grant', 'Booking Spend', 'Cancellation Refund', 'Session Earning'],
      required: true,
    },
    amount: { type: Number, required: true },
    bookingId: { type: String, default: null },
    description: { type: String, required: true },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export const Transaction =
  mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);

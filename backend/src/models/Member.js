import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    initials: { type: String, required: true },
    department: { type: String, required: true },
    bio: { type: String, default: '' },
    skillsSummary: [{ type: String }],
    avatarColor: { type: String, default: 'from-indigo-600 to-purple-600' },
    credits: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export const Member = mongoose.models.Member || mongoose.model('Member', memberSchema);

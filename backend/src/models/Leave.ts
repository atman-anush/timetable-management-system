import mongoose from 'mongoose';

const leaveSchema = new mongoose.Schema(
  {
    staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    reason: { type: String, required: true },
    proofImage: { type: String },
    status: { type: String, enum: ['Pending', 'Approved', 'Declined', 'Rejected'], default: 'Pending' },
  },
  { timestamps: true }
);

leaveSchema.index({ staff: 1, status: 1 });
leaveSchema.index({ createdAt: -1 });

export const Leave = mongoose.model('Leave', leaveSchema);

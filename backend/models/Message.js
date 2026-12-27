import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  sender: { type: String, select: false } // Hashed address, only used to limit repeated messages
}, { timestamps: true });

messageSchema.index({ createdAt: -1 });

export default mongoose.model('Message', messageSchema);

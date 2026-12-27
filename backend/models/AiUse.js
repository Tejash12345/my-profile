import mongoose from 'mongoose';

// One document per question sent to the AI, for the limits, and a useful answer, so a repeated question is
// answered without asking again. Questions themselves are not stored. MongoDB removes each one after a day.
const aiUseSchema = new mongoose.Schema({
  visitor: { type: String, required: true, index: true },
  key: { type: String, required: true, index: true }, // Hash of the question and the facts it was answered from
  result: { type: Object },
  createdAt: { type: Date, default: Date.now, expires: 24 * 60 * 60 }
});

export default mongoose.model('AiUse', aiUseSchema);

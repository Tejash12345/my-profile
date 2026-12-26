import mongoose from 'mongoose';

// Uploaded files live in MongoDB because the server's disk is not persistent.
const uploadSchema = new mongoose.Schema({
  filename: { type: String, required: true, unique: true },
  kind: { type: String, enum: ['photo', 'project-image', 'resume', 'resume-image'], required: true },
  contentType: { type: String, required: true },
  data: { type: Buffer, required: true }
}, { timestamps: true });

export default mongoose.model('Upload', uploadSchema);

import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  kind: { type: String }, // What it is for, in a word or two
  technologies: [String],
  highlights: [String],
  github: { type: String },
  demo: { type: String },
  image: { type: String },
  imageUrl: { type: String },
  images: [String],
  imageData: Buffer,
  imageType: String
}, { timestamps: true });

export default mongoose.model('Project', projectSchema); 
import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['single', 'multi', 'ats'],
    required: true,
  },
  jobTitle: {
    type: String,
    default: '',
  },
  jobDescription: {
    type: String,
    required: true,
  },
  resumes: [{
    fileName: String,
    text: String,
    score: Number,
    matchedKeywords: [String],
    missingKeywords: [String],
    suggestions: [String],
    categoryScores: {
      skills: { type: Number, default: 0 },
      experience: { type: Number, default: 0 },
      education: { type: Number, default: 0 },
      formatting: { type: Number, default: 0 },
      relevance: { type: Number, default: 0 },
    },
  }],
}, { timestamps: true });

export default mongoose.model('Analysis', analysisSchema);

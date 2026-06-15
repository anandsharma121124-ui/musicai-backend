import mongoose from 'mongoose';

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Song title is required'],
      trim: true,
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Artist',
      required: true,
    },
    album: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Album',
    },
    genre: [String],
    duration: {
      type: Number, // in seconds
      required: true,
    },
    audioUrl: {
      type: String,
      required: true,
    },
    coverUrl: {
      type: String,
      default: 'https://via.placeholder.com/300?text=Song',
    },
    lyrics: String,
    playCount: {
      type: Number,
      default: 0,
    },
    likedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    releaseDate: Date,
    isExplicit: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for better search performance
songSchema.index({ title: 'text', genre: 'text' });

const Song = mongoose.model('Song', songSchema);
export default Song;

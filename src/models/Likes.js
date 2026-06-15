import mongoose from 'mongoose';

const likesSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    song: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Song',
    },
    album: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Album',
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Artist',
    },
    likedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Ensure unique likes
likesSchema.index({ user: 1, song: 1 }, { unique: true, sparse: true });
likesSchema.index({ user: 1, album: 1 }, { unique: true, sparse: true });
likesSchema.index({ user: 1, artist: 1 }, { unique: true, sparse: true });

const Likes = mongoose.model('Likes', likesSchema);
export default Likes;

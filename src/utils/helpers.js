// Genre-based similarity calculation
export const getGenreSimilarity = (userGenres, itemGenres) => {
  if (!userGenres.length || !itemGenres.length) return 0;

  const intersection = userGenres.filter((genre) => itemGenres.includes(genre));
  return intersection.length / Math.max(userGenres.length, itemGenres.length);
};

// Convert time to readable format
export const formatDuration = (seconds) => {
  if (!seconds) return '0:00';

  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

// Paginate results
export const paginate = (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  return { skip, limit: parseInt(limit) };
};

// Sanitize user input
export const sanitize = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

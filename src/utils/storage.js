// Data save karne ke liye
export const saveTrackerData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Data load karne ke liye
export const loadTrackerData = (key) => {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : [];
};

// Aaj ki date YYYY-MM-DD format me nikalne ke liye
export const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// Filter ke hisaab se records nikalne ke liye
export const filterRecordsByRange = (records, range) => {
  const now = new Date();
  now.setHours(23, 59, 59, 999);

  if (range === 'all') {
    return records;
  }

  return records.filter((item) => {
    const itemDate = new Date(item.date);
    const diffTime = now - itemDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (range === 'today') return item.date === getTodayDate();
    if (range === 'week') return diffDays >= 0 && diffDays < 7;
    if (range === 'month') return diffDays >= 0 && diffDays < 30;
    return true;
  });
};

// Filter ka label (graph ke niche dikhane ke liye)
export const getFilterLabel = (range) => {
  if (range === 'today') return 'Record of Today';
  if (range === 'week') return 'Record of last 1 week';
  if (range === 'month') return 'Record of last 1 month';
  return 'Record of All time';
};
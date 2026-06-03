export const safeArray = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.documents)) return res.documents;
  if (Array.isArray(res?.logs)) return res.logs;
  if (Array.isArray(res?.staff)) return res.staff;
  return [];
};


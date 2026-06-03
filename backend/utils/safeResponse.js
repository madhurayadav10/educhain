export const safeArray = (res) => {
  if (!res) return [];

  if (Array.isArray(res)) {
    return res;
  }

  if (Array.isArray(res.data)) {
    return res.data;
  }

  if (Array.isArray(res.documents)) {
    return res.documents;
  }

  if (Array.isArray(res.logs)) {
    return res.logs;
  }

  if (Array.isArray(res.staff)) {
    return res.staff;
  }

  if (Array.isArray(res.students)) {
    return res.students;
  }

  return [];
};

export const safeObject = (res) => {
  if (!res) return {};

  if (typeof res === "object") {
    return res.data || res;
  }

  return {};
};


export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount || 0);

export const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(date));

export const calculateNights = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;

  const start = new Date(checkIn);
  const end = new Date(checkOut);

  return Math.max(
    0,
    Math.round((end - start) / 86400000)
  );
};

export const todayISO = () =>
  new Date().toISOString().slice(0, 10);

export const fallbackImage =
  "https://placehold.co/800x600/f8f7f4/737373?text=HomelyHub";

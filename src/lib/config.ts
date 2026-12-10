export const EVENT_DATE = process.env.NEXT_PUBLIC_EVENT_DATE || "2027-03-20T18:00:00";
export const VENUE = process.env.NEXT_PUBLIC_VENUE || "Venue name, City";

export const REGISTRATION_COOKIE = "ei8ht_registered";
export const ADMIN_COOKIE = "ei8ht_admin";

export const REGISTRATION_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/** Promo video upload limit (HD files, max 100MB). */
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_VIDEO_LABEL = "100MB";

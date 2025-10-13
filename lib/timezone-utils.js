// Sri Lankan timezone utilities
// Sri Lanka Standard Time (SLST) is UTC+5:30

export const SRI_LANKA_TIMEZONE = 'Asia/Colombo';
export const SRI_LANKA_UTC_OFFSET = 5.5; // 5 hours 30 minutes

/**
 * Convert a date to Sri Lankan time
 * @param {Date|string} date - The date to convert
 * @returns {Date} - Date in Sri Lankan timezone
 */
export function toSriLankanTime(date) {
  if (!date) return null;
  
  const inputDate = new Date(date);
  
  // Convert UTC time to Sri Lankan time (UTC+5:30)
  const sriLankanTime = new Date(inputDate.getTime() + (SRI_LANKA_UTC_OFFSET * 60 * 60 * 1000));
  
  return sriLankanTime;
}

/**
 * Convert Sri Lankan time to UTC for storage
 * @param {Date|string} sriLankanDate - The date in Sri Lankan time
 * @returns {Date} - Date in UTC for storage
 */
export function fromSriLankanTime(sriLankanDate) {
  if (!sriLankanDate) return null;
  
  // For datetime-local inputs, the time is already in the user's local timezone
  // We need to store it as-is (no conversion needed for form inputs)
  return new Date(sriLankanDate);
}

/**
 * Format time for display in Sri Lankan timezone
 * @param {Date|string} date - The date to format
 * @param {Object} options - Formatting options
 * @returns {string} - Formatted time string
 */
export function formatSriLankanTime(date, options = {}) {
  if (!date) return '-';
  
  const inputDate = new Date(date);
  
  // Extract hours and minutes directly from the UTC time
  const hours = inputDate.getUTCHours();
  const minutes = inputDate.getUTCMinutes();
  
  // Format as 12-hour time
  const hour12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const formattedMinutes = minutes.toString().padStart(2, '0');
  
  return `${hour12}:${formattedMinutes} ${ampm}`;
}

/**
 * Format date and time for display in Sri Lankan timezone
 * @param {Date|string} date - The date to format
 * @param {Object} options - Formatting options
 * @returns {string} - Formatted date and time string
 */
export function formatSriLankanDateTime(date, options = {}) {
  if (!date) return '-';
  
  const defaultOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: SRI_LANKA_TIMEZONE
  };
  
  const formatOptions = { ...defaultOptions, ...options };
  
  return new Date(date).toLocaleString('en-US', formatOptions);
}

/**
 * Get current time in Sri Lankan timezone
 * @returns {Date} - Current time in Sri Lankan timezone
 */
export function getCurrentSriLankanTime() {
  return new Date();
}

/**
 * Create a date string for form input in Sri Lankan timezone
 * @param {Date|string} date - The date to format
 * @returns {string} - Formatted string for datetime-local input
 */
export function toFormDateTimeString(date) {
  if (!date) return '';
  
  const inputDate = new Date(date);
  
  // Format for datetime-local input (YYYY-MM-DDTHH:MM)
  const year = inputDate.getFullYear();
  const month = String(inputDate.getMonth() + 1).padStart(2, '0');
  const day = String(inputDate.getDate()).padStart(2, '0');
  const hours = String(inputDate.getHours()).padStart(2, '0');
  const minutes = String(inputDate.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Parse form datetime string to Sri Lankan time
 * @param {string} dateTimeString - The datetime string from form
 * @returns {Date} - Date in Sri Lankan timezone
 */
export function fromFormDateTimeString(dateTimeString) {
  if (!dateTimeString) return null;
  
  // Create date from form string (this will be in local time)
  const localDate = new Date(dateTimeString);
  
  // Convert to Sri Lankan time
  return toSriLankanTime(localDate);
}

/**
 * Get timezone offset for Sri Lanka
 * @returns {number} - Timezone offset in minutes
 */
export function getSriLankanTimezoneOffset() {
  return SRI_LANKA_UTC_OFFSET * 60; // Convert hours to minutes
}

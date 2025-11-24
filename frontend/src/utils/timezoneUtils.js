export const getUserTimezone = () => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

// Get timezone offset in minutes
export const getTimezoneOffset = () => {
  return new Date().getTimezoneOffset();
};

export const convertLocalTimeToGMT = (timeString) => {
  // timeString format: "14:30"
  if (!timeString || !timeString.includes(':')) {
    return timeString; // Return as-is if invalid format
  }
  
  const [hours, minutes] = timeString.split(':').map(Number);
  
  // Create a date object with today's date and the specified local time
  const localDate = new Date();
  localDate.setHours(hours, minutes, 0, 0);
  
  // Convert to GMT by getting UTC time
  const gmtHours = localDate.getUTCHours();
  const gmtMinutes = localDate.getUTCMinutes();
  
  // Return GMT time in HH:MM format
  return `${gmtHours.toString().padStart(2, '0')}:${gmtMinutes.toString().padStart(2, '0')}`;
};

export const convertGMTToLocalTime = (gmtTimeString) => {
  // gmtTimeString format: "14:30"
  if (!gmtTimeString || !gmtTimeString.includes(':')) {
    return gmtTimeString; // Return as-is if invalid format
  }
  
  const [hours, minutes] = gmtTimeString.split(':').map(Number);
  
  // Create a date object with today's date and set UTC time
  const gmtDate = new Date();
  gmtDate.setUTCHours(hours, minutes, 0, 0);
  
  // Get local time
  const localHours = gmtDate.getHours();
  const localMinutes = gmtDate.getMinutes();
  
  // Return local time in HH:MM format
  return `${localHours.toString().padStart(2, '0')}:${localMinutes.toString().padStart(2, '0')}`;
};

export const getTimezoneInfo = () => {
  return {
    timezone: getUserTimezone(),
    offset: getTimezoneOffset()
  };
};

export const formatTimeForDisplay = (gmtTimeString, showTimezone = false) => {
  const localTime = convertGMTToLocalTime(gmtTimeString);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  
  return showTimezone ? `${localTime} (${timezone})` : localTime;
};

// Convert local date (YYYY-MM-DD) to GMT date (YYYY-MM-DD)
export const convertLocalDateToGMT = (localDateString) => {
  if (!localDateString) return localDateString;
  
  try {
    // Create date at local midnight
    const localDate = new Date(localDateString + 'T00:00:00');
    
    // Convert to GMT by adjusting for timezone offset
    const gmtDate = new Date(localDate.getTime() - (localDate.getTimezoneOffset() * 60000));
    
    // Return GMT date in YYYY-MM-DD format
    return gmtDate.toISOString().split('T')[0];
  } catch (error) {
    console.error('Error converting local date to GMT:', error);
    return localDateString;
  }
};

// Convert GMT date (YYYY-MM-DD) to local date display
export const formatDateForDisplay = (gmtDateString) => {
  if (!gmtDateString) return 'N/A';

  try {
    //  ISO string to be treated as midnight UTC
    const gmtDate = new Date(gmtDateString + 'T00:00:00Z');

    // Format to "23 Jan 2025"
    return gmtDate.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch (error) {
    console.error('Error converting GMT date to local:', error);
    return gmtDateString;
  }
};


// Convert UTC/GMT datetime string to local Date object
export const convertUTCToLocalDate = (utcDateString) => {
  if (!utcDateString) return null;
  
  try {
    // Create a Date object from the UTC string
    // If the string doesn't end with 'Z', assume it's UTC and add 'Z'
    const utcString = utcDateString.endsWith('Z') ? utcDateString : utcDateString + 'Z';
    const utcDate = new Date(utcString);
    
    // The Date object automatically converts to local timezone
    return utcDate;
  } catch (error) {
    console.error('Error converting UTC to local date:', error);
    return new Date(utcDateString); // Fallback
  }
};

// Format GMT date for display with optional timezone info
export const formatDateTimeForDisplay = (gmtDateString, showTimezone = false) => {
  const localDateString = convertGMTDateToLocal(gmtDateString);
  
  if (showTimezone && localDateString !== 'N/A') {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return `${localDateString} (${timezone})`;
  }
  
  return localDateString;
};


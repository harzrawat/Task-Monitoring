/**
 * Fixed exchange options for the tasks
 */

export const EXCHANGE_OPTIONS = [
  { value: 'NSE', label: 'NSE' },
  { value: 'BSE', label: 'BSE' },
  { value: 'MCX/NSECO', label: 'MCX/NSECO' },
  { value: 'SGX', label: 'SGX' },
  { value: 'Brazil', label: 'Brazil' },
  { value: 'JSE', label: 'JSE'},
  { value: 'TURKEY', label: 'TURKEY' },
  { value: 'Other', label: 'Other'},
  { value: 'NA', label:'NA'}
];

export const EXCHANGE_VALUES = EXCHANGE_OPTIONS.map(option => option.value);

/**
 * Fixed status options for the tasks
 */
export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'success', label: 'Success' },
  { value: 'failed', label: 'Failed' },
  { value: 'missed', label: 'Missed' },
  { value: 'debugging', label: 'Debugging' }
];

export const STATUS_VALUES = STATUS_OPTIONS.map(option => option.value);

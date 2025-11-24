import React from 'react';
import { EXCHANGE_OPTIONS } from '../../constants/exchanges';

const ExchangeSelect = ({ 
  value, 
  onChange, 
  className = "", 
  placeholder = "Select an exchange...",
  required = true 
}) => {
  return (
    <select
      value={value}
      onChange={onChange}
      className={`w-full border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors bg-white ${className}`}
      required={required}
    >
      <option value="">{placeholder}</option>
      {EXCHANGE_OPTIONS.map((exchange) => (
        <option key={exchange.value} value={exchange.value}>
          {exchange.label}
        </option>
      ))}
    </select>
  );
};

export default ExchangeSelect;

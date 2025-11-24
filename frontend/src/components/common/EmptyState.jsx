import React from 'react';

const EmptyState = ({ 
  icon: Icon,
  title = 'No data found',
  description = 'There are no items to display at the moment.',
  action,
  className = ''
}) => {
  return (
    <div className={`text-center py-12 ${className}`}>
      {Icon && (
        <Icon className="mx-auto h-12 w-12 text-slate-400" />
      )}
      <h3 className="mt-2 text-sm font-medium text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;

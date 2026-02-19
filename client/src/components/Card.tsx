import React from 'react';
import clsx from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div 
      className={clsx('bg-surface rounded-xl shadow-sm p-4', className)} 
      {...props}
    >
      {children}
    </div>
  );
}

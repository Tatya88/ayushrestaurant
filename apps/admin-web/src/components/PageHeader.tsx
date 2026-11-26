import React from 'react';
import { Plus } from 'lucide-react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actionText?: string;
  actionIcon?: React.ReactNode;
  onAction?: () => void;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  actionText,
  actionIcon = <Plus size={18} />,
  onAction,
  children,
}) => {
  return (
    <div className="page-intro">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        {children}
        {actionText && onAction && (
          <button type="button" className="primary-action" onClick={onAction}>
            {actionIcon} {actionText}
          </button>
        )}
      </div>
    </div>
  );
};

export default PageHeader;


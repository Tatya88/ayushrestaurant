import React, { Component, type ReactNode } from 'react';
import KitchenLiveDashboard from '../KitchenLiveDashboard';
import { Flame, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class KitchenErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '80vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          <div
            style={{
              maxWidth: '480px',
              width: '100%',
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '32px',
              textAlign: 'center',
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.06)',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: '#fee2e2',
                color: '#dc2626',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 16px',
              }}
            >
              <Flame size={28} />
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>
              Kitchen KDS Stream Recovery
            </h2>
            <p style={{ color: '#64748b', fontSize: '14px', lineHeight: 1.5, margin: '0 0 20px' }}>
              The live kitchen display encountered a synchronization issue. Click below to reconnect to the live order stream.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              style={{
                background: '#e31e24',
                color: '#ffffff',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(227, 30, 36, 0.3)',
              }}
            >
              <RefreshCw size={16} /> Reconnect Live Stream
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export const KitchenLivePage: React.FC = () => {
  return (
    <KitchenErrorBoundary>
      <KitchenLiveDashboard />
    </KitchenErrorBoundary>
  );
};

export default KitchenLivePage;

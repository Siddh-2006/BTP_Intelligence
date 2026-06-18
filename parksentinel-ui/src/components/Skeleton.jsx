import React from 'react';
import '../../styles/theme.css';

const Skeleton = () => {
  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      {/* Header Skeleton */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="skeleton-pulse" style={{ width: '250px', height: '32px', borderRadius: '4px', marginBottom: '8px' }} />
          <div className="skeleton-pulse" style={{ width: '180px', height: '16px', borderRadius: '4px' }} />
        </div>
        <div className="skeleton-pulse" style={{ width: '120px', height: '36px', borderRadius: '8px' }} />
      </div>

      {/* Cards Row Skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="skeleton-pulse" style={{ height: '100px', borderRadius: '8px' }} />
        ))}
      </div>

      {/* Main Content Area Skeleton */}
      <div style={{ display: 'flex', gap: '24px', height: '400px' }}>
        <div className="skeleton-pulse" style={{ flex: 2, borderRadius: '8px' }} />
        <div className="skeleton-pulse" style={{ flex: 1, borderRadius: '8px' }} />
      </div>
    </div>
  );
};

export default Skeleton;


import React from 'react';

const CachePurgePanel = () => {
    const handleCachePurge = async () => {
        try {
            await fetch('/api/purge-cache', {
                method: 'POST',
            });
            alert('Cache purged successfully!');
        } catch (error) {
            alert('Error purging cache');
        }
    };

    return (
        <div>
            <h2>Cache Purge</h2>
            <button onClick={handleCachePurge}>Purge Cache</button>
        </div>
    );
};

export default CachePurgePanel;


import React, { useState } from 'react';

const FallbackSimulator = () => {
    const [status, setStatus] = useState<string>('');

    const simulateFallback = async () => {
        try {
            const response = await fetch('/api/simulate-fallback', {
                method: 'POST',
            });
            const result = await response.json();
            setStatus(result.status);
        } catch (error) {
            setStatus('Error simulating fallback');
        }
    };

    return (
        <div>
            <button onClick={simulateFallback}>Simulate Fallback</button>
            {status && <p>Status: {status}</p>}
        </div>
    );
};

export default FallbackSimulator;

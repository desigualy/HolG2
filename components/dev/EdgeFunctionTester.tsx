
import React, { useState } from 'react';

const EdgeFunctionTester = () => {
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string>('');

    const testEdgeFunction = async () => {
        try {
            const response = await fetch('/api/test-edge-function');
            const data = await response.json();
            setResult(data);
        } catch (error) {
            setError('Error testing edge function');
        }
    };

    return (
        <div>
            <button onClick={testEdgeFunction}>Test Edge Function</button>
            {error && <p>{error}</p>}
            {result && <pre>{JSON.stringify(result, null, 2)}</pre>}
        </div>
    );
};

export default EdgeFunctionTester;

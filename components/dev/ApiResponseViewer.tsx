
import React, { useState, useEffect } from 'react';

const ApiResponseViewer = ({ apiEndpoint }: { apiEndpoint: string }) => {
    const [responseData, setResponseData] = useState<any>(null);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(apiEndpoint);
                const data = await response.json();
                setResponseData(data);
            } catch (error) {
                setError('Error fetching data');
            }
        };

        fetchData();
    }, [apiEndpoint]);

    return (
        <div>
            {error && <p>{error}</p>}
            {responseData ? (
                <pre>{JSON.stringify(responseData, null, 2)}</pre>
            ) : (
                <p>Loading data...</p>
            )}
        </div>
    );
};

export default ApiResponseViewer;

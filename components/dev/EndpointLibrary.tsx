
import React, { useState, useEffect } from 'react';

const EndpointLibrary = () => {
    const [endpoints, setEndpoints] = useState<any[]>([]);

    useEffect(() => {
        const fetchEndpoints = async () => {
            try {
                const response = await fetch('/api/endpoints');
                const data = await response.json();
                setEndpoints(data);
            } catch (error) {
                console.error('Error fetching endpoints:', error);
            }
        };

        fetchEndpoints();
    }, []);

    return (
        <div>
            <h2>Available Endpoints</h2>
            <ul>
                {endpoints.map((endpoint, index) => (
                    <li key={index}>{endpoint}</li>
                ))}
            </ul>
        </div>
    );
};

export default EndpointLibrary;

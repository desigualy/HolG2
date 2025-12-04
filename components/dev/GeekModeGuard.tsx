
import React, { useState } from 'react';

const GeekModeGuard = () => {
    const [isGeekModeEnabled, setIsGeekModeEnabled] = useState(false);

    const toggleGeekMode = () => {
        setIsGeekModeEnabled(!isGeekModeEnabled);
    };

    return (
        <div>
            <button onClick={toggleGeekMode}>
                {isGeekModeEnabled ? 'Disable Geek Mode' : 'Enable Geek Mode'}
            </button>
            {isGeekModeEnabled && <p>Geek mode is ON! Proceed with caution.</p>}
        </div>
    );
};

export default GeekModeGuard;

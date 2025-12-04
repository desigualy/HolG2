import React from 'react';
import OraclePanel from '../Oracle';

const OracleAgent: React.FC = () => {
  return (
    <OraclePanel message="Oracle is ready to read the emotional state of your plans." gateOpen />
  );
};

export default OracleAgent;

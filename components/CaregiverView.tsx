
import React from 'react';
import { EmotionLog } from '../types';
import CaregiverDashboard from './CaregiverDashboard';

interface CaregiverViewProps {
  emotionHistory: EmotionLog[];
}

const CaregiverView: React.FC<CaregiverViewProps> = ({ emotionHistory }) => {
  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-sky-800">Caregiver Dashboard</h2>
        <p className="text-lg text-gray-600 mt-2">Real-time insights into your child's emotional journey.</p>
      </div>
      <CaregiverDashboard emotionHistory={emotionHistory} />
    </div>
  );
};

export default CaregiverView;

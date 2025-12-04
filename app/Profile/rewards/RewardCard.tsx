// app/Profile/rewards/RewardCard.tsx
'use client';

import { useState } from 'react';

import { Reward } from '@/types/rewards';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import RewardDetailsModal from './RewardDetailsModal';

interface RewardCardProps {
  reward: Reward;
  userPoints: number;
  onRedeem: (rewardId: string) => void;
  cognitiveLoad: number;
}

// Simple local icon renderer
function Icon({
  name,
  size = 40,
  className = '',
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-label={name}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export default function RewardCard({
  reward,
  userPoints,
  onRedeem,
  cognitiveLoad,
}: RewardCardProps) {
  const { isDyslexic } = useDyslexiaFont();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const { currentLoad } = useCognitiveLoad();

  const totalLoad = cognitiveLoad + currentLoad;
  const canRedeem = userPoints >= reward.pointsRequired;
  const isFeatured = reward.tags?.includes('featured');

  const handleRedeemClick = () => {
    setRedeeming(true);
    onRedeem(reward.id);
    setTimeout(() => setRedeeming(false), 2000);
  };

  const titleText = applyToneSofteners(reward.title, totalLoad);
  const descriptionText = applyToneSofteners(reward.shortDescription, totalLoad);

  return (
    <>
      <div
        className={`border rounded-lg overflow-hidden transition-all ${
          isFeatured
            ? 'border-2 border-soft-accent shadow-soft-glow'
            : 'border-soft-gray-200'
        }`}
      >
        <div className="bg-soft-gray-100 h-48 overflow-hidden">
          {reward.imageUrl ? (
            <img
              src={reward.imageUrl}
              alt={reward.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-soft-gray">
              <Icon name="gift" size={40} />
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3
              className={`font-medium ${
                isDyslexic ? 'font-dyslexia' : ''
              }`.trim()}
            >
              {titleText}
            </h3>
            <div className="bg-soft-accent-bg text-soft-accent px-2 py-1 rounded-full text-sm">
              {reward.pointsRequired.toLocaleString()} pts
            </div>
          </div>

          <p
            className={`text-soft-gray text-sm mb-4 ${
              isDyslexic ? 'font-dyslexia' : ''
            }`.trim()}
          >
            {descriptionText}
          </p>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setDetailsOpen(true)}
            >
              Details
            </Button>
            <Button
              className="flex-1"
              disabled={!canRedeem || redeeming}
              onClick={handleRedeemClick}
            >
              {canRedeem
                ? redeeming
                  ? 'Processing...'
                  : 'Redeem'
                : 'Need More Points'}
            </Button>
          </div>
        </div>
      </div>

      {detailsOpen && (
        <RewardDetailsModal
          reward={reward}
          onClose={() => setDetailsOpen(false)}
          onRedeem={handleRedeemClick}
          userPoints={userPoints}
          cognitiveLoad={totalLoad}
        />
      )}
    </>
  );
}

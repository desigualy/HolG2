// app/Profile/rewards/RewardDetailsModal.ts
'use client';

import * as React from 'react';

import type { Reward } from '@/types/rewards';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { applyToneSofteners } from '@/lib/emotional/tone';

interface RewardDetailsModalProps {
  reward: Reward;
  userPoints: number;
  onClose: () => void;
  onRedeem: (rewardId: string) => void;
  cognitiveLoad: number;
}

function getSafeNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

const RewardDetailsModal = ({
  reward,
  userPoints,
  onClose,
  onRedeem,
  cognitiveLoad,
}: RewardDetailsModalProps) => {
  const { isDyslexic } = useDyslexiaFont();

  const titleRaw =
    (reward as any)?.title ??
    (reward as any)?.name ??
    'Reward details';

  const descriptionRaw =
    (reward as any)?.description ??
    (reward as any)?.longDescription ??
    (reward as any)?.shortDescription ??
    '';

  const termsRaw =
    (reward as any)?.termsAndConditions ??
    (reward as any)?.finePrint ??
    '';

  const expiresRaw =
    (reward as any)?.expiresAt ??
    (reward as any)?.validUntil ??
    (reward as any)?.validity ??
    null;

  const categoryRaw =
    (reward as any)?.category ??
    (reward as any)?.type ??
    '';

  const pointsRequired = getSafeNumber((reward as any)?.pointsRequired);
  const canRedeem = pointsRequired > 0 && userPoints >= pointsRequired;
  const missingPoints =
    pointsRequired > 0 && userPoints < pointsRequired
      ? pointsRequired - userPoints
      : 0;

  const titleText = applyToneSofteners(String(titleRaw), cognitiveLoad);
  const descriptionText = applyToneSofteners(String(descriptionRaw), cognitiveLoad);

  const handleOverlayClick: React.MouseEventHandler<HTMLDivElement> = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleRedeemClick = () => {
    if (!canRedeem) return;
    const id = (reward as any)?.id;
    if (typeof id === 'string' && id.length > 0) {
      onRedeem(id);
    }
  };

  const headerClass = (
    'text-lg font-semibold text-soft-primary ' +
    (isDyslexic ? 'font-dyslexia' : '')
  ).trim();

  const bodyClass = (
    'text-soft-gray text-sm leading-relaxed ' +
    (isDyslexic ? 'font-dyslexia' : '')
  ).trim();

  const labelClass = (
    'text-xs font-medium uppercase tracking-wide text-soft-gray ' +
    (isDyslexic ? 'font-dyslexia' : '')
  ).trim();

  return React.createElement(
    'div',
    {
      className:
        'fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm',
      role: 'dialog',
      'aria-modal': true,
      onClick: handleOverlayClick,
    } as React.HTMLAttributes<HTMLDivElement>,
    React.createElement(
      'div',
      {
        className:
          'bg-soft-background rounded-2xl shadow-soft-glow max-w-lg w-full mx-4 p-6 space-y-5 border border-soft-gray-200',
        onClick: (event: React.MouseEvent<HTMLDivElement>) => {
          event.stopPropagation();
        },
      } as React.HTMLAttributes<HTMLDivElement>,
      [
        // Header
        React.createElement(
          'div',
          {
            key: 'header',
            className: 'flex items-start justify-between gap-4',
          },
          [
            React.createElement(
              'div',
              { key: 'titleArea', className: 'space-y-1' },
              [
                React.createElement(
                  'h2',
                  { key: 'title', className: headerClass },
                  titleText,
                ),
                descriptionText
                  ? React.createElement(
                      'p',
                      { key: 'subtitle', className: bodyClass },
                      descriptionText,
                    )
                  : null,
              ],
            ),
            React.createElement(
              Button as any,
              {
                key: 'close',
                type: 'button',
                variant: 'ghost',
                size: 'icon',
                onClick: onClose,
                'aria-label': 'Close reward details',
                className: 'shrink-0 text-soft-gray hover:text-soft-primary',
              },
              '×',
            ),
          ],
        ),

        // Meta info
        React.createElement(
          'div',
          {
            key: 'meta',
            className: 'grid grid-cols-2 gap-4 text-sm',
          },
          [
            React.createElement(
              'div',
              { key: 'points', className: 'space-y-1' },
              [
                React.createElement(
                  'div',
                  { key: 'label', className: labelClass },
                  'Points required',
                ),
                React.createElement(
                  'div',
                  { key: 'value', className: 'text-soft-primary font-semibold' },
                  pointsRequired > 0
                    ? `${pointsRequired.toLocaleString()} pts`
                    : 'Varies',
                ),
              ],
            ),
            React.createElement(
              'div',
              { key: 'balance', className: 'space-y-1 text-right' },
              [
                React.createElement(
                  'div',
                  { key: 'label', className: labelClass },
                  'Your balance',
                ),
                React.createElement(
                  'div',
                  {
                    key: 'value',
                    className: 'text-soft-primary font-semibold',
                  },
                  `${userPoints.toLocaleString()} pts`,
                ),
              ],
            ),
            categoryRaw
              ? React.createElement(
                  'div',
                  { key: 'category', className: 'space-y-1' },
                  [
                    React.createElement(
                      'div',
                      { key: 'label', className: labelClass },
                      'Category',
                    ),
                    React.createElement(
                      'div',
                      {
                        key: 'value',
                        className:
                          'inline-flex items-center px-2 py-0.5 rounded-full bg-soft-accent-bg text-soft-accent text-xs',
                      },
                      String(categoryRaw),
                    ),
                  ],
                )
              : null,
            expiresRaw
              ? React.createElement(
                  'div',
                  { key: 'expires', className: 'space-y-1 text-right' },
                  [
                    React.createElement(
                      'div',
                      { key: 'label', className: labelClass },
                      'Valid until',
                    ),
                    React.createElement(
                      'div',
                      { key: 'value', className: 'text-soft-gray text-xs' },
                      String(expiresRaw),
                    ),
                  ],
                )
              : null,
          ].filter(Boolean) as React.ReactNode[],
        ),

        // Terms / fine print
        termsRaw
          ? React.createElement(
              'div',
              { key: 'terms', className: 'space-y-1' },
              [
                React.createElement(
                  'div',
                  { key: 'label', className: labelClass },
                  'Important details',
                ),
                React.createElement(
                  'p',
                  { key: 'copy', className: `${bodyClass} text-xs` },
                  String(termsRaw),
                ),
              ],
            )
          : null,

        // Footer actions
        React.createElement(
          'div',
          {
            key: 'footer',
            className: 'flex flex-col sm:flex-row gap-3 justify-end pt-3',
          },
          [
            !canRedeem && pointsRequired > 0
              ? React.createElement(
                  'div',
                  {
                    key: 'hint',
                    className:
                      'text-xs text-soft-gray flex-1 flex items-center',
                  },
                  `Earn another ${missingPoints.toLocaleString()} pts to unlock this reward.`,
                )
              : null,
            React.createElement(
              'div',
              {
                key: 'buttons',
                className: 'flex gap-2 justify-end',
              },
              [
                React.createElement(
                  Button as any,
                  {
                    key: 'close-btn',
                    type: 'button',
                    variant: 'outline',
                    onClick: onClose,
                  },
                  'Close',
                ),
                React.createElement(
                  Button as any,
                  {
                    key: 'redeem-btn',
                    type: 'button',
                    onClick: handleRedeemClick,
                    disabled: !canRedeem,
                    className: canRedeem
                      ? 'bg-soft-primary text-white hover:bg-soft-primary/90'
                      : 'bg-soft-gray-200 text-soft-gray cursor-not-allowed',
                  },
                  canRedeem ? 'Redeem now' : 'Not enough points',
                ),
              ],
            ),
          ],
        ),
      ],
    ),
  );
};

export { RewardDetailsModal };
export default RewardDetailsModal;

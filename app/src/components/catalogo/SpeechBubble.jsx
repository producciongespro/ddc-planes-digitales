import React from 'react';

/**
 * Globo de diálogo del personaje guía en CSS puro.
 */
export function SpeechBubble({ paso, mensaje, pointer = 'bottom-right', className = '' }) {
  const pointerClass =
    pointer === 'left'
      ? 'ddc-speech-bubble--left'
      : pointer === 'bottom-left'
        ? 'ddc-speech-bubble--bottom-left'
        : 'ddc-speech-bubble--bottom-right';

  return (
    <div className={`ddc-speech-bubble ${pointerClass} px-5 sm:px-6 py-4 text-center max-w-md ${className}`}>
      <p className="text-sm sm:text-base lg:text-[17px] font-bold leading-snug">
        <span style={{ color: 'var(--ddc-bubble-step)' }}>{paso}</span>
        <span className="mx-1.5" style={{ color: 'var(--ddc-bubble-text)' }} aria-hidden="true">
          •
        </span>
        <span style={{ color: 'var(--ddc-bubble-text)' }}>{mensaje}</span>
      </p>
    </div>
  );
}

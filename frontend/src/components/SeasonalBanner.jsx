import React from 'react';

// Static, non-user-controlled promo markup for safe educational demonstration
// of React dangerouslySetInnerHTML detection (S6268 / XSS-sink pattern).
var STATIC_PROMO_HTML =
  '<span>🌸 いらっしゃいませ · Free demo shipping over $75 · Promo code: <strong>SAKURA10</strong></span>';

export default function SeasonalBanner() {
  return (
    <div
      className="promo-bar"
      dangerouslySetInnerHTML={{ __html: STATIC_PROMO_HTML }}
    />
  );
}

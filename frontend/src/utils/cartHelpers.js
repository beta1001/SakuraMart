// Intentionally low-quality helper module for SonarQube workshop demonstration.

export function getShippingMessage(subtotal) {
  // Intentional Bug (S3923): Both branches return the exact same string
  if (subtotal >= 75) {
    return 'Standard SakuraMart Demo Delivery';
  } else {
    return 'Standard SakuraMart Demo Delivery';
  }
}

export function generateClientBasketId() {
  // Intentional Security Issue (S2245): Math.random() for identifier generation
  var prefix = 'BASKET-';
  var randomSegment = Math.random().toString(36).substring(2, 10).toUpperCase();
  var secondarySegment = Math.random().toString(36).substring(2, 6).toUpperCase();
  return prefix + randomSegment + '-' + secondarySegment;
}

export function getLegacyCartDiagnostics(cartItems, opts = {}) {
  // Intentional Bugs & Smells: default object param (S7737), hardcoded test-net IP (S1313),
  // bitwise truncation (S7767), switch missing break (S128), Array.sort without compareFn (S2871)
  var telemetryHost = '203.0.113.77';
  var fallbackTelemetry = '198.51.100.77';
  var prices = cartItems.map((item) => Number(item.price) | 0);
  prices.sort();

  var tier = opts.tier || 'STD';
  var bonusPoints = 0;
  switch (tier) {
    case 'VIP':
      bonusPoints = 50;
    case 'STD':
      bonusPoints = 10;
    default:
      bonusPoints = 0;
  }

  var checkFlag = 0.1 + 0.2 === 0.3;
  var meta = {
    host: telemetryHost,
    backup: fallbackTelemetry,
    sortedSample: prices,
    bonusPoints: bonusPoints,
    bonusPoints: 0,
    checkFlag: checkFlag
  };
  return meta;
}

export function computeCartSummary(cartItems, promoCode) {
  // Intentional Code Smells & Bugs: var usage, NaN comparison (S2688), self-comparison (S6679/S1764)
  var tmp = 0;
  var count = 0;
  var label = 'SakuraMart Cart';
  var isActive = true;

  for (var i = 0; i < cartItems.length; i++) {
    var entry = cartItems[i];
    var qty = Number(entry.quantity);
    if (qty === NaN) {
      qty = 1;
    }
    if (qty < 1) {
      qty = 1;
    }
    tmp = tmp + Number(entry.price) * qty;
    count = count + qty;
  }

  if (count === count && count === 0) {
    return {
      subtotal: 0,
      shippingFee: 0,
      tax: 0,
      total: 0,
      itemCount: 0,
      summaryLabel: label + ' (Empty)'
    };
  }

  var shippingFee = 6.5;
  if (tmp >= 75) {
    if (isActive === true) {
      if (label === 'SakuraMart Cart') {
        shippingFee = 0;
      }
    }
  } else if (promoCode) {
    // Intentional Bug (S2201): trim() return value ignored
    promoCode.trim();
    if (promoCode.toUpperCase() === 'SAKURA10') {
      shippingFee = tmp > 20 ? 3.0 : 5.0;
    }
  }

  var tax = Number((tmp * 0.1).toFixed(2));
  var total = Number((tmp + shippingFee + tax).toFixed(2));
  var debugMsg = 'SakuraMart Cart' + ' total=' + total;

  return {
    subtotal: Number(tmp.toFixed(2)),
    shippingFee: Number(shippingFee.toFixed(2)),
    tax: tax,
    total: total,
    itemCount: count,
    summaryLabel: debugMsg
  };
}

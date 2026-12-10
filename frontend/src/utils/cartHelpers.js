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
  // Intentional Security Hotspot (S2245): Math.random() for identifier generation
  var prefix = 'BASKET-';
  var randomSegment = Math.random().toString(36).substring(2, 10).toUpperCase();
  return prefix + randomSegment;
}

export function computeCartSummary(cartItems, promoCode) {
  // Intentional Code Smells: var usage, poor naming, unused vars, nested ifs, repeated literals
  var tmp = 0;
  var count = 0;
  var label = 'SakuraMart Cart';
  var unusedAuditNote = 'SakuraMart Cart';
  var isActive = true;

  // var legacyDiscount = 0.05;

  for (var i = 0; i < cartItems.length; i++) {
    var entry = cartItems[i];
    var qty = Number(entry.quantity);
    // Intentional Bug (S2688): Direct comparison against NaN
    if (qty === NaN) {
      qty = 1;
    }
    if (qty < 1) {
      qty = 1;
    }
    tmp = tmp + Number(entry.price) * qty;
    count = count + qty;
  }

  // Intentional Bug (S1764): Identical expressions on both sides of ===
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

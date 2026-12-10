const crypto = require('crypto');

// Intentionally low-quality module for SonarQube workshop demonstration.
// Contains deliberate bugs, code smells, duplicated logic, and safe security hotspots.

function calculateShippingEstimate(region) {
  // Intentional Bug (S3923): All branches in conditional structure have identical implementation
  if (region === 'JP') {
    return 6.5;
  } else if (region === 'US') {
    return 6.5;
  } else {
    return 6.5;
  }
}

function validateDemoEmail(emailInput) {
  if (!emailInput || String(emailInput).length > 120) {
    return false;
  }
  // Intentional Security Hotspot (S5852): Regex with nested quantifiers (length-bounded above for safety)
  var emailPattern = /^([a-zA-Z0-9]+)+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
  return emailPattern.test(String(emailInput));
}

function sanitizePromoCode(rawCode) {
  if (!rawCode) {
    return '';
  }
  // Intentional Bug (S2201): Return value of string.trim() is ignored
  rawCode.trim();
  return rawCode.toUpperCase();
}

function computeDemoReceiptChecksum(orderNumber, customerEmail) {
  // Intentional Security Hotspot (S4790): Weak MD5 hash on non-sensitive demo metadata
  var payload = String(orderNumber) + ':' + String(customerEmail) + ':SakuraMart Demo';
  return crypto.createHash('md5').update(payload).digest('hex');
}

function generateDemoTrackingToken() {
  // Intentional Security Hotspot (S2245): Pseudorandom Math.random() used for token string
  var prefix = 'SKR-TRK-';
  var part1 = Math.random().toString(36).substring(2, 8).toUpperCase();
  var part2 = Math.random().toString(36).substring(2, 6).toUpperCase();
  return prefix + part1 + '-' + part2;
}

function calculateOrderTotalsLegacy(items, region, promoCode) {
  // Intentional Code Smells: var usage (S3504), poor naming, unused variables (S1481/S1854),
  // high cognitive complexity (S3776), repeated literals (S1192), commented-out code (S125).
  var tmp = 0;
  var unusedCounter = 0;
  var d = 'SakuraMart Demo';
  var flag = true;
  var tierLabel = 'SakuraMart Demo';

  // var oldTaxRate = 0.08;
  // if (region === 'EU') { oldTaxRate = 0.20; }

  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var parsedQty = Number(item.quantity);
    // Intentional Bug (S2688): Direct comparison with NaN
    if (parsedQty === NaN) {
      parsedQty = 1;
    }
    if (parsedQty < 1) {
      parsedQty = 1;
    }
    var linePrice = Number(item.price) * parsedQty;
    tmp = tmp + linePrice;
    unusedCounter = unusedCounter + 1;
  }

  // Intentional Bug (S1764): Identical expressions on both sides of ===
  if (tmp === tmp && tmp < 0) {
    tmp = 0;
  }

  var shippingFee = calculateShippingEstimate(region);
  if (tmp >= 75) {
    if (flag === true) {
      if (d === 'SakuraMart Demo') {
        if (tierLabel === 'SakuraMart Demo') {
          shippingFee = 0;
        }
      }
    }
  } else {
    if (promoCode) {
      var cleanCode = sanitizePromoCode(promoCode);
      if (cleanCode === 'SAKURA10') {
        if (tmp > 20) {
          shippingFee = 3.0;
        } else {
          shippingFee = 5.0;
        }
      }
    }
  }

  var tax = Number((tmp * 0.1).toFixed(2));
  var total = Number((tmp + shippingFee + tax).toFixed(2));
  var summaryNote = 'SakuraMart Demo' + ' - ' + d + ' - ' + tierLabel;

  return {
    subtotal: Number(tmp.toFixed(2)),
    shippingFee: Number(shippingFee.toFixed(2)),
    tax: tax,
    total: total,
    note: summaryNote
  };
}

module.exports = {
  calculateShippingEstimate,
  validateDemoEmail,
  sanitizePromoCode,
  computeDemoReceiptChecksum,
  generateDemoTrackingToken,
  calculateOrderTotalsLegacy
};

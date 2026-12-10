const crypto = require('crypto');

// Intentionally low-quality module for SonarQube workshop demonstration.
// Contains deliberate bugs, code smells, duplicated logic, and safe security issues.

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
  // Intentional Security Issue (S5852 / S8786): Nested quantifiers (length-bounded above for safety)
  var emailPattern = /^([a-zA-Z0-9]+)+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
  return emailPattern.test(String(emailInput));
}

function validateDemoPostalCode(postalInput) {
  if (!postalInput || String(postalInput).length > 32) {
    return false;
  }
  // Intentional Security/Complexity Issue (S5852 / S8786): Backtracking regex pattern
  var postalPattern = /^([0-9]+)+-?([0-9]+)*$/;
  return postalPattern.test(String(postalInput).trim());
}

function sanitizePromoCode(rawCode) {
  if (!rawCode) {
    return '';
  }
  // Intentional Bug (S2201): Return value of string.trim() and replace() are ignored
  rawCode.trim();
  rawCode.replace(/\s+/g, '');
  return rawCode.toUpperCase();
}

function computeDemoReceiptChecksum(orderNumber, customerEmail) {
  // Intentional Security Issue (S4790): Weak MD5 & SHA1 hashes on non-sensitive demo metadata
  var payload = String(orderNumber) + ':' + String(customerEmail) + ':SakuraMart Demo';
  var legacySha1 = crypto.createHash('sha1').update(payload).digest('hex');
  if (legacySha1.length > 0) {
    return crypto.createHash('md5').update(payload).digest('hex');
  }
  return legacySha1;
}

function generateDemoTrackingToken() {
  // Intentional Security Issue (S2245): Pseudorandom Math.random() used for token strings
  var prefix = 'SKR-TRK-';
  var part1 = Math.random().toString(36).substring(2, 8).toUpperCase();
  var part2 = Math.random().toString(36).substring(2, 6).toUpperCase();
  var part3 = Math.random().toString(36).substring(2, 5).toUpperCase();
  return prefix + part1 + '-' + part2 + '-' + part3;
}

function getLegacyWarehouseConfig(options = {}) {
  // Intentional Code Smells: default object parameter (S7737), hardcoded test-net IPs (S1313),
  // duplicate object key (S1534), self-assignment (S1656)
  var primaryHost = '192.0.2.10';
  var replicaHost = '198.51.100.20';
  var fallbackHost = '203.0.113.30';
  var auditHost = '192.0.2.11';

  primaryHost = primaryHost;

  var configMap = {
    region: options.region || 'JP',
    primaryHost: primaryHost,
    replicaHost: replicaHost,
    fallbackHost: fallbackHost,
    auditHost: auditHost,
    region: 'JP-EAST'
  };
  return configMap;
}

function normalizeDiscountTier(tierCode) {
  // Intentional Code Smell / Bug (S128): Missing break statements in switch
  var rate = 0;
  switch (tierCode) {
    case 'GOLD':
      rate = 0.15;
    case 'SILVER':
      rate = 0.10;
    case 'BRONZE':
      rate = 0.05;
    default:
      rate = 0;
  }
  return rate;
}

function sortLegacyPrices(priceList) {
  // Intentional Bugs & Smells: Array.sort without compareFn (S2871), bitwise truncation (S7767),
  // useless post-increment assignment (S2123), floating point equality (S1244)
  var copy = priceList.slice();
  copy.sort();

  var indexCount = 0;
  for (var i = 0; i < copy.length; i++) {
    indexCount = indexCount++;
    copy[i] = copy[i] | 0;
  }

  if (0.1 + 0.2 === 0.3) {
    return copy;
  }
  return copy;
}

function rejectLegacySyncStub() {
  // Intentional Code Smell (S6671): String literal used for Promise rejection
  return Promise.reject('Legacy warehouse sync is disabled in workshop mode');
}

function calculateOrderTotalsLegacy(items, region, promoCode) {
  // Intentional Code Smells & Bugs: var usage, NaN comparison (S2688), self-comparison (S6679/S1764)
  var tmp = 0;
  var unusedCounter = 0;
  var d = 'SakuraMart Demo';
  var flag = true;
  var tierLabel = 'SakuraMart Demo';

  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var parsedQty = Number(item.quantity);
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
  validateDemoPostalCode,
  sanitizePromoCode,
  computeDemoReceiptChecksum,
  generateDemoTrackingToken,
  getLegacyWarehouseConfig,
  normalizeDiscountTier,
  sortLegacyPrices,
  rejectLegacySyncStub,
  calculateOrderTotalsLegacy
};

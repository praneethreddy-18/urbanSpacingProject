/**
 * URBAN SPACING INTERIORS — Google Apps Script Lead Capture & Reviews Endpoint
 *
 * Target Spreadsheet: Interior_Design_Leads
 * Target Worksheet:   Website_Enquiries
 *
 * Supports:
 *  1) POST (mode: 'phone_only') -> Saves 10-digit phone callback leads in 1 click
 *  2) POST (full enquiry)       -> Saves complete multi-field enquiry leads
 *  3) Instant HTML email alerts to urbanspacing@gmail.com (and customer if email provided)
 *  4) GET ?action=reviews       -> Optional Google Places API (4★ & 5★) review proxy with 6h cache
 */

var SPREADSHEET_ID = '18Zu6p99sPV_05E9Nqx0EeN_e6EtIzwi5P8Lzhv0AR_c';
var SHEET_NAME = 'Website_Enquiries';
var ERROR_SHEET_NAME = 'Error_Logs';

// Studio email notification configuration
var STUDIO_NAME = 'URBAN SPACING INTERIORS';
var STUDIO_EMAIL = 'urbanspacing@gmail.com';
var STUDIO_PHONE = '+91 99029 21099';
var STUDIO_ADDRESS =
  'H.No: 11-13-751, 2nd Floor, Road No. 3, Opposite Vajra Indo-Chinese Restaurant, Green Hills Colony, Kothapet, Hyderabad, Telangana – 500035';

var REQUIRED_HEADERS = [
  'Lead ID',
  'Submission Date',
  'Customer Name',
  'Email',
  'Phone Number',
  'Location',
  'Project Type',
  'Budget Range',
  'Expected Timeline',
  'Message',
  'Lead Source',
  'Submission Status',
];

/**
 * GET endpoint:
 * - Default: health-check JSON
 * - ?action=reviews: returns cached 4★ & 5★ Google reviews if GOOGLE_PLACES_API_KEY & GOOGLE_PLACE_ID are set in Script Properties
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'reviews') {
    return handleGetGoogleReviews();
  }

  return jsonResponse({
    status: 'ok',
    service: 'URBAN SPACING INTERIORS Google Sheets Lead Endpoint',
    sheetName: SHEET_NAME,
    timestamp: Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy hh:mm:ss a'),
  });
}

function handleGetGoogleReviews() {
  try {
    var cache = CacheService.getScriptCache();
    var cached = cache.get('google_reviews_4plus_v1');
    if (cached) {
      return ContentService.createTextOutput(cached).setMimeType(ContentService.MimeType.JSON);
    }

    var props = PropertiesService.getScriptProperties();
    var apiKey = props.getProperty('GOOGLE_PLACES_API_KEY');
    var placeId = props.getProperty('GOOGLE_PLACE_ID');

    if (!apiKey || !placeId) {
      return jsonResponse({
        configured: false,
        reviews: [],
        message: 'Set GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID in Apps Script Project Properties.',
      });
    }

    // Google Places API (New) Place Details endpoint
    var url =
      'https://places.googleapis.com/v1/places/' +
      encodeURIComponent(placeId) +
      '?fields=rating,userRatingCount,reviews';
    var res = UrlFetchApp.fetch(url, {
      method: 'get',
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'rating,userRatingCount,reviews',
      },
      muteHttpExceptions: true,
    });

    if (res.getResponseCode() !== 200) {
      logServerError('PLACES_API_HTTP_' + res.getResponseCode(), res.getContentText(), placeId);
      return jsonResponse({
        configured: true,
        reviews: [],
        error: 'Places API returned HTTP ' + res.getResponseCode(),
      });
    }

    var data = JSON.parse(res.getContentText());
    var allReviews = Array.isArray(data.reviews) ? data.reviews : [];
    var filtered = [];

    for (var i = 0; i < allReviews.length; i++) {
      var r = allReviews[i];
      if (Number(r.rating) >= 4) {
        filtered.push({
          authorName:
            (r.authorAttribution && r.authorAttribution.displayName) || 'Verified Google Reviewer',
          authorPhoto: (r.authorAttribution && r.authorAttribution.photoUri) || '',
          authorUri: (r.authorAttribution && r.authorAttribution.uri) || '',
          rating: Number(r.rating),
          text: (r.text && r.text.text) || (r.originalText && r.originalText.text) || '',
          relativeTime: r.relativePublishTimeDescription || 'Recent review',
        });
      }
    }

    var payload = JSON.stringify({
      configured: true,
      overallRating: data.rating || 5,
      totalReviews: data.userRatingCount || filtered.length,
      reviews: filtered,
    });

    // Cache for 6 hours (21600s) to stay well within free API limits
    cache.put('google_reviews_4plus_v1', payload, 21600);

    return ContentService.createTextOutput(payload).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    logServerError('REVIEWS_EXCEPTION', String(err), '');
    return jsonResponse({ configured: false, reviews: [], error: String(err) });
  }
}

/**
 * Receives POST requests from the React website (phone-only callbacks or full enquiries).
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({
        success: false,
        error: 'Empty request payload.',
      });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      logServerError('JSON_PARSE_ERROR', String(parseErr), e.postData.contents);
      return jsonResponse({
        success: false,
        error: 'Invalid JSON payload.',
      });
    }

    // 1. Honeypot check
    if (payload.websiteUrl && String(payload.websiteUrl).trim() !== '') {
      logServerError('HONEYPOT_TRIGGERED', 'Bot submission rejected', payload.phone || 'unknown');
      return jsonResponse({
        success: false,
        error: 'Submission rejected by spam filter.',
      });
    }

    var isPhoneOnly = payload.mode === 'phone_only';

    var rawPhone = String(payload.phone || '').trim();
    var normalizedPhone = rawPhone.replace(/[\s()-]/g, '');
    var indianPhoneRegex = /^(?:\+?91|0)?[6-9]\d{9}$/;
    if (!indianPhoneRegex.test(normalizedPhone)) {
      return jsonResponse({
        success: false,
        error: 'Invalid Indian mobile number format.',
      });
    }
    var phone = sanitizeText(rawPhone, 30);

    var fullName = sanitizeText(payload.fullName, 120);
    var email = sanitizeText(payload.email, 160).toLowerCase();
    var location = sanitizeText(payload.location, 160);
    var projectType = sanitizeText(payload.projectType, 80);
    var budgetRange = sanitizeText(payload.budgetRange, 80);
    var expectedTimeline = sanitizeText(payload.expectedTimeline, 80);
    var message = sanitizeText(payload.message, 1500);
    var leadSource =
      sanitizeText(payload.leadSource, 80) ||
      (isPhoneOnly ? 'Quick Phone Callback' : 'Website Enquiry Form');
    var privacyConsent = payload.privacyConsent === true || payload.privacyConsent === 'true';

    if (!isPhoneOnly) {
      if (
        !fullName ||
        !email ||
        !location ||
        !projectType ||
        !budgetRange ||
        !expectedTimeline
      ) {
        return jsonResponse({
          success: false,
          error: 'Missing one or more required enquiry fields.',
        });
      }

      if (!privacyConsent) {
        return jsonResponse({
          success: false,
          error: 'Privacy policy consent is required.',
        });
      }

      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(email)) {
        return jsonResponse({
          success: false,
          error: 'Invalid email address format.',
        });
      }
    } else {
      // Clean defaults for Phone-Only Callback leads so team can call & fill details
      fullName = fullName || 'Callback Request';
      email = email || '—';
      location = location || 'Hyderabad (To Confirm)';
      projectType = projectType || 'Callback Request';
      budgetRange = budgetRange || 'To Discuss';
      expectedTimeline = expectedTimeline || 'Immediate Callback';
    }

    // 3. Duplicate & basic rate-limit check (5-minute window via CacheService)
    var cache = CacheService.getScriptCache();
    var dedupRaw = isPhoneOnly
      ? normalizedPhone + '|' + leadSource
      : email + '|' + normalizedPhone + '|' + projectType;
    var dedupKey = 'dedup_' + Utilities.base64EncodeWebSafe(dedupRaw).slice(0, 60);

    if (cache.get(dedupKey)) {
      return jsonResponse({
        success: false,
        duplicate: true,
        message:
          'We already received your number in the last few minutes. Our design advisor will call you shortly.',
      });
    }

    var rateRaw = isPhoneOnly ? normalizedPhone : email;
    var rateKey = 'rate_' + Utilities.base64EncodeWebSafe(rateRaw).slice(0, 60);
    var recentCount = Number(cache.get(rateKey) || '0');
    if (recentCount >= 5) {
      return jsonResponse({
        success: false,
        error: 'Too many requests in a short period. Please call us directly at ' + STUDIO_PHONE + '.',
      });
    }

    // 4. Open target spreadsheet & ensure worksheet + headers exist
    var ss = getTargetSpreadsheet();
    var sheet = ensureEnquirySheet(ss);

    // 5. Generate unique Lead ID & IST timestamp
    var now = new Date();
    var datePart = Utilities.formatDate(now, 'Asia/Kolkata', 'yyyyMMdd');
    var randomPart = Math.floor(1000 + Math.random() * 9000);
    var leadId = 'LD-' + datePart + '-' + randomPart;
    var submissionDate = Utilities.formatDate(now, 'Asia/Kolkata', 'dd-MMM-yyyy hh:mm:ss a');

    // 6. Append new row mapped strictly to columns 1..12
    var row = [
      leadId,
      submissionDate,
      fullName,
      email,
      phone,
      location,
      projectType,
      budgetRange,
      expectedTimeline,
      message || '—',
      leadSource,
      isPhoneOnly ? 'New Callback' : 'Verified & Saved',
    ];

    sheet.appendRow(row);
    var insertedRow = sheet.getLastRow();

    cache.put(dedupKey, leadId, 300);
    cache.put(rateKey, String(recentCount + 1), 600);

    // 7. Send instant email notification
    sendLeadNotificationEmails({
      leadId: leadId,
      submissionDate: submissionDate,
      fullName: fullName,
      email: email,
      phone: phone,
      location: location,
      projectType: projectType,
      budgetRange: budgetRange,
      expectedTimeline: expectedTimeline,
      message: message || '—',
      leadSource: leadSource,
      isPhoneOnly: isPhoneOnly,
    });

    return jsonResponse({
      success: true,
      leadId: leadId,
      submissionDate: submissionDate,
      rowNumber: insertedRow,
      message: isPhoneOnly
        ? 'Thank you! Your number is saved. Our design advisor will call you shortly.'
        : 'Enquiry verified and saved to Google Sheets.',
    });
  } catch (err) {
    console.error('doPost failed:', err);
    logServerError('DOPOST_EXCEPTION', String(err && err.stack ? err.stack : err), '');
    return jsonResponse({
      success: false,
      error: 'Internal Apps Script error while saving enquiry. Please try again.',
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (releaseErr) {
      // Ignore if lock was never acquired
    }
  }
}

function getTargetSpreadsheet() {
  if (SPREADSHEET_ID && SPREADSHEET_ID.trim() !== '') {
    return SpreadsheetApp.openById(SPREADSHEET_ID.trim());
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error('No SPREADSHEET_ID configured and no active bound spreadsheet found.');
  }
  return active;
}

function ensureEnquirySheet(ss) {
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(REQUIRED_HEADERS);
    var headerRange = sheet.getRange(1, 1, 1, REQUIRED_HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#1F1D1B');
    headerRange.setFontColor('#FAF8F5');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function logServerError(code, details, context) {
  try {
    var ss = getTargetSpreadsheet();
    var errSheet = ss.getSheetByName(ERROR_SHEET_NAME);
    if (!errSheet) {
      errSheet = ss.insertSheet(ERROR_SHEET_NAME);
      errSheet.appendRow(['Timestamp (IST)', 'Error Code', 'Details', 'Context']);
    }
    var ts = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy hh:mm:ss a');
    errSheet.appendRow([ts, code, String(details).slice(0, 1000), String(context).slice(0, 500)]);
  } catch (e) {
    console.error('Failed to write Error_Logs:', e);
  }
}

function sanitizeText(value, maxLen) {
  if (value === null || value === undefined) return '';
  var cleaned = String(value).trim();
  if (/^[=+\-@]/.test(cleaned)) {
    cleaned = "'" + cleaned;
  }
  return cleaned.slice(0, maxLen);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendLeadNotificationEmails(lead) {
  try {
    var hasValidCustomerEmail =
      lead.email && lead.email !== '—' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email);

    var studioSubject = lead.isPhoneOnly
      ? 'Callback Request [' + lead.leadId + '] — ' + lead.phone
      : 'New Lead [' + lead.leadId + '] — ' + lead.fullName + ' (' + lead.projectType + ')';

    var studioHtml =
      '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5ddd0;border-radius:12px;overflow:hidden;">' +
      '<div style="background:#1F1D1B;color:#FAF8F5;padding:20px 24px;">' +
      '<div style="font-size:11px;letter-spacing:2px;color:#C9A978;text-transform:uppercase;">' +
      STUDIO_NAME +
      '</div>' +
      '<h2 style="margin:6px 0 0;font-size:20px;">' +
      (lead.isPhoneOnly ? 'New Instant Callback Number' : 'New Website Lead Received') +
      '</h2></div>' +
      '<div style="padding:20px 24px;background:#FAF8F5;color:#1F1D1B;font-size:13px;">' +
      '<table style="width:100%;border-collapse:collapse;">' +
      '<tr><td style="padding:6px 0;color:#666;">Lead ID</td><td style="padding:6px 0;font-weight:bold;">' + escapeHtml(lead.leadId) + '</td></tr>' +
      '<tr><td style="padding:6px 0;color:#666;">Phone Number</td><td style="padding:6px 0;font-weight:bold;font-size:15px;">' + escapeHtml(lead.phone) + '</td></tr>' +
      '<tr><td style="padding:6px 0;color:#666;">Customer Name</td><td style="padding:6px 0;">' + escapeHtml(lead.fullName) + '</td></tr>' +
      '<tr><td style="padding:6px 0;color:#666;">Email</td><td style="padding:6px 0;">' + escapeHtml(lead.email) + '</td></tr>' +
      '<tr><td style="padding:6px 0;color:#666;">Location</td><td style="padding:6px 0;">' + escapeHtml(lead.location) + '</td></tr>' +
      '<tr><td style="padding:6px 0;color:#666;">Project Type</td><td style="padding:6px 0;">' + escapeHtml(lead.projectType) + '</td></tr>' +
      '<tr><td style="padding:6px 0;color:#666;">Budget Range</td><td style="padding:6px 0;">' + escapeHtml(lead.budgetRange) + '</td></tr>' +
      '<tr><td style="padding:6px 0;color:#666;">Source</td><td style="padding:6px 0;">' + escapeHtml(lead.leadSource) + '</td></tr>' +
      '<tr><td style="padding:6px 0;color:#666;">Notes</td><td style="padding:6px 0;">' + escapeHtml(lead.message) + '</td></tr>' +
      '</table></div></div>';

    var emailOpts = {
      to: STUDIO_EMAIL,
      subject: studioSubject,
      htmlBody: studioHtml,
    };
    if (hasValidCustomerEmail) {
      emailOpts.replyTo = lead.email;
    }
    MailApp.sendEmail(emailOpts);

    if (hasValidCustomerEmail) {
      var customerSubject =
        'Thank you for contacting ' + STUDIO_NAME + ' (Ref: ' + lead.leadId + ')';
      var customerHtml =
        '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5ddd0;border-radius:12px;overflow:hidden;">' +
        '<div style="background:#1F1D1B;color:#FAF8F5;padding:24px;">' +
        '<div style="font-size:11px;letter-spacing:2px;color:#C9A978;text-transform:uppercase;">' +
        STUDIO_NAME +
        '</div>' +
        '<h2 style="margin:6px 0 0;font-size:22px;">We Have Received Your Enquiry</h2>' +
        '</div>' +
        '<div style="padding:24px;background:#FAF8F5;color:#1F1D1B;font-size:14px;line-height:1.6;">' +
        '<p>Dear <strong>' + escapeHtml(lead.fullName) + '</strong>,</p>' +
        '<p>Thank you for reaching out regarding <strong>' + escapeHtml(lead.projectType) + '</strong> in <strong>' + escapeHtml(lead.location) + '</strong>. Your consultation brief has been logged under reference <strong>' + escapeHtml(lead.leadId) + '</strong>.</p>' +
        '<p>Our principal design team will contact you shortly on <strong>' + escapeHtml(lead.phone) + '</strong>.</p>' +
        '<hr style="border:none;border-top:1px solid #e5ddd0;margin:20px 0;" />' +
        '<p style="font-size:12px;color:#4A453F;margin:0;"><strong>' + STUDIO_NAME + '</strong><br/>' +
        STUDIO_ADDRESS + '<br/>Phone / WhatsApp: ' + STUDIO_PHONE + '</p>' +
        '</div></div>';

      MailApp.sendEmail({
        to: lead.email,
        replyTo: STUDIO_EMAIL,
        subject: customerSubject,
        htmlBody: customerHtml,
      });
    }
  } catch (mailErr) {
    logServerError('MAILAPP_WARNING', String(mailErr), lead.leadId);
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

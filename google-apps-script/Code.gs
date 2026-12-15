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
    var cached = cache.get('google_reviews_4plus_v2');
    if (cached) {
      return ContentService.createTextOutput(cached).setMimeType(ContentService.MimeType.JSON);
    }

    var props = PropertiesService.getScriptProperties();
    var apiKey = props.getProperty('GOOGLE_PLACES_API_KEY');
    var placeId = props.getProperty('GOOGLE_PLACE_ID');

    // Mode A: Automatic Live Google Places API (sorted newest first, 15-min cache)
    if (apiKey && placeId) {
      var legacyUrl =
        'https://maps.googleapis.com/maps/api/place/details/json?place_id=' +
        encodeURIComponent(placeId) +
        '&fields=rating,user_ratings_total,reviews&reviews_sort=newest&key=' +
        encodeURIComponent(apiKey);
      var res = UrlFetchApp.fetch(legacyUrl, {
        method: 'get',
        muteHttpExceptions: true,
      });

      if (res.getResponseCode() === 200) {
        var json = JSON.parse(res.getContentText());
        var result = json.result || {};
        var allReviews = Array.isArray(result.reviews) ? result.reviews : [];
        var filtered = [];

        for (var i = 0; i < allReviews.length; i++) {
          var r = allReviews[i];
          if (Number(r.rating) >= 4) {
            filtered.push({
              authorName: r.author_name || 'Verified Google Reviewer',
              authorPhoto: r.profile_photo_url || '',
              authorUri: r.author_url || '',
              rating: Number(r.rating),
              text: r.text || '',
              relativeTime: r.relative_time_description || 'Recent review',
            });
          }
        }

        if (filtered.length > 0) {
          var apiPayload = JSON.stringify({
            configured: true,
            overallRating: result.rating || 5,
            totalReviews: result.user_ratings_total || filtered.length,
            reviews: filtered,
          });
          // Short 15-minute cache (900s) so newly posted Google reviews appear promptly
          cache.put('google_reviews_4plus_v2', apiPayload, 900);
          return ContentService.createTextOutput(apiPayload).setMimeType(ContentService.MimeType.JSON);
        }
      } else {
        logServerError('PLACES_API_HTTP_' + res.getResponseCode(), res.getContentText(), placeId);
      }
    }

    // Mode B: Free Google_Reviews Sheet Tab (newest bottom rows returned first)
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var reviewSheet = ss.getSheetByName('Google_Reviews');
    if (!reviewSheet) {
      reviewSheet = ss.insertSheet('Google_Reviews');
      reviewSheet.appendRow([
        'Reviewer Name',
        'Rating',
        'Review Text',
        'Relative Time',
        'Author Photo URL',
        'Show on Website',
      ]);
      reviewSheet
        .getRange(1, 1, 1, 6)
        .setFontWeight('bold')
        .setBackground('#1F1D1B')
        .setFontColor('#FAF8F5');
      reviewSheet.setFrozenRows(1);
    }

    var values = reviewSheet.getDataRange().getValues();
    var sheetReviews = [];
    var ratingSum = 0;
    for (var rowIdx = values.length - 1; rowIdx >= 1; rowIdx--) {
      var row = values[rowIdx];
      var reviewerName = String(row[0] || '').trim();
      var ratingNum = Number(row[1] || 0);
      var reviewText = String(row[2] || '').trim();
      var relTime = String(row[3] || 'Verified Google Review').trim();
      var photoUrl = String(row[4] || '').trim();
      var showFlag = String(row[5] || 'Yes').trim().toLowerCase();

      if (reviewerName && reviewText && ratingNum >= 4 && showFlag !== 'no' && showFlag !== 'false') {
        ratingSum += ratingNum;
        sheetReviews.push({
          authorName: reviewerName,
          authorPhoto: photoUrl,
          rating: ratingNum,
          text: reviewText,
          relativeTime: relTime,
        });
      }
    }

    if (sheetReviews.length > 0) {
      var sheetPayload = JSON.stringify({
        configured: true,
        overallRating: Number((ratingSum / sheetReviews.length).toFixed(1)),
        totalReviews: sheetReviews.length,
        reviews: sheetReviews,
      });
      return ContentService.createTextOutput(sheetPayload).setMimeType(ContentService.MimeType.JSON);
    }

    return jsonResponse({
      configured: false,
      reviews: [],
      message: 'Add Featurable Widget ID, Places API keys, or rows in Google_Reviews tab.',
    });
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
    var isProgressive = payload.mode === 'progressive_upsert';
    var incomingLeadId = sanitizeText(payload.leadId, 40);
    var requestedStatus = sanitizeText(payload.submissionStatus, 40);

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
      (isProgressive
        ? 'Scroll-Triggered Contact Popup'
        : isPhoneOnly
        ? 'Quick Phone Callback'
        : 'Website Enquiry Form');
    var privacyConsent = payload.privacyConsent === true || payload.privacyConsent === 'true';

    if (!isPhoneOnly && !isProgressive) {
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
      // Clean defaults for Phone-Only Callback or Progressive Step-1 leads
      fullName = fullName || (isProgressive ? 'Incomplete Enquiry' : 'Callback Request');
      email = email || '—';
      location = location || 'Hyderabad (To Confirm)';
      projectType = projectType || 'Callback Request';
      budgetRange = budgetRange || 'To Discuss';
      expectedTimeline = expectedTimeline || 'Immediate Callback';
    }

    // 3. Duplicate & basic rate-limit check (skip dedup when updating an existing progressive leadId)
    var cache = CacheService.getScriptCache();
    var isUpdatingExisting = Boolean(isProgressive && incomingLeadId);
    var dedupRaw = isPhoneOnly || isProgressive
      ? normalizedPhone + '|' + leadSource
      : email + '|' + normalizedPhone + '|' + projectType;
    var dedupKey = 'dedup_' + Utilities.base64EncodeWebSafe(dedupRaw).slice(0, 60);

    if (!isUpdatingExisting && cache.get(dedupKey)) {
      return jsonResponse({
        success: false,
        duplicate: true,
        message:
          'We already received your number in the last few minutes. Our design advisor will call you shortly.',
      });
    }

    var rateRaw = isPhoneOnly || isProgressive ? normalizedPhone : email;
    var rateKey = 'rate_' + Utilities.base64EncodeWebSafe(rateRaw).slice(0, 60);
    var recentCount = Number(cache.get(rateKey) || '0');
    if (!isUpdatingExisting && recentCount >= 5) {
      return jsonResponse({
        success: false,
        error: 'Too many requests in a short period. Please call us directly at ' + STUDIO_PHONE + '.',
      });
    }

    // 4. Open target spreadsheet & ensure worksheet + headers exist
    var ss = getTargetSpreadsheet();
    var sheet = ensureEnquirySheet(ss);

    // 5. Reuse existing Lead ID when updating, or generate a new one
    var now = new Date();
    var datePart = Utilities.formatDate(now, 'Asia/Kolkata', 'yyyyMMdd');
    var randomPart = Math.floor(1000 + Math.random() * 9000);
    var leadId = incomingLeadId || 'LD-' + datePart + '-' + randomPart;
    var submissionDate = Utilities.formatDate(now, 'Asia/Kolkata', 'dd-MMM-yyyy hh:mm:ss a');
    var finalStatus =
      requestedStatus || (isPhoneOnly ? 'New Callback' : isProgressive ? 'Incomplete' : 'Verified & Saved');

    // 6. Upsert row mapped strictly to columns 1..12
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
      finalStatus,
    ];

    var targetRowNumber = 0;
    if (isUpdatingExisting && sheet.getLastRow() > 1) {
      var idValues = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
      for (var rIdx = idValues.length - 1; rIdx >= 0; rIdx--) {
        if (String(idValues[rIdx][0]).trim() === incomingLeadId) {
          targetRowNumber = rIdx + 2;
          sheet.getRange(targetRowNumber, 1, 1, row.length).setValues([row]);
          break;
        }
      }
    }

    if (targetRowNumber === 0) {
      sheet.appendRow(row);
      targetRowNumber = sheet.getLastRow();
      cache.put(dedupKey, leadId, 300);
      cache.put(rateKey, String(recentCount + 1), 600);
    }

    // 7. Send instant email notification on new lead creation or final completion
    if (!isUpdatingExisting || finalStatus === 'Completed' || finalStatus === 'New') {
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
        isPhoneOnly: isPhoneOnly || (isProgressive && finalStatus === 'Incomplete'),
      });
    }

    return jsonResponse({
      success: true,
      leadId: leadId,
      submissionDate: submissionDate,
      rowNumber: targetRowNumber,
      message: isPhoneOnly
        ? 'Thank you! Your number is saved. Our design advisor will call you shortly.'
        : finalStatus === 'Incomplete'
        ? 'Phone number saved. Continue to add your project details.'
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

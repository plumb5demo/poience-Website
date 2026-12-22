/**
 * POIENCE enquiry endpoint (Google Apps Script web app).
 *
 * For every POST from the website form it:
 *   1. validates the data on the server and rejects bots (honeypot, minimum fill time)
 *   2. ignores a repeated submission (same idempotency key), so a double click never makes a second row
 *   3. saves the enquiry as ONE row in the right tab of the Google Sheet:
 *        Owner Leads or Tenant Leads (the Enquiry type column says exactly what the enquiry was)
 *   4. emails the team (the addresses in TEAM_EMAILS below, or in the INFO_EMAIL script property if it is set)
 *   5. emails an acknowledgement to the customer if they gave an email address
 *
 * Setup is in apps-script/README.md. Emails and the sheet ID are stored in Script Properties, never in the website code.
 * Run setupSheets() once from the editor to create the two tabs.
 */
var TYPES = {
  'owner-registration': 'Owner registration', 'property-assessment': 'Property assessment', 'property-management': 'Property management',
  'tenant-home': 'Tenant requirement: find a home', 'notice-period': 'Notice period', 'earn-while-you-exit': 'Earn While You Exit',
  'exit-valuation': 'Exit valuation', 'property-maintenance': 'Property maintenance', 'product-enquiry': 'Product enquiry',
  'provider-registration': 'Service provider registration', 'business-partnership': 'Business partnership', 'general-enquiry': 'General enquiry',
  'support-owner': 'Existing owner support', 'support-tenant': 'Existing tenant support'
};
var EXISTING = { 'support-owner': 1, 'support-tenant': 1 };

/* ---------- Sheet layout: two tabs ---------- */
/* Every enquiry is emailed to all of these addresses. Change them here if the team changes. */
var TEAM_EMAILS = 'info@poience.com, poiencewebsite@gmail.com';

var COMMON = ['Timestamp', 'Enquiry type', 'Full name', 'Mobile', 'Email', 'Contact method', 'Contact time'];
var TRACK = ['Status', 'Assigned to', 'Follow-up date', 'Notes', 'Notification to', 'Notification status', 'Page', 'Key'];
var STATUSES = ['New', 'Contacted', 'Site visit planned', 'Quote / proposal sent', 'Converted', 'Closed - not interested'];

/* Form field name -> column heading */
var FIELD = {
  role: 'I am a', location: 'Property location', building: 'Building', property_type: 'Property type', configuration: 'Configuration',
  furnishing: 'Furnishing', property_status: 'Property status', expected_rent: 'Expected rent', available_date: 'Available from',
  pref_location: 'Preferred location', budget: 'Budget', movein_date: 'Move-in date', parking: 'Parking', current_address: 'Current address',
  moveout_date: 'Move-out date', owner_details: 'Owner details', maint_category: 'Maintenance category', service_date: 'Service date',
  inspection_date: 'Inspection date', product_category: 'Product category', service_category: 'Service category', issue_category: 'Issue category'
};

var TABS = [
  { name: 'Owner Leads', color: '#1A2842',
    fields: ['location', 'building', 'property_type', 'configuration', 'furnishing', 'property_status', 'expected_rent', 'available_date', 'maint_category', 'service_date', 'inspection_date', 'issue_category', 'product_category', 'service_category'] },
  { name: 'Tenant Leads', color: '#C48762',
    fields: ['pref_location', 'budget', 'movein_date', 'parking', 'current_address', 'moveout_date', 'owner_details', 'location', 'building', 'property_type', 'configuration', 'furnishing', 'property_status', 'maint_category', 'service_date', 'inspection_date', 'issue_category', 'product_category'] }
];
var TENANT_TYPES = ['tenant-home', 'notice-period', 'earn-while-you-exit', 'support-tenant'];
/** Which tab an enquiry belongs to: tenant enquiries go to Tenant Leads, everything else to Owner Leads.
    Exit valuation, maintenance, products and general questions follow the "I am a" answer (Tenant -> Tenant Leads). */
function tabFor_(d) {
  var tenant = TENANT_TYPES.indexOf(d.type) > -1 || String(d.role).toLowerCase() === 'tenant';
  if (d.type === 'owner-registration' || d.type === 'property-assessment' || d.type === 'property-management' || d.type === 'support-owner') tenant = false;
  return tenant ? TABS[1] : TABS[0];
}
function tabColumns_(tab) { return COMMON.concat(tab.fields.map(function (f) { return FIELD[f]; }), ['Requirement'], TRACK); }

/* ---------- Which inbox receives which enquiry ----------
   Values are Script Property names. A request goes to exactly one inbox, never to all of them.
   If that property is empty, the enquiry goes to INFO_EMAIL instead, so with only INFO_EMAIL set, everything arrives there.
   With nothing set, every enquiry goes to TEAM_EMAILS (both addresses). INFO_EMAIL can override it, with addresses separated by commas. */
var ROUTES = {
  'property-maintenance': 'MAINTENANCE_EMAIL',
  'support-owner': 'SUPPORT_EMAIL', 'support-tenant': 'SUPPORT_EMAIL',
  'owner-registration': 'OWNER_EMAIL', 'property-assessment': 'OWNER_EMAIL', 'property-management': 'OWNER_EMAIL',
  'tenant-home': 'TENANT_EMAIL', 'notice-period': 'TENANT_EMAIL', 'earn-while-you-exit': 'TENANT_EMAIL',
  'exit-valuation': 'BY_ROLE',                       // owner -> OWNER_EMAIL, tenant -> TENANT_EMAIL
  'product-enquiry': 'ENQUIRY_EMAIL', 'provider-registration': 'ENQUIRY_EMAIL', 'business-partnership': 'ENQUIRY_EMAIL', 'general-enquiry': 'ENQUIRY_EMAIL'
};
function route_(d, props) {
  var key = ROUTES[d.type] || 'INFO_EMAIL';
  if (key === 'BY_ROLE') key = (String(d.role).toLowerCase() === 'tenant') ? 'TENANT_EMAIL' : 'OWNER_EMAIL';
  return list_(props.getProperty(key)) || list_(props.getProperty('INFO_EMAIL')) || list_(TEAM_EMAILS);
}
/** A property may hold one address or several separated by commas, for example: info@poience.com, poiencewebsite@gmail.com. Every valid address receives the email. */
function list_(v) {
  return String(v || '').split(/[,;\s]+/).filter(function (x) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x); }).join(',');
}

function doGet() { return json_({ ok: true, service: 'POIENCE enquiry endpoint' }); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var err = validate_(d);
    if (err) return json_({ ok: false, error: err });

    var ss = ss_();
    if (hasKey_(ss, d.key)) return json_({ ok: true, duplicate: true });

    var tab = tabFor_(d);
    var cols = tabColumns_(tab);
    var sheet = prepareTab_(ss, tab.name, cols, tab.color);

    var props = PropertiesService.getScriptProperties();
    var existing = !!EXISTING[d.type];
    var to = route_(d, props);

    var row = {
      'Timestamp': new Date(), 'Enquiry type': TYPES[d.type], 'Full name': d.name, 'Mobile': d.mobile, 'Email': d.email,
      'Contact method': d.contact_method, 'Contact time': d.contact_time, 'Requirement': d.message,
      'Status': 'New', 'Notification to': to || '(not set)', 'Notification status': 'Pending', 'Page': d.page, 'Key': d.key
    };
    tab.fields.forEach(function (f) { row[FIELD[f]] = d[f]; });
    append_(sheet, cols, row);
    SpreadsheetApp.flush();

    var status = notify_(d, to, existing, tab.name);
    setCell_(sheet, cols, 'Notification status', status);
    return json_({ ok: true });
  } catch (ex) {
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function validate_(d) {
  if (!d || typeof d !== 'object') return 'bad request';
  if (!TYPES[d.type]) return 'bad type';
  if (d.website) return 'rejected';                                                    // honeypot
  if (Number(d.elapsed) < 2000) return 'too fast';                                      // bots fill instantly
  if (d.consent !== true) return 'consent required';
  if (!d.key || !/^[A-Za-z0-9-]{8,64}$/.test(d.key)) return 'bad key';
  if (!d.name || String(d.name).length > 120) return 'name required';
  var digits = String(d.mobile || '').replace(/\D/g, '');
  if (!/^[+0-9()\s-]+$/.test(String(d.mobile || '')) || digits.length < 10 || digits.length > 13) return 'mobile invalid';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return 'email invalid';
  if (!d.message || !String(d.message).trim()) return 'description required';
  return '';
}

/** Stops spreadsheet formula injection and trims length. Text that starts with = + - @ is stored as plain text. */
function safe_(v) {
  if (v instanceof Date) return v;
  if (v === undefined || v === null) return '';
  var s = String(v).slice(0, 1600).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

/* ---------- Sheet helpers ---------- */
function ss_() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
/** Returns the tab, creating it (with header, formatting and the Status dropdown) when it does not exist yet. */
function prepareTab_(ss, name, columns, color) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.clear();
    sh.appendRow(columns);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, columns.length).setFontWeight('bold').setBackground('#1A2842').setFontColor('#FFFFFF');
    if (color) sh.setTabColor(color);
    var sc = columns.indexOf('Status') + 1;
    if (sc > 0) sh.getRange(2, sc, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build());
    var tc = columns.indexOf('Timestamp') + 1;
    if (tc > 0) sh.getRange(2, tc, 999, 1).setNumberFormat('dd-mmm-yyyy hh:mm');
    sh.setColumnWidths(1, columns.length, 140);
    var rc = columns.indexOf('Requirement') + 1;
    if (rc > 0) { sh.setColumnWidth(rc, 320); sh.getRange(2, rc, 999, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP); }
    sh.hideColumns(columns.indexOf('Key') + 1);                // technical column used to ignore a double submit
  }
  return sh;
}
function append_(sh, columns, obj) {
  sh.appendRow(columns.map(function (c) { return safe_(obj[c]); }));
}
function setCell_(sh, columns, column, value) {
  sh.getRange(sh.getLastRow(), columns.indexOf(column) + 1).setValue(value);
}
/** True when this submission key is already in a tab, so a double click never makes a second row. */
function hasKey_(ss, key) {
  for (var t = 0; t < TABS.length; t++) {
    var sh = ss.getSheetByName(TABS[t].name);
    var last = sh ? sh.getLastRow() : 0;
    if (last < 2) continue;
    var cols = tabColumns_(TABS[t]);
    var keys = sh.getRange(2, cols.indexOf('Key') + 1, last - 1, 1).getValues();
    for (var i = keys.length - 1; i >= 0; i--) if (keys[i][0] === key) return true;
  }
  return false;
}

/* ---------- Emails ---------- */
function notify_(d, to, existing, tabName) {
  var out = [];
  var name = String(d.name).replace(/[\r\n]+/g, ' ').slice(0, 80);
  var lines = ['Type: ' + TYPES[d.type], 'Sheet tab: ' + tabName, 'Customer: ' + (existing ? 'Existing' : 'New') + ' ' + (d.role || ''), 'Name: ' + name, 'Mobile: ' + d.mobile,
    'Email: ' + (d.email || '-'), 'Preferred contact: ' + (d.contact_method || '-') + ' ' + (d.contact_time || ''), '', 'Details:'];
  Object.keys(FIELD).forEach(function (k) {
    if (k !== 'role' && d[k]) lines.push(k.replace(/_/g, ' ') + ': ' + d[k]);
  });
  lines.push('', 'Requirement:', d.message);
  try {
    if (!to) { out.push('Team email not set'); }
    else {
      var opts = { name: 'POIENCE Enquiries' };
      if (d.email) opts.replyTo = d.email;
      MailApp.sendEmail(to, 'New enquiry: ' + TYPES[d.type] + ' - ' + name, lines.join('\n'), opts);
      out.push('Team emailed');
    }
  } catch (e1) { out.push('Team email failed: ' + String(e1).slice(0, 80)); }
  if (d.email) {
    try {
      MailApp.sendEmail(d.email, 'POIENCE: we have received your enquiry',
        'Hello ' + name + ',\n\nThank you for contacting POIENCE.\n' +
        'Our team will review your requirement and contact you with the next steps.\n\nPOIENCE Private Limited\nYour Property. Every Need. One Place.',
        { name: 'POIENCE' });
      out.push('Customer acknowledged');
    } catch (e2) { out.push('Customer email failed'); }
  }
  return out.join('; ');
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- One-time setup (run from the editor) ---------- */

/** Creates the two tabs with their headings, colours and the Status dropdown. Safe to run again (existing tabs are left as they are). */
function setupSheets() {
  var ss = ss_();
  ss.setSpreadsheetTimeZone('Asia/Kolkata');                 // timestamps show in Indian time
  TABS.forEach(function (t) { prepareTab_(ss, t.name, tabColumns_(t), t.color); });
  Logger.log('Tabs ready: ' + TABS.map(function (t) { return t.name; }).join(', '));
}

/** Run once from the editor to check configuration (sends nothing). */
function checkSetup() {
  var p = PropertiesService.getScriptProperties();
  ['INFO_EMAIL', 'SUPPORT_EMAIL', 'MAINTENANCE_EMAIL', 'ENQUIRY_EMAIL', 'OWNER_EMAIL', 'TENANT_EMAIL'].forEach(function (k) {
    Logger.log(k + ': ' + (list_(p.getProperty(k)) || (k === 'INFO_EMAIL' ? 'NOT SET or not a valid address (required)' : 'not set (falls back to INFO_EMAIL)')));
  });
  Logger.log('SHEET_ID: ' + (p.getProperty('SHEET_ID') || '(using the sheet this script is attached to)'));
  Logger.log('Emails go to: ' + (list_(p.getProperty('INFO_EMAIL')) || list_(TEAM_EMAILS)));
  try { Logger.log('Sheet found: ' + ss_().getName()); } catch (e) { Logger.log('Sheet NOT found: check SHEET_ID'); }
}

/** Optional: sends a test row and test email through the same path as the website (uses the INFO_EMAIL). */
function testSubmission() {
  var fake = { postData: { contents: JSON.stringify({ type: 'owner-registration', role: 'Property owner', name: 'Test Owner', mobile: '9999999999', email: '',
    location: 'Velachery', building: 'Test apartment', property_type: 'Apartment', configuration: '2 BHK', furnishing: 'Semi-furnished', property_status: 'Vacant',
    expected_rent: '20000', message: 'This is a test enquiry. You can delete this row.', consent: true, elapsed: 5000, key: 'test-' + new Date().getTime(), page: 'apps-script test' }) } };
  Logger.log(doPost(fake).getContent());
}

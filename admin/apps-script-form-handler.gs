// form handler for the site (Apps Script web app)

// private sheet, not the public content one, so prayer requests aren't exposed
const SUBMISSIONS_SHEET_ID = "1u4Hl55t7WXWiVQurJAf3DsJHvVZXw-Vv17rMwPq96n0";
const SUBMISSIONS_TAB = "submissions";

// TODO: churchoffice@stlukeslutheranchurch.org before launch
const NOTIFY_TO = "drew@bradthomasdisability.com";

const NAVY = "#15233F", BLUE = "#2f6fb0", GOLD = "#b8884a", CREAM = "#F7F9FC",
      LIGHT = "#EAF0F8", INK = "#15233F", GRAY = "#8893a8", CALL = "#F4F7FC", LINE = "#e6ebf3";

function doPost(e) {
  try {
    const raw = (e.postData && e.postData.contents) ? JSON.parse(e.postData.contents) : (e.parameter || {});
    const form = String(raw.form || "contact").toLowerCase();
    const name = String(raw.Name || "").replace(/\s+/g, " ").trim();
    const email = String(raw.Email || "").trim();
    const phone = String(raw.Phone || "").trim();
    if (!name || !email) return jsonResponse({ ok: false, error: "name and email are required" });

    const message = String(raw.Message || "").trim();
    const prayer = String(raw["Prayer Request"] || "").trim();
    const interests = [].concat(raw.Interest || []).filter(String);

    let details;
    if (form === "prayer") details = prayer;
    else if (form === "serve") details = (interests.length ? "Interests: " + interests.join(", ") : "") + (message ? "\nNote: " + message : "");
    else details = message;

    appendRow_(form, name, email, phone, details);
    sendNotification_(form, { name: name, email: email, phone: phone, message: message, prayer: prayer, interests: interests });
    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doGet() {
  return jsonResponse({ ok: true, msg: "St. Luke's form handler. POST to submit." });
}

function jsonResponse(p) {
  return ContentService.createTextOutput(JSON.stringify(p)).setMimeType(ContentService.MimeType.JSON);
}

function appendRow_(form, name, email, phone, details) {
  const ss = SpreadsheetApp.openById(SUBMISSIONS_SHEET_ID);
  let sh = ss.getSheetByName(SUBMISSIONS_TAB);
  if (!sh) { sh = ss.insertSheet(SUBMISSIONS_TAB); sh.appendRow(["timestamp", "form", "name", "email", "phone", "details"]); }
  sh.appendRow([new Date(), form, name, email, phone, details]);
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/\n/g, "<br>");
}

function sendNotification_(form, d) {
  const first = d.name.split(" ")[0] || "there";
  let label, intro, subject, rows;
  if (form === "prayer") {
    label = "New prayer request"; intro = "A prayer request came in through the website.";
    subject = "New prayer request from " + d.name;
    rows = fieldRow_("Name", esc(d.name)) + fieldRow_("Email", mailLink_(d.email))
         + (d.phone ? fieldRow_("Phone", esc(d.phone)) : "") + calloutRow_("Prayer request", d.prayer);
  } else if (form === "serve") {
    label = "New volunteer sign-up"; intro = "Someone wants to get involved.";
    subject = "New volunteer sign-up from " + d.name;
    rows = fieldRow_("Name", esc(d.name)) + fieldRow_("Email", mailLink_(d.email))
         + (d.phone ? fieldRow_("Phone", esc(d.phone)) : "")
         + (d.interests.length ? interestsRow_("Where they'd like to help", d.interests) : "")
         + (d.message ? calloutRow_("Anything else", d.message) : "");
  } else {
    label = "New message from the website"; intro = "Someone reached out through the website.";
    subject = "New website message from " + d.name;
    rows = fieldRow_("Name", esc(d.name)) + fieldRow_("Email", mailLink_(d.email))
         + (d.phone ? fieldRow_("Phone", esc(d.phone)) : "") + calloutRow_("Message", d.message);
  }
  MailApp.sendEmail(NOTIFY_TO, subject, buildPlain_(form, d), { htmlBody: shell_(label, intro, rows, first, d.email), replyTo: d.email });
}

function buildPlain_(form, d) {
  const lines = [];
  lines.push(form === "prayer" ? "NEW PRAYER REQUEST" : form === "serve" ? "NEW VOLUNTEER SIGN-UP" : "NEW MESSAGE FROM THE WEBSITE", "");
  lines.push("Name: " + d.name, "Email: " + d.email);
  if (d.phone) lines.push("Phone: " + d.phone);
  lines.push("");
  if (form === "prayer") lines.push("Prayer request:", d.prayer);
  else if (form === "serve") {
    if (d.interests.length) lines.push("Where they'd like to help:", d.interests.map(function (i) { return "- " + i; }).join("\n"));
    if (d.message) lines.push("", "Anything else:", d.message);
  } else lines.push("Message:", d.message);
  lines.push("", "Reply to " + (d.name.split(" ")[0] || "them") + ": " + d.email, "",
    "St. Luke's Lutheran Church, 1210 W Belt Line Rd, Richardson, TX 75080");
  return lines.join("\n");
}

function fieldRow_(label, valueHtml) {
  return '<tr><td style="padding:14px 0;border-bottom:1px solid ' + LINE + ';">'
    + '<div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:' + GRAY + ';padding-bottom:5px;">' + esc(label) + '</div>'
    + '<div style="font-family:Georgia,serif;font-size:16px;color:' + INK + ';line-height:1.45;">' + valueHtml + '</div></td></tr>';
}
function interestsRow_(label, items) {
  const lines = items.map(function (i) {
    return '<div style="font-family:Georgia,serif;font-size:15px;color:' + INK + ';line-height:1.8;"><span style="color:' + GOLD + ';">&#10003;</span>&nbsp;&nbsp;' + esc(i) + '</div>';
  }).join("");
  return '<tr><td style="padding:14px 0;border-bottom:1px solid ' + LINE + ';"><div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:' + GRAY + ';padding-bottom:6px;">' + esc(label) + '</div>' + lines + '</td></tr>';
}
function calloutRow_(label, value) {
  return '<tr><td style="padding:18px 0 2px;"><div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:' + GRAY + ';padding-bottom:8px;">' + esc(label) + '</div>'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="' + CALL + '" style="background:' + CALL + ';border-left:3px solid ' + GOLD + ';padding:16px 18px;font-family:Georgia,serif;font-size:16px;color:#28344e;line-height:1.55;font-style:italic;">' + esc(value) + '</td></tr></table></td></tr>';
}
function mailLink_(addr) {
  return '<a href="mailto:' + esc(addr) + '" style="color:' + BLUE + ';text-decoration:none;">' + esc(addr) + '</a>';
}
function cta_(first, email) {
  return '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px auto 2px;"><tr><td bgcolor="' + NAVY + '" style="background:' + NAVY + ';border-radius:4px;"><a href="mailto:' + esc(email) + '?subject=Re%3A%20your%20note%20to%20St.%20Luke%27s" style="display:inline-block;padding:14px 34px;font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:' + CREAM + ';text-decoration:none;font-weight:600;">Reply to ' + esc(first) + '</a></td></tr></table>';
}
function shell_(label, intro, rows, first, email) {
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>'
    + '<body style="margin:0;padding:0;background:' + CREAM + ';">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="' + CREAM + '" style="background:' + CREAM + ';"><tr><td align="center" style="padding:30px 12px;">'
    + '<table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0" style="width:480px;max-width:480px;background:#FFFFFF;">'
    + '<tr><td bgcolor="' + NAVY + '" align="center" style="background:' + NAVY + ';padding:32px 24px 26px;"><div style="font-family:Georgia,serif;font-size:30px;color:' + GOLD + ';line-height:1;">&#10013;</div><div style="font-family:Georgia,serif;font-size:16px;color:' + LIGHT + ';letter-spacing:0.05em;padding-top:11px;">St. Luke\'s Lutheran Church</div></td></tr>'
    + '<tr><td bgcolor="' + LIGHT + '" align="center" style="background:' + LIGHT + ';padding:13px 20px;font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:' + BLUE + ';font-weight:600;">' + esc(label) + '</td></tr>'
    + '<tr><td style="padding:28px 34px 20px;"><div style="font-family:Georgia,serif;font-size:17px;color:' + INK + ';line-height:1.5;padding-bottom:4px;">' + esc(intro) + '</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + rows + '</table>' + cta_(first, email) + '</td></tr>'
    + '<tr><td bgcolor="' + NAVY + '" align="center" style="background:' + NAVY + ';padding:22px 24px;"><div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;color:#9fb0cc;line-height:1.7;letter-spacing:0.03em;">Sent from the St. Luke\'s Lutheran Church website<br>1210 W Belt Line Rd, Richardson, TX 75080</div></td></tr>'
    + '</table></td></tr></table></body></html>';
}

function authorize() { SpreadsheetApp.openById(SUBMISSIONS_SHEET_ID); MailApp.getRemainingDailyQuota(); }

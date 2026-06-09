"""sends test emails for the three website forms"""

import os, sys, smtplib, ssl
from email.message import EmailMessage
from email.utils import formataddr
from urllib.parse import quote
from pathlib import Path
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[3]
load_dotenv(ROOT / ".env")
USER = os.environ["GMAIL_USER"]
PWD = os.environ["GMAIL_APP_PASSWORD"]
TO = sys.argv[1] if len(sys.argv) > 1 else "drew@bradthomasdisability.com"

NAVY = "#15233F"; BLUE = "#2f6fb0"; GOLD = "#b8884a"; CREAM = "#F7F9FC"
LIGHT = "#EAF0F8"; INK = "#15233F"; GRAY = "#8893a8"; CALL = "#F4F7FC"; LINE = "#e6ebf3"


def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))


def field_row(label, value_html, last=False):
    border = "" if last else f"border-bottom:1px solid {LINE};"
    return (f'<tr><td style="padding:14px 0;{border}">'
            f'<div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:{GRAY};padding-bottom:5px;">{esc(label)}</div>'
            f'<div style="font-family:Georgia,\'Times New Roman\',serif;font-size:16px;color:{INK};line-height:1.45;">{value_html}</div>'
            f'</td></tr>')


def interests_row(label, items):
    lines = "".join(
        f'<div style="font-family:Georgia,serif;font-size:15px;color:{INK};line-height:1.8;">'
        f'<span style="color:{GOLD};">&#10003;</span>&nbsp;&nbsp;{esc(i)}</div>' for i in items)
    return (f'<tr><td style="padding:14px 0;border-bottom:1px solid {LINE};">'
            f'<div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:{GRAY};padding-bottom:6px;">{esc(label)}</div>'
            f'{lines}</td></tr>')


def callout_row(label, value):
    return (f'<tr><td style="padding:18px 0 2px;">'
            f'<div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:{GRAY};padding-bottom:8px;">{esc(label)}</div>'
            f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
            f'<td bgcolor="{CALL}" style="background:{CALL};border-left:3px solid {GOLD};padding:16px 18px;font-family:Georgia,serif;font-size:16px;color:#28344e;line-height:1.55;font-style:italic;">{esc(value)}</td>'
            f'</tr></table></td></tr>')


def mail_link(addr):
    return f'<a href="mailto:{esc(addr)}" style="color:{BLUE};text-decoration:none;">{esc(addr)}</a>'


def cta(first, email):
    sub = quote("Re: your note to St. Luke's")
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px auto 2px;"><tr>'
            f'<td bgcolor="{NAVY}" style="background:{NAVY};border-radius:4px;">'
            f'<a href="mailto:{esc(email)}?subject={sub}" style="display:inline-block;padding:14px 34px;font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:{CREAM};text-decoration:none;font-weight:600;">Reply to {esc(first)}</a>'
            f'</td></tr></table>')


def shell(label, intro, rows_html, cta_html):
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:{CREAM};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{CREAM}" style="background:{CREAM};">
<tr><td align="center" style="padding:30px 12px;">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0" style="width:480px;max-width:480px;background:#FFFFFF;">
<tr><td bgcolor="{NAVY}" align="center" style="background:{NAVY};padding:32px 24px 26px;">
<div style="font-family:Georgia,serif;font-size:30px;color:{GOLD};line-height:1;">&#10013;</div>
<div style="font-family:Georgia,serif;font-size:16px;color:{LIGHT};letter-spacing:0.05em;padding-top:11px;">St. Luke's Lutheran Church</div>
</td></tr>
<tr><td bgcolor="{LIGHT}" align="center" style="background:{LIGHT};padding:13px 20px;font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:{BLUE};font-weight:600;">{esc(label)}</td></tr>
<tr><td style="padding:28px 34px 20px;">
<div style="font-family:Georgia,serif;font-size:17px;color:{INK};line-height:1.5;padding-bottom:4px;">{esc(intro)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">{rows_html}</table>
{cta_html}
</td></tr>
<tr><td bgcolor="{NAVY}" align="center" style="background:{NAVY};padding:22px 24px;">
<div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;color:#9fb0cc;line-height:1.7;letter-spacing:0.03em;">Sent from the St. Luke's Lutheran Church website<br>1210 W Belt Line Rd, Richardson, TX 75080</div>
</td></tr>
</table></td></tr></table></body></html>'''


def make_contact():
    rows = (field_row("Name", "Jane Visitor")
            + field_row("Email", mail_link("jane@example.com"))
            + field_row("Phone", "972-555-0123")
            + callout_row("Message", "Is the 10am service kid-friendly? Hoping to visit this Sunday."))
    html = shell("New message from the website", "Someone reached out through the website.", rows, cta("Jane", "jane@example.com"))
    text = ("NEW MESSAGE FROM THE WEBSITE\n\n"
            "Name: Jane Visitor\nEmail: jane@example.com\nPhone: 972-555-0123\n\n"
            "Message:\nIs the 10am service kid-friendly? Hoping to visit this Sunday.\n\n"
            "Reply to Jane: jane@example.com\n\n"
            "St. Luke's Lutheran Church, 1210 W Belt Line Rd, Richardson, TX 75080")
    return ("New website message from Jane Visitor", "jane@example.com", html, text)


def make_prayer():
    rows = (field_row("Name", "John Member")
            + field_row("Email", mail_link("john@example.com"))
            + callout_row("Prayer request", "Please pray for my mother who is having surgery on Thursday."))
    html = shell("New prayer request", "A prayer request came in through the website.", rows, cta("John", "john@example.com"))
    text = ("NEW PRAYER REQUEST\n\n"
            "Name: John Member\nEmail: john@example.com\n\n"
            "Prayer request:\nPlease pray for my mother who is having surgery on Thursday.\n\n"
            "Reply to John: john@example.com\n\n"
            "St. Luke's Lutheran Church, 1210 W Belt Line Rd, Richardson, TX 75080")
    return ("New prayer request from John Member", "john@example.com", html, text)


def make_serve():
    rows = (field_row("Name", "Maria Helper")
            + field_row("Email", mail_link("maria@example.com"))
            + field_row("Phone", "972-555-0188")
            + interests_row("Where they'd like to help", ["Free Community Breakfast", "Children & youth", "Wherever needed"])
            + callout_row("Anything else", "I have Saturday mornings free."))
    html = shell("New volunteer sign-up", "Someone wants to get involved.", rows, cta("Maria", "maria@example.com"))
    text = ("NEW VOLUNTEER SIGN-UP\n\n"
            "Name: Maria Helper\nEmail: maria@example.com\nPhone: 972-555-0188\n\n"
            "Where they'd like to help:\n- Free Community Breakfast\n- Children & youth\n- Wherever needed\n\n"
            "Anything else:\nI have Saturday mornings free.\n\n"
            "Reply to Maria: maria@example.com\n\n"
            "St. Luke's Lutheran Church, 1210 W Belt Line Rd, Richardson, TX 75080")
    return ("New volunteer sign-up from Maria Helper", "maria@example.com", html, text)


def main():
    batch = [make_contact(), make_prayer(), make_serve()]
    ctx = ssl.create_default_context()
    with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=ctx) as s:
        s.login(USER, PWD)
        for subject, replyto, html, text in batch:
            msg = EmailMessage()
            msg["From"] = formataddr(("St. Luke's Lutheran Church", USER))
            msg["To"] = TO
            msg["Reply-To"] = replyto
            msg["Subject"] = f"[TEST] {subject}"
            msg.set_content(text)
            msg.add_alternative(html, subtype="html")
            s.send_message(msg)
            print("sent ->", subject)
    print("All sent to", TO)


if __name__ == "__main__":
    main()

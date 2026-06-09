"""creates and seeds the site-content Google Sheet"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]  # Main/
sys.path.insert(0, str(ROOT / "projects" / "upwork-applicator"))

from dotenv import load_dotenv  # noqa: E402

load_dotenv(ROOT / ".env")

from google_auth import get_credentials, get_drive_service  # noqa: E402
from googleapiclient.discovery import build  # noqa: E402

SHEET_TITLE = "St. Luke's - Site Content"

SOUL_STORY = "https://www.soulstorywriter.net/"
EX = "Example event: edit or delete this row in the sheet. "

TABS = [
    (
        "media",
        ["key", "value", "notes"],
        [
            ["hero_image_url", "",
             "Optional. A wide photo (sanctuary, congregation, a cross). Leave blank to keep the warm gradient. Paste a public image link or a Google Drive 'anyone with link' URL."],
            ["hero_video_url", "",
             "Optional. A direct .mp4 or .webm link for a looping, muted hero video. Overrides the image if set. Leave blank for none."],
            ["pastor_photo_url", "",
             "Optional. A portrait photo of Pastor Linda (taller than wide). Leave blank to keep the placeholder."],
        ],
    ),
    (
        "sermons",
        ["date", "title", "excerpt", "link", "video_url", "featured"],
        [
            ["29 April 2026", "Values That Stick: Patience",
             "\"I woke up in the middle of the night this week from a nightmare that felt all too real...\"",
             SOUL_STORY, "", "yes"],
            ["14 April 2026", "Values That Stick: Joy",
             "\"When one of our kids was pretty young, they were struggling with a few things, some of it just wanting a place to belong...\"",
             SOUL_STORY, "", "yes"],
            ["06 April 2026", "Love that Shows Up",
             "\"I was at a conference last month and I heard this true story about a minister named Pastor Mark...\"",
             SOUL_STORY, "", "yes"],
        ],
    ),
    (
        # `date` is only a fallback label for events with a blank `start`
        "events",
        ["title", "start", "end", "repeats", "location", "description", "image_url", "featured", "date"],
        [
            ["Spring Concert", "2026-05-03 16:00", "2026-05-03 17:30", "once", "Sanctuary",
             EX + "A one-time, timed event.", "", "yes", ""],
            ["Christmas Eve Candlelight Service", "2026-12-24 17:00", "", "yearly", "Sanctuary",
             EX + "A fixed-date event; yearly rolls it forward every year.", "", "yes", ""],
            ["Fall Festival", "", "", "", "",
             EX + "No firm date yet; leave start blank, use the date column as a label.", "", "yes", "This fall"],
        ],
    ),
]


def create_sheet():
    creds = get_credentials()
    sheets_api = build("sheets", "v4", credentials=creds)
    drive_api = get_drive_service()

    body = {
        "properties": {"title": SHEET_TITLE},
        "sheets": [{"properties": {"title": t[0]}} for t in TABS],
    }
    created = sheets_api.spreadsheets().create(
        body=body, fields="spreadsheetId,sheets.properties"
    ).execute()
    sheet_id = created["spreadsheetId"]

    gid_by_title = {
        s["properties"]["title"]: s["properties"]["sheetId"]
        for s in created["sheets"]
    }

    data = []
    for title, headers, rows in TABS:
        data.append({"range": f"{title}!A1", "values": [headers] + rows})
    sheets_api.spreadsheets().values().batchUpdate(
        spreadsheetId=sheet_id,
        body={"valueInputOption": "RAW", "data": data},
    ).execute()

    requests = []
    for title, headers, _rows in TABS:
        gid = gid_by_title[title]
        requests.append({
            "repeatCell": {
                "range": {"sheetId": gid, "startRowIndex": 0, "endRowIndex": 1},
                "cell": {"userEnteredFormat": {
                    "backgroundColor": {"red": 0.96, "green": 0.94, "blue": 0.88},
                    "textFormat": {"bold": True},
                }},
                "fields": "userEnteredFormat(backgroundColor,textFormat)",
            }
        })
        requests.append({
            "updateSheetProperties": {
                "properties": {"sheetId": gid, "gridProperties": {"frozenRowCount": 1}},
                "fields": "gridProperties.frozenRowCount",
            }
        })
        requests.append({
            "autoResizeDimensions": {
                "dimensions": {"sheetId": gid, "dimension": "COLUMNS",
                               "startIndex": 0, "endIndex": len(headers)},
            }
        })
        if "featured" in headers:
            col = headers.index("featured")
            requests.append({
                "setDataValidation": {
                    "range": {"sheetId": gid, "startRowIndex": 1,
                              "startColumnIndex": col, "endColumnIndex": col + 1},
                    "rule": {
                        "condition": {"type": "ONE_OF_LIST", "values": [
                            {"userEnteredValue": "yes"}, {"userEnteredValue": "no"},
                        ]},
                        "showCustomUi": True, "strict": False,
                    },
                }
            })
        if "repeats" in headers:
            col = headers.index("repeats")
            requests.append({
                "setDataValidation": {
                    "range": {"sheetId": gid, "startRowIndex": 1,
                              "startColumnIndex": col, "endColumnIndex": col + 1},
                    "rule": {
                        "condition": {"type": "ONE_OF_LIST", "values": [
                            {"userEnteredValue": "once"}, {"userEnteredValue": "yearly"},
                        ]},
                        "showCustomUi": True, "strict": False,
                    },
                }
            })

    sheets_api.spreadsheets().batchUpdate(
        spreadsheetId=sheet_id, body={"requests": requests},
    ).execute()

    # site fetches the csv export, so it has to be public
    drive_api.permissions().create(
        fileId=sheet_id, body={"role": "reader", "type": "anyone"}, fields="id",
    ).execute()

    edit_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/edit"

    print()
    print("=" * 72)
    print("St. Luke's site-content sheet created.")
    print("=" * 72)
    print(f"Spreadsheet ID:  {sheet_id}")
    print(f"Edit URL:        {edit_url}")
    print()
    for title, _h, _r in TABS:
        print(f"  {title:<8} gid = {gid_by_title[title]}")
    print()
    print("Paste into scripts/site.js:")
    print("-" * 72)
    print(f'  const SPREADSHEET_ID = "{sheet_id}";')
    print("  const SHEETS = {")
    print(f'    media:   csvUrl("{gid_by_title["media"]}"),')
    print(f'    sermons: csvUrl("{gid_by_title["sermons"]}"),')
    print(f'    events:  csvUrl("{gid_by_title["events"]}"),')
    print("  };")
    print("-" * 72)
    print()
    print("Next: share the Edit URL (Editor role) with whoever maintains content.")
    print("=" * 72)

    return {"sheet_id": sheet_id, "gids": gid_by_title, "edit_url": edit_url}


if __name__ == "__main__":
    create_sheet()

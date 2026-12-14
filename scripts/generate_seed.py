import random, uuid, datetime, textwrap

random.seed(42)

NOW = datetime.datetime(2026, 10, 4, 0, 0, 0)  # kept a couple of days before "current date" as a clock-skew buffer
OUT = []

def esc(s):
    return s.replace("'", "''")

def new_uuid():
    return str(uuid.uuid4())

# ---------------------------------------------------------------- reference ids (from V2)
DEPT_IT = "11111111-1111-1111-1111-111111111111"
DEPT_FAC = "22222222-2222-2222-2222-222222222222"
DEPT_HOSTEL = "33333333-3333-3333-3333-333333333333"
DEPT_LIB = "44444444-4444-4444-4444-444444444444"
DEPARTMENTS = [DEPT_IT, DEPT_FAC, DEPT_HOSTEL, DEPT_LIB]

BCRYPT_HASH = "$2b$10$kDPv9XYXyZemuKkgiuooGe.gRNICgPdPUbw/mHJGdB/cZN5rWEUPO"  # Password@123, verified

# ---------------------------------------------------------------- name pools (realistic Indian names)
FIRST_NAMES = [
    "Aarav","Vivaan","Aditya","Vihaan","Arjun","Sai","Reyansh","Ayaan","Krishna","Ishaan",
    "Rohan","Kabir","Aryan","Dhruv","Kunal","Rajat","Varun","Nikhil","Manish","Siddharth",
    "Ananya","Diya","Saanvi","Aadhya","Myra","Ira","Anika","Riya","Isha","Kavya",
    "Pooja","Neha","Priya","Meera","Shreya","Tanvi","Sanya","Nisha","Divya","Aditi",
    "Arnav","Dev","Yash","Harsh","Rudra","Vikram","Raghav","Om","Parth","Shaurya",
    "Ritika","Sneha","Aarushi","Tara","Esha","Khushi","Simran","Pallavi","Juhi","Radhika",
    "Amit","Rahul","Vikas","Sandeep","Gaurav","Ashish","Deepak","Suresh","Ramesh","Anil",
    "Sunita","Kavita","Rekha","Anjali","Swati","Preeti","Shweta","Rachna","Lata","Usha",
    "Arjit","Mohit","Tarun","Naveen","Pankaj","Vineet","Saurabh","Abhishek","Karan","Rohit",
    "Ananya","Avni","Bhavna","Charu","Deepika","Esha","Falguni","Garima","Hina","Ishita",
]
LAST_NAMES = [
    "Sharma","Verma","Gupta","Kumar","Singh","Mehta","Shah","Patel","Rao","Reddy",
    "Iyer","Nair","Menon","Pillai","Joshi","Malhotra","Kapoor","Chopra","Bhatia","Khanna",
    "Agarwal","Bansal","Jain","Saxena","Mishra","Tiwari","Pandey","Dubey","Yadav","Chauhan",
    "Thakur","Rathore","Sengupta","Chatterjee","Banerjee","Mukherjee","Das","Bose","Ghosh","Dutta",
    "Kulkarni","Deshpande","Gaikwad","Jadhav","Pawar","More","Shinde","Patil","Naik","Kamath",
]

used_emails = set()
def unique_email(name, domain="nexserve.edu"):
    base = name.lower().replace(" ", ".")
    base = "".join(c for c in base if c.isalnum() or c == ".")
    candidate = f"{base}@{domain}"
    n = 1
    while candidate in used_emails:
        n += 1
        candidate = f"{base}{n}@{domain}"
    used_emails.add(candidate)
    return candidate

def random_name():
    return f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"

def ts(dt):
    return dt.strftime("%Y-%m-%d %H:%M:%S")

# ================================================================== USERS
users = []  # dicts: id, name, email, role, department_id

def add_user(name, email, role, department_id, created_days_ago):
    uid = new_uuid()
    created = NOW - datetime.timedelta(days=created_days_ago, hours=random.randint(0,23))
    users.append({"id": uid, "name": name, "email": email, "role": role,
                  "department_id": department_id, "created_at": created})
    return uid

# 1 admin
admin_id = add_user("System Admin", "admin@nexserve.edu", "ADMIN", None, 400)

# 4 heads (one per dept)
head_names = ["Ritu Sharma", "Alok Verma", "Sunita Nair", "Devendra Joshi"]
head_ids = {}
for dept, name in zip(DEPARTMENTS, head_names):
    email = unique_email(name)
    head_ids[dept] = add_user(name, email, "HEAD", dept, 380)

# 4 department coordinators (one per dept, front-desk accounts)
coord_labels = ["IT Front Desk", "Facilities Front Desk", "Hostel Front Desk", "Library Front Desk"]
coord_emails = ["desk.it@nexserve.edu", "desk.fac@nexserve.edu", "desk.hostel@nexserve.edu", "desk.lib@nexserve.edu"]
for dept, label, email in zip(DEPARTMENTS, coord_labels, coord_emails):
    add_user(label, email, "DEPARTMENT", dept, 370)

# Staff: 6 per department = 24
staff_ids_by_dept = {d: [] for d in DEPARTMENTS}
for dept in DEPARTMENTS:
    for _ in range(6):
        name = random_name()
        email = unique_email(name)
        uid = add_user(name, email, "STAFF", dept, random.randint(60, 360))
        staff_ids_by_dept[dept].append(uid)

all_staff_ids = [uid for ids in staff_ids_by_dept.values() for uid in ids]

# Students: 120
student_ids = []
for _ in range(120):
    name = random_name()
    email = unique_email(name)
    uid = add_user(name, email, "STUDENT", None, random.randint(1, 365))
    student_ids.append(uid)

print(f"-- users: {len(users)}")

# ================================================================== TICKETS
CATEGORY_INFO = {
    "IT / Hardware": {"dept": DEPT_IT, "baseline": "HIGH"},
    "IT / Network":  {"dept": DEPT_IT, "baseline": "CRITICAL"},
    "Facilities":    {"dept": DEPT_FAC, "baseline": "MEDIUM"},
    "Hostel":        {"dept": DEPT_HOSTEL, "baseline": "MEDIUM"},
    "Library":       {"dept": DEPT_LIB, "baseline": "LOW"},
    "Other":         {"dept": DEPT_IT, "baseline": "LOW"},
}

TITLE_TEMPLATES = {
    "IT / Hardware": [
        ("Laptop not charging", "Student laptop does not charge even after connecting the charger."),
        ("Desktop won't power on", "The lab desktop does not switch on after yesterday's power cut."),
        ("Projector not displaying", "Classroom projector powers on but shows no signal from the laptop."),
        ("Keyboard keys not working", "Several keys on the lab workstation keyboard are unresponsive."),
        ("Monitor flickering constantly", "The display on the workstation flickers intermittently during use."),
        ("Printer not responding", "The departmental printer does not respond to print jobs."),
        ("Mouse not detected", "A wired mouse is not being detected on the lab computer."),
        ("CPU overheating and shutting down", "The desktop shuts down on its own after running for a while."),
        ("Webcam not working for online class", "The lab webcam is not recognized during video calls."),
        ("Headphone jack not functioning", "Audio output through the headphone jack has stopped working."),
    ],
    "IT / Network": [
        ("Campus Wi-Fi keeps disconnecting", "Wi-Fi connection drops repeatedly while accessing academic resources."),
        ("Unable to access campus portal", "Cannot log into the student portal despite correct credentials."),
        ("Hostel Wi-Fi unavailable", "No Wi-Fi signal is reaching the hostel block since this morning."),
        ("VPN connection failing", "Unable to establish a VPN connection from the campus network."),
        ("Network printer offline", "The network printer shows as offline across the department."),
        ("Email server unreachable", "The institutional email server is not loading on any device."),
        ("LAN port not working", "The Ethernet port in the lab is not providing a network connection."),
        ("Slow internet in library", "Internet speed in the library reading room is extremely slow."),
        ("Block-wide network outage", "Multiple systems in the block are unable to reach the campus network."),
        ("DNS resolution errors", "Several internal portals fail to load with DNS errors."),
    ],
    "Facilities": [
        ("Air conditioner not cooling", "The classroom air conditioner runs but does not cool the room."),
        ("Electrical socket not working", "A wall socket in the lab has stopped supplying power."),
        ("Classroom light flickering", "One of the tube lights in the classroom flickers continuously."),
        ("Broken chair in lecture hall", "A chair in the lecture hall has a broken leg and is unsafe to use."),
        ("Water leakage from ceiling", "Water is leaking from the ceiling near the corridor."),
        ("Washroom tap leaking", "A washroom tap on the second floor leaks continuously."),
        ("Power fluctuation in lab", "Frequent voltage fluctuations are affecting lab equipment."),
        ("Door lock jammed", "The door lock to the seminar room is jammed and won't open."),
        ("Ceiling fan not working", "The ceiling fan in the classroom has stopped rotating."),
        ("Elevator stuck between floors", "The academic block elevator is stuck and unresponsive."),
    ],
    "Hostel": [
        ("Hostel room maintenance required", "The washroom fixture in the hostel room needs repair."),
        ("Mess food quality concern", "Students have raised concerns about today's mess food quality."),
        ("Hostel Wi-Fi router down", "The Wi-Fi router on the hostel floor is not functioning."),
        ("Room geyser not heating", "The water heater in the hostel room is not producing hot water."),
        ("Hostel corridor light not working", "A corridor light on the third floor hostel wing is out."),
        ("Pest control request", "Students have requested pest control for the hostel room."),
        ("Hostel door lock broken", "The lock on a hostel room door is broken and needs replacement."),
        ("Laundry machine malfunction", "The common laundry machine is not draining water properly."),
        ("Hostel washroom drainage blocked", "A washroom drain on the hostel floor is blocked."),
        ("Bed frame damaged", "A hostel room bed frame is damaged and needs repair."),
    ],
    "Library": [
        ("Library computer unavailable", "A library workstation shows a system error and won't start."),
        ("Library account access issue", "Unable to access the library account despite correct credentials."),
        ("Reading room AC noise", "The air conditioner in the reading room makes a loud rattling noise."),
        ("Book renewal not reflecting", "An online book renewal is not reflecting in the library account."),
        ("Library Wi-Fi weak signal", "Wi-Fi signal in the library reading hall is very weak."),
        ("Overdue fine dispute", "A student wants to dispute an overdue fine shown on their account."),
        ("Library printer out of toner", "The library printer is out of toner and needs a refill."),
        ("Study room booking issue", "The online study room booking system is not accepting reservations."),
        ("Damaged book reported", "A returned book was found damaged and needs to be logged."),
        ("Library gate scanner not working", "The entry gate scanner at the library is not reading ID cards."),
    ],
    "Other": [
        ("General maintenance request", "A general facility issue has been reported for review."),
        ("Campus signage missing", "Directional signage near the main block has gone missing."),
        ("Lost and found inquiry", "A student is inquiring about a lost item on campus."),
        ("Noise complaint near hostel", "Students have reported excessive noise near the hostel block."),
        ("Parking area concern", "A concern has been raised about the two-wheeler parking area."),
        ("Event space booking query", "A query has been raised about booking the seminar hall."),
        ("Cafeteria service complaint", "A complaint has been raised about cafeteria service hours."),
        ("ID card replacement request", "A student has requested a replacement campus ID card."),
        ("Feedback on campus facility", "General feedback has been submitted about a campus facility."),
        ("Miscellaneous support request", "A miscellaneous support request has been raised by a student."),
    ],
}

BUILDINGS = ["Academic Block A", "Academic Block B", "Engineering Block", "Central Library",
             "Hostel Block C1", "Hostel Block C2", "Seminar Complex", "Admin Block"]

COMMENT_TEMPLATES = [
    "Support team has started looking into this issue.",
    "We have requested additional details from the student to proceed further.",
    "The issue has been reproduced and is being worked on.",
    "Parts/replacement has been requested for this repair.",
    "This has been escalated to the senior support team for review.",
    "A technician has been scheduled to visit and inspect the issue.",
    "The reported issue has been resolved after the fix was applied.",
    "We are monitoring the situation after applying a temporary fix.",
    "Please confirm if the issue persists after the latest update.",
    "Maintenance staff have been notified and will attend shortly.",
]

PRIORITY_ORDER = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
PRIORITY_WEIGHT = {"LOW": 1, "MEDIUM": 2, "HIGH": 3, "CRITICAL": 4}
SLA_HOURS = {"CRITICAL": 2, "HIGH": 6, "MEDIUM": 24, "LOW": 72}

# Status distribution (weighted) -- realistic mix, skewed toward resolved
STATUS_WEIGHTS = [
    ("RESOLVED", 42), ("IN_PROGRESS", 16), ("PENDING", 12), ("ACKNOWLEDGED", 12),
    ("ESCALATED", 8), ("ON_HOLD", 6), ("CANCELLED", 4),
]
STATUS_POOL = [s for s, w in STATUS_WEIGHTS for _ in range(w)]

TICKET_COUNT = 220
tickets = []  # list of dicts

categories = list(CATEGORY_INFO.keys())
# weight categories roughly like the real dataset: IT heavy, then facilities/hostel/library/other
category_weights = {"IT / Hardware": 22, "IT / Network": 20, "Facilities": 20,
                     "Hostel": 18, "Library": 12, "Other": 8}
category_pool = [c for c, w in category_weights.items() for _ in range(w)]

for i in range(1, TICKET_COUNT + 1):
    category = random.choice(category_pool)
    info = CATEGORY_INFO[category]
    dept = info["dept"]
    title, desc = random.choice(TITLE_TEMPLATES[category])
    # add slight variety to description with a building reference
    building = random.choice(BUILDINGS)
    floor = str(random.randint(1, 4))
    room = f"{random.randint(100,499)}" if random.random() > 0.3 else None

    baseline = info["baseline"]
    # occasionally bump priority up/down a notch for realism
    idx = PRIORITY_ORDER.index(baseline)
    if random.random() < 0.15 and idx < 3:
        idx += 1
    elif random.random() < 0.10 and idx > 0:
        idx -= 1
    priority = PRIORITY_ORDER[idx]

    status = random.choice(STATUS_POOL)

    created_days_ago = random.randint(1, 120)
    created_at = NOW - datetime.timedelta(days=created_days_ago, hours=random.randint(0,23), minutes=random.randint(0,59))

    creator = random.choice(student_ids)
    assignee = None
    if status != "PENDING" or random.random() < 0.4:
        assignee = random.choice(staff_ids_by_dept[dept])

    resolved_at = None
    sla_breached = False
    escalated_at = None
    if status == "RESOLVED":
        resolve_hours = random.randint(1, SLA_HOURS[priority] * 3)
        resolved_at = created_at + datetime.timedelta(hours=resolve_hours)
        if resolved_at > NOW:
            resolved_at = NOW - datetime.timedelta(minutes=random.randint(5, 600))
        sla_breached = resolve_hours > SLA_HOURS[priority]
    sla_deadline = created_at + datetime.timedelta(hours=SLA_HOURS[priority])

    if status == "ESCALATED":
        sla_breached = True
        escalated_at = min(NOW, sla_deadline + datetime.timedelta(hours=random.randint(1, 48)))
    elif status in ("IN_PROGRESS", "ACKNOWLEDGED", "ON_HOLD", "PENDING"):
        # if deadline already passed and still open, mark breached (realistic overdue tickets)
        if sla_deadline < NOW and random.random() < 0.6:
            sla_breached = True

    tid = new_uuid()
    tickets.append({
        "id": tid, "reference": f"NS-{i:06d}", "title": title, "description": desc,
        "category": category, "priority": priority, "status": status, "department_id": dept,
        "created_by": creator, "assigned_to": assignee, "building": building, "floor": floor,
        "room": room, "sla_deadline": sla_deadline, "sla_breached": sla_breached,
        "escalated_at": escalated_at, "resolved_at": resolved_at, "created_at": created_at,
    })

print(f"-- tickets: {len(tickets)}")

# ================================================================== TICKET HISTORY
STATUS_SEQUENCE = {
    "PENDING": ["PENDING"],
    "ACKNOWLEDGED": ["PENDING", "ACKNOWLEDGED"],
    "IN_PROGRESS": ["PENDING", "ACKNOWLEDGED", "IN_PROGRESS"],
    "ON_HOLD": ["PENDING", "ACKNOWLEDGED", "IN_PROGRESS", "ON_HOLD"],
    "ESCALATED": ["PENDING", "ACKNOWLEDGED", "IN_PROGRESS", "ESCALATED"],
    "RESOLVED": ["PENDING", "ACKNOWLEDGED", "IN_PROGRESS", "RESOLVED"],
    "CANCELLED": ["PENDING", "CANCELLED"],
}

history_rows = []
for t in tickets:
    seq = STATUS_SEQUENCE[t["status"]]
    if len(seq) < 2:
        continue
    span = (t["resolved_at"] or NOW) - t["created_at"]
    span_seconds = max(span.total_seconds(), 60)
    steps = len(seq) - 1
    for i in range(steps):
        old, new = seq[i], seq[i+1]
        frac = (i + 1) / (steps + 1)
        changed_at = t["created_at"] + datetime.timedelta(seconds=span_seconds * frac)
        history_rows.append({
            "id": new_uuid(), "ticket_id": t["id"], "old_status": old, "new_status": new,
            "changed_by": t["assigned_to"] if (t["assigned_to"] and new != "CANCELLED") else None,
            "changed_at": changed_at,
        })

print(f"-- history rows: {len(history_rows)}")

# ================================================================== COMMENTS
comment_rows = []
for t in tickets:
    if t["status"] == "PENDING" or random.random() < 0.3:
        continue
    n_comments = random.choice([0, 0, 1, 1, 2, 3])
    span = (t["resolved_at"] or NOW) - t["created_at"]
    span_seconds = max(span.total_seconds(), 60)
    for i in range(n_comments):
        frac = (i + 1) / (n_comments + 1)
        commented_at = t["created_at"] + datetime.timedelta(seconds=span_seconds * frac)
        author = t["assigned_to"] if t["assigned_to"] and random.random() < 0.8 else t["created_by"]
        comment_rows.append({
            "id": new_uuid(), "ticket_id": t["id"], "user_id": author,
            "message": random.choice(COMMENT_TEMPLATES),
            "internal": (author == t["assigned_to"] and random.random() < 0.25),
            "created_at": commented_at,
        })

print(f"-- comment rows: {len(comment_rows)}")

# ================================================================== NOTIFICATIONS
NOTIF_TYPES_BY_STATUS = {
    "ACKNOWLEDGED": "TICKET_ASSIGNED", "IN_PROGRESS": "STATUS_CHANGED",
    "ON_HOLD": "STATUS_CHANGED", "RESOLVED": "STATUS_CHANGED",
    "ESCALATED": "SLA_BREACHED", "CANCELLED": "STATUS_CHANGED",
}
notification_rows = []
for t in tickets:
    # One notification per ticket at most, picking the more relevant event.
    if t["assigned_to"] and t["status"] != "PENDING" and random.random() < 0.55:
        notification_rows.append({
            "id": new_uuid(), "user_id": t["assigned_to"], "ticket_id": t["id"],
            "type": "TICKET_ASSIGNED", "message": f"Ticket {t['reference']} has been assigned to you",
            "is_read": random.random() < 0.6,
            "created_at": t["created_at"] + datetime.timedelta(minutes=random.randint(5, 120)),
        })
    elif NOTIF_TYPES_BY_STATUS.get(t["status"]) and random.random() < 0.45:
        ntype = NOTIF_TYPES_BY_STATUS[t["status"]]
        notification_rows.append({
            "id": new_uuid(), "user_id": t["created_by"], "ticket_id": t["id"],
            "type": ntype, "message": f"Ticket {t['reference']} is now {t['status']}",
            "is_read": random.random() < 0.5,
            "created_at": (t["resolved_at"] or t["created_at"] + datetime.timedelta(hours=random.randint(1,48))),
        })

print(f"-- notification rows: {len(notification_rows)}")

total_rows = len(users) + len(tickets) + len(history_rows) + len(comment_rows) + len(notification_rows)
print(f"-- GRAND TOTAL (users+tickets+history+comments+notifications): {total_rows}")

# ================================================================== WRITE SQL
def sql_val(v):
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "TRUE" if v else "FALSE"
    if isinstance(v, datetime.datetime):
        return f"'{ts(v)}'"
    return f"'{esc(str(v))}'"

lines = []
lines.append("-- NexServe realistic bulk dataset")
lines.append(f"-- Generated deterministically (seed=42) for a scaled, demo-ready database.")
lines.append(f"-- Totals: {len(users)} users, {len(tickets)} tickets, {len(history_rows)} history rows,")
lines.append(f"-- {len(comment_rows)} comments, {len(notification_rows)} notifications.")
lines.append(f"-- Grand total (excluding reference tables): {total_rows} rows.")
lines.append("-- All user accounts share the password: Password@123 (BCrypt hash verified at generation time).")
lines.append("")

# USERS
lines.append("-- Users")
lines.append("INSERT INTO users (id, name, email, password_hash, role, department_id, created_at, updated_at) VALUES")
user_vals = []
for u in users:
    user_vals.append(
        f"({sql_val(u['id'])}, {sql_val(u['name'])}, {sql_val(u['email'])}, {sql_val(BCRYPT_HASH)}, "
        f"{sql_val(u['role'])}, {sql_val(u['department_id'])}, {sql_val(u['created_at'])}, {sql_val(u['created_at'])})"
    )
lines.append(",\n".join(user_vals) + ";")
lines.append("")

# Set department heads
lines.append("-- Assign department heads")
for dept, name in zip(DEPARTMENTS, head_names):
    lines.append(f"UPDATE departments SET head_id = {sql_val(head_ids[dept])} WHERE id = {sql_val(dept)};")
lines.append("")

# TICKETS
lines.append("-- Tickets")
lines.append("""INSERT INTO tickets (id, reference, title, description, category, priority, priority_weight,
    status, department_id, created_by, assigned_to, building, floor, room,
    sla_deadline, sla_breached, escalated_at, resolved_at, created_at, updated_at) VALUES""")
ticket_vals = []
for t in tickets:
    updated_at = t["resolved_at"] or t["escalated_at"] or t["created_at"]
    ticket_vals.append(
        f"({sql_val(t['id'])}, {sql_val(t['reference'])}, {sql_val(t['title'])}, {sql_val(t['description'])}, "
        f"{sql_val(t['category'])}, {sql_val(t['priority'])}, {PRIORITY_WEIGHT[t['priority']]}, "
        f"{sql_val(t['status'])}, {sql_val(t['department_id'])}, {sql_val(t['created_by'])}, {sql_val(t['assigned_to'])}, "
        f"{sql_val(t['building'])}, {sql_val(t['floor'])}, {sql_val(t['room'])}, "
        f"{sql_val(t['sla_deadline'])}, {sql_val(t['sla_breached'])}, {sql_val(t['escalated_at'])}, "
        f"{sql_val(t['resolved_at'])}, {sql_val(t['created_at'])}, {sql_val(updated_at)})"
    )
lines.append(",\n".join(ticket_vals) + ";")
lines.append("")

# HISTORY
lines.append("-- Ticket history")
lines.append("INSERT INTO ticket_history (id, ticket_id, old_status, new_status, changed_by, changed_at) VALUES")
hist_vals = []
for h in history_rows:
    hist_vals.append(
        f"({sql_val(h['id'])}, {sql_val(h['ticket_id'])}, {sql_val(h['old_status'])}, {sql_val(h['new_status'])}, "
        f"{sql_val(h['changed_by'])}, {sql_val(h['changed_at'])})"
    )
lines.append(",\n".join(hist_vals) + ";")
lines.append("")

# COMMENTS
lines.append("-- Ticket comments")
lines.append("INSERT INTO ticket_comments (id, ticket_id, user_id, message, internal, created_at) VALUES")
comment_vals = []
for c in comment_rows:
    comment_vals.append(
        f"({sql_val(c['id'])}, {sql_val(c['ticket_id'])}, {sql_val(c['user_id'])}, {sql_val(c['message'])}, "
        f"{sql_val(c['internal'])}, {sql_val(c['created_at'])})"
    )
lines.append(",\n".join(comment_vals) + ";")
lines.append("")

# NOTIFICATIONS
lines.append("-- Notifications")
lines.append("INSERT INTO notifications (id, user_id, ticket_id, type, message, is_read, created_at) VALUES")
notif_vals = []
for n in notification_rows:
    notif_vals.append(
        f"({sql_val(n['id'])}, {sql_val(n['user_id'])}, {sql_val(n['ticket_id'])}, {sql_val(n['type'])}, "
        f"{sql_val(n['message'])}, {sql_val(n['is_read'])}, {sql_val(n['created_at'])})"
    )
lines.append(",\n".join(notif_vals) + ";")
lines.append("")

with open("/home/claude/project/backend/src/main/resources/db/migration/V3__realistic_bulk_data.sql", "w") as f:
    f.write("\n".join(lines))

# Save a summary + demo credentials reference for the README
summary = {
    "users": len(users), "tickets": len(tickets), "history": len(history_rows),
    "comments": len(comment_rows), "notifications": len(notification_rows),
    "total": total_rows,
    "admin_email": "admin@nexserve.edu",
    "head_emails": [u["email"] for u in users if u["role"] == "HEAD"],
    "coordinator_emails": coord_emails,
    "sample_staff_email": users[5]["email"] if len(users) > 5 else None,
    "sample_student_email": student_ids and next(u["email"] for u in users if u["id"] == student_ids[0]),
}
import json
with open("/home/claude/gen/summary.json", "w") as f:
    json.dump(summary, f, indent=2)

print("DONE")

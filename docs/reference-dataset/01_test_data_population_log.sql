-- NEXSERVE TEST DATA POPULATION LOG
-- Database: nexserve
-- This is a documentation/handoff script. Do not blindly rerun INSERTs.

-- Existing/pre-existing project data preserved:
-- 4 departments
-- 1 original test student (ID 1)
-- 12 initial realistic students (IDs 2–13)
-- 1 original test staff (ID 1)
-- 4 initial realistic staff (IDs 2–5)
-- 1 original test ticket (ID 1)
-- 20 initial realistic/demo tickets (IDs 2–21)

-- Test/sample student expansion:
-- IDs 14–53 (40 rows)
-- Generated using realistic table structure with controlled test identifiers:
-- student_name: Test Student 2 ... Test Student 41
-- email: test.student2@nexserve.com ... test.student41@nexserve.com
-- roll_number: TEST002 ... TEST041
-- departments distributed across IDs 1–4.
-- NOTE: These 40 rows were intentionally retained as controlled test/sample data.

-- Test staff expansion: 10 rows
INSERT INTO staff (staff_name, email, department_id, role)
VALUES
('Ananya Sharma', 'ananya.sharma.test@nexserve.com', 1, 'IT Support'),
('Vikram Singh', 'vikram.singh.test@nexserve.com', 1, 'Technical Support'),
('Neha Verma', 'neha.verma.test@nexserve.com', 2, 'Network Support'),
('Rajat Kapoor', 'rajat.kapoor.test@nexserve.com', 2, 'Network Engineer'),
('Meera Iyer', 'meera.iyer.test@nexserve.com', 3, 'Electrical Support'),
('Kunal Joshi', 'kunal.joshi.test@nexserve.com', 3, 'Technical Support'),
('Pooja Mehta', 'pooja.mehta.test@nexserve.com', 4, 'Facilities Support'),
('Arjun Malhotra', 'arjun.malhotra.test@nexserve.com', 4, 'Maintenance Support'),
('Riya Gupta', 'riya.gupta.test@nexserve.com', 1, 'IT Support'),
('Dev Sharma', 'dev.sharma.test@nexserve.com', 2, 'Network Support');

-- Test ticket expansion: 20 rows (IDs 22–41)
INSERT INTO ticket
(title, description, status, priority, category, student_id, department_id, assigned_staff_id, created_at, resolved_at)
VALUES
('Laptop not charging','Student laptop is not charging even after connecting the charger.','PENDING','HIGH','IT / Hardware',14,1,6,'2026-09-25 09:15:00',NULL),
('Campus Wi-Fi keeps disconnecting','Wi-Fi connection disconnects repeatedly while accessing academic resources.','IN_PROGRESS','HIGH','IT / Network',15,1,6,'2026-09-24 10:30:00',NULL),
('Projector not displaying','Classroom projector powers on but does not display the connected laptop screen.','ACKNOWLEDGED','MEDIUM','IT / Hardware',16,1,6,'2026-09-26 11:00:00',NULL),
('Air conditioner not working','The air conditioner in the classroom is not cooling properly.','PENDING','MEDIUM','Facilities',17,1,12,'2026-09-26 08:45:00',NULL),
('Library computer unavailable','A library workstation is unable to start and is showing a system error.','RESOLVED','MEDIUM','Library',18,1,6,'2026-09-20 13:20:00','2026-09-21 15:30:00'),
('Unable to access campus portal','Student cannot log into the campus portal using valid credentials.','IN_PROGRESS','HIGH','IT / Network',19,1,6,'2026-09-24 14:10:00',NULL),
('ECE block network outage','Multiple systems in the ECE block are unable to access the campus network.','ESCALATED','CRITICAL','IT / Network',20,2,8,'2026-09-23 09:00:00',NULL),
('Damaged laboratory keyboard','Keyboard of a laboratory workstation has several non-functional keys.','PENDING','LOW','IT / Hardware',21,2,8,'2026-09-26 10:15:00',NULL),
('Projector remote missing','The remote control for the classroom projector cannot be located.','ACKNOWLEDGED','LOW','Other',22,2,8,'2026-09-25 12:30:00',NULL),
('Power fluctuation in laboratory','Frequent power fluctuations are affecting equipment in the electrical laboratory.','IN_PROGRESS','CRITICAL','Facilities',23,3,9,'2026-09-22 16:00:00',NULL),
('Electrical socket not working','One of the electrical sockets in the laboratory is not providing power.','PENDING','HIGH','Facilities',24,3,9,'2026-09-25 09:45:00',NULL),
('Workshop equipment issue','Workshop equipment is producing an unexpected error during operation.','ON_HOLD','MEDIUM','Other',25,4,10,'2026-09-20 11:30:00',NULL),
('Hostel room maintenance','The washroom fixture in the hostel room requires maintenance.','PENDING','MEDIUM','Hostel',26,1,12,'2026-09-26 15:20:00',NULL),
('Unable to connect to VPN','Student is unable to establish a VPN connection from the campus network.','IN_PROGRESS','HIGH','IT / Network',27,1,6,'2026-09-24 16:10:00',NULL),
('Damaged classroom chair','A classroom chair has a broken support and needs replacement.','PENDING','LOW','Facilities',28,1,12,'2026-09-26 09:10:00',NULL),
('Library account access issue','Student is unable to access their library account despite using the correct credentials.','RESOLVED','MEDIUM','Library',29,2,8,'2026-09-19 10:00:00','2026-09-20 12:15:00'),
('Network printer unavailable','The network printer is not responding to print requests.','ACKNOWLEDGED','MEDIUM','IT / Network',30,2,8,'2026-09-26 13:45:00',NULL),
('Laboratory lighting issue','Several lights in the laboratory are not functioning.','PENDING','MEDIUM','Facilities',31,3,9,'2026-09-26 14:20:00',NULL),
('Mechanical lab equipment request','Student requires assistance with a mechanical laboratory equipment issue.','ESCALATED','HIGH','Other',32,4,10,'2026-09-24 11:40:00',NULL),
('Hostel Wi-Fi unavailable','Hostel Wi-Fi is unavailable in the student accommodation block.','IN_PROGRESS','HIGH','Hostel',33,4,10,'2026-09-25 18:00:00',NULL);

-- Ticket history: 25 rows
-- (15 initial history rows + 10 additional history rows)
INSERT INTO ticket_history (ticket_id, old_status, new_status, changed_at) VALUES
(22,'PENDING','IN_PROGRESS','2026-09-25 10:00:00'),(23,'PENDING','IN_PROGRESS','2026-09-24 12:00:00'),
(24,'PENDING','ACKNOWLEDGED','2026-09-26 11:30:00'),(25,'PENDING','IN_PROGRESS','2026-09-26 09:30:00'),
(26,'IN_PROGRESS','RESOLVED','2026-09-21 15:30:00'),(27,'PENDING','IN_PROGRESS','2026-09-24 15:00:00'),
(28,'IN_PROGRESS','ESCALATED','2026-09-23 14:00:00'),(29,'PENDING','ACKNOWLEDGED','2026-09-26 11:00:00'),
(30,'PENDING','ACKNOWLEDGED','2026-09-25 13:00:00'),(31,'PENDING','IN_PROGRESS','2026-09-22 17:00:00'),
(32,'PENDING','IN_PROGRESS','2026-09-25 10:30:00'),(33,'IN_PROGRESS','ON_HOLD','2026-09-20 14:00:00'),
(34,'PENDING','ACKNOWLEDGED','2026-09-26 16:00:00'),(35,'PENDING','IN_PROGRESS','2026-09-24 17:00:00'),
(36,'PENDING','IN_PROGRESS','2026-09-26 10:00:00'),(22,'IN_PROGRESS','ACKNOWLEDGED','2026-09-25 09:45:00'),
(23,'IN_PROGRESS','ON_HOLD','2026-09-25 14:00:00'),(24,'ACKNOWLEDGED','IN_PROGRESS','2026-09-26 14:30:00'),
(25,'PENDING','ACKNOWLEDGED','2026-09-26 10:00:00'),(27,'IN_PROGRESS','ESCALATED','2026-09-24 09:00:00'),
(28,'ESCALATED','IN_PROGRESS','2026-09-23 15:30:00'),(31,'IN_PROGRESS','ON_HOLD','2026-09-23 10:00:00'),
(33,'ON_HOLD','IN_PROGRESS','2026-09-21 09:30:00'),(35,'IN_PROGRESS','ACKNOWLEDGED','2026-09-25 09:00:00'),
(36,'PENDING','IN_PROGRESS','2026-09-26 11:00:00');

-- Comments: 19 rows
INSERT INTO comment (ticket_id, comment_text, created_at) VALUES
(22,'Support team has started checking the laptop power adapter and battery.','2026-09-25 10:15:00'),
(23,'Network logs are being reviewed to identify the cause of the repeated disconnections.','2026-09-24 12:30:00'),
(24,'The projector cable and display input have been checked by the support team.','2026-09-26 11:45:00'),
(25,'Facilities team has been notified and will inspect the classroom AC unit.','2026-09-26 09:45:00'),
(26,'The workstation issue has been resolved after repairing the system configuration.','2026-09-21 15:30:00'),
(27,'Please try logging in again after the portal authentication service is restarted.','2026-09-24 15:20:00'),
(28,'The issue has been escalated because multiple systems in the ECE block are affected.','2026-09-23 14:15:00'),
(29,'A replacement keyboard has been requested for the laboratory workstation.','2026-09-26 11:15:00'),
(30,'The missing projector remote has been reported to the classroom facilities team.','2026-09-25 13:00:00'),
(31,'Electrical maintenance staff are investigating the power fluctuation in the laboratory.','2026-09-22 17:15:00'),
(22,'The support team has requested the student to test the laptop with another charger.','2026-09-25 11:00:00'),
(23,'The network team is monitoring the connection stability after configuration changes.','2026-09-25 15:00:00'),
(24,'The display connection has been tested using an alternate HDMI cable.','2026-09-26 15:00:00'),
(27,'The authentication service has been checked and further troubleshooting is in progress.','2026-09-24 16:00:00'),
(28,'The network issue has been forwarded to the senior technical support team.','2026-09-23 16:30:00'),
(31,'Maintenance staff have inspected the affected laboratory lighting circuit.','2026-09-23 11:00:00'),
(33,'The workshop equipment is being tested after the latest maintenance activity.','2026-09-21 10:00:00'),
(35,'VPN configuration instructions have been provided to the student for testing.','2026-09-25 10:00:00'),
(36,'The facilities team has scheduled an inspection of the classroom furniture.','2026-09-26 12:00:00');

-- Notifications: 10 rows
INSERT INTO notification (student_id,ticket_id,message,is_read,created_at) VALUES
(14,22,'Your laptop issue has been assigned to the IT support team.',true,'2026-09-25 10:20:00'),
(15,23,'Your network connectivity issue is currently being investigated.',false,'2026-09-24 12:35:00'),
(16,24,'Your projector issue has been acknowledged by the support team.',true,'2026-09-26 11:50:00'),
(17,25,'Your facilities request has been forwarded to the maintenance team.',false,'2026-09-26 09:50:00'),
(18,26,'Your library computer issue has been resolved.',true,'2026-09-21 15:35:00'),
(19,27,'Your campus portal issue is currently being worked on.',false,'2026-09-24 15:25:00'),
(20,28,'Your network issue has been escalated for further investigation.',false,'2026-09-23 14:20:00'),
(21,29,'Your laboratory equipment issue has been acknowledged.',true,'2026-09-26 11:20:00'),
(22,30,'Your projector remote request has been received.',true,'2026-09-25 13:05:00'),
(23,31,'Your laboratory power issue is being investigated by technical staff.',false,'2026-09-22 17:20:00');

-- SLA: 10 rows
INSERT INTO sla (ticket_id,due_at,completed_at,is_breached) VALUES
(22,'2026-09-25 15:15:00',NULL,true),(23,'2026-09-24 16:30:00',NULL,true),
(24,'2026-09-27 11:00:00',NULL,false),(25,'2026-09-27 08:45:00',NULL,false),
(26,'2026-09-21 13:20:00','2026-09-21 15:30:00',true),(27,'2026-09-24 20:10:00',NULL,true),
(28,'2026-09-23 11:00:00',NULL,true),(29,'2026-09-29 10:15:00',NULL,false),
(30,'2026-09-28 12:30:00',NULL,false),(31,'2026-09-23 18:00:00',NULL,true);

-- Feedback: 8 rows
INSERT INTO feedback (ticket_id,student_id,rating,feedback_text,created_at) VALUES
(6,6,5,'The issue was resolved quickly and the support response was helpful.','2026-09-16 16:00:00'),
(6,6,4,'The computer was restored successfully and the support team was professional.','2026-09-16 16:10:00'),
(17,8,4,'The library support team resolved the account problem satisfactorily.','2026-09-13 13:00:00'),
(17,8,5,'The issue was handled efficiently and communication was clear.','2026-09-13 13:10:00'),
(26,18,5,'The issue was resolved quickly and the support response was helpful.','2026-09-21 16:00:00'),
(26,18,5,'Very helpful support and clear communication throughout the resolution.','2026-09-21 16:10:00'),
(37,29,4,'The support team provided a satisfactory solution.','2026-09-20 13:00:00'),
(37,29,4,'The library account was restored successfully.','2026-09-20 13:15:00');

-- Escalations: 5 rows
INSERT INTO escalation (ticket_id,escalated_by,reason,escalated_at) VALUES
(28,8,'Network outage is affecting multiple systems and requires higher-level technical investigation.','2026-09-23 14:00:00'),
(40,9,'Mechanical laboratory equipment issue requires specialist intervention.','2026-09-24 13:00:00'),
(7,2,'Critical network issue in the ECE block has exceeded the initial support response window.','2026-09-17 12:00:00'),
(19,3,'Mechanical laboratory equipment request requires departmental escalation.','2026-09-18 14:00:00'),
(28,8,'Network outage remains unresolved after initial troubleshooting attempts.','2026-09-23 16:00:00');

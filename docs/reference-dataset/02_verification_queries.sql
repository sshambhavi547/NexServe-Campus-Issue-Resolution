-- NEXSERVE TEST DATASET VERIFICATION
-- SELECT-only; safe to run.
SELECT 'department' AS table_name, COUNT(*) AS row_count FROM department
UNION ALL SELECT 'student', COUNT(*) FROM student
UNION ALL SELECT 'staff', COUNT(*) FROM staff
UNION ALL SELECT 'ticket', COUNT(*) FROM ticket
UNION ALL SELECT 'ticket_history', COUNT(*) FROM ticket_history
UNION ALL SELECT 'comment', COUNT(*) FROM comment
UNION ALL SELECT 'notification', COUNT(*) FROM notification
UNION ALL SELECT 'feedback', COUNT(*) FROM feedback
UNION ALL SELECT 'sla', COUNT(*) FROM sla
UNION ALL SELECT 'escalation', COUNT(*) FROM escalation
ORDER BY table_name;

-- Expected current counts:
-- department 4
-- student 53
-- staff 15
-- ticket 41
-- ticket_history 25
-- comment 19
-- notification 10
-- feedback 8
-- sla 10
-- escalation 5
-- TOTAL 190

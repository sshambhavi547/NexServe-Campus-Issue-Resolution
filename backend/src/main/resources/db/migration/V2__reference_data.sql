-- Reference data: departments and the category -> department routing rules.
-- Fixed UUIDs so later migrations (bulk data) can reference them directly.

INSERT INTO departments (id, name, code, description) VALUES
    ('11111111-1111-1111-1111-111111111111', 'IT Services',        'IT',     'Hardware, network and account support'),
    ('22222222-2222-2222-2222-222222222222', 'Facilities',         'FAC',    'Electrical, plumbing, furniture and cleaning'),
    ('33333333-3333-3333-3333-333333333333', 'Hostel Management',  'HOSTEL', 'Hostel rooms, mess and warden requests'),
    ('44444444-4444-4444-4444-444444444444', 'Library',            'LIB',    'Library resources and reading rooms');

-- Categories match the CATEGORIES array in the frontend's CreateTicketForm.
INSERT INTO category_routes (category, department_id, default_priority) VALUES
    ('IT / Hardware', '11111111-1111-1111-1111-111111111111', 'HIGH'),
    ('IT / Network',  '11111111-1111-1111-1111-111111111111', 'CRITICAL'),
    ('Facilities',    '22222222-2222-2222-2222-222222222222', 'MEDIUM'),
    ('Hostel',        '33333333-3333-3333-3333-333333333333', 'MEDIUM'),
    ('Library',       '44444444-4444-4444-4444-444444444444', 'LOW'),
    ('Other',         '11111111-1111-1111-1111-111111111111', 'LOW');

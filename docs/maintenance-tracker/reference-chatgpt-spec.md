# Reference: ChatGPT spec shared by the owner (2026-12-07)

Source: https://chatgpt.com/s/t_6b16c823b444819184e9790ad620e9d8 (page text, copied as-is; layout lost).

```text
Maintenance FID Tracking Platform
Implementation-Ready Software Specification & First Development Build

Your requirements are now clear enough to define the first software build.

I recommend developing a web-based Maintenance Operations Management System (MOMS) with a mobile-friendly technician portal, automated FID monitoring, deadline management, EOT email tracking, and supervisor-controlled closure.

The first build should support 50–200 FIDs, two 12-hour shifts, and continuous 24/7 monitoring.

One important decision: technicians will continue using their existing WhatsApp groups. When they have an update, they forward the message and relevant photographs to a dedicated reporting number. The system then matches the report to the correct FID.

This avoids making the entire project dependent on whether Meta allows access to your existing WhatsApp groups.

1. Final system specification

Project configuration

Specification defined
50–200

Active FIDs

24/7

System operation

12h

Each shift

2

Technician teams

Module

	

Specification

ISSM

	

Authorized website integration

WhatsApp

	

Reporting number

Email

	

Company email server

Normal SLA

	

48 hours

Urgent SLA

	

4 hours

EOT

	

Email-based

Closure

	

Supervisor approval

Dashboard

	

Live

Timezone

	

Singapore

Storage

	

Central database and file storage

2. Final architecture

This is the architecture I would give to a software development team.

Production system design

ISSM connector

Authorized browser/API integration

WhatsApp connector

Reporting number and media

Email connector

IMAP/SMTP or company API

AI engine

Message and report extraction

FastAPI backend

Central business logic, validation, authentication and permissions

PostgreSQL

All FIDs, deadlines, evidence, EOT, approvals and history

Redis + Background Workers

Timers, synchronization, notifications, retries and escalation

Web dashboard + Mobile technician portal

Supervisors, managers, team leaders and technicians

3. First development build – MVP

The first build should be a functional application, not just a dashboard mockup.

I recommend dividing the initial build into seven modules.

Module

	

First-build functionality

	

Priority

User management

	

Login, roles and permissions

	

Essential

FID management

	

Create, import, search and edit FIDs

	

Essential

SLA engine

	

48-hour and 4-hour countdown

	

Essential

Dashboard

	

Live FID overview

	

Essential

Activity timeline

	

Technician updates and attachments

	

Essential

EOT management

	

Manual EOT records and deadlines

	

Essential

Closure approval

	

Prepare and approve closure drafts

	

Essential

WhatsApp, ISSM and email connectors should be developed as separate integration modules so they can be connected without redesigning the application.

4. Detailed FID lifecycle

Every FID will follow this workflow.

FID lifecycle and status transitions

New FID detected

ISSM import creates the master record and starts the SLA timer.

Assigned

Supervisor assigns the responsible team and technician.

Attending / In Progress

Technician sends progress reports and photos.

Pending / EOT

Waiting for materials, access, approvals or an extension.

Work Completed

Technician submits completion evidence.

Pending Supervisor Approval

Closure description and photographs are prepared.

Pending ISSM Closure

Supervisor-approved submission awaits official processing.

Officially Closed

ISSM confirms the FID is closed. Tracking is completed.

Additional states such as Overdue, EOT Requested and EOT Approved should be tracked as independent conditions where appropriate, rather than replacing the entire work status. For example, a job can be In Progress and EOT Approved at the same time.

Important distinction between job status and SLA status

Each FID should have separate fields:

work_status

sla_status

eot_status

issm_status

closure_status

This prevents conflicting statuses.

For example:

Field

	

Value

Work status

	

In Progress

SLA status

	

Within deadline

EOT status

	

Approved

ISSM status

	

Open

Closure status

	

Not submitted

5. WhatsApp reporting number – implementation design

The dedicated WhatsApp reporting number will be one of the main communication channels.

Example technician workflow

Technician WhatsApp

Example

Technician forwards an existing group update

FID 10021

Pump motor replaced. Tested successfully. Pump is running normally.

 
Completion photograph

Maintenance Tracking System

FID-10021 identified.

Report received

1 photograph received. Please confirm the completion details.

Illustrative conversation, not an actual WhatsApp connection.

WhatsApp backend processing

When the message reaches your reporting number:

Receive the inbound message webhook.

Verify the webhook and message signature.

Identify the sender's registered phone number.

Retrieve the message and media.

Extract the FID number.

Search the master FID database.

Identify the technician and assigned team.

Save the original report.

Attach the photos to the FID.

Update the internal job status if the report is sufficiently clear.

Request clarification if necessary.

Send an acknowledgment.

Technician identification

Create a technician directory:

Technician

	

WhatsApp number

	

Team

Technician A

	

Registered number

	

Morning

Technician B

	

Registered number

	

Morning

Technician C

	

Registered number

	

Night

Technician D

	

Registered number

	

Night

If an unknown number sends an update, the system must not automatically assign it to an existing technician.

WhatsApp reporting message formats

I recommend supporting both natural language and a simple standard format.

Progress report

text
FID: 10021
STATUS: IN PROGRESS
LOCATION: BLOCK A LEVEL 5
DESCRIPTION: Pump inspected. Motor overheating.
ACTION REQUIRED: Replacement motor.

Completion report

text
FID: 10021
STATUS: COMPLETED
DESCRIPTION: Motor replaced and tested.
RESULT: Pump operating normally.
PHOTOS: Attached

Pending material report

text
FID: 10021
STATUS: PENDING MATERIAL
DESCRIPTION: Motor replacement required.
REASON: Spare part unavailable.

Technicians can still forward ordinary messages, but these formats will improve accuracy.

WhatsApp reporting rules

A message without a valid FID goes into manual review.

A message containing multiple FIDs must be separated and verified.

A photo must be associated with the correct FID.

The sender's phone number must be registered.

A forwarded message's original author must not be assumed to be the sender.

A completion message does not automatically close a FID.

Every incoming message must be saved with its timestamp and provider message ID.

The integration should use the official WhatsApp Business Platform or an approved provider. The reporting number needs to be configured for inbound messaging and media webhooks.

6. Exact database and backend specification

Here is the proposed core database structure.

Main FID table
sql
CREATE TABLE fids (
    id UUID PRIMARY KEY,
    fid_number VARCHAR(100) NOT NULL,
    project_id UUID NOT NULL,

    priority VARCHAR(20) NOT NULL,
    work_status VARCHAR(40) NOT NULL,
    sla_status VARCHAR(30) NOT NULL,
    issm_status VARCHAR(40),

    location TEXT,
    fault_description TEXT,

    created_at TIMESTAMPTZ NOT NULL,
    original_deadline TIMESTAMPTZ NOT NULL,
    active_deadline TIMESTAMPTZ NOT NULL,

    assigned_team_id UUID,
    assigned_technician_id UUID,

    eot_status VARCHAR(30),
    closure_status VARCHAR(30),

    issm_last_synced_at TIMESTAMPTZ,

    created_by UUID,
    updated_at TIMESTAMPTZ NOT NULL,

    UNIQUE(project_id, fid_number)
);
Additional database tables
text
users
teams
shifts
fid_assignments
fid_updates
whatsapp_messages
whatsapp_media
fid_evidence
sla_events
eot_requests
eot_email_messages
closure_drafts
closure_approvals
notifications
notification_deliveries
integration_sync_logs
audit_logs
Important database design rules

Store all timestamps as timezone-aware values.

Use UUIDs for internal record identifiers.

Preserve the original FID creation time.

Maintain an immutable record of deadline changes.

Store uploaded photographs outside the database in secure object storage.

Keep file metadata and storage references in PostgreSQL.

Maintain unique WhatsApp provider message IDs to prevent duplicate processing.

Record the identity of anyone who changes or approves a record.

The SQL above is the starting schema, not the entire database migration. The development team should add foreign keys, indexes, constraints and event-history tables.

7. Backend API specification

The frontend and external integrations will communicate through a secured REST API.

These are the main endpoints the development team should implement.

API endpoint

	

Purpose

POST /api/auth/login

	

User login

GET /api/fids

	

List and filter FIDs

POST /api/fids

	

Create a FID

GET /api/fids/{id}

	

View FID details

PATCH /api/fids/{id}

	

Update FID fields

GET /api/fids/{id}/timeline

	

Complete activity history

POST /api/fids/{id}/updates

	

Add technician progress

POST /api/fids/{id}/evidence

	

Upload photographs

POST /api/fids/{id}/assign

	

Assign technician/team

POST /api/fids/{id}/eot

	

Create EOT request

POST /api/fids/{id}/closure-draft

	

Prepare closure

POST /api/fids/{id}/closure-approval

	

Approve or reject closure

GET /api/dashboard/summary

	

Dashboard figures

GET /api/reports/shifts

	

Shift reports

GET /api/notifications

	

User notifications

External integration endpoints
text
POST /api/webhooks/whatsapp
POST /api/webhooks/email
POST /api/webhooks/issm

GET  /api/integrations/health
POST /api/integrations/issm/sync
POST /api/integrations/email/sync

All integration endpoints must verify their authentication, signature or other provider-specific security requirements.

Example FID response
json
{
  "fid_number": "10021",
  "priority": "NORMAL",
  "work_status": "IN_PROGRESS",
  "sla_status": "WITHIN_DEADLINE",
  "eot_status": "NOT_REQUESTED",
  "closure_status": "NOT_SUBMITTED",
  "original_deadline": "2026-12-09T00:00:00Z",
  "active_deadline": "2026-12-09T00:00:00Z",
  "assigned_team": "MORNING",
  "issm_status": "OPEN"
}

This is an example response structure. Actual values will come from the database and ISSM.

8. Deadline engine – developer implementation

I recommend a persistent deadline scheduler rather than relying on a simple countdown running inside the website.

How the engine operates

Every FID creates a deadline event when imported.

For example:

FID raised at 08:00.

Priority: Urgent.

Deadline: 12:00.

Reminder events are scheduled at 10:00, 11:00 and 11:30.

Overdue event is scheduled at 12:00.

The scheduler should save these events in the database.

If the server restarts, the worker should recover pending events from the database and calculate what is due. It must never rely on an in-memory countdown.

Recommended timer event structure
text
sla_events

id
fid_id
event_type
scheduled_at
processed_at
delivery_status
retry_count
created_at
Timer engine logic
python
def calculate_deadline(created_at, priority):
    if priority == "NORMAL":
        return created_at + timedelta(hours=48)

    if priority == "URGENT":
        return created_at + timedelta(hours=4)

    raise ValueError("Unknown priority")
Important rules

All deadlines are continuous hours.

Weekends and public holidays do not pause timers.

Shift handovers do not pause timers.

Changing a technician does not reset timers.

EOT requests do not automatically pause timers.

Approved EOT changes the active deadline.

Original deadline remains permanently recorded.

Official ISSM closure stops further SLA reminders.

A failed notification does not stop the timer.

If an imported FID has already exceeded its deadline, it should immediately be marked overdue and an escalation generated.

9. Company email server integration

Since you use another company email server rather than Gmail or Outlook, the developer should build a configurable email connector.

First, determine whether your company email supports:

IMAP for reading incoming emails.

SMTP for sending EOT requests.

IMAP IDLE or another notification mechanism.

Secure OAuth or application-specific credentials.

Message IDs and email threading.

If these are unavailable, use the provider's approved API or scheduled mailbox synchronization.

Email monitoring workflow

Company mailbox

EOT request sent to SMM

Email synchronization service

Reads incoming replies and detects message threads

EOT matching engine

Matches FID, sender, subject and email thread

Supervisor approval

Confirms SMM decision and approved deadline

EOT records must store

FID number.

EOT request reference.

Original deadline.

Requested extension deadline.

Reason.

Email subject.

Email thread identifier.

SMM recipient.

Request timestamp.

Approval or rejection.

Approved deadline.

Supervisor confirmation.

Supporting attachments.

For the first build, I recommend manual confirmation of every SMM approval. AI extraction can be introduced after the email integration has been tested.

10. ISSM integration adapter

The ISSM connector should be developed independently from the main FID management module.

This is important because we do not yet have your ISSM website address or technical documentation.

The connector should have these functions:

text
ISSM CONNECTOR

authenticate()
get_new_fids()
get_fid_details(fid_number)
get_fid_status(fid_number)
get_fid_attachments(fid_number)
prepare_closure(fid_number, description, photos)
submit_approved_closure(fid_number)
verify_closure(fid_number)

Not every function is guaranteed to be available. The developer must verify which operations the ISSM platform actually supports.

First ISSM integration milestone

Initially, only implement:

Authorized login.

FID discovery.

FID detail collection.

Priority collection.

Deadline creation.

Status synchronization.

Do not enable automated closure submission until the supervisor approval workflow and ISSM verification have passed testing.

If the ISSM website requires MFA, CAPTCHA or human confirmation, the integration should stop and request authorized human assistance instead of attempting to bypass those controls.

11. Website pages and user interface

The first build should have these screens.

Application navigation

Dashboard

Live project overview

All FIDs

Master register and filters

Urgent FIDs

Four-hour deadline monitoring

Normal FIDs

48-hour monitoring

EOT Management

SMM requests and approvals

Technician Updates

WhatsApp reports and photos

Teams & Shifts

Morning and Night management

Closure Approval

Supervisor review and approval

Reports

Performance and shift reports

Settings

Users, integrations and SLA rules

Main dashboard requirements

The dashboard should include:

Total active FIDs.

New FIDs today.

Urgent FIDs.

Normal FIDs.

Jobs in progress.

Completed but not closed.

EOT requested.

EOT approved.

Overdue FIDs.

FIDs approaching their deadlines.

Morning Shift workload.

Night Shift workload.

Last ISSM synchronization.

WhatsApp connection health.

Email connection health.

Individual FID page

Each FID should have:

Basic fault information.

Priority and deadline countdown.

Assigned team and technician.

Current work status.

Original and revised deadlines.

EOT history.

WhatsApp reports.

Photos and videos.

Shift handovers.

Closure description.

Supervisor approval history.

Official ISSM closure confirmation.

Mobile technician portal

Technicians should be able to:

Search by FID number.

View assigned jobs.

Submit progress reports.

Upload photographs.

Report pending materials.

Request supervisor assistance.

Mark work as completed.

View their previous submissions.

The interface should work well on ordinary smartphones without requiring a separate mobile app initially.

12. First development build plan

Here is the order I would actually follow when building the software.

MVP development schedule

Indicative 8-week plan, subject to integration access and testing.

Week 1 – Foundation

Set up project repository.

Configure database.

Build login and permissions.

Create team and shift management.

Week 2 – FID management

Build master FID register.

Create individual FID pages.

Add priority and status management.

Implement activity timeline.

Week 3 – Deadline automation

Implement 48-hour and 4-hour timers.

Create reminder scheduler.

Add overdue escalation.

Test server restart recovery.

Week 4 – Dashboard and technician portal

Build live dashboard.

Add technician reporting page.

Upload photographs.

Implement shift handover.

Week 5 – EOT management

Configure company email connector.

Detect SMM email replies.

Create EOT records.

Add supervisor approval.

Week 6 – WhatsApp integration

Configure reporting number.

Connect inbound messages.

Implement FID recognition.

Process attachments.

Week 7 – ISSM integration

Authorized authentication.

Import FIDs.

Synchronize statuses.

Build closure preparation workflow.

Week 8 – Production testing

End-to-end tests.

Security review.

Shift handover tests.

Supervisor training.

Pilot deployment.

Some integration work should begin during Week 1 rather than waiting until its scheduled development week. In particular, ISSM access and WhatsApp Business Platform feasibility should be investigated immediately.

13. Production security requirements

Because this system will contain company maintenance records, technician details and potentially sensitive site photographs, security must be included from the beginning.

Required controls:

HTTPS across all application connections.

Encrypted database backups.

Secure credential vault.

Multi-factor authentication for administrators and supervisors.

Role-based permissions.

Audit logs for all important actions.

Signed webhook verification.

Restricted file access.

Automatic session expiry.

Protection against duplicate submissions.

Regular database backups.

Tested recovery procedure.

Never store ISSM passwords, mailbox passwords or WhatsApp API tokens in frontend code or ordinary database fields.

I would also recommend obtaining your company's authorization before connecting company systems, forwarding maintenance photographs or processing email correspondence through AI services.

14. First-build acceptance criteria

The MVP should not be considered complete until it passes these tests.

Acceptance test

	

Required result

Import new normal FID

	

48-hour timer

Import new urgent FID

	

4-hour timer

Import duplicate FID

	

No duplicate

Technician sends update

	

Correct activity record

Technician uploads photo

	

Correct evidence attachment

EOT requested

	

Original SLA remains active

EOT approved

	

New deadline activated after confirmation

EOT rejected

	

Original deadline remains

Shift changes

	

Timer continues

Supervisor rejects closure

	

FID remains unclosed

Supervisor approves closure

	

Submission becomes authorized

ISSM confirms closure

	

Official status becomes Closed

ISSM connection fails

	

Failure warning

Server restarts

	

Timers recover

Notification fails

	

Retry and escalation

For the initial pilot, I would use 10–20 real FIDs with your supervisor's approval, including normal, urgent, EOT and completed cases.

15. What I need to begin the actual first build

We now have enough information to start designing the database and building the frontend. Three things are still needed for real integrations.

Integration preparation checklist

ISSM access

ISSM website URL.

Authorized test account.

Sample FID details or an authorized export.

Confirmation of MFA and available integration methods.

WhatsApp reporting number

Dedicated business phone number.

WhatsApp Business Platform account or approved provider.

Webhook configuration.

Registered technician phone numbers.

Company email

Email provider/server name.

IMAP server and port, if supported.

SMTP server and port, if supported.

Authorized mailbox access.

SMM email addresses or sender domains.

Do not send passwords, API secrets, private tokens or MFA codes in this conversation. These should be entered through secure configuration when the application is deployed.

16. My recommendation: build the first version in this order

I would start with these five screens:

Build 1

Live Maintenance Dashboard

 

Central overview of all FIDs and deadlines.

Build 2

FID Master Register

 

Search, filter, assign and manage every fault.

Build 3

Individual FID Tracking

 

Complete history of each fault.

Build 4

EOT Management

 

SMM email requests, approvals and revised deadlines.

Build 5

Supervisor Closure Approval

 

Review job descriptions, evidence and authorize closure.

One final architectural decision: I recommend using a responsive web application first, rather than spending money building separate Android and iPhone apps. Your technicians can use the mobile website, supervisors can use desktops, and everyone works from the same live database.

Once the first version is stable, we can add a dedicated mobile app if necessary.

The first development milestone should be a working FID dashboard with a real database, FID creation/import, automatic countdowns, individual FID histories and overdue alerts. This is the foundation on which all the integrations will operate.

If you want, I can:

Plan next MVP development steps
Compose test cases for WhatsApp reporting
Draft API usage examples
```

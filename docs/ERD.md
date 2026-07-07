# Entity-Relationship Diagram

Full field-level detail lives in [`prisma/schema.prisma`](../prisma/schema.prisma) — this is the relationship map. Every model below also carries `organizationId → Organization` (omitted here for readability, shown once).

```mermaid
erDiagram
    ORGANIZATION ||--o{ USER : employs
    ORGANIZATION ||--o{ LEAD : owns
    ORGANIZATION ||--o{ FORM : owns
    ORGANIZATION ||--o{ WEBINAR : owns
    ORGANIZATION ||--o{ BATCH : owns
    ORGANIZATION ||--o{ CAMPAIGN : owns
    ORGANIZATION ||--o{ PAYMENT : owns
    ORGANIZATION ||--o{ EXPENSE : owns
    ORGANIZATION ||--o{ AUTOMATION_RULE : owns

    USER ||--o{ LEAD : "assigned to"
    USER ||--o{ CALL : "made by"
    USER ||--o{ LEAD_NOTE : authors
    USER ||--o{ WEBINAR : hosts
    USER ||--o{ BATCH : trains

    LEAD ||--o{ LEAD_NOTE : has
    LEAD ||--o{ LEAD_ACTIVITY : has
    LEAD ||--o{ LEAD_DOCUMENT : has
    LEAD ||--o{ LEAD_STAGE_HISTORY : has
    LEAD ||--o{ LEAD_TAG : tagged_with
    LEAD ||--o{ CALL : "receives"
    LEAD ||--o{ WEBINAR_REGISTRATION : registers
    LEAD ||--o| FORM_SUBMISSION : "submitted via"
    LEAD ||--o{ PAYMENT : pays
    LEAD ||--o| BATCH_STUDENT : "enrolls as"

    TAG ||--o{ LEAD_TAG : "applied to"

    FORM ||--o{ FORM_FIELD : defines
    FORM ||--o{ FORM_SUBMISSION : receives

    WEBINAR ||--o{ WEBINAR_REGISTRATION : has

    COURSE ||--o{ BATCH : "offered as"
    BATCH ||--o{ BATCH_STUDENT : enrolls
    BATCH ||--o{ ASSIGNMENT : sets
    ASSIGNMENT ||--o{ ASSIGNMENT_SUBMISSION : receives
    BATCH_STUDENT ||--o{ ASSIGNMENT_SUBMISSION : submits

    CAMPAIGN ||--o{ MARKETING_SPEND : incurs

    ORGANIZATION {
        string id PK
        string name
        string slug UK
        enum plan
        boolean whiteLabel
    }
    USER {
        string id PK
        string organizationId FK
        string email UK
        enum role "8 roles"
        string passwordHash
    }
    LEAD {
        string id PK
        string organizationId FK
        string name
        string mobile
        enum status "12-stage funnel"
        int score
        string assignedToId FK
        string source
        string utmSource
        string utmCampaign
    }
    WEBINAR {
        string id PK
        string name
        datetime date
        string zoomLink
        int capacity
    }
    WEBINAR_REGISTRATION {
        boolean attended
        int watchTimeMinutes
    }
    CALL {
        enum outcome "8 outcomes"
        int durationSeconds
    }
    BATCH {
        string name
        string courseId FK
        string trainerId FK
        datetime startDate
    }
    BATCH_STUDENT {
        int progressPercent
        int attendancePercent
        boolean completed
    }
    PAYMENT {
        enum tier "L1 | L2 | HIGH_TICKET"
        decimal amount
        boolean refunded
    }
    CAMPAIGN {
        string name
        string channel "Meta|Google|YouTube|Organic|Referral"
    }
    AUTOMATION_RULE {
        enum channel "WHATSAPP|EMAIL|SMS"
        enum trigger "9 triggers"
        string template
    }
```

## Notes on modeling choices

- **`LeadStageHistory`** is an append-only log of every status transition a lead makes. It exists specifically so the Sales Pipeline module can compute *cumulative funnel reach* (distinct leads that ever hit a stage) rather than a snapshot count — snapshot counts undercount every stage a lead has since moved past.
- **`Payment.tier`** (`L1` / `L2` / `HIGH_TICKET`) is the join between the CRM funnel and revenue — a lead's current status (`L1_PURCHASED`) and its payment record are kept separate so refunds/multiple payments don't corrupt the pipeline state.
- **`Campaign.channel`** is a free string matching the marketing dashboard's five tracked channels (Meta, Google, YouTube, Organic, Referral) rather than an enum, so a coach can add new ad channels without a migration.
- Money fields are `Decimal(12,2)`, never `Float`, to avoid floating-point drift in revenue math.

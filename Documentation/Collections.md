
# MongoDB Schema - task_management_system

## 📊 Database Overview
- **Collections:** 8
- **Primary Keys:** Email-based references
- **Timezone:** UTC across all timestamps
- **Auto-cleanup:** 15-day TTL on notifications

---

## Collections Architecture

<details>
<summary><strong>users</strong> — User accounts and profiles</summary>

| Field | Type | Description |
|-------|------|-------------|
| `email` | String | 🔑 Unique identifier |
| `name` | String | Display name |
| `flag` | String | Status: `pending` \| `active` \| `suspend` |
| `departments` | Array | Department assignments |

</details>

<details>
<summary><strong>tasks</strong> — Recurring task definitions</summary>

| Field | Type | Description |
|-------|------|-------------|
| `task_id` | String | 🔑 Unique ID (YYYYMMDDHHMMSS) |
| `title` | String | Task name |
| `description` | String | Task details |
| `related_info` | String | Additional information |
| `exchange` | String | Associated exchange name |
| `assigned_to` | Array | User emails |
| `department` | String | Department name |
| `success_failure_window` | Object | Time window configuration |
| `days` | Array | Execution days |
| `repeat` | Boolean | Weekly repetition |
| `created_by` | String | Creator email |
| `created_at` | Date | Creation timestamp (UTC) |
| `task_active_notification_sent` | Boolean | Notification status flag |

</details>

<details>
<summary><strong>actions</strong> — Daily task execution records</summary>

| Field | Type | Description |
|-------|------|-------------|
| `task_id` | String | 🔗 References `tasks.task_id` |
| `date` | String | Date (YYYY-MM-DD) |
| `status` | String | `pending` \| `completed` \| `missed` \| `skipped` |
| `comments` | Array | User comments with timestamps |
| `status_trail` | Array | Status change history |

</details>

<details>
<summary><strong>temporary_tasks</strong> — One-time task assignments</summary>

| Field | Type | Description |
|-------|------|-------------|
| `task_id` | String | 🔗 References `tasks.task_id` |
| `assigned_to` | String | User email |
| `assigned_by` | String | Assigner email |
| `department` | String | Department context |
| `assignment_start_date` | Date | Start date (UTC) |
| `assignment_end_date` | Date | End date (UTC) |
| `reason` | String | Assignment reason |

</details>

<details>
<summary><strong>department_members</strong> — Department membership and roles</summary>

| Field | Type | Description |
|-------|------|-------------|
| `email` | String | 🔗 User email |
| `department_name` | String | Department (null for superadmin) |
| `role` | String | `admin` \| `user` \| `superadmin` |

</details>

<details>
<summary><strong>notifications</strong> — User alerts with auto-cleanup</summary>

| Field | Type | Description |
|-------|------|-------------|
| `user_email` | String | 🔗 Recipient email |
| `type` | String | Notification category |
| `title` | String | Alert title |
| `message` | String | Alert content |
| `data` | Object | Additional structured data (optional) |
| `read` | Boolean | Read status |
| `created_at` | Date | Creation time (UTC) |
| `expires_at` | Date | 🗑️ Auto-delete after 15 days |

</details>

<details>
<summary><strong>push_subscriptions</strong> — Web push notification endpoints</summary>

| Field | Type | Description |
|-------|------|-------------|
| `user_email` | String | 🔗 User identifier |
| `endpoint` | String | Push service URL |
| `keys` | Object | Encryption keys (`p256dh`, `auth`) |
| `created_at` | Date | Subscription creation (UTC) |
| `updated_at` | Date | Last update timestamp (UTC) |
| `active` | Boolean | Subscription status |
| `timezone_info` | Object | User timezone data (`timezone`, `offset`) |

</details>

<details>
<summary><strong>unavailable_users</strong> — User unavailability periods</summary>

| Field | Type | Description |
|-------|------|-------------|
| `user_email` | String | 🔗 Unavailable user |
| `start_date` | Date | Period start (UTC) |
| `end_date` | Date | Period end (UTC) |
| `reason` | String | Unavailability reason |
| `department` | String | Department context |
| `created_at` | Date | Request creation timestamp (UTC) |

</details>

---

## 🔗 Relationships

```

users (email) ←→ department\_members (email)
users (email) ←→ notifications (user\_email)
users (email) ←→ push\_subscriptions (user\_email)
users (email) ←→ unavailable\_users (user\_email)

tasks (task\_id) ←→ actions (task\_id)
tasks (task\_id) ←→ temporary\_tasks (task\_id)

```

---
---

## Key Features

| Feature | Implementation |
|---------|---------------|
| **Email-based References** | All user relations use email as foreign key |
| **UTC Timestamps** | Consistent timezone across all date fields |
| **Auto-cleanup** | Notifications expire after 15 days via TTL index |
| **Flexible Assignments** | Both permanent and temporary task assignments |
| **Status Tracking** | Complete audit trail for task status changes |
| **Multi-device Push** | Multiple push subscriptions per user |

---

## 🛡️ Data Constraints

- `users.email` → Unique across system  
- `tasks.task_id` → Auto-generated, unique  
- `department_members.role` → Must be valid role type  
- Date ranges → `end_date` must be after `start_date`  
- Timezone → All timestamps stored in UTC  

## Future Enhancements suggestions which I could not implement due to lack of time as of now are:


<details>
<summary>For better Indexes</summary>

- **users**: `email` (unique)  
- **tasks**: `task_id` (unique), `department`, `assigned_to`  
- **actions**: `task_id + date` (compound)  
- **temporary_tasks**: `task_id`, `assigned_to`  
- **department_members**: `email + department_name`  
- **push_subscriptions**: `endpoint`+`user_email` (unique)  

</details>

<details>
<summary>Enum Constraints</summary>

- `users.flag`: Enum values: `pending`, `active`, `suspend`
- `actions.status`: Enum values: `pending`, `completed`, `missed`, `skipped`
- `department_members.role`: Enum values: `admin`, `user`, `superadmin`


- `notifications.type`: Enum values: (Sorry I have to find out them currently, this is your homework whoever is reading, as I myself am not satisfied with the current implementation of notifications collection, please consider improving the schema)

</details>



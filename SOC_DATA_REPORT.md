# SOC Dashboard Data & Feature Report

This report outlines the current state of the SOC Dashboard, detailing which features are powered by live backend data and which are currently using placeholders (dummy data).

---

## 1. Authentication & User Management (REAL)
- **Login/Register**: Fully functional, connected to MERN backend (MongoDB).
- **Session Termination**: Real logic for destroying JWT sessions on logout.
- **Password Reset**: Real integration with **Resend** for temporary password dispatch via email.
- **Account Deletion**: Real backend route for permanent account removal.

---

## 2. Dashboard Section (Home)
- **KPI Cards**: **REAL** (Fetched via Socket.IO from backend metrics).
- **Charts**: **REAL** (Powered by live event velocity data).
- **Alert Feed**: **REAL** (Displays events ingested from Splunk/Webhooks).
- **Engine Status**: **REAL** (Monitors active connection to the Socket.IO server).

---

## 3. SIEM Integration (REAL)
- **Integration Status**: **REAL** (Checks the `/api/integrations/splunk/status` endpoint).
- **Data Pipeline**: Fully functional for ingesting Splunk alerts via custom webhooks.

---

## 4. Alert Center & Incidents
- **Alert List**: **REAL** (Loads actual security events from the database).
- **Incident Investigation**: **REAL** (Allows viewing and managing live incident reports).

---

## 5. Profile Page (MIXED)
- **User Details**: **REAL** (Name, Email, Job Title, Dept, Joined Date from DB).
- **Stats Grid**: **DUMMY** (Displays fixed numbers like '124' or '98.5%').
- **Recent Activity**: **DUMMY** (Empty state implemented; shows 'No recent activity' as mock logs were removed).
- **Badges & Skills**: **DUMMY/PLACEHOLDER** (Shows a 'Coming Soon' prompt).

---

## 6. Threat Hunting & Playbooks
- **Playbook Previews**: **REAL** (Static guides based on industry standards, integrated with routing).
- **Threat Map**: **REAL** (Visualizes global IP attack coordinates via socket relay).
- **AI Insights**: **DUMMY** (UI exists, but backend AI categorization is in development).

---

## Summary
| Feature Section | Data Type | Source |
| :--- | :---: | :--- |
| Core Auth | ✅ REAL | MongoDB |
| Activity Feed | ✅ REAL | Splunk/Socket.IO |
| Dashboard Stats | ✅ REAL | Backend Analytics |
| User Profile | ⚠️ MIXED | DB + Handlers |
| AI Categorization | ❌ DUMMY | Frontend Placeholder |

> [!NOTE]
> All "Dummy" data is clearly marked as such or shows an empty state to avoid confusion during professional presentations.

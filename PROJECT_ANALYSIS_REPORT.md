# 🛡️ Cyber Vigilance System (CVS) - Project Analysis Report

## 1. Project High-Level Overview
**CVS (Cyber Vigilance System)** is a comprehensive, production-grade **Security Operations Center (SOC)** Dashboard. It is designed to bridge the gap between complex security data and actionable human intelligence. The system aggregates real-time security events from SIEM tools (like Splunk), processes them using AI models, and provides a unified interface for SOC analysts to manage the entire incident lifecycle.

---

## 2. Technology Stack & Rationale

| Layer | Technology | Why it was chosen |
| :--- | :--- | :--- |
| **Frontend** | React 18 & Vite | React enables a highly responsive component-based UI, essential for real-time dashboards. Vite provides a lightning-fast development environment. |
| **Styling** | TailwindCSS & Framer Motion | Tailwind ensures rapid, consistent styling. Framer Motion is used for high-end micro-animations and smooth transitions, creating a premium "Cybersecurity" aesthetic. |
| **Backend** | Node.js (Express) | Asynchronous non-blocking I/O is perfect for handling high-volume incoming webhooks and real-time data streaming. |
| **Database** | MongoDB & Mongoose | A NoSQL approach allows flexible storage for diverse log formats and security event metadata without strict schema bottlenecks. |
| **Real-time Engine** | Socket.IO | Enables full-duplex communication so threats are displayed on the dashboard within milliseconds of detection without manual refresh. |
| **Artificial Intelligence** | Groq SDK (Llama 3.1) | Used to automate the "Tier 1 Analyst" role by summarizing complex logs and recommending remediation steps instantly. |
| **Security & Auth** | JWT & bcrypt | Industry-standard authentication with cross-origin resource sharing (CORS) protection and Role-Based Access Control (RBAC). |

---

## 3. Problem Statement vs. Solution

### The Problems
1.  **Alert Fatigue:** Security teams are overwhelmed by thousands of logs, making it easy to miss critical threats.
2.  **Slow Response (MTTR):** Manually deciding "what to do next" during an attack wastes precious minutes.
3.  **Fragmented Tools:** Analysts often switch between 5+ different tools to investigate a single IP or user.
4.  **Complexity:** Raw logs from Linux servers or Firewalls are difficult for junior analysts to read quickly.

### The CVS Solution
1.  **AI Filtering:** Automates the initial analysis of logs to highlight only the most dangerous patterns.
2.  **Digital Playbooks:** Built-in "Execute Sequence" buttons that follow the MITRE ATT&CK framework, standardizing the response.
3.  **Single Pane of Glass:** One dashboard to view maps, logs, incidents, and compliance scores.
4.  **Human-Centric Insights:** Converts cryptic technical logs into natural language (e.g., "This looks like a Brute Force attack, you should block this IP immediately").

---

## 4. Key Architectural Features

### 📡 SIEM Ingestion (Splunk)
The system is built to be tool-agnostic. It features dedicated webhook listeners that can receive alerts from **Splunk Enterprise** or **Splunk Cloud**, automatically mapping them into the CVS data model.

### 🧠 AI Sec-Cognition
Unlike static dashboards, CVS features an "AI Insights" page that uses a Neural Threat Analysis engine. It calculates a dynamic **Risk Score** (Threat Index) based on active vectors.

### 🗺️ Geographic Intelligence
Integrates a dynamic Threat Map that visualizes attack source IPs on a global scale, allowing teams to identify regional attack patterns instantly.

### 📋 Incident Management & Playbooks
A full Kanban-style incident board allows analysts to track the lifecycle of a threat (New -> Investigating -> Resolved). Each incident is linked to a **Security Playbook** with predefined investigation protocols and containment strategies.

---

## 5. Professional Resume Snippet (Copy-Paste Ready)

**Project: Cyber Vigilance System (CVS) – AI-Powered SOC Dashboard**
*Full-Stack MERN Development | Cybersecurity Analytics*

*   **Engineered** a high-performance Security Operations Center (SOC) platform using the **MERN stack** to automate real-time threat detection and incident management.
*   **Implemented AI-Driven Remediation** by integrating **Groq (Llama 3.1 LLM)** to analyze raw telemetry and provide actionable security insights, reducing manual analysis time.
*   **Developed a Real-Time Streaming** architecture using **Socket.IO**, achieving sub-second latency for security alert visualization across the enterprise.
*   **Optimized SIEM Integration** by building a robust webhook ingestion engine for **Splunk**, enabling seamless log data aggregation from multiple source origins.
*   **Standardized Incident Response** by designing a Playbook Engine mapped to the **MITRE ATT&CK** framework, enhancing the speed and consistency of threat containment.
*   **Built a Secure Enterprise Architecture** featuring **Role-Based Access Control (RBAC)**, rate-limiting for brute-force protection, and comprehensive input validation.

---

## 6. Future Roadmap
*   **Automated IP Blocking:** Integration with Firewall APIs to automatically drop traffic from verified high-risk sources.
*   **Multilingual AI:** Support for security analysis in multiple languages.
*   **2FA Integration:** Adding an extra layer of security with TOTP-based Multi-Factor Authentication.

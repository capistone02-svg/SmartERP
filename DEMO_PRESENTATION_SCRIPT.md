# Comprehensive Panel Defense & Live Demonstration Script
## Enterprise Resource Planning (ERP) System with Analytics for Multi-Department Business Operations in SM Store & Market (SM City Batangas)

---

### Panel Evaluation Mapping Across the 6 Evaluated Subjects

| Evaluated Subject / Area | Academic & Technical Focus Areas | Exact Script Locations & System Features Where Discussed |
| :--- | :--- | :--- |
| **Subject 1: System Deployment, Administration, and Maintenance (Section 3.7)** | • **1.1.1 Deployment Architecture** (Browser, React/Vite on Vercel, Supabase Backend, PostgreSQL, HTTPS)<br>• **1.1.2 Server Configuration** (Static SPA rewrite rules, headless architecture, environment variables vs. secret keys)<br>• **1.1.3 Backup and Recovery Plan** (5-step recovery, weekly exports, versioned SQL scripts)<br>• **1.1.4 Monitoring & Maintenance** (Preventive matrix, log reviews, dependency patching)<br>• **1.1.5 Troubleshooting & Incident Response** (Common issues table, 6-step incident protocol, audit documentation)<br>• **Security & Access Management** (RLS policies, RBAC access matrix, SHA-256 credentials) | **Opening**: Architecture & Server Config.<br>**HR Module**: Account management & credentials.<br>**CS Module**: Incident response & troubleshooting workflow.<br>**Admin Module**: Live demonstration of RLS, Backup/Recovery schedule, Activity Logs, and Security Matrix. |
| **Subject 2: Software Engineering & System Architecture** | • **Technical Background** (React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Recharts, Supabase, PostgreSQL)<br>• **Related Systems & RRL Synthesis** (Addressing fragmented software, lack of approval gating, disconnected retail modules)<br>• **Conceptual Framework** (Input-Process-Output / IPO model)<br>• **Project Concept** (Bounded prototype, centralized single source of truth, synthetic dataset)<br>• **Development Model** (Agile 5-phase iterative lifecycle)<br>• **System Architecture** (Three-tier decoupled client-server architecture) | **Opening**: Technical foundations, Agile Model, IPO model.<br>**Sales Module**: Comparison to Related Systems (RRL synthesis).<br>**Throughout All Modules**: Three-Tier and decoupled API interaction. |
| **Subject 3: Business Intelligence & Dashboards** | • **Dashboard & Visualization Purpose** (Strictly approved transactions, operational status indicators)<br>• **Integrated Insights & Cross-Departmental Relations** (Sales stock reduction, CS refund reconciliation, workforce utilization)<br>• **Stakeholder Relevance & Decision Support** (Tactical monitoring for Department Heads; macro-strategic oversight for Executives)<br>• **Interactive Visualizations** (Recharts bar, line, and pie charts; card summaries)<br>• **Data Interpretation** (Translating visual metrics into operational retail actions) | **Finance Module**: Revenue/Expense trends & cash health.<br>**Inventory Module**: Stock-level distribution, replenishment signals.<br>**Sales Module**: Category contribution, promotional ROI.<br>**Executive Synthesis**: Consolidated 5-module KPI view. |
| **Subject 4: Analytics Methods & Modeling** | • **Descriptive Analytics Specification** (Counts, sums, averages, percentages, trends; explicit scoping out of predictive/ML)<br>• **Analytical Model** (SQL aggregation pipelines, database views, `GROUP BY` rollups)<br>• **Slice and Dice Techniques** (Slicing by department; dicing by date range, transaction status, product category, resolution status)<br>• **Correlations & Operational Variables** (Staffing capacity vs. ticket resolution; promotional campaigns vs. transaction volume) | **Throughout Modules**: Explicitly showing Slice and Dice filtering.<br>**CS & Sales**: Demonstrating variable correlation and time-series aggregation. |
| **Subject 5: Multi-Department Workflow & Approvals** | • **Department Head vs. Staff Governance** (Staff submits draft records; Head reviews, approves, or rejects with feedback)<br>• **Data Integrity Protection** (Exclusion of draft/rejected records from analytics and stock balances)<br>• **Five Core Business Domains** (HR, Finance, Inventory, Sales, Customer Service) | **Modules 1 through 5**: Walked through strictly from the Department Head’s perspective, explaining Staff delegation and approval gates. |
| **Subject 6: System Administration & Master Governance** | • **Employee-to-Account Provisioning** (Directory picker, role assignment, title synchronization)<br>• **Auditability & Traceability** (Automated database triggers capturing user actions, IP, timestamp, and diffs)<br>• **Fine-Grained Permissions Engine** (Toggling view, create, update, delete per department and record sensitivity) | **Module 6 (Admin)**: Dedicated walkthrough of Users, Permissions, Activity Logs, and Security controls. |

---

## PART 1: INTRODUCTION & TECHNICAL FOUNDATION (2.5 Minutes)
**Screen to Display:** `SM Store & Market ERP` Login Screen (`/login`)

### Presenter Actions:
1. Open browser to the login page.
2. Highlight the clean login interface, SSL padlock (HTTPS), and branding: **SM Store & Market**.

### Spoken Script:
> "Good morning, respected members of the panel, our adviser Mr. Jayvie Mendoza, and subject professors. 
> 
> Today, I am proud to present our capstone project: the **Enterprise Resource Planning (ERP) System with Integrated Analytics for Multi-Department Business Operations**, modeled for **SM Store & Market** in SM City Batangas.
> 
> Commercial retail establishments like SM City Batangas oversee multi-faceted daily operations spanning thousands of square meters. Traditionally, business functions operate in silos: Human Resources manages staff rosters, Finance tracks ledgers on spreadsheets, Inventory tracks warehouse stock in isolation, Sales records daily counter receipts, and Customer Service logs complaints on standalone trackers. This fragmentation leads to duplicate records, conflicting stock counts, and delayed decision-making.
> 
> Our proposed system directly solves this problem by delivering a **centralized, role-governed ERP platform** with integrated **descriptive analytics** across five essential business domains:
> 1. Human Resources
> 2. Finance and Accounting
> 3. Inventory and Warehouse
> 4. Sales and Marketing
> 5. Customer Service"

---

### Touching Upon Subject 2 & Subject 1: Technical Background, System Architecture, & Development Model
*(Presenter points to browser URL bar and developer console/network tab briefly)*

> "Before we log in, allow me to articulate the **Technical Background** and **System Architecture** governing our platform:
> 
> - **The System Architecture (Figure 3-5)** follows a modern **Three-Tier Decoupled Client-Server Architecture**:
>   1. **Presentation Layer:** Developed using **React** with **TypeScript**, built on **Vite**, and styled using **Tailwind CSS** and **shadcn/ui** components. Interactive visualizations are rendered client-side using **Recharts**.
>   2. **Application & API Layer:** Governed by **Supabase RESTful API** and server-side Edge Functions communicating securely over **HTTPS**.
>   3. **Data Layer:** A high-performance **PostgreSQL** relational database enforcing strict foreign-key integrity, check constraints, automated triggers, and **Row Level Security (RLS)**.
> 
> - **Server Configuration & Deployment Architecture (Section 3.7.1 & 3.7.2):**
>   In alignment with our deployment plan, no physical on-premise server is required. The frontend is deployed as a static single-page application (SPA) on **Vercel** with rewrite rules directing routes to the client router, while the backend is hosted on a managed Supabase cloud instance. Sensitive database secrets like the `service_role` key are secured in server-side function secrets and are **never exposed to the client browser**. The browser receives only the anon key, whose capabilities are strictly curtailed by database RLS.
> 
> - **The Conceptual Framework (Figure 2-2):**
>   Our study implements the **Input-Process-Output (IPO)** model:
>   - **Inputs:** Three distinct user roles (*Admin, Department Head, Staff*) and validated operational data spanning the 5 business domains.
>   - **Processing:** Multi-factor authentication, database-enforced RLS, two-tier approval workflows, cross-module transactional triggers, and SQL-driven aggregations.
>   - **Outputs:** Verified operational master records, real-time departmental KPI summaries, and consolidated executive intelligence.
> 
> - **Software Development Model (Figure 3-1):**
>   We employed an **Agile-inspired Iterative Development Methodology** across five structured phases: *Planning, Requirements Gathering, Analysis & Design, Development & Refinement, and System Testing & Final Review*. This enabled us to build each departmental module sequentially, test its cross-module linkages, gather adviser feedback, and refine business logic within iterative development cycles."

---

## PART 2: HUMAN RESOURCES MODULE (Department Head POV) (2.5 Minutes)
**Screen to Display:** Log in as **HR Department Head** -> Navigate to `/hr` and `/hr/employees`

### Presenter Actions:
1. Log in with HR Department Head credentials.
2. Show the **HR Overview Dashboard** with KPIs (Total Employees, Active Staff, Departmental Breakdown).
3. Navigate to **Employees List** (`/hr/employees`).
4. Click on an employee row to show the detailed employee drawer.

### Spoken Script:
> "We begin our operational journey with the **Human Resources Department**. I am logged in as the **HR Department Head**. 
> 
> In retail enterprises, human capital drives every store operation. 
> 
> **Department Head vs. Staff Governance:**
> Within HR, Staff members handle initial onboarding data entry—encoding personal profiles, contact info, and role specifications. However, the HR Department Head retains exclusive authority over employment verification, departmental transfers, and account provisioning.
> 
> **Dashboard Purpose & Descriptive Analytics (Subject 3 & Subject 4):**
> Looking at the HR Overview dashboard:
> - The analytical model employs **descriptive analytics**—summarizing data into total employee counts, active versus on-leave statuses, and departmental workforce distribution.
> - Notice the **Pie and Bar Chart visualizations** generated via Recharts. This provides immediate **Stakeholder Decision Support**: an HR Head can immediately identify if Inventory or Customer Service is understaffed relative to peak holiday retail foot traffic.
> 
> **Slice and Dice Technique (Subject 4):**
> Notice how we can **Slice** our workforce by department (*e.g., viewing only Sales personnel*) and **Dice** by employment status (*Active, Probationary, Inactive*). This allows instant drill-down without altering underlying records.
> 
> **Connecting to Section 3.7.6 (Security and Access Management):**
> Notice here in the HR module: under our **User Access Control Matrix (Table 3-19)**, the HR Head is authorized to manage personnel records and provision employee accounts with temporary credentials. However, in accordance with separation of duties, the HR Head **cannot modify database schema, edit admin privileges, or tamper with system logs**. That boundary is strictly reserved for System Administration."

---

## PART 3: FINANCE & ACCOUNTING MODULE (Department Head POV) (2.5 Minutes)
**Screen to Display:** Log out -> Log in as **Finance Department Head** -> Navigate to `/finance` and `/finance/entries`

### Presenter Actions:
1. Log in as Finance Department Head.
2. Show the **Finance Overview Dashboard** (Total Revenue, Total Expenses, Net Operating Margin, Category Breakdown).
3. Navigate to **Financial Entries** (`/finance/entries`).
4. Point out the **Approval Status** column showing `Approved`, `Pending`, and `Rejected`.
5. Open the **Approvals Tab** (`/finance/approvals`) to show pending vouchers submitted by Finance Staff.

### Spoken Script:
> "Now let us examine the financial engine of the enterprise: the **Finance and Accounting Module**. I am now logged in as the **Finance Department Head**.
> 
> **The Operational Workflow & Approval Gating (Subject 5):**
> Finance staff encode journal entries, supplier payables, and operating expenses. However, to prevent fiscal fraud or clerical errors, **every entry submitted by staff enters a 'Pending' state**. 
> 
> As Finance Head, I review the transaction amount, receipt reference, and ledger category in this dedicated **Approvals Queue**. 
> - If I approve it, the entry immediately impacts the financial ledger.
> - If I reject it, I am required to specify a rejection reason, allowing staff to correct and resubmit.
> 
> **Descriptive Analytical Model & Data Presentation (Subject 3 & 4):**
> Let us return to the Finance Dashboard. 
> - Here we observe **mathematical aggregations** computed via PostgreSQL SQL aggregation queries (`SUM`, `AVG`, `COUNT`).
> - The visualizations illustrate monthly revenue versus expenses and category breakdowns.
> - **Crucial System Integrity Rule:** *Pending and rejected entries are mathematically excluded from all dashboard metrics!* The dashboard reflects only verified, approved financial facts.
> 
> **Stakeholder Relevance & Decision Support (Subject 3):**
> This provides retail store managers with reliable cash flow transparency. For example, comparing operating expenses against store revenues enables real-time budget adjustments before monthly book closures."

---

## PART 4: INVENTORY & WAREHOUSE MODULE (Department Head POV) (3 Minutes)
**Screen to Display:** Log out -> Log in as **Inventory Department Head** -> Navigate to `/inventory`, `/inventory/stock`, and `/inventory/movements`

### Presenter Actions:
1. Log in as Inventory Department Head.
2. Show **Inventory Overview Dashboard** (Total SKUs, Total Stock on Hand, Low Stock Alerts, Out of Stock items).
3. Navigate to **Stock Management** (`/inventory/stock`) and filter by Category / Warehouse.
4. Navigate to **Movements** (`/inventory/movements`) and display Stock-In, Stock-Out, and Transfer records.
5. Highlight a pending movement requiring verification.

### Spoken Script:
> "Next is the physical core of retail operations: the **Inventory and Warehouse Module**. I am logged in as the **Inventory Department Head**.
> 
> **Warehouse Operations & Physical Verification:**
> In a large retail mall like SM Store & Market, inventory discrepancies represent significant shrinkage costs. Staff in the warehouse log physical stock receipts (*Stock-In*) or inter-warehouse transfers. However, stock levels do not automatically increase simply because a form was submitted. 
> 
> As Inventory Head, I verify the delivery receipt and physical inspection before approving the stock movement. **A PostgreSQL database trigger ensures that physical warehouse stock balances are only updated upon movement approval**.
> 
> **Cross-Module Integration & Correlation (Subject 3):**
> Here lies one of our core architectural integrations:
> - When Sales transactions occur or returns are processed in Customer Service, the stock quantities maintain relational consistency.
> - An approved outbound stock movement immediately reflects in inventory counts, triggering automated **Low Stock Warning Badges** when quantities drop below the safety threshold (*e.g., reorder level 10*).
> 
> **Slice & Dice and Visualizations (Subject 3 & 4):**
> - On the Inventory Dashboard, we **Slice** by Warehouse (*Main Warehouse vs Store Shelves*) and **Dice** by Product Category (*Electronics, Apparel, Supplies*).
> - The bar chart visualizes stock quantities across categories, giving inventory planners clear visibility into which product lines require immediate purchase orders."

---

## PART 5: SALES & MARKETING MODULE (Department Head POV) (2.5 Minutes)
**Screen to Display:** Log out -> Log in as **Sales Department Head** -> Navigate to `/sales`, `/sales/transactions`, and `/sales/promotions`

### Presenter Actions:
1. Log in as Sales Department Head.
2. Show the **Sales Dashboard** (Total Gross Sales, Average Order Value, Top Selling Products, Daily Sales Trends).
3. Navigate to **Transactions** (`/sales/transactions`).
4. Navigate to **Promotions** (`/sales/promotions`) to show active marketing campaigns.

### Spoken Script:
> "We now move to the commercial frontline: the **Sales and Marketing Module**. I am logged in as the **Sales Department Head**.
> 
> **Related Systems & RRL Synthesis (Subject 2):**
> In our Review of Related Literature, studies such as *Aulia et al. (2025)* and *Chen (2023)* showed that traditional Point-of-Sale or retail systems often treat sales in isolation. If a marketing discount is run, the sales lift is calculated manually days later, and customer feedback is decoupled. 
> Our system directly bridges this gap.
> 
> **Cross-Functional Correlation & Integrated Insights (Subject 3 & 4):**
> - Looking at the Sales Dashboard, we see **integrated correlations** between active promotional campaigns (*such as the 'Holiday Sale 2026'*) and sales velocity curves.
> - By correlating transaction dates with promotional schedules, sales directors can measure the actual efficacy of promotional channels (*Social Media vs In-store Flyers*).
> 
> **Approval of Sales & End-of-Day (EOD) Daily Batch Settlement:**
> In high-volume retail environments like SM Store & Market, cash registers log hundreds or thousands of transactions daily. If a Department Head had to approve 1,000 POS transactions one by one, operations would grind to a halt. 
> To solve this, our system introduces **Daily Batch Settlement Approval**:
> - Cashier POS imports are grouped by calendar day.
> - As Sales Department Head, I can review the day’s overall totals—such as *Date: Nov 28, 2026 | 1,000 Transactions | Total Sales: ₱350,000*—and execute a single **'Approve Day’s Settlement'** action. 
> - If an audit discrepancy is discovered (such as a register cash variance), the Head can reject the entire batch with an audit note, or switch to the **Individual Transactions** view to inspect line items row by row.
> 
> **Descriptive Analytics Boundaries (Subject 4):**
> As defined in our research methodology, our analytical models focus on **descriptive analytics**—aggregating total revenue, average order value, sales volume by product, and customer transaction counts. We deliberately avoided black-box predictive machine learning models to ensure that all figures shown to store managers represent **100% auditable, verified historical data**."

---

## PART 6: CUSTOMER SERVICE MODULE (Department Head POV) (2.5 Minutes)
**Screen to Display:** Log out -> Log in as **Customer Service Head** -> Navigate to `/customer-service` and open a Case Details drawer

### Presenter Actions:
1. Log in as Customer Service Head.
2. Show the **Customer Service Dashboard** (Total Cases, Open Tickets, Overdue SLA Tickets, Resolution Rate, Breakdown by Case Type: Inquiries, Complaints, Requests).
3. Open a case row to show the **Customer Service Drawer** with customer history, associated sales transaction link, and refund resolution status.

### Spoken Script:
> "Now let us inspect the **Customer Service Module**. I am logged in as the **Customer Service Department Head**.
> 
> In retail, customer satisfaction directly impacts repeat patronage. Customer Service handles three distinct ticket types: *Inquiries, Complaints, and Requests/Refunds*.
> 
> **Department Head Oversight & SLA Compliance (Subject 3 & 4):**
> - Customer Service agents record tickets and interact with shoppers.
> - As Department Head, my primary role is **SLA Compliance and Case Escalation**.
> - The analytical dashboard visualizes ticket status distribution and highlights **Overdue SLA Cases**. This allows immediate operational decision support: reassigning tickets to available agents before SLA breaches occur.
> 
> **Cross-Module Refund Synchronization (Subject 3):**
> When a customer requests a product return or refund:
> - The CS agent links the case directly to the original **Sales Transaction Reference**.
> - When the CS Department Head approves a refund, the system synchronizes this event with the **Finance Module** (as an expense/refund voucher) and the **Inventory Module** (to return the item to stock or quarantine damaged goods).
> - This demonstrates true **cross-module relational integrity** without requiring manual telephone calls or paper memos between departments.
> 
> **Incident Response & First Actions (Connecting to Section 3.7.5):**
> In Table 3-17 of our paper, we documented common operational issues. For instance, if a customer complains that their warranty record is missing, the first action protocol requires checking whether the sales transaction was finalized or if the record is under a variant spelling. Our system's unified customer search enables immediate resolution within seconds."

---

## PART 7: SYSTEM ADMINISTRATION, SECURITY, & MAINTENANCE (Admin POV) (4 Minutes)
**Screen to Display:** Log out -> Log in as **System Administrator** (`Maria Dela Cruz`) -> Navigate to `/admin`

### Presenter Actions:
1. Log in with Administrator credentials.
2. Show the **Administration Menu**: Users, Permissions, Activity Logs, Login Logs.
3. Open **User Management** (`/admin/users`) and demonstrate the **Employee Directory Picker** for assigning Admin accounts and promoting staff.
4. Open **Permissions Matrix** (`/admin/permissions`) to show role-based toggles.
5. Open **Activity Log** (`/admin/activity`) and show live audit entries.
6. Open **Login Log** (`/admin/logins`) to show authentication attempts and IP tracking.

### Spoken Script:
> "Now, we arrive at the governance core of the platform: **System Administration**, representing **Section 3.7: System Deployment, Administration, and Maintenance Plan**. I am logged in as **System Administrator**.
> 
> **1. Security and Access Management (Section 3.7.6 & Table 3-19):**
> In an enterprise environment, administrative access must be strictly governed:
> - **The Administrator has global system oversight but does NOT tamper with daily financial journals or customer tickets.**
> - Access control is enforced at two distinct barriers:
>   1. **Frontend Role Guarding:** Route guards prevent unauthorized navigation.
>   2. **Database Row Level Security (RLS):** Even if an unauthorized user attempts direct API calls, PostgreSQL RLS policies evaluate the session role and reject any unauthorized `SELECT`, `INSERT`, `UPDATE`, or `DELETE`.
> 
> **2. User Account Management & Career Progression:**
> - In our system, Admin accounts cannot be created arbitrarily.
> - As shown in the **Users Management Page**, administrators must select a registered employee from the official **Employee Directory**.
> - When promoting an employee to Department Head or Administrator, the system automatically synchronizes their job title in the employee registry and logs a permanent record in their **Employee Career History**.
> 
> **3. Permissions Matrix:**
> - As Administrator, I can configure permissions per role (*Admin, Head, Staff*), functional area, and record sensitivity.
> - Notice that **record deletion is disabled by default** across all modules to maintain audit compliance, and can only be enabled under strict administrative discretion.
> 
> **4. Auditability, Monitoring, and Incident Response (Sections 3.7.4 & 3.7.5):**
> Let us view the **Activity Log** (`/admin/activity`):
> - Every record creation, update, approval, and rejection automatically fires a PostgreSQL trigger that records the timestamp, user ID, module name, action taken, and before-and-after change diff.
> - Let us also check the **Login Log** (`/admin/logins`), which captures every authentication event, tracking successful and failed sign-ins.
> - **Incident Response Protocol (Table 3-18):** If unusual brute-force or unauthorized activity is detected, the Admin follows our 6-step incident protocol: *Report, Assess, Contain (deactivate account), Correct, Verify, and Document*.
> 
> **5. Backup and Recovery Plan (Section 3.7.3 & Table 3-15):**
> - In our deployment plan, database backups are conducted weekly and before any major release.
> - We maintain versioned SQL migrations in GitHub and automated database snapshot exports in secured offline storage.
> - In the event of a simulated failure, our documented **5-Step Disaster Recovery Procedure** enables restoring the system to a clean verified state within minutes without data loss."

---

## PART 8: CONSOLIDATED EXECUTIVE OVERVIEW & ANALYTICS SYNTHESIS (2 Minutes)
**Screen to Display:** Navigate to **Consolidated Dashboard / Home** (`/`)

### Presenter Actions:
1. Navigate to the top-level **Executive Home Dashboard** (`/`).
2. Point out the cross-department KPI cards (Company Revenue, Active Workforce, Warehouse Stock Health, Open Customer Cases, Monthly Sales).
3. Point out the integrated charts.

### Spoken Script:
> "Finally, let us view the pinnacle of our Business Analytics track: the **Consolidated Executive Overview Dashboard**.
> 
> **The Dashboard & Visualization Purpose (Subject 3):**
> While each Department Head monitors their own operational silo, executive leadership—such as Mall Management and Retail Operations Directors—requires an aggregated, high-level perspective of organizational health.
> 
> **Integrated Insights & Cross-Functional Synthesis:**
> - In a single screen, management views the complete operational heartbeat of SM Store & Market:
>   - Financial Liquidity from Finance
>   - Workforce Capacity from HR
>   - Inventory Fulfillment Health from Warehouse
>   - Commercial Revenue from Sales
>   - Shopper Satisfaction from Customer Service
> 
> - **The Power of Verified Data:**
>   Because every underlying transaction passed through our strict **Department Head Approval Workflow**, the metrics displayed here are not volatile estimates or unverified staff drafts—they are **audited, approved business facts**.
> 
> **Summary of Research Objectives Achieved:**
> In conclusion, our system successfully achieves all three specific research objectives:
> 1. We built a **centralized web-based ERP system** uniting the five core retail functional areas.
> 2. We established **cross-module transactional relationships and approval workflows** that ensure data integrity.
> 3. We developed both **departmental and consolidated analytics dashboards** providing actionable descriptive insights to support real-time decision-making.
> 
> Thank you very much, and we are now ready and honored to address the panel's questions."

---

## PART 9: DEFENSE Q&A QUICK-REFERENCE CHEAT SHEET
*(Keep this handy during panel questioning)*

| Likely Panel Question | Instant Winning Answer |
| :--- | :--- |
| **Why did you use descriptive analytics instead of predictive models or machine learning?** | "In enterprise ERP operations, data integrity and accounting accuracy are paramount. Predictive analytics and ML models inherently introduce margins of error and probabilistic estimates, which cannot be used for legal tax ledgers, physical warehouse audits, or employee payroll. Furthermore, as established in our study scope and limitations (Chapter 1), our objective was to establish an auditable, descriptive foundation of verified historical records through counts, totals, averages, and trends before any advanced forecasting could ever be reliably applied." |
| **What is your Slice and Dice technique and where was it used?** | "Slice and dice is an OLAP/analytical data navigation technique. In our system, *slicing* is filtering by an entire primary dimension—such as isolating a single department (e.g. Sales) or a single warehouse. *Dicing* is multi-dimensional cross-filtering—such as filtering within that slice by date range (e.g. Q4 2026), status (Approved only), and category (Electronics). We implemented this across our Resource Pages and Analytics Dashboards via parameterized SQL queries." |
| **How does your system enforce security if someone bypasses the React frontend?** | "Security does not rely on the frontend. While the React interface hides unauthorized buttons, security is strictly enforced at the database layer via PostgreSQL **Row Level Security (RLS)**. Every API request passes the user's JWT token, which resolves their role and department. If an unauthorized client sends a direct API request to update a record outside their permissions, PostgreSQL rejects the query at the database engine level with a 403/permission denied error." |
| **How does your Disaster Recovery Plan work if the database crashes?** | "Following Section 3.7.3 (Table 3-15), we maintain weekly automated database exports and versioned SQL schema/seed migrations in our repository. Our 5-step recovery procedure consists of: (1) Diagnosing the root cause, (2) Selecting the latest verified backup, (3) Executing the schema and data restoration via Supabase CLI/Postgres tooling, (4) Verifying foreign-key constraints and RLS policy integrity, and (5) Resuming user traffic. Department Heads cannot perform backups; it is strictly limited to authorized database administrators." |
| **What makes this different from standalone off-the-shelf software?** | "Standalone tools create fragmented 'data silos'—HR has one software, Accounting uses another, and Inventory uses spreadsheets. When a sale occurs, stock is not automatically updated, leading to stockouts or overselling. Our ERP provides a **single relational database** where sales, warehouse stock, customer refunds, and general ledgers share foreign keys and trigger-based synchronization." |

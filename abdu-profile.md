# Abdulrahman Tareq (Abdu Tarek): Master Profile


---

## 1. About me

- I'm **Abdulrahman Tareq**, and I also go by **Abdu Tarek**.
- I'm a **Software Engineering** student at **Escuela Politécnica Nacional (EPN)** in **Quito, Ecuador**, and I expect to graduate in **late 2027 or early 2028**.
- I live in **Quito, Ecuador**, and I've been in Ecuador since **2019**.
- I'm a full-stack developer at heart. I've built web apps with Java (Servlets/JSP, JPA/Hibernate), JavaScript (Node.js/Express), and Python (FastAPI + React), desktop apps with JavaFX, Swing, C#, and PySide6, and backend APIs and databases.
- I worked as a **Data Verification & Automation Intern at IQVIA**, where I built a Python geospatial tool that cut manual review of more than 10,000 records from days to minutes.
- I speak **Arabic (native)**, **English (C2 Proficient, EF SET)**, and **Spanish (fluent)**.
- GitHub: https://github.com/Young-Pharaoh
- LinkedIn: linkedin.com/in/abdu-tarek
- Email: contact@abdu.online

### Why backend and cloud
I like the logical side of things and solving business problems through code. Hosting and scaling infrastructure is a really useful skill, especially now that having your own servers is very expensive.

### Learning interests
These are things I'm learning now, not experience I'm claiming:
- Cloud, in more depth
- Go
- Terraform
- Kubernetes
- AI and machine learning, and how to use LLMs with real impact in real scenarios

### Outside of code
I play chess, read books and dance tango.

---

## 2. Education

**Escuela Politécnica Nacional (EPN)**, Quito, Ecuador
**Software Engineering**: Jan 2022 – present (expected graduation late 2027 or early 2028)

Relevant coursework:
- Systems Programming
- Data Structures and Algorithms
- Artificial Intelligence
- Cloud Computing

---

## 3. Work experience

### Data Verification & Automation Intern: IQVIA
**Apr 2026 – Sep 2026** (6 months) · Python, Excel
- I verified and corrected geographic data for thousands of records in the company's national database.
- I developed a **Python geospatial visualization tool** that automated verification across **10,000+ database records**, cutting manual review time from days to a few minutes.
- I identified and resolved data discrepancies to improve the overall accuracy of the dataset for business use.

### Remote Virtual Assistant: US company (name not recorded)
**Dates not recorded** · Remote
- I handled **all-day English phone calls** with clients, insurers, operators, carriers, and inspectors.
- The job ended only because the company needed all-day availability, which I couldn't keep giving.

---

## 4. Projects

Newest first. Projects with no dates in my sources are listed at the end.


### Inventory System (Sistema de Inventario): desktop POS / inventory app
- **Dates:** not recorded
- **Stack:** Python 3.13, PySide6 (Qt for Python), SQLAlchemy 2.x (ORM), SQLite, Pillow, pytest, pytest-qt, PyInstaller, uv
- **What it is:** a local desktop inventory, sales, and reporting app for a small mom-and-pop shop. It's single-user and single-machine, with no server, cloud, or accounts, and the data lives in one SQLite file next to the app.
- **Features and engineering:**
  - **Bilingual interface in Spanish and Arabic**, with automatic right-to-left layout when Arabic is selected. Every product stores both an Arabic and a Spanish name.
  - A layered design:
    - a database layer with models (items, stock purchases, sales, sale items, settings)
    - a repositories layer
    - services for inventory, sales, reports, settings, and backups
    - a UI layer
  - It uses weighted-average cost for inventory costing, a money type stored as scaled integers (Decimal precision), and product photos.
  - Backups use SQLite's online backup API to save the database and a zip of the product photos.
  - It logs to rotating log files and is packaged as a Windows `.exe` with PyInstaller (one-folder build).
  - It has a **pytest suite** that runs against real temporary SQLite databases and covers money/dates, schema constraints and rollbacks, costing, sales, inventory, and reports. The suite also has offscreen Qt UI smoke tests that run end-to-end workflows.
  - I used **uv** to manage the Python environment and dependencies.
- **My role / team:** I did everything.

### SkillSwap: Skill-Exchange Platform
- **Dates:** Mar 2026 – Aug 2026 · **Context:** EPN
- **Stack:** Java, Jakarta Servlets, JSP/JSTL, Hibernate/JPA, PostgreSQL, H2, Azure DevOps (Azure Repos, CI/CD), DAO/DTO pattern, MVC
- **What I did:**
  - I built a full-stack MVC platform (Jakarta Servlets, JSP/JSTL, DAO/DTO pattern) that connects users so they can teach and learn skills. It uses an intelligent matching algorithm based on skill compatibility.
  - **I set up and managed the full Azure DevOps pipeline:** source control in Azure Repos, the CI/CD build pipeline, and hosting of the database plus the test and production servers.
  - I implemented persistence with Hibernate/JPA against PostgreSQL (production) and H2 (testing). The platform includes user authentication, skill profiles, session scheduling, and a peer rating system.

### BrailleScript: Spanish-to-Braille web app
- **Dates:** not recorded · **License:** MIT
- **Stack:** Python, FastAPI (REST API), React, Vite, JavaScript, Pillow, ReportLab, Docker, Docker Compose, nginx
- **What it is:** a full-stack web app that transcribes Spanish text into Braille, shows the Braille cells visually and interactively, and exports the result as a PNG image or a PDF document.
- **What it does:**
  - Users type Spanish text in the web interface and get each Braille cell drawn with its active dots. Labels under the cells can be shown or hidden.
  - It supports the full Spanish alphabet, accented vowels (á, é, í, ó, ú), ñ and ü, w, the capital sign, the number sign, basic punctuation, simple math signs (+, −, =, ×, ÷), and decimal separators (comma or point).
  - The frontend is built from reusable React components (Header, TextInput, BrailleDisplay, BrailleCell drawn with SVG, ExportBar). **Ctrl + Enter** transcribes the text.
  - The backend has separate encoder, decoder, and renderer modules. REST endpoints:
    - `GET /api/health`
    - `POST /api/transcribe`
    - `GET /api/export/image` (PNG)
    - `GET /api/export/pdf` (PDF)
  - In Docker, the frontend container uses nginx to serve the app and proxy `/api` requests to the backend.
- **My role / team:** team coursework. I designed and built the API, the interface and the container setup.

### Vinyl Web Store
- **Dates:** Sep 2025 – Jan 2026 · **Context:** EPN
- **Stack:** Java, Java Servlets, JSP, JPA (annotations), MySQL, Docker
- **What I did:**
  - I developed a full-stack e-commerce web application for browsing and purchasing vinyl records.
  - I built dynamic web pages with Java Servlets and JSP to handle user interactions and page rendering.
  - I applied the MVC architecture to separate business logic, data access, and presentation layers.
  - I managed product and order data persistence with JPA, mapped to a MySQL relational database.

### HelloCode: Gamified Learning Platform
- **Dates:** Mar 2025 – Aug 2025 · **Context:** EPN
- **Stack:** Java, JavaFX, Scene Builder, CSS, Apache Maven, Git, GitHub
- **What I did:**
  - I built an interactive, gamified desktop application for learning programming languages, inspired by Duolingo and Mimo.
  - I designed and developed the UI with JavaFX and Scene Builder, styled with CSS.
  - I applied the MVC architecture and design patterns: **State, Singleton, Strategy, and Observer**.
  - I collaborated with **14 contributors** on a large team project, managing integration and version control with Git and GitHub.

### SIGPROVENT: Production & Sales Management System
- **Dates:** Oct 2024 – Feb 2025
- **Stack:** JavaScript, Node.js, Express.js, MongoDB, Mongoose, RESTful APIs
- **My role:** backend
- **What I did:**
  - I developed the entire backend architecture.
  - I designed and implemented RESTful CRUD APIs with Node.js and Express.js.
  - I built and managed the MongoDB database, using Mongoose for schema modeling and database interaction.
  - I applied data validation and error handling to improve system reliability and security.

### Library Management System
- **Stack:** Java, Java Swing, data structures and algorithms
- **What I did:**
  - I engineered a library management system in Java and Swing, using **arrays, linked lists, and binary search trees** to manage books and users efficiently.
  - I developed an interactive GUI for real-time book availability and user management.

### 'FYS': Self-Help Restaurant Menu Application
- **Stack:** C#, Git, GitHub
- **What I did:**
  - I built an interactive GUI in C#.
  - I used Git for version control.


---

## 5. Technical skills

### Programming languages
- **Java**: main language across my projects (web, desktop, data structures)
- **Python**: IQVIA automation tool; PCAP certified; FastAPI; PySide6
- **JavaScript**: Node.js / Express.js backend; React frontend
- **C#**: FYS desktop GUI
- **HTML, CSS**

### Frameworks, libraries & UI
- **Java web:** Java/Jakarta Servlets, JSP, JSTL, JPA, Hibernate
- **Java desktop:** JavaFX, Scene Builder, Java Swing
- **JavaScript:** Node.js, Express.js, Mongoose, React, Vite
- **Python:** FastAPI, PySide6 (Qt), SQLAlchemy 2.x, Pillow, ReportLab, pytest, pytest-qt

### Databases
- **Relational:** MySQL, PostgreSQL, Oracle, SQLite, H2 (testing)
- **NoSQL:** MongoDB (with Mongoose)

### DevOps, cloud & version control
- **Azure DevOps:** Azure Repos, CI/CD build pipelines, hosting test and production databases and servers (SkillSwap)
- **Docker, Docker Compose**, nginx (as a container web server / reverse proxy)
- **Git, GitHub**, Maven (Apache Maven), PyInstaller (Windows packaging), uv
- **Cloud certifications:** AWS Certified Cloud Practitioner, AWS Certified AI Practitioner

### Operating systems
- Windows, Linux

### Concepts & practices
- MVC architecture; DAO/DTO pattern
- Design patterns: State, Singleton, Strategy, Observer
- Object-oriented programming (OOP)
- Data structures and algorithms: arrays, linked lists, binary search trees
- RESTful APIs and CRUD; data validation and error handling
- Client-server architecture and web sockets; file management
- Layered architecture (repositories/services), ORM, database backups, automated testing (pytest, test-driven development)
- Internationalization: bilingual Spanish/Arabic UI with right-to-left layout
- Data verification, data cleaning, and geospatial data visualization (IQVIA)
- Excel (listed on my IQVIA internship)

---

## 6. Certifications

- **AWS Certified AI Practitioner**
- **AWS Certified Cloud Practitioner**
- **Python PCAP**: OpenEDG Python Institute
- **EF SET English Certificate**: 73/100, **C2 Proficient** (Jun 2024)

---

## 7. Languages

| Language | Level |
|---|---|
| Arabic | Native |
| English | C2 Proficient (EF SET 73/100); fluent |
| Spanish | Fluent (speaking it everyday sins I came to Ecuador in late 2019)|

---

## 8. Achievements & extracurricular activities

- I took **2nd place in a 30-day competitive programming challenge at EPN**.
- I organized tech events and webinars as an active member of **Imagen Sistemas**, helping share knowledge in the academic community.

---

## 9. AI tools I use

- ChatGPT, Claude, Gemini, and Cursor

---

## 10. Soft skills (with evidence)

- **Problem-solving:** 2nd place in EPN's 30-day competitive programming challenge; data discrepancy resolution at IQVIA.
- **Teamwork and collaboration:** HelloCode team of 14 contributors; team collaboration in the competitive programming challenge.
- **Automation mindset:** I built the IQVIA Python tool that cut review time from days to minutes.
- **Attention to detail and data accuracy:** I verified and corrected thousands of geographic records at IQVIA.
- **English communication with clients:** all-day phone calls with clients, insurers, operators, carriers, and inspectors as a remote virtual assistant.
- **Organization and community involvement:** I organized tech events and webinars with Imagen Sistemas.

---

## 11. Availability & what I'm looking for

**Location:** Quito, Ecuador (UTC-5).

**How I can work:**
- **On-site / hybrid:** yes, in Quito
- **Remote:** yes, in any time zone
- **Looking for:** full-time backend and cloud roles. Internships and part-time work case by case.

**Conditions:**
- On-site or hybrid roles must be **in Quito**. Remote roles are fine.
- Full-time or any time zone is fine.

---

## 12. Quick application facts

- **Name:** Abdulrahman Tareq (Abdu Tarek)
- **Degree:** Software Engineering, Escuela Politécnica Nacional (EPN), Quito · Jan 2022 – present, expected graduation late 2027 or early 2028
- **Experience:** IQVIA Data Verification & Automation Intern (Apr–Sep 2026); remote virtual assistant, US company 
- **Certifications:** AWS AI Practitioner, AWS Cloud Practitioner, Python PCAP, EF SET C2 (73/100, Jun 2024)
- **Languages:** Arabic (native), English (C2), Spanish (fluent)
- **GitHub:** https://github.com/Young-Pharaoh
- **LinkedIn:** linkedin.com/in/abdu-tarek
- **Reference on CV:** Ph.D. Andrés Larco (EPN). Contact details are on my CV.

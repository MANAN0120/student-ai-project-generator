import json
import time
import random
import google.generativeai as genai
from app.core.config import settings

# ---------------------------------------------------------------------------
# Variation seeds — injected into mock output so same title gives fresh content
# ---------------------------------------------------------------------------
_ANGLES = [
    "focuses on accessibility for users with disabilities",
    "prioritises offline-first functionality",
    "emphasises real-time collaboration features",
    "centres around AI-assisted automation",
    "targets rural or low-connectivity environments",
    "incorporates gamification to boost engagement",
    "uses a microservices architecture for modularity",
    "leverages WebSockets for live data streaming",
    "integrates third-party payment or financial APIs",
    "solves a problem specific to the education sector",
    "targets enterprise clients with role-based workflows",
    "focuses on data privacy and GDPR compliance",
]

_TWISTS = [
    "adds an AI chatbot assistant for support",
    "includes an admin analytics dashboard",
    "supports multi-language / i18n out of the box",
    "ships with a PWA for mobile-like experience",
    "integrates email/SMS notification pipelines",
    "provides a public REST API for external integrations",
    "includes automated CI/CD GitHub Actions workflow",
    "supports dark mode and theme customisation",
    "generates exportable PDF/Excel reports",
    "implements optimistic UI for instant feedback",
]


def _get_tech_stack(language: str, domain: str):
    """Return a language-aware tech stack list."""
    base = {
        "Python":     ["Python 3.11", "FastAPI", "SQLAlchemy", "SQLite/PostgreSQL", "React (Vite)", "Tailwind CSS"],
        "JavaScript": ["Node.js 20", "Express.js", "MongoDB/Mongoose", "React 18 (Vite)", "Tailwind CSS"],
        "Java":       ["Java 17", "Spring Boot 3", "Spring Data JPA", "PostgreSQL", "React (Vite)", "Bootstrap 5"],
        "C++":        ["C++17", "CMake", "Boost Libraries", "SQLite3", "Qt6 (GUI) or CLI"],
        "Go":         ["Go 1.22", "Gin Framework", "GORM", "PostgreSQL", "React (Vite)", "Tailwind CSS"],
        "Rust":       ["Rust 1.77", "Actix-Web", "Diesel ORM", "PostgreSQL", "React (Vite)", "Tailwind CSS"],
    }
    return base.get(language, [language, "REST API", "SQLite", "React (Vite)", "Tailwind CSS"])


def _build_steps(domain: str, language: str, title: str):
    """Build language-aware implementation steps."""
    lang_env = {
        "Python":     "Install Python 3.11+ and create a virtual env: `python -m venv venv && venv\\Scripts\\activate`. Install deps with `pip install fastapi uvicorn sqlalchemy`.",
        "JavaScript": "Install Node.js 20+. Run `npm init -y` and `npm install express mongoose dotenv cors`.",
        "Java":       "Install JDK 17 and Maven. Use Spring Initializr (start.spring.io) to scaffold with Web, JPA, and PostgreSQL dependencies.",
        "C++":        "Install g++ (MinGW on Windows) and CMake 3.28. Create a CMakeLists.txt and set `set(CMAKE_CXX_STANDARD 17)`.",
        "Go":         "Install Go 1.22. Run `go mod init project && go get github.com/gin-gonic/gin gorm.io/gorm`.",
        "Rust":       "Install Rust via rustup. Run `cargo new project --bin` and add actix-web, diesel, and serde to Cargo.toml.",
    }
    env_step = lang_env.get(language, f"Set up {language} development environment with required package manager.")
    return [
        f"Step 1: Environment Setup\nWhy: A clean environment prevents dependency conflicts.\nWhere: Local machine terminal.\nInstall: See below.\nHow: {env_step}\nOutcome: Ready development environment.",
        f"Step 2: Project Structure\nWhy: Good structure makes code maintainable.\nWhere: Project root folder.\nInstall: None.\nHow: Create `backend/` and `frontend/` folders. Inside backend add `app/`, `app/routes/`, `app/models/`, `app/services/`. Run `npm create vite@latest frontend -- --template react` for UI.\nOutcome: Clean monorepo structure.",
        f"Step 3: Database Models\nWhy: Schema must be defined before building features.\nWhere: `backend/app/models/`.\nInstall: None (already installed).\nHow: Define User and {title.split()[0]}Data models. For {language}, use the ORM from your stack to declare columns. Run migration/create-tables script.\nOutcome: Database tables created and verified.",
        f"Step 4: Backend API\nWhy: REST API connects frontend to business logic.\nWhere: `backend/app/routes/`.\nInstall: None.\nHow: Create CRUD endpoints for the core {domain} resource. Add JWT auth middleware. Test all routes via Swagger/Postman.\nOutcome: Working API with auto-generated docs.",
        f"Step 5: Core {domain} Logic\nWhy: This is the heart of {title}.\nWhere: `backend/app/services/core_service.py` (or equivalent).\nInstall: Domain-specific libraries as needed.\nHow: Implement the main processing functions. Add error handling, logging, and edge-case checks.\nOutcome: Business logic layer isolated and tested.",
        f"Step 6: Frontend UI\nWhy: Users need an interface to interact with the system.\nWhere: `frontend/src/`.\nInstall: `npm install axios react-router-dom react-hot-toast`.\nHow: Build Login, Dashboard, and main feature pages. Use Axios with a base URL pointing to localhost:8000. Handle loading/error states.\nOutcome: Complete UI wired to all backend endpoints.",
        f"Step 7: Testing\nWhy: Catching bugs before demo saves embarrassment.\nWhere: Terminal and browser.\nInstall: pytest / jest (as appropriate).\nHow: Write unit tests for core service functions and integration tests for API routes. Run all tests and fix failures.\nOutcome: All tests pass, app stable.",
        f"Step 8: Deployment\nWhy: Public URL needed for submission and viva demo.\nWhere: Render.com (backend), Vercel (frontend).\nInstall: None.\nHow: Push code to GitHub. Connect repo to Render for backend (set start command). Run `npm run build` and deploy `dist/` to Vercel. Update API base URL to live backend.\nOutcome: App live at public URLs.",
    ]


# ---------------------------------------------------------------------------
# Expanded mock idea pool — 12 entries per domain (72 total)
# ---------------------------------------------------------------------------
_MOCK_IDEAS = {
    "Web Development": [
        {"title": "AI-Powered Personal Finance Tracker",
         "problem": "Financial literacy is a significant challenge for university students and young professionals. Many struggle to track daily expenses, resulting in poor budgeting and lack of savings. Existing tools are either too complex or lack intelligent categorisation. This project creates an intuitive, AI-driven finance tracker that automatically categorises transactions, visualises spending habits, and provides personalised insights to help users save money effectively. The system integrates with bank statement uploads and uses NLP to classify each transaction by category, then surfaces actionable recommendations."},

        {"title": "Collaborative Code Review Platform",
         "problem": "Remote development teams struggle with asynchronous code reviews across large pull-requests. Standard git platforms lack deep inline commenting, approval workflows, and knowledge-sharing features. This platform allows teams to conduct structured code reviews with threaded inline comments, AI-generated code suggestions, and review analytics dashboards showing review velocity and common issues per developer."},

        {"title": "Virtual Event Management System",
         "problem": "The shift to virtual events exposed limitations in generic video conferencing tools for large-scale event management. Organisers struggle with scheduling, ticketing, and engagement tracking. This platform handles event registration, multi-track scheduling, live streaming integration, and post-event analytics ensuring smooth experiences for both hosts and hundreds of attendees."},

        {"title": "E-Commerce Platform for Local Artisans",
         "problem": "Local craftsmen lack the technical expertise to compete with e-commerce giants. This marketplace is tailored to their needs: easy product listing with storytelling, hyper-local delivery integration, and direct buyer-seller chat. It helps artisans reach wider audiences while preserving the authenticity and narrative of their handmade work."},

        {"title": "Real-Time Collaborative Whiteboard",
         "problem": "Remote design and brainstorming sessions suffer when teams lack a shared visual space with low latency. This WebSocket-powered collaborative whiteboard lets multiple users draw, annotate, and place sticky notes simultaneously with cursor presence and undo/redo. Sessions are persisted and shareable via link, making it ideal for remote education and agile retrospectives."},

        {"title": "Job Board with AI Resume Matcher",
         "problem": "Job seekers spend hours applying to positions they are underqualified for, while recruiters sift through hundreds of irrelevant CVs. This platform ingests job descriptions and candidate resumes, uses NLP similarity scoring to rank applicants per role, and notifies both parties only when a strong match is detected — reducing time-to-hire by up to 40%."},

        {"title": "Multi-Tenant SaaS Project Management Tool",
         "problem": "Small startups and freelancers juggle tasks across email, spreadsheets, and chat tools leading to missed deadlines and context loss. This Kanban-style project management SaaS supports multiple organisations (tenants), custom workflows, time tracking, and deadline reminders — all under a single unified dashboard with role-based access."},

        {"title": "Recipe Sharing & Meal Planning Web App",
         "problem": "Busy households struggle to plan nutritionally balanced weekly meals without repeating the same dishes. This platform lets users browse, save, and share recipes tagged by dietary preference. An AI meal planner generates weekly menus based on household preferences and budget, and automatically creates a grocery list exportable to popular shopping apps."},

        {"title": "Community-Driven Q&A Forum (Stack Overflow Clone)",
         "problem": "Niche technical communities lack a domain-specific knowledge base that rewards quality answers. This forum allows users to post questions, receive upvoted answers, earn reputation points, and filter content by tags and expertise level. Rich-text markdown editing, code snippet highlighting, and email digests keep the community engaged and returning."},

        {"title": "Online Examination & Proctoring Portal",
         "problem": "Educational institutions conducting remote examinations face integrity challenges due to the lack of oversight. This portal provides timed assessments with randomised question banks, tab-switch detection, webcam snapshots at random intervals, and an automated anomaly report for invigilators — making remote exams as credible as in-person ones."},

        {"title": "Social Travel Planning Platform",
         "problem": "Group travel is notoriously difficult to coordinate — itineraries get lost in chat threads and everyone has different preferences. This platform enables friend groups to co-create travel plans on an interactive map, vote on activities, split costs, and sync the final itinerary with Google/Apple Calendar. Integrated hotel/flight search surfaces the best group-friendly options."},

        {"title": "Freelancer Portfolio & Client Management App",
         "problem": "Freelancers juggle multiple clients, invoices, and deadlines across disconnected tools causing missed payments and scope creep. This all-in-one platform lets freelancers showcase portfolios, onboard clients, send branded proposals, track project milestones, and generate PDF invoices — with automated payment reminders reducing late payments significantly."},
    ],

    "Machine Learning": [
        {"title": "Fake News Detection System",
         "problem": "Misinformation on social media threatens public discourse and democratic processes. Distinguishing authentic news from fabricated stories is increasingly difficult for average users. This project develops an ML model that analyses text semantics, source credibility, and writing patterns to provide a probability score for news article authenticity, helping users make informed judgements before sharing content online."},

        {"title": "Plant Disease Image Classifier",
         "problem": "Agriculture faces significant losses due to undetected plant diseases, especially in remote areas lacking expert agronomists. Early detection is crucial for crop survival. This project uses computer vision (CNN) to create a mobile-accessible tool where farmers upload leaf images and receive instant diagnosis along with recommended remedial treatments, democratising agricultural expertise globally."},

        {"title": "Student Performance Prediction Engine",
         "problem": "Educational institutions lack early-warning systems for at-risk students. Counsellors only learn of struggles after grades drop significantly. This ML system ingests attendance, assignment submission patterns, and quiz scores to predict student performance 4 weeks ahead, enabling proactive interventions before it is too late for the academic semester."},

        {"title": "Sentiment Analysis Dashboard",
         "problem": "Brands need real-time understanding of public perception to manage reputation effectively. Manually reviewing thousands of social media posts is impossible. This tool aggregates Twitter and Reddit data, performs multi-class sentiment analysis, and visualises trends on interactive dashboards enabling companies to identify PR crises early and act swiftly."},

        {"title": "Medical Symptom Triage Chatbot",
         "problem": "Patients in remote areas often delay seeking care because they are unsure whether their symptoms warrant a hospital visit. This NLP-powered chatbot collects symptom descriptions via conversation, maps them to potential conditions using a trained classifier, and provides urgency ratings and nearest facility suggestions — reducing unnecessary ER visits and critical delays alike."},

        {"title": "Credit Risk Scoring Model",
         "problem": "Traditional bank lending excludes millions of people who lack formal credit histories. This project builds a gradient-boosting model trained on alternative financial signals — mobile payment behaviour, utility bill regularity, and social graph data — to produce fair credit scores. An explainability layer using SHAP values ensures transparent, auditable decisions."},

        {"title": "Handwritten Digit Recognition API",
         "problem": "Banks and postal services process millions of handwritten documents daily with high error rates in manual transcription. This deep learning project (CNN trained on MNIST extensions) provides a REST API that accepts scanned form images, segments individual characters, recognises them, and returns structured JSON — automating data-entry pipelines with over 98% accuracy."},

        {"title": "Churn Prediction System for Subscription Services",
         "problem": "SaaS companies lose significant revenue to silent churn — users who disengage before cancellation. This ML pipeline ingests usage logs, billing events, and support tickets to train a binary classifier that identifies at-risk accounts 30 days before expected cancellation, allowing customer-success teams to intervene with targeted retention offers."},

        {"title": "Traffic Volume Forecasting Tool",
         "problem": "City planners and logistics companies lack accurate short-term traffic forecasts, leading to suboptimal signal timing and delivery routing. This LSTM-based time-series model ingests historical sensor, weather, and event data to forecast hourly traffic volumes for specific road segments, enabling smarter infrastructure decisions and 15% reduction in delivery ETA variability."},

        {"title": "AI-Powered Resume Parser",
         "problem": "HR teams spend dozens of hours per week manually extracting structured information from CV PDFs. This NLP pipeline uses named-entity recognition and a custom extraction model to parse resumes into structured JSON: contact info, education, skills, work history, and certifications — integrating directly with ATS platforms via REST API."},

        {"title": "Real Estate Price Prediction Model",
         "problem": "Home buyers and sellers have little objective pricing data beyond listing agents' subjective estimates. This regression model aggregates property features, neighbourhood demographics, school ratings, and historical transaction prices to predict current market value with a confidence interval, giving buyers negotiation leverage and sellers optimal listing guidance."},

        {"title": "Anomaly Detection in Industrial Sensor Data",
         "problem": "Manufacturing plants suffer costly unplanned downtime when equipment failures go undetected until they cause production halts. This unsupervised ML system (Isolation Forest + LSTM autoencoder) monitors vibration, temperature, and pressure sensor streams in real time, flagging anomalies 2–4 hours before failure so maintenance can be scheduled proactively."},
    ],

    "App Development": [
        {"title": "Fitness Challenge Social App",
         "problem": "Staying motivated to exercise is difficult when done in isolation. Generic fitness apps lack social accountability. This app gamifies fitness by allowing users to create and join challenges with friends, tracks workout progress via device sensors, awards badges and leaderboard positions, and fosters a community of mutual accountability making the fitness journey sustainable and fun."},

        {"title": "Augmented Reality Furniture Placer",
         "problem": "Buying furniture online is high-risk because customers cannot visualise how pieces fit their actual space. This AR application lets users project 3D furniture models into their real room using the phone camera with accurate scale, ensuring perfect fit and aesthetic match before committing to a purchase, dramatically reducing return rates."},

        {"title": "Emergency SOS & Alert App",
         "problem": "In natural disasters or personal emergencies, rapid communication can save lives. Standard messaging apps fail when networks are congested. This app provides one-tap SOS that broadcasts GPS coordinates to emergency contacts and local authorities, with an offline fallback using Bluetooth mesh networking to relay alerts when cellular networks are unavailable."},

        {"title": "Smart Study Planner App",
         "problem": "Students struggle to balance multiple subjects and deadlines, often studying reactively instead of proactively. This app uses the spaced repetition system (SRS) algorithm combined with AI to generate personalised daily study schedules, send smart reminders, and adapt the plan based on exam dates and self-reported confidence levels per topic."},

        {"title": "Hyperlocal Neighbourhood Services App",
         "problem": "Urban communities lack a trusted digital space to discover and book local tradespeople — plumbers, tutors, cleaning services — without risking scams found on generic classifieds. This app uses GPS to surface verified local service providers, enables in-app booking and payment escrow, and builds trust through identity-verified reviews from real neighbours."},

        {"title": "Mental Wellness & Mood Tracker App",
         "problem": "One in four people experiences a mental health episode annually but most never seek help, partly due to stigma and partly due to a lack of self-awareness about worsening patterns. This journaling and mood-tracking app uses sentiment analysis on text entries to detect mood trends, surfaces personalised coping strategies, and provides an anonymous therapist-chat integration for escalation."},

        {"title": "Carpooling & Ride-Sharing App for Campus",
         "problem": "University campuses generate enormous daily commute traffic from students travelling similar routes at similar times. This app matches riders with driver-students going the same way, handles cost-splitting, and provides a live location sharing feature. A reputation system with mutual ratings ensures safety and accountability for all participants."},

        {"title": "Multi-Language Real-Time Translation App",
         "problem": "Travellers and international business professionals face constant language barriers in public spaces, negotiations, and dining. This app captures spoken or typed input, translates via on-device and cloud NLP models, and displays results with sub-second latency — supporting 50+ languages with offline mode for common language pairs."},

        {"title": "Personal Carbon Footprint Tracker",
         "problem": "Individuals want to reduce their environmental impact but have no accurate way to measure it across transport, food, and energy use. This app integrates with bank transactions, smart home APIs, and manual inputs to calculate a daily carbon score, benchmark it against national averages, and suggest high-impact, actionable ways to reduce emissions each week."},

        {"title": "Event Ticketing & QR Code Check-In App",
         "problem": "Small event organisers — college clubs, local music venues, NGOs — cannot afford enterprise-grade ticketing platforms. This app lets any user set up an event, sell tickets with integrated payment, and generate unique QR codes. The check-in scanner works offline and syncs when connectivity is restored, preventing double-entry fraud."},

        {"title": "Smart Grocery List & Expiry Reminder App",
         "problem": "Households waste significant food annually because they forget what is already in the fridge and buy duplicates or let items expire unnoticed. This app lets users log groceries with expiry dates using barcode scanning, sends push notifications 2 days before expiry, and intelligently suggests recipes using near-expiry ingredients."},

        {"title": "Offline-First Field Survey App",
         "problem": "NGOs and government census teams collect data in remote areas with zero internet connectivity, leading to data loss and form errors with paper-based methods. This app enables fully offline data collection with dynamic form builder, GPS tagging, and photo attachments. On reconnection, it syncs all entries to the central server with conflict resolution."},
    ],

    "Cyber Security": [
        {"title": "Network Packet Sniffer & Analyser",
         "problem": "Network administrators need deep visibility into traffic to detect anomalies, unauthorised access, and bandwidth abuse. This tool captures live packets on a network interface, decodes them by protocol (HTTP, DNS, TCP, UDP), and surfaces statistics and alerts when suspicious patterns emerge, serving as a lightweight alternative to expensive commercial IDS tools."},

        {"title": "Encrypted Peer-to-Peer Chat",
         "problem": "Digital privacy is under constant threat from surveillance and data breaches. Centralised chat services hold message logs that can be subpoenaed or hacked. This project builds a fully decentralised, end-to-end encrypted communication platform using RSA + AES hybrid encryption, ensuring only the intended recipient can ever read a message."},

        {"title": "Automated Web Vulnerability Scanner",
         "problem": "Web applications are frequent targets for attacks like XSS, SQL Injection, and CSRF. Developers regularly miss these during development. This automated scanner crawls a target web application, injects test payloads, and produces a detailed vulnerability report with severity ratings and recommended fixes, enabling security testing without manual expertise."},

        {"title": "Password Strength Analyser & Manager",
         "problem": "Weak or reused passwords remain the leading cause of account compromises. Users have no real-time feedback on password quality. This tool analyses passwords for entropy, dictionary word presence, and common patterns, assigning a strength score. It also generates cryptographically secure passwords and stores them in a locally encrypted vault."},

        {"title": "Phishing URL Detection System",
         "problem": "Phishing attacks cost businesses billions annually and remain the top initial attack vector in data breaches. Traditional blocklists are updated too slowly to catch new campaigns. This ML-powered system extracts 30+ lexical and structural features from URLs and page content, classifying them as phishing or legitimate with over 95% accuracy in real time."},

        {"title": "SSH Honeypot & Attack Visualiser",
         "problem": "Security research teams need realistic threat intelligence data on attacker behaviour patterns without exposing production systems. This project creates a believable SSH honeypot that logs all connection attempts, credential guesses, and post-login commands. An interactive dashboard maps attacker IPs geographically and clusters attack campaigns by TTPs."},

        {"title": "File Integrity Monitoring System",
         "problem": "Rootkits and ransomware often persist by modifying system binaries and configuration files without triggering traditional antivirus. This FIM system baselines SHA-256 hashes of critical files and directories, monitors for changes at configurable intervals, and sends immediate alerts via email/Slack when tampering is detected — a lightweight HIDS alternative."},

        {"title": "Zero-Trust API Gateway",
         "problem": "Organisations exposing internal microservices through a single gateway create a broad attack surface where one compromised service can access others. This project implements a zero-trust API gateway that enforces per-request authentication, rate limiting, mutual TLS, and attribute-based access control — ensuring no service is implicitly trusted regardless of network location."},

        {"title": "Digital Forensics Evidence Collector",
         "problem": "Incident responders often lose forensic evidence by interacting with compromised systems incorrectly before imaging. This toolkit automates volatile data collection: running processes, open network connections, logged-in users, and memory dumps — all captured in forensically sound formats with hash verification, chain-of-custody logs, and detailed HTML reports."},

        {"title": "Tor-Based Anonymous Messaging Service",
         "problem": "Whistleblowers and journalists in authoritarian environments risk physical danger when communicating sensitive information over the open internet. This project builds a Tor-hidden-service messaging application where both parties are anonymous, messages are encrypted end-to-end, and metadata is minimised — providing a safer channel for sensitive communications."},

        {"title": "Log Aggregation & SIEM (Security Information and Event Management) Tool",
         "problem": "SOC teams manually correlating logs across dozens of servers and appliances lose critical attack signals in the noise. This lightweight SIEM ingests syslog, firewall, and application logs via a unified collector, applies correlation rules to detect multi-step attack patterns, and presents a prioritised alert feed with full event context."},

        {"title": "Blockchain-Based Digital Certificate Verifier",
         "problem": "Academic and professional certificates are easily forged using design tools, and verification with issuing institutions is slow and manual. This system issues certificates as blockchain NFTs with cryptographic signatures. Anyone can verify authenticity instantly by scanning a QR code, with the on-chain record serving as a tamper-proof source of truth."},
    ],

    "Blockchain": [
        {"title": "Decentralised Voting System",
         "problem": "Traditional voting is opaque and susceptible to manipulation, errors, and fraud. Voters have no way to independently verify their ballot was counted without trusting a central authority. This blockchain-based solution records votes as immutable transactions on a distributed ledger, allowing any voter to cryptographically verify their vote while maintaining full anonymity of their choice."},

        {"title": "Supply Chain Provenance Tracker",
         "problem": "Counterfeit goods cost businesses billions and endanger consumers who cannot verify product authenticity. This system records every supply chain event — from raw material sourcing to retail sale — as a blockchain transaction. Consumers scan a QR code to view the full, tamper-proof history of their product verifying ethical sourcing and authenticity."},

        {"title": "NFT Marketplace for Student Projects",
         "problem": "Students invest significant effort into academic projects that are then forgotten after grading. This platform allows students to mint their completed projects as NFTs, creating a verifiable, permanent portfolio. Employers and institutions can view and verify project ownership, while creators can sell or license their work in a transparent marketplace."},

        {"title": "Decentralised Student Identity Vault",
         "problem": "Centralised databases of student credentials — transcripts, certificates, IDs — are honey-pots for hackers and subject to forgery. This self-sovereign identity system stores verifiable credentials on a blockchain, allowing students to selectively share authenticated data with employers or institutions without any intermediary, giving full control back to the individual."},

        {"title": "Smart Contract-Based Freelance Escrow",
         "problem": "Freelancers worldwide lose billions annually to non-payment and clients lose funds to incomplete deliverables. This dApp uses Ethereum smart contracts as a trustless escrow: funds are locked on project start and released automatically when both parties confirm milestone completion — eliminating the need for intermediary dispute arbitration services."},

        {"title": "Decentralised Medical Records System",
         "problem": "Patient medical records are siloed across hospitals, inaccessible in emergencies when care continuity is critical. This blockchain system gives patients ownership of their health data via a permissioned ledger where only the patient controls access grants to specific providers. Immutable audit trails prevent unauthorised access and meet HIPAA/GDPR compliance requirements."},

        {"title": "Token-Based Community Rewards Platform",
         "problem": "Online communities and loyalty programmes rely on centralised point systems that are non-transferable, expire arbitrarily, and offer little real value. This platform issues ERC-20 tokens as community rewards for contributions, redeemable in a marketplace for real goods and services — creating genuine economic incentive while promoting community participation."},

        {"title": "Decentralised Crowdfunding Platform",
         "problem": "Traditional crowdfunding platforms (Kickstarter, Indiegogo) charge high fees, have opaque fund usage, and leave backers with no recourse if milestones are missed. This dApp executes campaign fund releases via smart contracts tied to verifiable milestone completion, ensuring transparent, tamper-proof fund management with automatic refunds for failed campaigns."},

        {"title": "On-Chain Property Title Registry",
         "problem": "Land title fraud and disputed ownership are rampant in regions with paper-based registries. This project creates a tamper-proof property title registry on a permissioned blockchain, where title transfers require multi-signature approval from all parties and a government node — reducing fraud, speeding transfers, and eliminating costly title insurance."},

        {"title": "Blockchain-Powered Charity Donation Tracker",
         "problem": "Donors to charitable organisations have historically had no way to verify how funds are used, leading to trust deficits and reduced giving. This system records every donation and expenditure on a public ledger, giving donors a real-time view of fund flows from contribution to final beneficiary, building radical transparency into nonprofit operations."},

        {"title": "Tokenised Green Energy Trading Platform",
         "problem": "Households with solar panels cannot efficiently sell surplus energy to neighbours because the grid and utilities act as opaque intermediaries. This peer-to-peer energy trading platform tokenises kilowatt-hours as blockchain credits, enabling direct neighbourhood energy markets with automated settlement via smart contracts and real-time metering integration."},

        {"title": "DAO-Based Student Club Governance System",
         "problem": "University student councils and clubs make decisions through opaque processes that exclude most members. This DAO (Decentralised Autonomous Organisation) system lets club members submit proposals, vote with governance tokens proportional to participation, and execute approved decisions automatically — bringing transparency and democratic participation to student governance."},
    ],

    "IoT": [
        {"title": "Smart Home Energy Monitor",
         "problem": "Rising energy costs and environmental concerns make efficiency a household priority, yet most people have no appliance-level visibility into their consumption. This IoT system attaches current sensors to individual appliances and streams readings to a cloud dashboard. Machine learning detects usage anomalies and sends alerts when devices are left on unexpectedly."},

        {"title": "Automated Smart Plant Watering System",
         "problem": "Urban gardening is increasingly popular but keeping plants alive requires consistent, precise care that busy individuals cannot provide. This system uses capacitive soil moisture sensors and a microcontroller to water plants only when soil moisture drops below a threshold, preventing both overwatering and neglect via a mobile dashboard and configurable schedules."},

        {"title": "Smart Campus Parking System",
         "problem": "Campus congestion is worsened by students circling endlessly searching for parking spaces. This IoT solution deploys IR sensors on each parking bay, aggregates occupancy data to a central server in real time, and displays a live map on a mobile app guiding drivers to the nearest available spot and reducing average search time."},

        {"title": "Wearable Health Monitor Prototype",
         "problem": "Chronic disease management requires continuous vital sign tracking that is impractical in a hospital setting. This wearable prototype uses a pulse oximeter and temperature sensor connected to a microcontroller with BLE. Readings are transmitted to a smartphone app and a clinician dashboard, enabling remote patient monitoring and proactive health alerts."},

        {"title": "Smart Classroom Attendance System",
         "problem": "Traditional roll calls waste up to 10 minutes of lecture time per session and are susceptible to proxy attendance fraud. This system uses RFID cards or BLE-enabled student ID tags to automatically record attendance as students enter the room. The data syncs to a web portal giving lecturers real-time statistics and automated absent-student notifications."},

        {"title": "Air Quality Monitoring Network",
         "problem": "Urban residents are unaware of hyperlocal pollution hotspots near busy roads, factories, or construction sites that significantly impact respiratory health. This distributed sensor network places low-cost air quality nodes (PM2.5, CO2, VOCs) across the city, aggregates readings to a real-time public map, and sends personalised health alerts based on user routes."},

        {"title": "Smart Waste Bin with Fill-Level Monitoring",
         "problem": "Municipal waste collection trucks operate on fixed routes regardless of bin fill levels, wasting fuel on half-empty bins and leaving overflowing bins between collection cycles. This system mounts ultrasonic sensors inside bins to measure fill levels and transmits data to a route-optimisation dashboard, reducing collection costs by up to 30%."},

        {"title": "Industrial Cold Chain Monitoring System",
         "problem": "Pharmaceutical and food supply chains suffer billions in losses from temperature excursions during transport and storage that go undetected until delivery. This IoT solution places wireless temperature/humidity loggers throughout cold storage and transport vehicles, streams data to a cloud platform, and triggers instant alerts and automated cooling adjustments on threshold breach."},

        {"title": "Smart Irrigation Controller for Farms",
         "problem": "Smallholder farmers over-irrigate due to guesswork, wasting up to 40% of water while still damaging crops through inconsistent soil moisture. This system combines soil sensors, weather API forecasting, and a crop-specific evapotranspiration model to schedule valve openings autonomously — delivering precisely the right amount of water at the right time via a solar-powered controller."},

        {"title": "Fire & Gas Leak Early-Warning System",
         "problem": "House fires and gas leaks claim thousands of lives annually, with most casualties occurring because detection came too late for safe evacuation. This multi-sensor safety system combines smoke, heat, and gas sensors with a local siren and simultaneous SMS alerts to pre-configured emergency contacts, providing an additional safety layer beyond single-point smoke alarms."},

        {"title": "Smart Traffic Light Controller",
         "problem": "Fixed-cycle traffic lights create unnecessary congestion at intersections where one direction has heavy traffic while perpendicular roads stand empty. This adaptive controller uses vehicle count sensors and a reinforcement-learning algorithm to dynamically adjust green-phase durations per lane, reducing average wait times at pilot intersections by up to 25%."},

        {"title": "Livestock Health & Location Tracker",
         "problem": "Farmers managing large herds across open rangeland lose animals to theft, predators, and injury without knowing until daily headcount. This system attaches solar-powered GPS+heart-rate collar tags to each animal. A LoRaWAN gateway relays location and vitals to a web dashboard with geofence breach alerts and anomalous heart-rate notifications for early illness detection."},
    ],
}


class AIService:
    def __init__(self):
        self.api_key = settings.AI_API_KEY
        if self.api_key and self.api_key not in ("mock", "your-api-key", ""):
            try:
                genai.configure(api_key=self.api_key)
                self._has_real_key = True
            except Exception as e:
                print(f"Failed to configure AI: {e}")
                self._has_real_key = False
        else:
            self._has_real_key = False

    def generate_project_idea(self, domain: str, difficulty: str, language: str,
                              recently_used_titles: list[str] | None = None) -> dict:
        if self._has_real_key:
            result = self._call_gemini(domain, difficulty, language)
            if result:
                return result
        return self._mock_response(domain, difficulty, language, recently_used_titles or [])

    def _call_gemini(self, domain: str, difficulty: str, language: str):
        angle = random.choice(_ANGLES)
        twist = random.choice(_TWISTS)
        prompt = f"""
        You are an expert software engineering mentor.
        Project: Domain={domain}, Difficulty={difficulty}, Language={language}
        Special requirement: The project MUST {angle} and also {twist}.
        Generate a UNIQUE project idea not commonly seen. Return strictly valid JSON:
        {{
            "title": "...",
            "problem_statement": "150-200 words",
            "real_world_application": "50-100 words",
            "features": ["Feature: desc"],
            "tech_stack": ["{language}", "..."],
            "folder_structure": "...",
            "starter_code": "...",
            "readme": "...",
            "ppt_outline": "...",
            "viva_questions": ["Q? - A."],
            "resume_points": ["..."],
            "implementation_steps": ["Step 1: ...\\nWhy: ...\\nWhere: ...\\nInstall: ...\\nHow: ...\\nOutcome: ..."]
        }}
        """
        try:
            model = genai.GenerativeModel('gemini-2.0-flash')
            response = model.generate_content(prompt, generation_config={"response_mime_type": "application/json"})
            return json.loads(response.text)
        except Exception as e:
            print(f"------------ AI GENERATION FAILED: {e} ------------")
            return None

    def _mock_response(self, domain: str, difficulty: str, language: str,
                       recently_used_titles: list[str]) -> dict:
        time.sleep(1.2)

        candidates = list(_MOCK_IDEAS.get(domain, []))

        # --- Exclude recently used titles (strip difficulty suffix before comparing) ---
        used_base_titles = set()
        for t in recently_used_titles:
            # stored titles look like "Smart Home Energy Monitor (Intermediate)"
            base = t.split(" (")[0].strip()
            used_base_titles.add(base)

        available = [c for c in candidates if c["title"] not in used_base_titles]

        # If all titles have been used, reset (allow repeats rather than crashing)
        if not available:
            available = candidates

        # Shuffle so order itself doesn't predict next pick
        random.shuffle(available)
        selected = available[0]

        # --- Variation seeds — make even the same title generate different output ---
        angle = random.choice(_ANGLES)
        twist = random.choice(_TWISTS)
        difficulty_context = {
            "Beginner": "simple architecture, minimal dependencies, and clear step-by-step guidance",
            "Intermediate": "modular design, REST APIs, and proper separation of concerns",
            "Advanced": "scalable microservices, advanced algorithms, and production-grade deployment pipelines",
        }.get(difficulty, "modern architecture")

        tech_stack = _get_tech_stack(language, domain)
        steps = _build_steps(domain, language, selected["title"])

        return {
            "title": f"{selected['title']} ({difficulty})",
            "problem_statement": (
                f"{selected['problem']} "
                f"This solution specifically {angle} and {twist}. "
                f"Built using modern {language} tooling with {difficulty_context}, "
                f"it delivers a reliable, scalable product tailored to the {difficulty.lower()} skill level."
            ),
            "real_world_application": (
                f"Directly applicable in the {domain} sector. "
                f"This implementation {angle}, making it deployable in real organisations "
                f"ranging from startups to enterprise teams. "
                f"With extensible APIs and a clean architecture it can scale from a handful of users to thousands "
                f"with minimal infrastructure changes."
            ),
            "features": [
                f"User Authentication: Secure JWT-based login/signup with optional 2FA.",
                f"Core {domain} Engine: Primary feature implementing the main project logic with {language}.",
                f"Interactive Dashboard: Real-time visualisation of metrics and activity data.",
                f"Smart Notifications: Email/in-app alerts for key events and threshold breaches.",
                f"Data Export: Download reports in PDF and CSV formats with one click.",
                f"Role Management: Admin and user roles with fine-grained permission control.",
                f"REST API: Fully documented OpenAPI endpoints for third-party integrations.",
                f"Dark Mode: Accessible UI with togglable light/dark themes and responsive layout.",
            ],
            "tech_stack": tech_stack,
            "folder_structure": (
                "backend/\n  app/\n    main.py\n    models/\n    routes/\n    services/\n    core/\n  requirements.txt\n"
                "frontend/\n  src/\n    pages/\n    components/\n    services/\n    App.jsx\n  package.json"
            ),
            "starter_code": (
                f"# Entry point for {selected['title']}\n"
                f"# Language: {language} | Difficulty: {difficulty}\n"
                f"# Key angle: {angle}\n\n"
                f"# 1. Install dependencies from requirements.txt / package.json\n"
                f"# 2. Run backend: uvicorn app.main:app --reload  (or equivalent for {language})\n"
                f"# 3. Run frontend: npm run dev\n"
                f"# 4. Open http://localhost:5173\n"
            ),
            "readme": (
                f"# {selected['title']}\n\n"
                f"## Overview\n{selected['problem']}\n\n"
                f"## Unique Angle\nThis implementation {angle} and {twist}.\n\n"
                f"## Tech Stack\n" + "\n".join(f"- {t}" for t in tech_stack) + "\n\n"
                f"## Setup\n1. Clone repo\n2. `cd backend && pip install -r requirements.txt`\n"
                f"3. `cd frontend && npm install && npm run dev`\n"
                f"4. Visit http://localhost:5173\n"
            ),
            "ppt_outline": (
                "Slide 1: Title & Team\nSlide 2: Problem Statement\nSlide 3: Proposed Solution\n"
                "Slide 4: System Architecture\nSlide 5: Key Features\nSlide 6: Tech Stack\n"
                "Slide 7: Live Demo / Screenshots\nSlide 8: Challenges & Solutions\n"
                "Slide 9: Future Scope\nSlide 10: Conclusion & Q&A"
            ),
            "viva_questions": [
                f"What problem does {selected['title']} solve? - {selected['problem'][:130]}...",
                f"Why did you choose {language} for this project? - It offers strong ecosystem support, readability, and performance characteristics ideal for {domain} applications.",
                "How is user authentication implemented? - JWT tokens are issued on login and validated on every protected request using a middleware dependency.",
                "How is the database schema designed? - Normalised relational schema with User and core domain entity tables linked by foreign keys.",
                "How do you handle errors in the API? - All endpoints use try/except blocks returning structured JSON error responses with appropriate HTTP status codes.",
                "What is the scalability strategy? - Stateless API design allows horizontal scaling behind a load balancer; the database uses connection pooling.",
                "How is sensitive data protected? - Passwords are hashed with bcrypt; tokens are short-lived JWTs; all communication uses HTTPS.",
                "What testing approach did you use? - Unit tests for the service layer, integration tests for API routes, and manual end-to-end testing via browser.",
                "How would you deploy this to production? - Backend on Render/AWS with Docker; frontend on Vercel/Netlify; PostgreSQL on Railway or RDS.",
                f"What makes this project unique? - It specifically {angle} and {twist}, differentiating it from textbook implementations.",
            ],
            "resume_points": [
                f"Built {selected['title']} using {language} and {tech_stack[1] if len(tech_stack) > 1 else 'modern frameworks'}, solving real-world {domain} challenges.",
                f"Designed a system that {angle}, demonstrating awareness of user accessibility and real-world operational constraints.",
                "Implemented a RESTful API with JWT authentication, role-based access control, and comprehensive error handling.",
                "Developed an interactive React frontend with dark mode, real-time data visualisation, and fully responsive layouts.",
                "Wrote unit and integration tests achieving >80% code coverage; deployed to cloud platforms (Render + Vercel).",
            ],
            "implementation_steps": steps,
        }


ai_service = AIService()

import type { SyllabusDiagram } from '../src/types.ts';

/**
 * Canonical syllabus textbook diagrams mapped strictly to existing textbook notes
 * in server/corpus.ts (Hughes, Cotterell & Mall; Roger S. Pressman).
 * Sections not listed here intentionally rely on on-the-fly RAG analysis strictly
 * from retrieved textbook passages when a diagram is helpful or requested.
 */
export const SYLLABUS_DIAGRAMS: Record<string, SyllabusDiagram> = {
  'spm-ch1-s2': {
    title: 'Primary Activities Covered by Software Project Management',
    mermaid: `flowchart LR
  A["1. Feasibility Study"] --> B["2. Project Planning"]
  B --> C["3. Project Execution"]
  C --> D["Requirements Analysis"]
  D --> E["Design & Coding"]
  E --> F["Verification, Delivery & Maintenance"]`,
  },
  'spm-ch3-s1': {
    title: 'Step Wise Project Planning Framework (Steps 0 to 10)',
    mermaid: `flowchart TD
  S0["Step 0: Select Project"] --> S1["Step 1: Identify Scope & Objectives"]
  S1 --> S2["Step 2: Identify Project Infrastructure"]
  S2 --> S3["Step 3: Analyse Project Characteristics"]
  S3 --> S4["Step 4: Identify Products & Activities (PBS / PFD)"]
  S4 --> S5["Step 5: Estimate Effort per Activity"]
  S5 --> S6["Step 6: Identify Activity Risks"]
  S6 --> S7["Step 7: Allocate Resources"]
  S7 --> S8["Step 8: Review & Publicize Plan"]
  S8 --> S9["Steps 9-10: Execute Plan & Lower-Level Iteration"]
  S9 -.->|"Next stage detail"| S4`,
  },
  'spm-ch4-s1': {
    title: 'Boehm Spiral Model Four Quadrants',
    mermaid: `flowchart LR
  Q1["1. Determine Objectives, Alternatives & Constraints"] --> Q2["2. Evaluate Alternatives & Identify/Resolve Risks"]
  Q2 --> Q3["3. Develop & Verify Next-Level Product"]
  Q3 --> Q4["4. Plan Next Phase"]
  Q4 -->|"Next Iterative Loop"| Q1`,
  },
  'spm-ch6-s1': {
    title: 'CPM Forward Pass, Backward Pass & Float Calculation',
    mermaid: `flowchart LR
  Start["Project Start"] --> Fwd["Forward Pass: ES & EF = ES + Duration"]
  Fwd --> Dur["Project Duration = max EF"]
  Dur --> Bwd["Backward Pass: LF & LS = LF - Duration"]
  Bwd --> Float["Total Float = LF - EF = LS - ES"]
  Float --> CP["Critical Path: Activities with Total Float = 0"]`,
  },
  'spm-ch7-s1': {
    title: 'Software Risk Management Framework',
    mermaid: `flowchart LR
  R1["1. Risk Identification (Checklists / Boehm Top 10)"] --> R2["2. Risk Assessment (RE = Probability x Impact)"]
  R2 --> R3["3. Risk Planning (Avoid, Reduce, Transfer, Accept)"]
  R3 --> R4["4. Risk Monitoring & Review"]
  R4 -.->|"Continuous Review"| R1`,
  },
  'spm-ch9-s1': {
    title: 'Formal Change Control Workflow',
    mermaid: `flowchart LR
  C1["Change Request Submitted"] --> C2["Technical & Cost Impact Analysis"]
  C2 --> C3["Change Control Board (CCB) Review"]
  C3 --> C4["Approved: Implement Change"]
  C4 --> C5["Update Configuration Baseline"]`,
  },
  'spm-ch11-s1': {
    title: "Maslow's Hierarchy of Needs",
    mermaid: `flowchart BT
  L1["1. Physiological Needs"] --> L2["2. Safety & Security"]
  L2 --> L3["3. Social & Belonging"]
  L3 --> L4["4. Esteem"]
  L4 --> L5["5. Self-Actualization"]`,
  },
  'spm-ch12-s1': {
    title: "Tuckman's Five Stages of Team Development",
    mermaid: `flowchart LR
  T1["1. Forming"] --> T2["2. Storming"]
  T2 --> T3["3. Norming"]
  T3 --> T4["4. Performing"]
  T4 --> T5["5. Adjourning"]`,
  },
  'spm-ch13-s1': {
    title: 'CMMI Five Maturity Levels',
    mermaid: `flowchart BT
  M1["Level 1: Initial (Ad hoc)"] --> M2["Level 2: Managed (Repeatable)"]
  M2 --> M3["Level 3: Defined (Standardized)"]
  M3 --> M4["Level 4: Quantitatively Managed"]
  M4 --> M5["Level 5: Optimizing (Continuous Improvement)"]`,
  },
  'se-ch1-s1': {
    title: 'Software Engineering Layered Technology & Generic Process Framework',
    mermaid: `flowchart TB
  subgraph Layers["Layered Technology (Bottom to Top)"]
    direction BT
    L1["1. Quality Focus (Bedrock)"] --> L2["2. Process Layer"]
    L2 --> L3["3. Methods Layer"]
    L3 --> L4["4. Tools Layer"]
  end
  subgraph Framework["Generic Process Framework"]
    direction LR
    F1["Communication"] --> F2["Planning"] --> F3["Modeling"] --> F4["Construction"] --> F5["Deployment"]
  end
  L2 -.-> Framework`,
  },
  'se-ch2-s1': {
    title: 'Unified Process (UP) Iterative Phases',
    mermaid: `flowchart LR
  P1["1. Inception"] --> P2["2. Elaboration"]
  P2 --> P3["3. Construction"]
  P3 --> P4["4. Transition"]
  P4 --> P5["Production"]`,
  },
  'se-ch3-s1': {
    title: 'Scrum Sprint Iterative Cycle',
    mermaid: `flowchart LR
  PB["Product Backlog"] --> SB["Sprint Backlog"]
  SB --> SP["Sprint Execution (2-4 Weeks)"]
  SP --> DS["Daily Scrum (15-min Stand-up)"]
  DS -.-> SP
  SP --> SR["Sprint Review / Demo"]
  SR -.->|"Feedback"| PB`,
  },
  'se-ch5-s1': {
    title: 'Seven Requirements Engineering Tasks (Pressman)',
    mermaid: `flowchart LR
  E1["1. Inception"] --> E2["2. Elicitation"]
  E2 --> E3["3. Elaboration"]
  E3 --> E4["4. Negotiation"]
  E4 --> E5["5. Specification (SRS)"]
  E5 --> E6["6. Validation"]
  E6 --> E7["7. Requirements Management"]`,
  },
  'se-ch6-s1': {
    title: 'Requirements Modeling Complementary Views',
    mermaid: `flowchart TD
  RM["Requirements (Analysis) Model"] --> V1["Scenario-Based (Use Cases, Activity)"]
  RM --> V2["Data Modeling (ERD)"]
  RM --> V3["Class-Based (Classes, CRC Cards)"]
  RM --> V4["Flow-Oriented (DFD Level 0/1/2)"]
  RM --> V5["Behavioral (State & Sequence Diagrams)"]`,
  },
  'se-ch10-s1': {
    title: 'Cohesion (Best to Worst) & Coupling (Worst to Best) Spectra',
    mermaid: `flowchart LR
  subgraph Coh["Cohesion (Aim: HIGH)"]
    direction TB
    C1["Functional (Best)"] --> C2["Layer & Communicational"]
    C2 --> C3["Sequential & Procedural"]
    C3 --> C4["Temporal & Logical"]
    C4 --> C5["Coincidental (Worst)"]
  end
  subgraph Coup["Coupling (Aim: LOW)"]
    direction TB
    K1["Content (Worst)"] --> K2["Common & Control"]
    K2 --> K3["Stamp"]
    K3 --> K4["Data Coupling (Best)"]
  end`,
  },
  'se-ch17-s1': {
    title: 'Software Testing Strategy Spiral (Pressman)',
    mermaid: `flowchart LR
  U["1. Unit Testing (Drivers & Stubs)"] --> I["2. Integration Testing (Top-Down / Bottom-Up / Smoke / Regression)"]
  I --> V["3. Validation Testing (Alpha & Beta)"]
  V --> S["4. System Testing (Recovery, Security, Stress, Performance)"]`,
  },
  'se-ch18-s1': {
    title: 'Basis Path Testing Flow Graph & Cyclomatic Complexity',
    mermaid: `flowchart TD
  N1["Start Node"] --> D1{"Predicate Node P1"}
  D1 -->|"True"| N2["Branch A"]
  D1 -->|"False"| N3["Branch B"]
  N2 --> M1["Merge Node"]
  N3 --> M1
  M1 --> Formula["V(G) = E - N + 2 = P + 1 = Regions"]`,
  },
  'se-ch22-s1': {
    title: 'Five Core Software Configuration Management (SCM) Tasks',
    mermaid: `flowchart LR
  S1["1. Identification (SCIs)"] --> S2["2. Version Control"]
  S2 --> S3["3. Change Control (CCB & Baselines)"]
  S3 --> S4["4. Configuration Audit"]
  S4 --> S5["5. Status Reporting"]`,
  },
  'se-ch29-s1': {
    title: 'Software Reengineering Six-Activity Process Model (Pressman)',
    mermaid: `flowchart LR
  A1["1. Inventory Analysis"] --> A2["2. Document Restructuring"]
  A2 --> A3["3. Reverse Engineering"]
  A3 --> A4["4. Code Restructuring"]
  A4 --> A5["5. Data Restructuring"]
  A5 --> A6["6. Forward Engineering"]
  A6 -.->|"Cyclical Modernization"| A1`,
  },
};

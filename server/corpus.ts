import type { DocumentChunk, KnowledgeDocument } from '../src/types.ts';

export const CORE_TEXTBOOK_IDS = {
  SPM: 'spm-hughes-cotterell-mall',
  SE: 'se-pressman',
} as const;

const SPM_TITLE = 'Software Project Management';
const SPM_AUTHORS = 'Bob Hughes, Mike Cotterell, and Rajib Mall';

const SE_TITLE = "Software Engineering: A Practitioner's Approach";
const SE_AUTHORS = 'Roger S. Pressman';

export const CORE_CHUNKS: DocumentChunk[] = [
  // =========================================================================
  // BOOK 1: SOFTWARE PROJECT MANAGEMENT — HUGHES, COTTERELL & MALL
  // =========================================================================
  {
    id: 'spm-ch1-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 1: Introduction to Software Project Management',
    section: '1.1 – 1.3',
    topic: 'What Is a Project and How Software Projects Differ',
    pdfPage: null,
    keywords: ['project', 'characteristics', 'software project', 'invisibility', 'complexity', 'conformity', 'flexibility', 'brooks', 'routine'],
    content: `A project is a planned, non-routine activity with a specific objective, defined start and finish dates, resource constraints (budget and staff), and a unique deliverable created for a customer. Key distinguishing characteristics of a project include: non-routine tasks are involved, planning is required, specific objectives are to be met or a specified product is to be created, the project has a predetermined time span, work is carried out for someone other than yourself, work involves several specialisms, people are formed into temporary work groups, work is carried out in several phases, resources available are constrained, and the project is large or complex.

Software projects differ from other engineering projects in four fundamental ways identified by Fred Brooks:
1. Invisibility: When a physical artifact such as a bridge is built, progress can actually be seen. With software, progress is not immediately visible.
2. Complexity: Per dollar or pound spent, software products contain more complexity than other engineered artifacts.
3. Conformity: Physical systems are governed by consistent physical laws, whereas software developers must conform to arbitrary human organizational rules, legacy interfaces, and business policies that change frequently.
4. Flexibility: Because software is perceived as easy to change, software systems are expected to adapt to accommodate organizational and hardware constraints rather than vice versa.`,
  },
  {
    id: 'spm-ch1-s2',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 1: Introduction to Software Project Management',
    section: '1.4 – 1.6',
    topic: 'Activities Covered by SPM, Categorizing Projects, and Stakeholders',
    pdfPage: null,
    keywords: ['feasibility study', 'planning', 'project execution', 'stakeholders', 'compulsory', 'voluntary', 'information systems', 'embedded systems', 'objectives', 'smart'],
    content: `Software Project Management (SPM) covers three successive primary processes:
1. The Feasibility Study: Assesses whether a project is worth starting by examining technical feasibility, operational feasibility, and the business case (costs versus expected benefits).
2. Planning: If the feasibility study indicates the prospective project appears viable, an outline plan is developed for the whole project and a detailed plan for the first stage.
3. Project Execution: Carries out the plan through requirements analysis, design, coding, verification/validation, implementation, and maintenance/support.

Software projects can be categorized as:
- Compulsory versus voluntary users (e.g., recording a sale at a checkout vs. using a computer game).
- Information systems versus embedded systems (process control systems embedded in machines).
- Outsourced projects (contracted to an external organization) versus in-house projects.
- Objective-driven versus product-driven projects.

Stakeholders are people who have a stake or interest in the project and fall into three categories:
1. Internal to the project team (under direct managerial control of the project leader).
2. External to the project team but within the same organization (e.g., end-users, senior management, infrastructure teams).
3. External to both the project team and the organization (e.g., external customers, regulators, subcontractors).

Objectives must be clearly defined and measurable—often checked against SMART criteria: Specific, Measurable, Achievable, Relevant, and Time-constrained. A business case justifies the project by demonstrating that expected benefits outweigh development, implementation, and operational costs.`,
  },
  {
    id: 'spm-ch2-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 2: Project Evaluation and Programme Management',
    section: '2.1 – 2.5',
    topic: 'Business Case, Portfolio Management, and Cost-Benefit Evaluation Techniques',
    pdfPage: null,
    keywords: ['cost benefit', 'net profit', 'payback period', 'roi', 'return on investment', 'npv', 'net present value', 'irr', 'internal rate of return', 'discount rate', 'cash flow', 'portfolio'],
    content: `Project evaluation assesses whether a proposed project is strategically, technically, and economically viable before committing full development resources. Project Portfolio Management provides an overview of all ongoing and proposed projects within an organization to balance risk, maximize return, and align with strategic goals.

Cost-Benefit Evaluation Techniques compare cash inflows (benefits) and outflows (costs) over the project's life:
1. Net Profit: The difference between total income (benefits) and total costs over the life of the project. Simple to calculate, but ignores the timing of cash flows and the scale of initial investment.
2. Payback Period: The time taken to break even, i.e., to pay back the initial investment. Projects with shorter payback periods are preferred to minimize risk, though it ignores total profitability after the payback point.
3. Return on Investment (ROI) / Accounting Rate of Return (ARR): Measures average annual profit as a percentage of total investment: ROI = (Average Annual Profit / Total Investment) * 100. Like net profit, ROI does not account for the time value of money.
4. Net Present Value (NPV): A discounted cash flow (DCF) technique that accounts for both the profitability of a project and the timing of cash flows. Future cash flows are discounted back to present value using a discount rate r: Present Value = Value in year t / (1 + r)^t. NPV is the sum of all discounted cash flows (subtracting initial investment at year 0). A positive NPV indicates a worthwhile investment; higher NPV is better.
5. Internal Rate of Return (IRR): The percentage discount rate that produces an NPV of exactly zero. A project is attractive if its IRR exceeds the organization's required rate of return (hurdle rate).`,
  },
  {
    id: 'spm-ch2-s2',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 2: Project Evaluation and Programme Management',
    section: '2.6 – 2.9',
    topic: 'Risk Evaluation, Decision Trees, Programme Management, and Benefits Management',
    pdfPage: null,
    keywords: ['risk evaluation', 'decision tree', 'expected value', 'programme management', 'benefits management', 'cash flow forecasting'],
    content: `Risk evaluation during project selection examines whether project risks threaten expected economic benefits. Techniques include risk identification matrices, using higher discount rates for riskier projects, sensitivity analysis (varying cost/income assumptions), and Decision Trees.

A Decision Tree maps alternative choices (decision nodes, drawn as squares) and uncertain future events (chance nodes, drawn as circles) with probabilities and financial outcomes. For each branch, the Expected Monetary Value (EMV) is calculated as the sum of (probability * financial outcome). The path yielding the highest expected net value guides selection.

Programme Management coordinates a group of related projects managed together to obtain benefits and control not available from managing them individually. Programme types include strategic programmes, business cycle programmes, infrastructure programmes, research and development programmes, and innovative partnerships.

Benefits Management ensures that the expected organizational benefits defined in the business case are actually realized after software delivery—covering identifying expected benefits, planning how to measure them, allocating benefit owners, and reviewing post-implementation achievement.`,
  },
  {
    id: 'spm-ch3-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 3: An Overview of Project Planning',
    section: '3.1 – 3.11',
    topic: 'Step Wise Project Planning Framework',
    pdfPage: null,
    keywords: ['step wise', 'stepwise', 'project planning', 'steps', 'pbs', 'product breakdown structure', 'pfd', 'product flow diagram', 'scope', 'infrastructure'],
    content: `The Step Wise Project Planning framework (Hughes & Cotterell) provides a structured, repeatable 11-step methodology (Steps 0 through 10) for planning software projects:
- Step 0: Select project (evaluation and approval outside the main planning loop).
- Step 1: Identify project scope and objectives (define objectives, establish project authority, identify stakeholders, modify objectives in light of stakeholder analysis, establish methods of communication).
- Step 2: Identify project infrastructure (establish relationship between project and strategic planning, identify installation standards and procedures, identify project team organization).
- Step 3: Analyse project characteristics (distinguish objective-driven vs. product-driven, analyse high-level risks, select general life-cycle approach, review overall resource estimates).
- Step 4: Identify project products and activities (create a Product Breakdown Structure (PBS), Product Flow Diagram (PFD), Product Descriptions, and derive an Activity Network).
- Step 5: Estimate effort for each activity (bottom-up estimates, revise plans to create controllable activities).
- Step 6: Identify activity risks (identify and quantify activity-based risks, plan risk reduction and contingency measures).
- Step 7: Allocate resources (identify and allocate staff and equipment, revise plans to account for resource constraints).
- Step 8: Review/publicize plan (review quality aspects of project plan, document plans and obtain agreement).
- Step 9 & Step 10: Execute plan / Lower levels of planning (iterate Steps 4–8 in greater detail for each stage as the project progresses).`,
  },
  {
    id: 'spm-ch4-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 4: Selection of an Appropriate Project Approach',
    section: '4.1 – 4.11',
    topic: 'Build or Buy, Process Models, Waterfall, Spiral, Prototyping, Incremental, and Agile',
    pdfPage: null,
    keywords: ['build or buy', 'cots', 'waterfall', 'v-model', 'spiral', 'boehm', 'prototyping', 'throwaway', 'evolutionary', 'incremental delivery', 'dsdm', 'xp', 'extreme programming', 'scrum', 'agile'],
    content: `Choosing a project approach begins with deciding whether to build bespoke software in-house, outsource development, or buy Commercial Off-The-Shelf (COTS) packages. Technical planning then selects an appropriate software process model based on uncertainty, clarity of requirements, and risk:

1. Waterfall (One-Shot) Model: Sequential phases (feasibility, requirements, design, coding, testing, operation) with limited backtracking. Best when requirements are well-understood and stable.
2. V-Process Model: An elaboration of Waterfall that pairs each development phase with a corresponding verification/testing phase (e.g., requirements with acceptance testing, architectural design with integration testing, detailed design with unit testing).
3. Spiral Model (Barry Boehm): Risk-driven iterative cycles. Each loop traverses four quadrants: (1) Determine objectives, alternatives, and constraints; (2) Evaluate alternatives and identify/resolve risks; (3) Develop and verify next-level product; (4) Plan next phase.
4. Software Prototyping: Building a working model early to clarify requirements or validate technical feasibility. Prototypes can be throw-away (discarded after learning) or evolutionary (refined into the final system).
5. Incremental Delivery: Breaks the system into small, usable increments delivered in stages, giving early user value, faster feedback, and reduced risk of total failure.
6. Agile Methods (DSDM, Extreme Programming, Scrum): Emphasize short iterative timeboxes, close customer collaboration, adaptive planning, continuous testing, refactoring, and embracing changing requirements. Extreme Programming (XP) practices include pair programming, test-driven development, continuous integration, small releases, and collective code ownership.`,
  },
  {
    id: 'spm-ch5-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 5: Software Effort Estimation',
    section: '5.1 – 5.7',
    topic: 'Basis for Estimation, Over/Under-Estimating, Bottom-Up, Top-Down, Expert Judgement, and Analogy',
    pdfPage: null,
    keywords: ['effort estimation', 'parkinson', 'weinberg', 'brooks law', 'bottom-up', 'top-down', 'parametric', 'expert judgement', 'delphi', 'analogy', 'wbs'],
    content: `Accurate effort estimation is crucial for realistic scheduling and budgeting. Both under-estimation and over-estimation carry dangers:
- Under-estimating leads to schedule pressure, reduced software quality, staff burnout, and missed deadlines (Brooks's Law warns that adding manpower to a late software project makes it later due to communication and training overhead).
- Over-estimating triggers Parkinson's Law ("work expands to fill the time available") and Weinberg's Zeroth Law of Reliability (if a system doesn't have to be reliable, it can meet any other objective), wasting budget.

Primary estimation techniques include:
1. Algorithmic / Parametric Models: Use mathematical formulas linking size metrics (SLOC or Function Points) to effort (e.g., COCOMO, Function Point Analysis).
2. Expert Judgement: Consulting experienced practitioners; structured approaches like Wideband Delphi gather anonymous independent estimates and converge through facilitated discussion.
3. Estimation by Analogy (Case-Based Reasoning): Comparing the target project with completed historical projects using Euclidean distance across key project attributes and adjusting for size differences.
4. Top-Down Estimation: Estimates overall project effort first (often parametrically) and apportions it across components/phases. Useful early in feasibility studies when details are scarce.
5. Bottom-Up Estimation: Decomposes the project into fine-grained tasks via a Work Breakdown Structure (WBS), estimates each lowest-level task individually, and sums them. More accurate once detailed design exists, though it can miss system-level integration activities if not explicitly listed.`,
  },
  {
    id: 'spm-ch5-s2',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 5: Software Effort Estimation',
    section: '5.8 – 5.13',
    topic: 'Function Point Analysis (Albrecht, Mark II, COSMIC) and COCOMO / COCOMO II',
    pdfPage: null,
    keywords: ['function point', 'fpa', 'albrecht', 'mark ii', 'cosmic', 'cocomo', 'cocomo ii', 'organic', 'semi-detached', 'embedded', 'eaf', 'scale factors', 'effort multipliers', 'kloc', 'sloc'],
    content: `Albrecht Function Point Analysis (FPA) estimates software size from a user's functional perspective independent of programming language. It counts five user function types—External Inputs (EI), External Outputs (EO), External Inquiries (EQ), Internal Logical Files (ILF), and External Interface Files (EIF)—classifies each as Low, Average, or High complexity, multiplies by standard weights to obtain Unadjusted Function Points (UFP), and optionally applies a Value Adjustment Factor (VAF) based on 14 General System Characteristics.

Function Points Mark II (developed by Charles Symons) models an information system as a set of logical transactions, each consisting of input, process (entity types referenced), and output: Unadjusted FP = Wi * Ni + We * Ne + Wo * No (standard industry weights: Wi = 0.58, We = 1.66, Wo = 0.26).

COSMIC Full Function Points (FFP) measures functional size for both MIS and real-time/embedded systems by counting four types of data movements across functional processes: Entry (E), Exit (X), Read (R), and Write (W), where each data movement equals 1 Cfsu (COSMIC Functional Size Unit).

COCOMO (Constructive Cost Model, Barry Boehm):
- Basic COCOMO (COCOMO 81): Effort = c * (KLOC)^k (in person-months), across three project modes:
  * Organic (small, familiar teams, flexible requirements): c = 2.4, k = 1.05
  * Semi-detached (medium complexity, mixed experience): c = 3.0, k = 1.12
  * Embedded (tight hardware/operational constraints): c = 3.6, k = 1.20
- Intermediate COCOMO refines Basic COCOMO by multiplying by an Effort Adjustment Factor (EAF) derived from 15 cost drivers (product, hardware, personnel, and project attributes).
- COCOMO II updates COCOMO for modern iterative and component-based development using three models across lifecycle stages: Application Composition (Object Points), Early Design, and Post-Architecture. Formula: Effort = A * (Size)^sf * (em1 * em2 * ... * emn), where A = 2.94, sf = B + 0.01 * Sum(Scale Factors: Precedentedness, Development Flexibility, Architecture/Risk Resolution, Team Cohesion, Process Maturity), and em are Effort Multipliers.`,
  },
  {
    id: 'spm-ch6-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 6: Activity Planning',
    section: '6.1 – 6.11',
    topic: 'Activity Networks, CPM, Forward/Backward Pass, Critical Path, Float, and Precedence Diagrams',
    pdfPage: null,
    keywords: ['activity planning', 'cpm', 'critical path', 'forward pass', 'backward pass', 'float', 'slack', 'total float', 'free float', 'interfering float', 'aoa', 'aon', 'precedence', 'dummy activity', 'milestone', 'schedule'],
    content: `Activity planning produces a realistic project schedule that ensures resources are available when needed, coordinates team dependencies, and enables progress monitoring. Activities are identified through an activity-based approach (WBS), a product-based approach (PBS -> PFD -> Activity Network), or a hybrid approach.

Network Planning Models represent activity dependencies visually:
- Activity-on-Node (AoN) / Precedence Networks: Nodes represent activities and arrows represent precedence dependencies (Finish-to-Start, Start-to-Start, Finish-to-Finish, Start-to-Finish). Does not require dummy activities.
- Activity-on-Arrow (AoA): Arrows represent activities and nodes represent events/milestones. Requires dashed "dummy activities" (zero duration) to represent logic dependencies without duplicating node pairs.

Critical Path Method (CPM) calculates schedule dates using two passes:
1. Forward Pass: Computes Earliest Start (ES) and Earliest Finish (EF = ES + duration) from project start to finish. At a merge node, ES = max(EF of all predecessors). Project duration equals the maximum EF.
2. Backward Pass: Computes Latest Finish (LF) and Latest Start (LS = LF - duration) from project end back to start. At a burst node, LF = min(LS of all successors).

Float (Slack) measures scheduling flexibility:
- Total Float = LF - EF = LS - ES: The maximum time an activity can be delayed without delaying the overall project completion date.
- Free Float = min(ES of immediate successors) - EF: The time an activity can be delayed without delaying the earliest start of any succeeding activity.
- Interfering Float = Total Float - Free Float: Delaying within this range will not delay the project end date, but will reduce the float of subsequent activities.

The Critical Path is the longest path through the network where every activity has zero Total Float. Any delay to a critical activity directly delays the entire project completion.`,
  },
  {
    id: 'spm-ch7-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 7: Risk Management',
    section: '7.1 – 7.9',
    topic: 'Risk Categories, Risk Exposure, Risk Planning, Boehm Top 10 Risks, and PERT Uncertainty',
    pdfPage: null,
    keywords: ['risk management', 'risk exposure', 'risk identification', 'risk assessment', 'risk mitigation', 'contingency', 'boehm', 'pert', 'optimistic', 'pessimistic', 'most likely', 'standard deviation', 'z-value', 'monte carlo'],
    content: `Risk is an uncertain event or condition that, if it occurs, has a negative effect on project objectives. Risks are categorized as project risks (affecting schedule/resources), technical risks (affecting quality/implementation), and business risks (affecting market viability).

The Risk Management Framework consists of:
1. Risk Identification: Using checklists (such as Barry Boehm's Top 10 Software Risk Items: personnel shortfalls, unrealistic schedules/budgets, developing wrong functions, developing wrong user interface, gold-plating, continuing stream of requirement changes, shortfalls in externally furnished components, shortfalls in externally performed tasks, real-time performance shortfalls, straining computer science capabilities) and brainstorming.
2. Risk Assessment / Analysis: Quantifying likelihood (P) and impact (I) to compute Risk Exposure: RE = Probability * Potential Damage (Impact). Risk leverage compares the reduction in risk exposure against the cost of risk reduction: Risk Leverage = (RE_before - RE_after) / Cost of risk reduction.
3. Risk Planning: Selecting countermeasures—Risk Acceptance, Risk Avoidance, Risk Reduction/Mitigation, Risk Transfer (e.g., insurance or fixed-price contracting), and Contingency Planning.
4. Risk Monitoring: Continually reviewing the risk register as the project evolves.

PERT (Program Evaluation and Review Technique) handles activity duration uncertainty by collecting three estimates per activity: Optimistic (a), Most Likely (m), and Pessimistic (b):
- Expected Duration: te = (a + 4m + b) / 6
- Standard Deviation: s = (b - a) / 6
- Variance: v = s^2
For a path of activities, the expected path duration is the sum of te values, and the path standard deviation is the square root of the sum of variances along the path. The z-value = (Target Date - Expected Date) / Path Standard Deviation determines the probability of meeting a target deadline using the normal distribution.`,
  },
  {
    id: 'spm-ch8-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 8: Resource Allocation',
    section: '8.1 – 8.9',
    topic: 'Resource Categories, Resource Smoothing, Resource Levelling, and Cost Schedules',
    pdfPage: null,
    keywords: ['resource allocation', 'resource histogram', 'smoothing', 'levelling', 'leveling', 'burman', 'cost schedule', 'staff', 'critical path'],
    content: `Resources in a software project fall into seven categories: Labour (project staff), Equipment, Materials, Space, Services, Time, and Money. Resource allocation maps required resources onto the activity schedule while respecting availability constraints.

Resource Histograms plot daily or weekly demand for each resource type against available capacity to reveal over-allocation peaks and idle troughs. Two techniques resolve resource conflicts:
1. Resource Smoothing: Adjusts non-critical activities within their available float so that resource demand becomes as uniform as possible WITHOUT extending the project completion date.
2. Resource Levelling (Resource-Constrained Scheduling): Resolves over-allocation when resource limits are strict by delaying activities—even if this extends the overall project completion date. Priority heuristics (such as Burman's Priority List) prioritize activities with the shortest total float first, then shortest duration.

Scheduling resources can create new "resource-driven critical paths" (critical chains) even when an activity originally had schedule float. Cost schedules combine staff costs, overhead costs, and usage charges to forecast expenditure over time.`,
  },
  {
    id: 'spm-ch9-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 9: Monitoring and Control',
    section: '9.1 – 9.10',
    topic: 'Visualizing Progress, Earned Value Analysis (EVA), and Change Control',
    pdfPage: null,
    keywords: ['monitoring', 'control', 'gantt chart', 'slip chart', 'ball chart', 'timeline chart', 'earned value', 'eva', 'bcws', 'bcwp', 'acwp', 'pv', 'ev', 'ac', 'sv', 'cv', 'spi', 'cpi', 'eac', 'change control', 'crashing'],
    content: `Project monitoring and control tracks actual progress against the baseline plan and takes corrective action when deviations occur. Progress visualization techniques include:
- Gantt Charts: Horizontal bar charts showing planned vs. actual activity durations against time, with a "today cursor".
- Slip Charts: Visually emphasize slippage by connecting the current progress points into a jagged line—the further the line bends left, the greater the delay.
- Ball Charts: Display scheduled vs. revised target dates inside circles for each activity to show schedule drift clearly.
- Timeline Charts: Plot planned completion dates against review dates to reveal trends in schedule slippage over time.

Earned Value Analysis (EVA) integrates scope, schedule, and cost performance objectively using three core metrics:
- Planned Value (PV) / BCWS (Budgeted Cost of Work Scheduled): Authorized budget for scheduled work.
- Earned Value (EV) / BCWP (Budgeted Cost of Work Performed): Budgeted value of work actually completed.
- Actual Cost (AC) / ACWP (Actual Cost of Work Performed): Real cost incurred for work completed.

Derived EVA Performance Indicators:
- Schedule Variance: SV = EV - PV (negative means behind schedule).
- Cost Variance: CV = EV - AC (negative means over budget).
- Schedule Performance Index: SPI = EV / PV (< 1.0 means behind schedule; > 1.0 ahead).
- Cost Performance Index: CPI = EV / AC (< 1.0 means over budget; > 1.0 under budget).
- Estimate at Completion (EAC): BAC / CPI (where BAC is Budget at Completion).

Getting a project back on target involves shortening the critical path via crashing (adding resources), fast-tracking (overlapping sequential activities), working overtime, or renegotiating scope. Formal Change Control manages requirement changes through change request submission, impact analysis, Change Control Board (CCB) approval, implementation, and configuration baseline updates.`,
  },
  {
    id: 'spm-ch10-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 10: Managing Contracts',
    section: '10.1 – 10.8',
    topic: 'Contract Types, ISO 12207 Acquisition Process, Tendering, and Acceptance',
    pdfPage: null,
    keywords: ['contract', 'fixed price', 'time and materials', 'fixed price per unit', 'iso 12207', 'tendering', 'open tender', 'restricted tender', 'itt', 'invitation to tender', 'acceptance', 'sla'],
    content: `Managing external suppliers and outsourced software development requires structured contract management aligned with the ISO 12207 acquisition process (Initiation, Request for Proposal / Invitation to Tender, Contract Preparation, Supplier Monitoring, and Acceptance).

Main Types of Software Contracts:
1. Fixed-Price Contracts: A single agreed sum is paid for delivering the specified system. Customer knows total cost upfront, so financial risk of effort overrun falls mainly on the supplier. Requires extremely clear, stable requirements; changes are expensive and require formal variations.
2. Time and Materials (T&M) Contracts: Customer pays for actual staff hours worked plus expenses at agreed daily/hourly rates. High flexibility for evolving requirements, but cost overrun risk sits primarily with the customer, requiring close progress monitoring.
3. Fixed Price per Unit Delivered: Payment is tied to measurable delivered units (e.g., cost per Function Point or per delivered module). Balances risk between customer and supplier and handles scope changes cleanly.

Tendering stages include Requirements Analysis, Evaluation Plan creation, Invitation to Tender (ITT), Proposal Evaluation (scoring mandatory vs. desirable requirements), and Contract Negotiation. Contract terms must clearly specify deliverables, intellectual property ownership, confidentiality, payment milestones, escrow agreements for source code, penalty/liquidated damages clauses, and objective acceptance testing criteria.`,
  },
  {
    id: 'spm-ch11-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 11: Managing People in Software Environments',
    section: '11.1 – 11.9',
    topic: 'Staff Selection, Motivation Theories (Maslow, Herzberg, Expectancy, Oldham-Hackman), and Stress',
    pdfPage: null,
    keywords: ['managing people', 'motivation', 'taylor', 'maslow', 'hierarchy of needs', 'herzberg', 'two-factor', 'hygiene', 'motivators', 'vroom', 'expectancy theory', 'oldham-hackman', 'job characteristics', 'recruitment', 'stress'],
    content: `Managing people effectively is central to software project success because software engineering is an intellectual, team-intensive discipline. Staff selection follows a structured process: job specification, recruitment, screening, structured interviews/aptitude tests, and induction.

Key Motivation Theories covered in Hughes, Cotterell & Mall:
1. Taylorist Model (Scientific Management): Assumes workers are motivated primarily by financial reward (piece-rate pay), which works poorly for creative, team-based software tasks.
2. Maslow's Hierarchy of Needs: Five levels from bottom to top—Physiological, Safety/Security, Social/Belonging, Esteem, and Self-Actualization. Lower-level needs must generally be satisfied before higher-level needs motivate behavior.
3. Herzberg's Two-Factor Theory: Distinguishes between Hygiene Factors (salary, working conditions, company policy, job security—their absence causes dissatisfaction, but their presence does not actively motivate) and Motivators (achievement, recognition, challenging work, responsibility, personal growth—which actively drive higher job satisfaction and performance).
4. Vroom's Expectancy Theory: Motivation = Expectancy (belief that effort leads to performance) * Instrumentality (belief that performance leads to reward) * Valence (value the individual places on that reward).
5. Oldham-Hackman Job Characteristics Model: Identifies five core job dimensions that drive intrinsic motivation—Skill Variety, Task Identity, Task Significance, Autonomy, and Feedback—enhanced through job enlargement and job enrichment.`,
  },
  {
    id: 'spm-ch12-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 12: Working in Teams',
    section: '12.1 – 12.10',
    topic: 'Tuckman Stages, Belbin Roles, Team Structures, Communication, and Leadership',
    pdfPage: null,
    keywords: ['teams', 'tuckman', 'forming', 'storming', 'norming', 'performing', 'adjourning', 'belbin', 'chief programmer', 'egoless programming', 'dispersed teams', 'virtual teams', 'leadership', 'communication', 'decision making'],
    content: `Software teams evolve through five developmental stages identified by Bruce Tuckman:
1. Forming: Team members meet, learn goals, and behave cautiously while establishing ground rules.
2. Storming: Conflicts emerge over roles, methods, and leadership as individual working styles clash.
3. Norming: Shared norms, trust, and cooperative working practices settle into place.
4. Performing: The team operates smoothly with high autonomy and productivity toward project goals.
5. Adjourning: The team disbands upon project completion.

Meredith Belbin identified balanced team roles necessary for effective groups: Coordinator (Chair), Plant (creative idea generator), Monitor-Evaluator (critical analyst), Shaper (task driver), Team Worker (harmonizer), Resource Investigator (external networker), Completer-Finisher (detail/deadline guardian), Implementer (practical organizer), and Specialist.

Team Organization Structures:
- Chief Programmer Team: A highly skilled senior architect/programmer leads technical design supported by a co-pilot, program librarian, and specialists; fast decisions but vulnerable to single-point bottlenecks.
- Democratic / Egoless Programming Team (Weinberg): Code belongs to the whole team rather than individuals, encouraging peer review, shared ownership, and constructive criticism without personal defensiveness.
- Hierarchical / Departmental vs. Cross-Functional Project Teams and Dispersed/Virtual Teams (which require deliberate communication genres, shared tools, and cultural/timezone coordination).

Leadership styles balance task-orientation versus people-orientation and directive versus supportive approaches depending on team maturity and task clarity.`,
  },
  {
    id: 'spm-ch13-s1',
    documentId: CORE_TEXTBOOK_IDS.SPM,
    textbook: SPM_TITLE,
    authors: SPM_AUTHORS,
    chapter: 'Chapter 13: Software Quality',
    section: '13.1 – 13.10',
    topic: 'Quality Models (McCall, ISO 9126), ISO 9001, CMMI Levels, Six Sigma, and Quality Plans',
    pdfPage: null,
    keywords: ['software quality', 'mccall', 'iso 9126', 'iso 9001', 'cmmi', 'cmm', 'capability maturity model', 'initial', 'managed', 'defined', 'quantitatively managed', 'optimizing', 'six sigma', 'inspections', 'walkthroughs', 'quality plan'],
    content: `Software quality encompasses conformance to explicit functional requirements, compliance with documented development standards, and satisfaction of implicit user expectations.

Quality Models:
- McCall's Quality Model organizes 11 quality factors into three perspectives: Product Operation (Correctness, Reliability, Efficiency, Integrity, Usability), Product Revision (Maintainability, Flexibility, Testability), and Product Transition (Portability, Reusability, Interoperability).
- ISO 9126 (succeeded by ISO/IEC 25010) defines six core quality characteristics: Functionality, Reliability, Usability, Efficiency, Maintainability, and Portability.

Process Capability & Standards:
- ISO 9001: International standard for quality management systems focusing on documented processes, consistency, auditability, and continual improvement ("say what you do, do what you say, prove it").
- Capability Maturity Model Integration (CMMI): Evaluates organizational software process maturity across five levels:
  * Level 1 – Initial: Processes are ad hoc, chaotic, and reliant on individual heroics.
  * Level 2 – Managed (Repeatable): Basic project management tracks cost, schedule, and requirements; successes can be repeated on similar projects.
  * Level 3 – Defined: Standardized, documented software engineering and management processes are tailored across the entire organization.
  * Level 4 – Quantitatively Managed: Quantitative quality and process performance metrics are collected and statistically controlled.
  * Level 5 – Optimizing: Continuous process improvement driven by quantitative feedback, defect prevention, and innovative technologies.
- Six Sigma: Statistical quality methodology targeting <= 3.4 defects per million opportunities via DMAIC (Define, Measure, Analyze, Improve, Control).
- Quality enhancement techniques include Fagan inspections, peer walkthroughs, structured testing, and a formal Software Quality Plan specifying standards, review gates, and exit criteria.`,
  },

  // =========================================================================
  // BOOK 2: SOFTWARE ENGINEERING: A PRACTITIONER'S APPROACH — ROGER S. PRESSMAN
  // =========================================================================
  {
    id: 'se-ch1-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 1: Software and Software Engineering',
    section: '1.1 – 1.5',
    topic: 'Nature of Software, Layered Technology, Generic Process Framework, Umbrella Activities, and Software Myths',
    pdfPage: null,
    keywords: ['software engineering', 'layered technology', 'quality focus', 'process', 'methods', 'tools', 'framework activities', 'communication', 'planning', 'modeling', 'construction', 'deployment', 'umbrella activities', 'software myths', 'wear out', 'deterioration', 'legacy software', 'hooker'],
    content: `Software consists of instructions (computer programs), data structures, and descriptive documentation. Unlike hardware, software is developed or engineered rather than manufactured; it does not "wear out" physically, though it deteriorates over time due to defects introduced during repeated changes (creating a rising "actual failure rate" curve compared to hardware's bathtub curve).

Software Engineering is a Layered Technology consisting of four layers:
1. A Quality Focus (bedrock foundation of organizational commitment to quality).
2. Process (glue holding technology layers together; defines framework for timely, rational delivery).
3. Methods (technical "how-to"s for requirements analysis, design, coding, testing, and support).
4. Tools (automated or semi-automated support for the process and methods, such as CASE tools).

The Generic Software Process Framework consists of five core activities applicable to all software projects:
1. Communication: Collaborating with customers and stakeholders to gather objectives and requirements.
2. Planning: Creating a project "map" defining technical tasks, risks, resources, work products, and schedule.
3. Modeling: Creating analysis and design sketches/models to understand requirements and software architecture.
4. Construction: Code generation and testing to uncover errors in code.
5. Deployment: Delivering the software (or increment) to the customer for evaluation and feedback.

Umbrella Activities span the entire process: Software project tracking and control, Risk management, Software Quality Assurance (SQA), Technical reviews, Measurement, Software Configuration Management (SCM), Reusability management, and Work product preparation and production.

Pressman highlights common Software Myths (Management, Customer, and Practitioner myths)—for example, the management myth that adding people to a late project catches up (false; Brooks's Law), the customer myth that a general statement of objectives is enough to start coding, and the practitioner myth that once a program works, the job is done (false; 60–80% of effort occurs after initial delivery).`,
  },
  {
    id: 'se-ch2-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 2: Process Models',
    section: '2.1 – 2.6',
    topic: 'Prescriptive Process Models, Evolutionary Models, Specialized Models, Unified Process, PSP & TSP',
    pdfPage: null,
    keywords: ['process models', 'prescriptive', 'waterfall', 'incremental', 'evolutionary', 'prototyping', 'spiral', 'concurrent', 'component-based', 'formal methods', 'unified process', 'rup', 'inception', 'elaboration', 'construction', 'transition', 'psp', 'tsp'],
    content: `Prescriptive Process Models prescribe a structured set of process elements (framework activities, actions, tasks, work products, QA, and change control):
1. Waterfall Model (Classic Life Cycle): Systematic, sequential approach from Communication -> Planning -> Modeling -> Construction -> Deployment. Weaknesses: real projects rarely follow strictly sequential flows, customers struggle to state all requirements upfront, and working software is unavailable until late.
2. Incremental Process Model: Combines linear flows with iterative philosophy. Delivers core functionality in the first increment and adds supplementary features in subsequent increments. Ideal when staffing is limited or early operational delivery is needed.
3. Evolutionary Process Models (iterative by nature, producing increasingly complete versions):
   - Prototyping: Quick plan -> Modeling quick design -> Construction of prototype -> Deployment, delivery & feedback. Helps clarify unclear requirements, though stakeholders may mistake a throwaway prototype for a production system.
   - Spiral Model (Boehm): Couples iterative nature of prototyping with controlled aspects of Waterfall, explicitly anchored around risk analysis at every evolutionary loop.
4. Concurrent Development Model: Models activities as a network of states (e.g., under development, awaiting changes, under review, baselined) allowing multiple engineering activities to occur concurrently.

Specialized Process Models include Component-Based Development (assembling pre-built COTS/reusable components), Formal Methods (mathematical specification and verification of critical systems), and Aspect-Oriented Software Development (AOSD).

The Unified Process (UP) is use-case driven, architecture-centric, iterative and incremental, organized into four phases: Inception, Elaboration, Construction, and Transition (followed by Production). Personal Software Process (PSP) and Team Software Process (TSP) emphasize individual and team discipline, measurement, planning, and defect tracking.`,
  },
  {
    id: 'se-ch3-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 3: Agile Development',
    section: '3.1 – 3.6',
    topic: 'Agility Principles, Extreme Programming (XP), Scrum, ASD, DSDM, Crystal, FDD, and Lean',
    pdfPage: null,
    keywords: ['agile', 'agility', 'manifesto', 'xp', 'extreme programming', 'user stories', 'pair programming', 'refactoring', 'tdd', 'scrum', 'sprint', 'backlog', 'daily scrum', 'scrum master', 'asd', 'fdd', 'crystal', 'lean'],
    content: `Agility in software engineering means rapid, adaptive response to changing business and technical conditions while maintaining high software quality and close customer collaboration. The Agile Manifesto values: Individuals and interactions over processes and tools; Working software over comprehensive documentation; Customer collaboration over contract negotiation; Responding to change over following a plan.

Key Agile Process Models covered by Pressman:
1. Extreme Programming (XP): Built on five values (Communication, Simplicity, Feedback, Courage, Respect) and four framework activities:
   - Planning: Customers write User Stories; team estimates cost/points and negotiates release plans.
   - Design: Follows KIS (Keep It Simple), uses CRC cards, Spike Solutions for risky technical problems, and continuous Refactoring.
   - Coding: Encourages Test-Driven Development (writing unit tests before code), Pair Programming (two developers at one workstation for continuous review), and Continuous Integration.
   - Testing: Automated unit tests executed daily plus customer-defined Acceptance Tests derived from user stories.
2. Scrum: Organizes work into fixed-duration timeboxes called Sprints (typically 2–4 weeks). Key artifacts and ceremonies include the Product Backlog (prioritized list of requirements), Sprint Backlog, Daily Scrum meetings (15-minute stand-ups answering: what did I do yesterday, what obstacles exist, what will I do today?), and Sprint Demos/Reviews.
3. Other Agile Frameworks: Adaptive Software Development (ASD — Speculate, Collaborate, Learn), Dynamic Systems Development Method (DSDM), Crystal family (scaling rigor to team size and criticality), Feature Driven Development (FDD — develop overall model, build feature list, plan/design/build by feature), Lean Software Development (eliminating waste), and Agile Modeling (AM).`,
  },
  {
    id: 'se-ch5-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 5: Understanding Requirements',
    section: '5.1 – 5.7',
    topic: 'Requirements Engineering Tasks, Elicitation, QFD, Use Cases, SRS, and Validation',
    pdfPage: null,
    keywords: ['requirements engineering', 'inception', 'elicitation', 'elaboration', 'negotiation', 'specification', 'validation', 'management', 'qfd', 'quality function deployment', 'normal', 'expected', 'exciting', 'use case', 'srs', 'functional', 'non-functional'],
    content: `Requirements Engineering provides the mechanism for understanding what the customer wants, analyzing need, assessing feasibility, negotiating a reasonable solution, specifying the solution unambiguously, validating the specification, and managing changes. Pressman defines seven distinct Requirements Engineering tasks:
1. Inception: Establishing basic understanding of the problem, stakeholders, and desired solution.
2. Elicitation: Drawing out requirements through interviews, collaborative workshops (FAST), Quality Function Deployment (QFD), and usage scenarios—overcoming problems of scope, understanding, and volatility.
3. Elaboration: Refining gathered information into an analysis model (scenarios, classes, data flow, behavior).
4. Negotiation: Reconciling conflicting stakeholder requirements through prioritization (e.g., Boehm's Win-Win approach).
5. Specification: Documenting requirements formally (such as a Software Requirements Specification — SRS — detailing functional requirements, non-functional quality attributes, external interfaces, and constraints).
6. Validation: Reviewing the specification to ensure requirements are unambiguous, consistent, complete, traceable, and testable.
7. Requirements Management: Controlling changes and maintaining traceability throughout the software lifecycle.

Quality Function Deployment (QFD) identifies three types of customer requirements:
- Normal Requirements: Explicitly stated objectives and goals; if present, customer is satisfied.
- Expected Requirements: Implicit requirements so fundamental that customers may not state them, yet their absence causes severe dissatisfaction (e.g., ease of installation, reliability).
- Exciting Requirements: Features beyond customer expectations that prove very satisfying when present.`,
  },
  {
    id: 'se-ch6-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 6 & Chapter 7: Requirements Modeling',
    section: '6.1 – 7.5',
    topic: 'Scenario-Based (Use Cases, Activity), Data Modeling (ERD), Class-Based (CRC), Flow-Oriented (DFD), and Behavioral Modeling',
    pdfPage: null,
    keywords: ['requirements modeling', 'analysis model', 'use case', 'actor', 'activity diagram', 'swimlane', 'erd', 'entity relationship', 'crc card', 'class diagram', 'dfd', 'data flow diagram', 'level 0', 'context diagram', 'state diagram', 'sequence diagram'],
    content: `The Requirements (Analysis) Model bridges system description and software design through four complementary views:
1. Scenario-Based Modeling: Captures how actors interact with the system via Use Cases (actors, preconditions, primary flow, alternate/exception flows), UML Activity Diagrams (procedural flow with branching/concurrency), and Swimlane Diagrams (assigning activities to specific actors/classes).
2. Data Modeling: Uses Entity-Relationship Diagrams (ERDs) to define Data Objects (entities), Attributes (properties and identifiers), and Relationships (cardinality and modality).
3. Class-Based Modeling: Identifies analysis classes (grammatical parse of nouns in problem statements), attributes, operations, associations, and responsibilities using Class-Responsibility-Collaborator (CRC) index cards.
4. Flow-Oriented Modeling: Represents how data transforms as it moves through the system using Data Flow Diagrams (DFDs)—starting from Level 0 (Context Diagram showing the entire system as a single bubble interacting with external entities) and refining into Level 1, Level 2, etc., while maintaining input/output conservation (balancing) across levels.
5. Behavioral Modeling: Depicts how software responds to external events using UML State Diagrams (states, transitions, events, actions) and Sequence Diagrams (time-ordered message passing between interacting objects).`,
  },
  {
    id: 'se-ch8-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 8: Design Concepts',
    section: '8.1 – 8.6',
    topic: 'Fundamental Software Design Concepts, Modularity, Abstraction, Information Hiding, and the Design Model',
    pdfPage: null,
    keywords: ['design concepts', 'abstraction', 'architecture', 'patterns', 'separation of concerns', 'modularity', 'information hiding', 'parnas', 'functional independence', 'cohesion', 'coupling', 'refinement', 'refactoring', 'design model'],
    content: `Software design translates the requirements model into a blueprint for constructing the software. Pressman emphasizes core Design Concepts that underpin high-quality software:
1. Abstraction: Focusing on essential characteristics at a high level while suppressing lower-level implementation detail (procedural abstraction and data abstraction).
2. Architecture: The overall structure of software components, their interactions, and the conceptual integrity of the system.
3. Patterns: Proven reusable design solutions to recurring problems within a specific context (e.g., GoF design patterns).
4. Separation of Concerns: Dividing a complex problem into smaller, distinct pieces that can be solved and maintained independently.
5. Modularity: Partitioning software into separately named, addressable components (modules). Pressman illustrates that total cost of software effort is minimized at an optimal region of modularity—too few large modules make each module hard to understand, while too many tiny modules inflate integration and interface overhead.
6. Information Hiding (David Parnas): Designing modules so internal design decisions, algorithms, and data structures are hidden behind clean interfaces, shielding the rest of the system from localized changes.
7. Functional Independence: Achieved by developing modules with single-minded function and low aversion to excessive interaction—measured via two qualitative criteria: High Cohesion and Low Coupling.
8. Refinement (Stepwise Refinement) and Refactoring (reorganizing internal code structure without altering external behavior).

The Design Model comprises four elements: Data/Class Design, Architectural Design, Interface Design, and Component-Level Design.`,
  },
  {
    id: 'se-ch9-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 9: Architectural Design',
    section: '9.1 – 9.7',
    topic: 'Architectural Styles, Transform vs. Transaction Mapping, and ATAM Evaluation',
    pdfPage: null,
    keywords: ['architectural design', 'architectural styles', 'data-centered', 'repository', 'data-flow', 'pipe and filter', 'call-and-return', 'object-oriented', 'layered', 'transform mapping', 'transaction mapping', 'atam'],
    content: `Software Architecture defines the structure of system components, their externally visible properties, and the relationships among them. Pressman categorizes five foundational Architectural Styles:
1. Data-Centered Architecture: A central data store (repository or blackboard) is accessed frequently by independent client components that update, add, delete, or query data. Promotes integrability and data sharing.
2. Data-Flow Architecture (Pipes and Filters): Input data flows through a series of independent computational transformations (filters) connected by pipes. Well-suited to batch processing and stream pipelines.
3. Call-and-Return Architecture: Achieves easily modifiable, scalable program structure through Main Program / Subprogram hierarchies or Remote Procedure Call (RPC) architectures.
4. Object-Oriented Architecture: System components encapsulate data and operations that manipulate that data, communicating via message passing.
5. Layered Architecture: Organizes layers concentrically—outer layer handles user interface, inner layer interfaces with OS/hardware, and intermediate layers provide application and utility services.

Structured Architectural Mapping transforms Data Flow Diagrams (DFDs) into architectural structure charts using:
- Transform Mapping: Used when information flow has distinct incoming flow, transform center, and outgoing flow paths.
- Transaction Mapping: Used when a single input item (transaction) triggers one of many alternative action paths via a transaction center / dispatch controller.

Architecture Trade-off Analysis Method (ATAM) evaluates alternative architectural designs iteratively by gathering stakeholder scenarios, eliciting quality attribute requirements, identifying architectural sensitivity points and trade-off points, and analyzing risks.`,
  },
  {
    id: 'se-ch10-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 10: Component-Level Design',
    section: '10.1 – 10.6',
    topic: 'Component Design Principles (OCP, LSP, DIP, ISP), Cohesion Types, and Coupling Types',
    pdfPage: null,
    keywords: ['component-level design', 'solid', 'ocp', 'open-closed', 'lsp', 'liskov', 'dip', 'dependency inversion', 'isp', 'interface segregation', 'cohesion', 'functional', 'sequential', 'communicational', 'procedural', 'temporal', 'logical', 'coincidental', 'coupling', 'content', 'common', 'control', 'stamp', 'data'],
    content: `Component-level design defines the internal data structures, algorithms, interface characteristics, and communication mechanisms for each software component.

Basic Class-Based Component Design Principles (Robert Martin, cited in Pressman):
- Open-Closed Principle (OCP): A module/component should be open for extension but closed for modification.
- Liskov Substitution Principle (LSP): Subclasses should be substitutable for their base classes without altering correctness.
- Dependency Inversion Principle (DIP): Depend on abstractions, not on concrete implementations.
- Interface Segregation Principle (ISP): Many client-specific interfaces are better than one general-purpose interface.
- Packaging Principles: Release Reuse Equivalency Principle (REP), Common Closure Principle (CCP), and Common Reuse Principle (CRP).

Cohesion measures how strongly related the responsibilities inside a single module are (aim for HIGH cohesion). From strongest (best) to weakest (worst):
1. Functional Cohesion (best): Every element contributes to a single, well-defined task.
2. Layer Cohesion (OO): Higher layer accesses services of lower layer, never vice versa.
3. Communicational Cohesion: Operations act on the same input/output data.
4. Sequential Cohesion: Output of one element serves as input to the next.
5. Procedural Cohesion: Elements are grouped because they execute in a specific control sequence.
6. Temporal Cohesion: Elements are grouped solely because they execute at the same time (e.g., initialization).
7. Logical Cohesion: Elements perform logically similar tasks selected via a control flag.
8. Coincidental Cohesion (worst): Unrelated elements grouped arbitrarily.

Coupling measures the degree of interdependence between modules (aim for LOW coupling). From tightest (worst) to loosest (best):
1. Content Coupling (worst): One module directly modifies or branches into the internal data/code of another.
2. Common Coupling: Modules share global data structures.
3. Control Coupling: One module passes control flags that dictate internal logic of another.
4. Stamp Coupling: Modules pass a composite data structure when only a subset of fields is needed.
5. Data Coupling (best among data-sharing): Modules communicate exclusively by passing simple, necessary scalar data parameters.
(In OO design, Pressman also notes External, Routine Call, Type Use, and Inclusion/Import coupling.)`,
  },
  {
    id: 'se-ch11-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 11: User Interface Design',
    section: '11.1 – 11.6',
    topic: 'Golden Rules of User Interface Design and Interface Analysis/Design Process',
    pdfPage: null,
    keywords: ['user interface', 'ui design', 'golden rules', 'mandel', 'user in control', 'memory load', 'consistent', 'consistency', 'interface analysis', 'usability'],
    content: `Theo Mandel's Three Golden Rules of User Interface Design (Pressman Chapter 11):
1. Place the User in Control: Define interaction modes that do not force unnecessary or undesired actions; provide flexible interaction; allow interaction to be interruptible and undoable; streamline interaction as skill levels advance; hide technical internals from casual users; design for direct interaction with objects on screen.
2. Reduce the User's Memory Load: Reduce demand on short-term memory; establish meaningful defaults; define intuitive shortcuts; base the visual layout on a real-world metaphor; disclose information progressively from high-level to detailed views.
3. Make the Interface Consistent: Allow the user to put the current task into a meaningful context; maintain consistency across a family of applications; if past interactive models have created user expectations, do not change them without compelling reason.

Interface Analysis and Design follows four iterative steps: (1) User, task, and environment analysis and modeling; (2) Interface design (mapping user scenarios into screen layouts, navigation, and feedback); (3) Interface construction / prototyping; and (4) Interface validation and usability evaluation. Key design issues include system response time, help facilities, clear non-judgmental error messages, command labeling, and accessibility.`,
  },
  {
    id: 'se-ch14-16-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapters 14–16: Quality Concepts, Review Techniques, and SQA',
    section: '14.1 – 16.7',
    topic: 'Cost of Quality, Formal Technical Reviews (FTR), SQA, Software Reliability (MTBF, Availability), and ISO 9000',
    pdfPage: null,
    keywords: ['quality concepts', 'garvin', 'cost of quality', 'prevention', 'appraisal', 'failure costs', 'ftr', 'formal technical review', 'defect amplification', 'sqa', 'software quality assurance', 'reliability', 'mtbf', 'mttf', 'mttr', 'availability', 'statistical sqa', 'iso 9000'],
    content: `Pressman defines software quality as an effective software process applied in a manner that creates a useful product providing measurable value for both producers and users.

Cost of Quality includes:
- Prevention Costs: Quality planning, formal technical reviews, test equipment, and training.
- Appraisal Costs: In-process and inter-process inspection, equipment calibration, and testing.
- Failure Costs: Internal failure costs (rework, repair, failure mode analysis before shipment) and External failure costs (complaint resolution, product return/replacement, helpline support, warranty work after release). Finding defects earlier is dramatically cheaper—illustrated by the Defect Amplification Model.

Formal Technical Reviews (FTR) are structured peer reviews (walkthroughs or inspections) with clear objectives: uncover errors in function, logic, or implementation; verify conformance to requirements and standards; achieve uniform software quality; and make projects more manageable. FTR guidelines include: review the product (not the producer), set an agenda and maintain it, limit debate, enunciate problem areas without trying to solve every problem during the meeting, take written notes, limit participants (3–5 people) and duration (<= 2 hours), and produce a review summary report (Accept, Reject, or Accept provisionally).

Software Quality Assurance (SQA) is an umbrella activity applied throughout the process, covering SQA planning, reviews, audits, standards compliance, measurement, and statistical SQA (categorizing defects via Pareto analysis).
Software Reliability metrics:
- Mean Time Between Failures: MTBF = MTTF (Mean Time to Failure) + MTTR (Mean Time to Repair)
- Software Availability: Availability = [MTTF / (MTTF + MTTR)] * 100%`,
  },
  {
    id: 'se-ch17-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 17: Software Testing Strategies',
    section: '17.1 – 17.9',
    topic: 'Verification vs. Validation, Unit, Integration, Regression, Smoke, Validation (Alpha/Beta), System Testing, and Debugging',
    pdfPage: null,
    keywords: ['testing strategy', 'verification', 'validation', 'unit testing', 'driver', 'stub', 'integration testing', 'top-down', 'bottom-up', 'sandwich', 'regression testing', 'smoke testing', 'alpha testing', 'beta testing', 'system testing', 'recovery', 'security', 'stress', 'performance', 'debugging'],
    content: `A Software Testing Strategy integrates test case design methods into a well-planned series of steps moving outward in a spiral: Unit Testing -> Integration Testing -> Validation Testing -> System Testing.

Verification vs. Validation (Barry Boehm):
- Verification: "Are we building the product right?" (Checking that software correctly implements a specific function/specification.)
- Validation: "Are we building the right product?" (Ensuring the built software satisfies actual customer requirements.)

Testing Levels:
1. Unit Testing: Verifies individual modules/components (interfaces, local data structures, boundary conditions, independent paths, error-handling paths). Uses Drivers (main programs passing test data to the module under test) and Stubs (dummy subprograms replacing subordinate modules called by the unit).
2. Integration Testing: Uncovers errors associated with interfacing when assembling tested units into the full architecture. Approaches include Non-incremental ("Big Bang" — discouraged) and Incremental strategies: Top-Down Integration (depth-first or breadth-first using stubs), Bottom-Up Integration (combining low-level clusters using drivers), and Sandwich/Hybrid Integration.
   - Regression Testing: Re-executing a subset of previously run tests after changes to ensure modifications have not introduced unintended side effects.
   - Smoke Testing: Daily build-and-test integration approach for time-critical projects to uncover "show-stopper" errors early.
3. Validation Testing: Verifies functional and behavioral conformance against the SRS via Acceptance Tests. Includes Alpha Testing (conducted at the developer's site by representative end-users in a controlled environment) and Beta Testing (conducted at customer sites in a live environment without the developer present).
4. System Testing: Exercises the full computer-based system including Recovery Testing (fault tolerance/restoration), Security Testing (penetration/access protection), Stress Testing (abnormal volume/frequency loads), Performance Testing (run-time throughput/latency), and Deployment/Configuration Testing.
5. Debugging: Occurs as a consequence of successful testing (when an error is found) using brute force, backtracking, and cause elimination strategies.`,
  },
  {
    id: 'se-ch18-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 18: Testing Conventional Applications',
    section: '18.1 – 18.7',
    topic: 'White-Box Testing (Basis Path, Cyclomatic Complexity, Control Structure) and Black-Box Testing (Equivalence Partitioning, BVA)',
    pdfPage: null,
    keywords: ['white-box', 'white box', 'glass-box', 'basis path', 'flow graph', 'cyclomatic complexity', 'mccabe', 'v(g)', 'control structure', 'condition testing', 'data flow', 'loop testing', 'black-box', 'black box', 'equivalence partitioning', 'boundary value analysis', 'bva', 'orthogonal array'],
    content: `Test case design approaches fall into two complementary categories:

1. White-Box (Glass-Box) Testing derives test cases from the internal procedural control structure of the code:
- Basis Path Testing (Tom McCabe): Guarantees every statement executes at least once and every branch decision is tested on both true and false sides. Uses a Flow Graph (nodes = statements, edges = control flow, regions = bounded + unbounded areas) to compute Cyclomatic Complexity V(G) in three equivalent ways:
  * V(G) = Number of Regions in the flow graph
  * V(G) = E - N + 2 (where E = number of edges, N = number of nodes)
  * V(G) = P + 1 (where P = number of predicate/decision nodes)
  V(G) gives the upper bound on the number of linearly independent paths (the basis set) required for full branch coverage.
- Control Structure Testing: Includes Condition Testing (testing logical/relational conditions), Data Flow Testing (selecting paths based on variable definitions and uses), and Loop Testing (simple loops, nested loops, concatenated loops, and unstructured loops).

2. Black-Box (Behavioral) Testing focuses strictly on functional requirements and input/output behavior without inspecting internal code:
- Equivalence Partitioning: Divides the input domain into valid and invalid equivalence classes so one representative value from each class reveals errors for the whole class, reducing redundant test cases.
- Boundary Value Analysis (BVA): Complements equivalence partitioning by selecting test values precisely at the edges (min, min+1, nominal, max-1, max, plus just outside min-1 and max+1), because a disproportionate number of errors occur at boundaries rather than the center of input ranges.
- Graph-Based Testing and Orthogonal Array Testing (for bounded domains with multiple independent input parameters).`,
  },
  {
    id: 'se-ch22-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 22: Software Configuration Management',
    section: '22.1 – 22.5',
    topic: 'SCM Baselines, SCIs, Version Control, Change Control, Audits, and Status Reporting',
    pdfPage: null,
    keywords: ['scm', 'software configuration management', 'baseline', 'sci', 'configuration item', 'version control', 'change control', 'ccb', 'configuration audit', 'status reporting', 'repository'],
    content: `Software Configuration Management (SCM) is an umbrella activity that systematically identifies, organizes, and controls changes to software artifacts throughout the entire lifecycle. Its outputs are managed as Software Configuration Items (SCIs)—including specifications, design models, source code, test suites, executable code, and user documentation.

A Baseline (IEEE definition) is a specification or product that has been formally reviewed and agreed upon, serves as the basis for further development, and can be changed only through formal change control procedures.

The Five Core SCM Process Tasks:
1. Identification: Uniquely naming and structuring all SCIs (basic objects and aggregate objects) and their relationships inside an SCM Repository.
2. Version Control: Combining procedures and tools to manage different versions/variants of configuration objects created during development (using check-in/check-out, branching, and delta storage).
3. Change Control: Balancing flexibility and stability—change request submission, technical/cost impact evaluation, Change Control Board (CCB) decision, engineering change order (ECO), check-out, modification, QA review, and check-in to establish a new baseline.
4. Configuration Audit: Ensures that a change has been properly implemented via Formal Technical Reviews and SCM Audits (verifying completeness, standards compliance, and traceability).
5. Status Reporting (Configuration Status Accounting): Answers "What happened?", "Who did it?", "When did it happen?", and "What else will be affected?" for all stakeholders.`,
  },
  {
    id: 'se-ch23-25-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapters 23 & 25: Product Metrics and Estimation for Software Projects',
    section: '23.1 – 25.7',
    topic: 'Size/Function Metrics, CK OO Metrics (WMC, DIT, NOC, CBO, RFC, LCOM), LOC/FP Estimation, and Make/Buy Decision',
    pdfPage: null,
    keywords: ['product metrics', 'ck metrics', 'chidamber', 'kemerer', 'wmc', 'dit', 'noc', 'cbo', 'rfc', 'lcom', 'halstead', 'loc', 'fp', 'estimation', 'make/buy', 'decision tree', 'cocomo'],
    content: `Product metrics provide quantitative insight into the quality of requirements, design, code, and test artifacts.

Chidamber and Kemerer (CK) Object-Oriented Design Metrics Suite (Pressman Chapter 23):
- WMC (Weighted Methods per Class): Sum of complexities of methods in a class; high WMC indicates greater effort to maintain and limits reuse.
- DIT (Depth of Inheritance Tree): Maximum length from a class node to the root of the inheritance tree; deeper trees increase design complexity and inherited behavior unpredictability.
- NOC (Number of Children): Number of immediate subclasses; high NOC indicates high reuse but increases testing risk if the parent class changes.
- CBO (Coupling Between Object Classes): Count of collaborations with other classes; should be kept low to promote modularity and reuse.
- RFC (Response for a Class): Number of methods that can execute in response to a message received by an object of that class; high RFC increases testing and debugging complexity.
- LCOM (Lack of Cohesion in Methods): Measures dissimilarity of methods within a class via shared instance attributes; high LCOM suggests the class should be split into smaller, more cohesive classes.

Pressman's Estimation for Software Projects (Chapter 25) covers Decomposition Techniques (LOC-based and FP-based estimation using expected value E = (S_opt + 4*S_m + S_pess) / 6), Process-Based Estimation (allocating effort per framework activity), Empirical Estimation Models (COCOMO II), and the Make/Buy Decision (evaluating build vs. reuse vs. buy vs. outsource using expected cost decision trees).`,
  },
  {
    id: 'se-ch29-s1',
    documentId: CORE_TEXTBOOK_IDS.SE,
    textbook: SE_TITLE,
    authors: SE_AUTHORS,
    chapter: 'Chapter 29: Software Maintenance and Reengineering',
    section: '29.1 – 29.5',
    topic: 'Types of Software Maintenance, Business Process Reengineering, and the Software Reengineering Process Model',
    pdfPage: null,
    keywords: ['maintenance', 'corrective', 'adaptive', 'perfective', 'preventive', 'reengineering', 'reverse engineering', 'forward engineering', 'restructuring', 'inventory analysis', 'legacy'],
    content: `Software Maintenance modifies a software product after delivery and typically consumes 60% or more of total lifecycle cost. Four categories of maintenance are recognized:
1. Corrective Maintenance: Diagnosing and fixing defects/bugs discovered after deployment.
2. Adaptive Maintenance: Modifying software to accommodate changes in its external environment (new OS, hardware, compilers, regulations, or database platforms).
3. Perfective Maintenance: Adding new user features, enhancing performance, or improving usability beyond original requirements.
4. Preventive Maintenance (Software Reengineering): Improving future maintainability and reliability proactively before defects occur.

Pressman's Software Reengineering Process Model is a cyclical six-activity model for modernizing legacy systems:
1. Inventory Analysis: Cataloging all active applications by business criticality, longevity, and maintainability to prioritize reengineering candidates.
2. Document Restructuring: Updating weak or missing documentation selectively for active components.
3. Reverse Engineering: Analyzing a program to extract higher-level design, architectural, and specification abstractions (data, processing, and user interface representations).
4. Code Restructuring: Analyzing source code and rewriting poorly structured logic ("spaghetti code") into clean, structured constructs without changing external behavior.
5. Data Restructuring: Re-architecting weak legacy data models, schemas, and file structures.
6. Forward Engineering: Rebuilding the modernized system using modern software engineering principles, incorporating new requirements and improved quality.`,
  },
];

export const CORE_DOCUMENTS: KnowledgeDocument[] = [
  {
    id: CORE_TEXTBOOK_IDS.SPM,
    title: SPM_TITLE,
    shortTitle: 'Software Project Management',
    authors: SPM_AUTHORS,
    edition: '5th Edition · Core Syllabus Corpus',
    sourceType: 'core-textbook',
    totalPages: null,
    chunkCount: CORE_CHUNKS.filter((c) => c.documentId === CORE_TEXTBOOK_IDS.SPM).length,
    chapterCount: 13,
    uploadedAt: 'Preloaded Syllabus',
    enabled: true,
    coverVariant: 'spm',
  },
  {
    id: CORE_TEXTBOOK_IDS.SE,
    title: SE_TITLE,
    shortTitle: 'Software Engineering',
    authors: SE_AUTHORS,
    edition: '7th/8th Edition · Core Syllabus Corpus',
    sourceType: 'core-textbook',
    totalPages: null,
    chunkCount: CORE_CHUNKS.filter((c) => c.documentId === CORE_TEXTBOOK_IDS.SE).length,
    chapterCount: 16,
    uploadedAt: 'Preloaded Syllabus',
    enabled: true,
    coverVariant: 'se',
  },
];

# NorthStar System Design Document

## Executive Summary

NorthStar is an AI-assisted personal finance application that provides intelligent budgeting and investment portfolio management. This document outlines the technical architecture, data models, APIs, and implementation strategy for the MVP demo version.

**Core Value Proposition:** Simplify personal finance through AI-driven insights, automated portfolio construction, and intelligent spending analysis.

---

## Table of Contents

1. [System Architecture](#1-system-architecture)
2. [Technology Stack](#2-technology-stack)
3. [Data Architecture](#3-data-architecture)
4. [Application Routes & User Flows](#4-application-routes--user-flows)
5. [Component Architecture](#5-component-architecture)
6. [API Design](#6-api-design)
7. [AI Integration](#7-ai-integration)
8. [State Management](#8-state-management)
9. [Security & Privacy](#9-security--privacy)
10. [Performance Optimization](#10-performance-optimization)
11. [Testing Strategy](#11-testing-strategy)
12. [Deployment Architecture](#12-deployment-architecture)
13. [Scalability Considerations](#13-scalability-considerations)

---

## 1. System Architecture

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Next.js (React + TypeScript)                  │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │  │
│  │  │ Components │  │   Context  │  │   Hooks    │     │  │
│  │  └────────────┘  └────────────┘  └────────────┘     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                      API Layer (Next.js)                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              API Routes (Node Runtime)                │  │
│  │  • Budget APIs    • Invest APIs    • AI APIs         │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                     Data & Services Layer                    │
│  ┌────────────────┐  ┌────────────────┐  ┌─────────────┐  │
│  │  Mock Store    │  │  Calculation   │  │  AI Provider│  │
│  │  (In-Memory)   │  │    Engine      │  │   (LLM API) │  │
│  └────────────────┘  └────────────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Architecture Principles

1. **Stateless MVP**: No database; all data is ephemeral and session-scoped
2. **Client-First Computation**: Financial calculations run on client for speed
3. **Server-Side AI**: All LLM calls happen server-side for security
4. **Progressive Enhancement**: Core features work without JavaScript
5. **Mobile-First Responsive**: Optimized for mobile and desktop

### 1.3 Data Flow

```
User Input → Client Validation → localStorage (session) 
                                         ↓
                              Server API (session-scoped)
                                         ↓
                              Mock Store + Calculations
                                         ↓
                              Response → React Query Cache
                                         ↓
                              UI Update → User Feedback
```

---

## 2. Technology Stack

### 2.1 Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 15.x | React framework with App Router |
| React | 19.x | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 3.x | Utility-first styling |
| shadcn/ui | Latest | Component library |
| Recharts | 2.x | Data visualization |
| React Query | 5.x | Server state management |
| Zod | 3.x | Schema validation |

### 2.2 Backend

| Technology | Purpose |
|------------|---------|
| Next.js API Routes | RESTful API endpoints |
| Node.js Runtime | Server execution environment |
| In-Memory Store | Session-scoped data storage |

### 2.3 AI Integration

| Provider | Purpose |
|----------|---------|
| OpenAI GPT-4 / Anthropic Claude | Budget insights, portfolio summaries, chatbot |

### 2.4 Deployment

| Service | Purpose |
|---------|---------|
| Vercel | Hosting, edge functions, analytics |
| Vercel Edge Config | Environment variables |

---

## 3. Data Architecture

### 3.1 Session Management

**Session Key Generation:**
```typescript
// Generated on first visit
const sessionKey = `ns:session:${crypto.randomUUID()}`;
localStorage.setItem('ns:sessionKey', sessionKey);
```

**Session Scope:**
- All data is tied to a session UUID
- No cross-session data access
- Session persists until localStorage is cleared

### 3.2 Data Models

#### 3.2.1 Profile
```typescript
interface Profile {
  age: number;                    // 16-100
  zipcode: string;                // For COL calculations
  monthlyIncome: number;          // Net monthly income (USD)
  incomeStability: 'low' | 'med' | 'high';
  dependents?: number;            // Optional
  hasDebt?: boolean;              // Optional
  createdAt: string;              // ISO timestamp
}
```

#### 3.2.2 Finance Suggestion
```typescript
interface FinanceSuggestion {
  suggestedInvestPct: number;     // 0-100
  suggestedBudgetPct: number;     // 0-100
  suggestedInvestAmount: number;  // USD
  suggestedBudgetAmount: number;  // USD
  rationale: string[];            // Explanation bullets
  computedAt: string;             // ISO timestamp
}
```

#### 3.2.3 Budget Snapshot
```typescript
interface BudgetSnapshot {
  period: string;                 // 'YYYY-MM'
  totalSpend: number;
  byCategory: CategorySpend[];
  cashflow: {
    inflow: DataPoint[];          // { date: string; amount: number }[]
    outflow: DataPoint[];
  };
  kpis: {
    fixedPct: number;
    variablePct: number;
    savingsDelta: number;
  };
}

interface CategorySpend {
  name: string;                   // 'Housing', 'Food', 'Transport', etc.
  amount: number;
  pctOfTotal: number;
  trend: number;                  // MoM change %
  transactions?: number;          // Count
}
```

#### 3.2.4 Subscriptions
```typescript
interface Subscription {
  id: string;
  name: string;
  category: string;
  monthly: number;                // USD
  nextBillDate: string;           // ISO date
  trend: number;                  // Change from previous billing
  status: 'active' | 'paused' | 'flagged';
  merchantLogo?: string;
}

interface SubscriptionsData {
  items: Subscription[];
  totalMonthly: number;
  momChange: number;
}
```

#### 3.2.5 Investment Models

**Risk Assessment:**
```typescript
interface RiskQuestionnaire {
  questions: RiskQuestion[];
}

interface RiskQuestion {
  id: string;
  text: string;
  type: 'likert' | 'choice' | 'numeric';
  options?: string[];
  weight: number;                 // For scoring
}

interface RiskAnswers {
  answers: { qid: string; value: string | number }[];
  riskScore: number;              // 0-100
  riskBand: 'Conservative' | 'Moderate' | 'Aggressive';
  computedAt: string;
}
```

**Portfolio:**
```typescript
interface PortfolioAllocation {
  symbol: string;                 // ETF ticker
  name: string;                   // Full name
  assetClass: 'equity' | 'bond' | 'cash' | 'alternative';
  weightPct: number;              // Target weight
  currentWeightPct?: number;      // Actual weight (if holdings exist)
  rationale: string;              // Why this asset
}

interface PortfolioOption {
  name: 'Conservative' | 'Moderate' | 'Aggressive';
  description: string;
  allocations: PortfolioAllocation[];
  expectedReturn: number;         // Annual %
  volatility: number;             // Annual %
  maxDrawdown: number;            // Historical worst %
}

interface Portfolio {
  id: string;
  userId: string;                 // Session key
  name: string;
  riskBand: string;
  allocations: PortfolioAllocation[];
  monthlyContribution: number;
  createdAt: string;
  lastRebalancedAt?: string;
}

interface PortfolioSummary {
  portfolio: Portfolio;
  totalValue: number;             // Paper trading value
  alerts: PortfolioAlert[];
  performance: {
    dayChange: number;
    monthChange: number;
    totalReturn: number;
  };
}

interface PortfolioAlert {
  type: 'rebalance' | 'contribution' | 'info';
  severity: 'low' | 'medium' | 'high';
  message: string;
  actionable: boolean;
}
```

#### 3.2.6 AI Insights
```typescript
interface Insight {
  id: string;
  type: 'budget' | 'invest';
  title: string;
  text: string;
  impactEstimate?: number;        // USD savings or return %
  confidence: 'low' | 'med' | 'high';
  actionRef?: string;             // Link to relevant UI section
  createdAt: string;
}
```

### 3.3 Mock Data Store Design

**Structure:**
```typescript
// lib/mockStore.ts
class MockStore {
  private sessions: Map<string, SessionData>;
  
  constructor() {
    this.sessions = new Map();
  }
  
  getSession(sessionKey: string): SessionData {
    if (!this.sessions.has(sessionKey)) {
      this.sessions.set(sessionKey, this.createDefaultSession());
    }
    return this.sessions.get(sessionKey)!;
  }
  
  updateSession(sessionKey: string, updates: Partial<SessionData>): void {
    const session = this.getSession(sessionKey);
    this.sessions.set(sessionKey, { ...session, ...updates });
  }
  
  resetSession(sessionKey: string): void {
    this.sessions.delete(sessionKey);
  }
  
  private createDefaultSession(): SessionData {
    return {
      profile: null,
      suggestion: null,
      budgetSnapshots: [],
      subscriptions: null,
      riskAnswers: null,
      portfolio: null,
      insights: [],
    };
  }
}

interface SessionData {
  profile: Profile | null;
  suggestion: FinanceSuggestion | null;
  budgetSnapshots: BudgetSnapshot[];
  subscriptions: SubscriptionsData | null;
  riskAnswers: RiskAnswers | null;
  portfolio: Portfolio | null;
  insights: Insight[];
}
```

**Fixtures Location:**
```
/fixtures
  /budget
    - categories.json
    - mock-transactions.json
    - subscriptions.json
  /invest
    - risk-questions.json
    - portfolio-templates.json
    - etf-universe.json
  /ai
    - prompt-templates.json
```

---

## 4. Application Routes & User Flows

### 4.1 Route Map

| Route | Purpose | Auth Required | Key Features |
|-------|---------|---------------|--------------|
| `/` | Landing page | No | Value props, CTA to onboard |
| `/onboard` | User questionnaire | No | Multi-step form, instant calculation |
| `/dashboard` | Overview | Session | Pie charts, KPIs, navigation |
| `/budgeting` | Spending analysis | Session | Charts, subscriptions, AI insights |
| `/investing` | Portfolio management | Session | Risk quiz, options, builder, copilot |
| `/settings` | Configuration | Session | Profile edit, reset demo |

### 4.2 User Journey Flows

#### 4.2.1 First-Time User Flow
```
Landing (/) 
  → Onboard (/onboard)
    → Step 1: Age input
    → Step 2: Location (ZIP)
    → Step 3: Income + stability
    → Results panel shows suggestion
  → Dashboard (/dashboard)
    → View spend/invest breakdown
    → Choose: Budgeting or Investing
```

#### 4.2.2 Budgeting Flow
```
Dashboard → Budgeting (/budgeting)
  → Tab: Overview
    → View category spend chart
    → View cashflow timeline
  → Tab: Subscriptions
    → Review recurring charges
    → Flag/optimize subscriptions
  → AI Insights Panel
    → Generate insights
    → Review recommendations
    → Apply actions
```

#### 4.2.3 Investing Flow
```
Dashboard → Investing (/investing)
  → Risk Questionnaire (first time)
    → 5-7 questions
    → Compute risk score → band
  → Portfolio Options
    → View 3 options (C/M/A)
    → Compare allocations
    → Select one
  → Portfolio Builder
    → Review/edit allocations
    → Set contribution amount
    → Confirm creation
  → Invest Dashboard
    → View allocation chart
    → See rebalance alerts
    → Access AI Copilot chat
```

### 4.3 Navigation Structure

```
Header
  ├─ Logo (→ Dashboard)
  ├─ Dashboard
  ├─ Budgeting
  ├─ Investing
  └─ Settings

Footer
  ├─ Disclaimer
  ├─ Privacy
  └─ Reset Demo
```

---

## 5. Component Architecture

### 5.1 Component Hierarchy

```
App Layout (/src/app/layout.tsx)
├─ AuthProvider (context)
├─ QueryClientProvider (React Query)
└─ Main Content
    ├─ Header
    │   ├─ Logo
    │   ├─ Navigation
    │   └─ UserMenu
    ├─ Page Content (dynamic)
    └─ Footer
```

### 5.2 Feature Components

#### 5.2.1 Onboarding Components
```
/src/components/onboard/
├─ OnboardWizard.tsx          # Main stepper container
├─ StepAge.tsx                # Age input with slider
├─ StepLocation.tsx           # ZIP/location picker
├─ StepIncome.tsx             # Income + stability inputs
├─ ResultsPanel.tsx           # Sticky suggestion display
└─ ProgressIndicator.tsx      # Step progress bar
```

**Key Props:**
```typescript
interface OnboardWizardProps {
  initialStep?: number;
  onComplete: (profile: Profile, suggestion: FinanceSuggestion) => void;
}

interface ResultsPanelProps {
  suggestion: FinanceSuggestion | null;
  loading: boolean;
}
```

#### 5.2.2 Dashboard Components
```
/src/components/dashboard/
├─ Dashboard.tsx              # Main layout
├─ KPICards.tsx              # Income, invest, budget tiles
├─ SpendPieChart.tsx         # Budget breakdown
├─ InvestPieChart.tsx        # Portfolio allocation
├─ NarrativeSummary.tsx      # AI-style text summaries
└─ QuickActions.tsx          # CTA buttons
```

#### 5.2.3 Budgeting Components
```
/src/components/budgeting/
├─ BudgetingLayout.tsx       # Main layout with tabs
├─ OverviewTab.tsx           # Charts + KPIs
├─ SubscriptionsTab.tsx      # Table + actions
├─ PaymentsTab.tsx           # Calendar view
├─ CategorySpendChart.tsx    # Bar/donut chart
├─ CashflowTimeline.tsx      # Line chart
├─ SubscriptionsTable.tsx    # Smart table
├─ InsightsPanel.tsx         # AI insights drawer
└─ FilterBar.tsx             # Date range, categories
```

**Key State:**
```typescript
interface BudgetingState {
  period: string;              // 'YYYY-MM'
  selectedCategories: string[];
  snapshot: BudgetSnapshot | null;
  subscriptions: SubscriptionsData | null;
  insights: Insight[];
  insightsPanelOpen: boolean;
}
```

#### 5.2.4 Investing Components
```
/src/components/investing/
├─ InvestingLayout.tsx       # Main container
├─ RiskQuestionnaire.tsx     # Quiz with scoring
├─ PortfolioOptions.tsx      # 3 cards (C/M/A)
├─ PortfolioBuilder.tsx      # Allocation table + editor
├─ InvestDashboard.tsx       # Post-creation view
├─ AllocationChart.tsx       # Donut chart
├─ RebalanceAlert.tsx        # Alert banner
├─ HoldingsTable.tsx         # Positions table
├─ InvestChat.tsx            # AI copilot
└─ ExplainTooltip.tsx        # Info tooltips
```

**Questionnaire Flow:**
```typescript
interface RiskQuestionnaireProps {
  onComplete: (answers: RiskAnswers) => void;
}

// Scoring logic
function computeRiskScore(answers: Answer[]): number {
  const weighted = answers.map((a, i) => 
    (a.value as number) * QUESTIONS[i].weight
  );
  return weighted.reduce((sum, val) => sum + val, 0);
}

function getRiskBand(score: number): RiskBand {
  if (score <= 35) return 'Conservative';
  if (score <= 70) return 'Moderate';
  return 'Aggressive';
}
```

#### 5.2.5 UI Components (Reusable)
```
/src/components/ui/
├─ Button.tsx                # Primary, secondary, ghost
├─ Input.tsx                 # Text, number inputs
├─ Select.tsx                # Dropdown
├─ Card.tsx                  # Container
├─ Tabs.tsx                  # Tab navigation
├─ Table.tsx                 # Data table
├─ Dialog.tsx                # Modal
├─ Tooltip.tsx               # Info tooltips
├─ Skeleton.tsx              # Loading state
├─ DateRangePicker.tsx       # Date selector
└─ ErrorBoundary.tsx         # Error handling
```

### 5.3 Component Patterns

**Composition:**
```typescript
// Example: Dashboard composition
<Dashboard>
  <DashboardHeader>
    <KPICards data={kpis} />
  </DashboardHeader>
  
  <DashboardGrid>
    <SpendPieChart data={budgetSnapshot} />
    <InvestPieChart data={portfolio} />
  </DashboardGrid>
  
  <NarrativeSummary>
    <BudgetSummary data={budgetSnapshot} />
    <InvestSummary data={portfolio} />
  </NarrativeSummary>
  
  <QuickActions>
    <Button href="/budgeting">Open Budgeting</Button>
    <Button href="/investing">Open Investing</Button>
  </QuickActions>
</Dashboard>
```

**Hooks Pattern:**
```typescript
// Custom hooks for data fetching
function useBudgetSummary(period: string) {
  return useQuery({
    queryKey: ['budget', 'summary', period],
    queryFn: () => api.budget.getSummary(period),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

function usePortfolio() {
  return useQuery({
    queryKey: ['invest', 'portfolio'],
    queryFn: () => api.invest.getPortfolio(),
  });
}
```

---

## 6. API Design

### 6.1 API Conventions

**Base URL:** `/api/v1` (versioned for future compatibility)

**Headers:**
```
x-ns-session: <uuid>          # Required for all authenticated endpoints
x-ns-prompts-version: v1      # For AI endpoints
Content-Type: application/json
```

**Response Envelope:**
```typescript
// Success
{
  data: T,
  meta?: {
    timestamp: string,
    version: string
  }
}

// Error
{
  error: {
    code: string,
    message: string,
    details?: any
  }
}
```

**Rate Limiting:**
- 60 requests/minute per session
- 429 response with `Retry-After` header

### 6.2 Session & Profile APIs

#### POST /api/v1/session/init
Initialize a new session.

**Request:**
```json
{
  "deviceId": "optional-device-fingerprint"
}
```

**Response:**
```json
{
  "data": {
    "sessionKey": "ns:session:uuid",
    "expiresAt": "2025-10-13T12:00:00Z"
  }
}
```

#### POST /api/v1/session/profile
Save user profile from onboarding.

**Request:**
```json
{
  "age": 28,
  "zipcode": "94105",
  "monthlyIncome": 5500,
  "incomeStability": "high",
  "dependents": 0,
  "hasDebt": false
}
```

**Response:**
```json
{
  "data": {
    "profile": { /* Profile object */ },
    "suggestion": {
      "suggestedInvestPct": 25,
      "suggestedBudgetPct": 75,
      "suggestedInvestAmount": 1375,
      "suggestedBudgetAmount": 4125,
      "rationale": [
        "At 28, you have strong earning potential ahead",
        "High income stability supports 25% investment rate",
        "Cost of living in 94105 is above average"
      ]
    }
  }
}
```

#### GET /api/v1/session/profile
Retrieve current session profile.

**Response:**
```json
{
  "data": {
    "profile": { /* Profile object */ },
    "suggestion": { /* FinanceSuggestion */ }
  }
}
```

### 6.3 Budget APIs

#### GET /api/v1/budget/summary
Get budget snapshot for a period.

**Query Parameters:**
- `period` (required): `YYYY-MM`

**Response:**
```json
{
  "data": {
    "period": "2025-10",
    "totalSpend": 3845.50,
    "byCategory": [
      {
        "name": "Housing",
        "amount": 1800,
        "pctOfTotal": 46.8,
        "trend": 0,
        "transactions": 1
      },
      {
        "name": "Food & Dining",
        "amount": 650,
        "pctOfTotal": 16.9,
        "trend": 8.2,
        "transactions": 42
      }
    ],
    "cashflow": {
      "inflow": [
        { "date": "2025-10-01", "amount": 5500 }
      ],
      "outflow": [
        { "date": "2025-10-01", "amount": 1800 },
        { "date": "2025-10-05", "amount": 125.50 }
      ]
    },
    "kpis": {
      "fixedPct": 52.3,
      "variablePct": 47.7,
      "savingsDelta": 1654.50
    }
  }
}
```

#### GET /api/v1/budget/subscriptions
Get recurring subscriptions.

**Response:**
```json
{
  "data": {
    "items": [
      {
        "id": "sub_001",
        "name": "Netflix",
        "category": "Entertainment",
        "monthly": 15.99,
        "nextBillDate": "2025-11-05",
        "trend": 0,
        "status": "active"
      }
    ],
    "totalMonthly": 245.50,
    "momChange": 12.5
  }
}
```

#### POST /api/v1/budget/subscription/action
Perform action on a subscription.

**Request:**
```json
{
  "subscriptionId": "sub_001",
  "action": "pause" | "optimize" | "cancel"
}
```

**Response:**
```json
{
  "data": {
    "success": true,
    "message": "Subscription paused until 2025-12-05"
  }
}
```

### 6.4 Investment APIs

#### POST /api/v1/invest/risk-score
Compute risk score from questionnaire answers.

**Request:**
```json
{
  "answers": [
    { "qid": "q1", "value": 4 },
    { "qid": "q2", "value": "5-10 years" },
    { "qid": "q3", "value": 3 }
  ]
}
```

**Response:**
```json
{
  "data": {
    "riskScore": 58,
    "riskBand": "Moderate",
    "computedAt": "2025-10-12T10:30:00Z"
  }
}
```

#### POST /api/v1/invest/options
Get portfolio options based on risk band.

**Request:**
```json
{
  "riskBand": "Moderate",
  "monthlyContribution": 1375
}
```

**Response:**
```json
{
  "data": {
    "options": [
      {
        "name": "Conservative",
        "description": "Stable growth with lower volatility",
        "allocations": [
          {
            "symbol": "BND",
            "name": "Vanguard Total Bond Market ETF",
            "assetClass": "bond",
            "weightPct": 60,
            "rationale": "Provides stability and income"
          },
          {
            "symbol": "VTI",
            "name": "Vanguard Total Stock Market ETF",
            "assetClass": "equity",
            "weightPct": 30,
            "rationale": "Diversified US equity exposure"
          },
          {
            "symbol": "VXUS",
            "name": "Vanguard Total International Stock ETF",
            "assetClass": "equity",
            "weightPct": 10,
            "rationale": "International diversification"
          }
        ],
        "expectedReturn": 5.2,
        "volatility": 8.5,
        "maxDrawdown": -12.3
      },
      {
        "name": "Moderate",
        "description": "Balanced growth and stability",
        "allocations": [ /* ... */ ],
        "expectedReturn": 7.5,
        "volatility": 12.8,
        "maxDrawdown": -18.7
      },
      {
        "name": "Aggressive",
        "description": "Maximum growth potential",
        "allocations": [ /* ... */ ],
        "expectedReturn": 9.8,
        "volatility": 16.2,
        "maxDrawdown": -28.5
      }
    ]
  }
}
```

#### POST /api/v1/invest/portfolio
Create or update portfolio.

**Request:**
```json
{
  "name": "Moderate",
  "riskBand": "Moderate",
  "allocations": [
    { "symbol": "VTI", "weightPct": 50 },
    { "symbol": "VXUS", "weightPct": 20 },
    { "symbol": "BND", "weightPct": 25 },
    { "symbol": "CASH", "weightPct": 5 }
  ],
  "monthlyContribution": 1375
}
```

**Response:**
```json
{
  "data": {
    "portfolioId": "port_uuid",
    "created": true,
    "message": "Portfolio created successfully"
  }
}
```

#### GET /api/v1/invest/summary
Get portfolio summary and status.

**Response:**
```json
{
  "data": {
    "portfolio": {
      "id": "port_uuid",
      "name": "Moderate",
      "allocations": [ /* ... */ ],
      "monthlyContribution": 1375,
      "createdAt": "2025-10-12T10:00:00Z"
    },
    "totalValue": 15000,
    "alerts": [
      {
        "type": "rebalance",
        "severity": "medium",
        "message": "VTI is 4% overweight. Consider rebalancing.",
        "actionable": true
      }
    ],
    "performance": {
      "dayChange": 0.8,
      "monthChange": 3.2,
      "totalReturn": 8.5
    }
  }
}
```

### 6.5 AI APIs

#### POST /api/v1/ai/budget-insights
Generate AI-powered budget insights.

**Request:**
```json
{
  "period": "2025-10",
  "summary": {
    "totalSpend": 3845.50,
    "categoryTrends": [ /* aggregated data */ ]
  }
}
```

**Response:**
```json
{
  "data": {
    "insights": [
      {
        "id": "insight_001",
        "type": "budget",
        "title": "Subscription Optimization",
        "text": "Your subscriptions increased 18% month-over-month. Downgrading Netflix from Premium to Standard could save $12/month.",
        "impactEstimate": 144,
        "confidence": "high",
        "actionRef": "/budgeting?tab=subscriptions&highlight=sub_netflix"
      },
      {
        "id": "insight_002",
        "type": "budget",
        "title": "Dining Spike",
        "text": "Food & Dining spending is up 25% this month. Setting a $500 target could save $150.",
        "impactEstimate": 150,
        "confidence": "med",
        "actionRef": "/budgeting?category=food"
      }
    ],
    "generatedAt": "2025-10-12T11:00:00Z"
  }
}
```

#### POST /api/v1/ai/invest-summary
Generate portfolio summary.

**Request:**
```json
{
  "portfolioId": "port_uuid"
}
```

**Response:**
```json
{
  "data": {
    "summary": "Your Moderate portfolio is performing well, up 3.2% this month. VTI is slightly overweight at 54% (target: 50%). Consider rebalancing in your next contribution. International exposure (VXUS) provides good diversification against US market volatility.",
    "keyPoints": [
      "Portfolio is 4% overweight in US equities",
      "Bond allocation provides stability",
      "On track with monthly contributions"
    ],
    "generatedAt": "2025-10-12T11:05:00Z"
  }
}
```

#### POST /api/v1/ai/invest-chat
Interactive AI copilot chat.

**Request:**
```json
{
  "threadId": "thread_uuid",
  "message": "What if I switch to Aggressive?"
}
```

**Response:**
```json
{
  "data": {
    "threadId": "thread_uuid",
    "reply": "Switching to Aggressive would increase your equity allocation to 90% (up from 70%). This means:\n\n• Higher expected return: ~9.8% vs 7.5% annually\n• Higher volatility: 16% vs 13%\n• Larger potential drawdowns: -28% vs -19%\n\nGiven your 10+ year timeline, this is feasible, but you should be comfortable with larger short-term swings. Would you like me to show the specific allocation changes?",
    "suggestedActions": [
      "View Aggressive allocation details",
      "Simulate allocation change"
    ]
  }
}
```

---

## 7. AI Integration

### 7.1 AI Architecture

```
Client Request → API Route → AI Service → LLM Provider
                                ↓
                        Prompt Template
                                ↓
                        Response Parser
                                ↓
                        Structured Output
```

### 7.2 Prompt Engineering

#### 7.2.1 Budget Insights Prompt

**Template:**
```typescript
const BUDGET_INSIGHTS_PROMPT = `
You are a financial advisor analyzing spending patterns.

User Context:
- Monthly Income: ${{monthlyIncome}}
- Budget Target: ${{budgetAmount}}
- Period: {{period}}

Spending Data:
{{categoryBreakdown}}

Subscriptions:
{{subscriptions}}

Task: Generate 3-5 actionable insights to help reduce spending or optimize budget allocation.

Output Format (JSON):
[
  {
    "title": "Short insight title",
    "text": "2-3 sentence explanation with specific numbers",
    "impactEstimate": 100,
    "confidence": "high",
    "actionRef": "UI route or section"
  }
]

Rules:
- Be specific with dollar amounts
- Prioritize by impact (savings potential)
- Avoid generic advice
- Link to actionable UI elements
- Use confident but not prescriptive tone
`;
```

**Safety Constraints:**
- Max prompt size: 4,000 tokens
- Timeout: 15 seconds
- Fallback: Pre-generated generic insights
- No PII in prompts (aggregate only)

#### 7.2.2 Portfolio Summary Prompt

**Template:**
```typescript
const PORTFOLIO_SUMMARY_PROMPT = `
You are an investment advisor explaining portfolio status.

Portfolio:
- Name: {{portfolioName}}
- Risk Band: {{riskBand}}
- Target Allocation: {{targetAllocations}}
- Current Allocation: {{currentAllocations}}
- Monthly Contribution: ${{contribution}}

Performance:
- Month: {{monthReturn}}%
- Total: {{totalReturn}}%

Alerts:
{{alerts}}

Task: Write a 3-4 sentence summary highlighting performance, rebalancing needs, and next steps.

Tone: Educational, supportive, data-driven.

Constraints:
- No specific buy/sell recommendations
- No tax advice
- No legal advice
- Focus on education and portfolio mechanics
`;
```

#### 7.2.3 Chatbot System Prompt

```typescript
const CHATBOT_SYSTEM_PROMPT = `
You are NorthStar's investment copilot. You help users understand their portfolio and explore "what-if" scenarios.

Available Tools:
- readPortfolio(userId): Get current portfolio
- simulateAllocation(changes): Calculate impact of allocation changes
- explainAsset(symbol): Explain an ETF or asset class

Constraints:
- NEVER give specific buy/sell recommendations
- NEVER provide tax or legal advice
- ALWAYS encourage users to consult professionals for major decisions
- Focus on education and portfolio concepts

Tone: Friendly, clear, educational.

When simulating changes:
1. Show new allocation
2. Estimate impact on expected return and volatility
3. Explain trade-offs
4. Provide balanced perspective
`;
```

### 7.3 AI Service Implementation

```typescript
// /lib/ai/service.ts
import OpenAI from 'openai';
import { PromptTemplate } from './prompts';

export class AIService {
  private client: OpenAI;
  private cache: Map<string, any>;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
    this.cache = new Map();
  }

  async generateBudgetInsights(
    data: BudgetInsightData
  ): Promise<Insight[]> {
    const cacheKey = `budget:${data.period}:${hash(data)}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const prompt = PromptTemplate.budgetInsights(data);
    
    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 1000,
        response_format: { type: 'json_object' },
      });

      const insights = JSON.parse(
        response.choices[0].message.content
      );

      this.cache.set(cacheKey, insights);
      return insights;
      
    } catch (error) {
      console.error('AI generation failed:', error);
      return this.getFallbackInsights(data);
    }
  }

  async generatePortfolioSummary(
    portfolio: Portfolio
  ): Promise<string> {
    const prompt = PromptTemplate.portfolioSummary(portfolio);
    
    const response = await this.client.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.6,
      max_tokens: 500,
    });

    return response.choices[0].message.content;
  }

  async chatMessage(
    threadId: string,
    message: string,
    context: ChatContext
  ): Promise<ChatResponse> {
    // Implement chat with tool calling
    const messages = [
      { role: 'system', content: CHATBOT_SYSTEM_PROMPT },
      ...this.getThreadHistory(threadId),
      { role: 'user', content: message },
    ];

    const response = await this.client.chat.completions.create({
      model: 'gpt-4',
      messages,
      tools: this.getChatTools(),
      temperature: 0.7,
    });

    // Handle tool calls if any
    return this.processResponse(response, context);
  }

  private getFallbackInsights(data: BudgetInsightData): Insight[] {
    // Rule-based fallback insights
    return [
      {
        id: 'fallback_001',
        type: 'budget',
        title: 'Review Subscriptions',
        text: 'Check your recurring subscriptions for unused services.',
        confidence: 'med',
      },
    ];
  }
}
```

### 7.4 Rate Limiting & Costs

**Rate Limits:**
- Budget insights: 5 requests/hour per session
- Portfolio summary: 10 requests/hour per session
- Chat messages: 20 requests/hour per session

**Cost Optimization:**
- Cache results for 1 hour
- Use GPT-4-mini for chat (cheaper)
- Use GPT-4 for critical insights
- Fallback to rules when quota exceeded

---

## 8. State Management

### 8.1 Client State Architecture

```
┌─────────────────────────────────────────┐
│         React Query (Server State)       │
│  • API data caching                      │
│  • Automatic refetching                  │
│  • Optimistic updates                    │
└─────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────┐
│      Context API (Global UI State)       │
│  • Auth session                          │
│  • Theme preferences                     │
│  • Navigation state                      │
└─────────────────────────────────────────┘
                    ↕
┌─────────────────────────────────────────┐
│      localStorage (Persistent State)     │
│  • Session key                           │
│  • User preferences                      │
│  • Onboarding completion                 │
└─────────────────────────────────────────┘
```

### 8.2 React Query Setup

```typescript
// /lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,        // 5 minutes
      cacheTime: 10 * 60 * 1000,       // 10 minutes
      retry: 2,
      retryDelay: attemptIndex => 
        Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Query keys
export const queryKeys = {
  profile: ['session', 'profile'] as const,
  budgetSummary: (period: string) => 
    ['budget', 'summary', period] as const,
  subscriptions: ['budget', 'subscriptions'] as const,
  portfolio: ['invest', 'portfolio'] as const,
  portfolioSummary: ['invest', 'summary'] as const,
  insights: (type: string) => ['ai', 'insights', type] as const,
};
```

### 8.3 Context Providers

```typescript
// /context/AuthContext.tsx
interface AuthContextValue {
  sessionKey: string | null;
  isOnboarded: boolean;
  profile: Profile | null;
  resetDemo: () => void;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [sessionKey, setSessionKey] = useState<string | null>(null);
  
  useEffect(() => {
    let key = localStorage.getItem('ns:sessionKey');
    if (!key) {
      key = `ns:session:${crypto.randomUUID()}`;
      localStorage.setItem('ns:sessionKey', key);
    }
    setSessionKey(key);
  }, []);

  const resetDemo = () => {
    if (sessionKey) {
      localStorage.clear();
      window.location.href = '/';
    }
  };

  return (
    <AuthContext.Provider value={{ sessionKey, resetDemo, ... }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 8.4 Custom Hooks

```typescript
// /hooks/useBudget.ts
export function useBudgetSummary(period: string) {
  const { sessionKey } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.budgetSummary(period),
    queryFn: async () => {
      const res = await fetch(
        `/api/v1/budget/summary?period=${period}`,
        { headers: { 'x-ns-session': sessionKey! } }
      );
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
    enabled: !!sessionKey,
  });
}

export function useGenerateInsights() {
  const { sessionKey } = useAuth();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: BudgetInsightData) => {
      const res = await fetch('/api/v1/ai/budget-insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': sessionKey!,
        },
        body: JSON.stringify(data),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(queryKeys.insights('budget'));
    },
  });
}

// /hooks/useInvest.ts
export function usePortfolio() {
  const { sessionKey } = useAuth();
  
  return useQuery({
    queryKey: queryKeys.portfolio,
    queryFn: async () => {
      const res = await fetch('/api/v1/invest/summary', {
        headers: { 'x-ns-session': sessionKey! },
      });
      return res.json();
    },
    enabled: !!sessionKey,
  });
}

export function useCreatePortfolio() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (portfolio: PortfolioCreate) => {
      const res = await fetch('/api/v1/invest/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(portfolio),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(queryKeys.portfolio);
      queryClient.invalidateQueries(queryKeys.portfolioSummary);
    },
  });
}
```

---

## 9. Security & Privacy

### 9.1 Security Principles

1. **No Persistent Storage**: No user data stored in databases
2. **Session Isolation**: Each session is cryptographically isolated
3. **Server-Side AI**: All LLM calls happen server-side
4. **Aggregate-Only**: Never send raw PII to AI providers
5. **HTTPS Only**: Enforce TLS for all connections

### 9.2 Data Privacy

**Data Lifecycle:**
```
User Input → Client Validation → localStorage (encrypted)
                                       ↓
                              Server API (session-scoped)
                                       ↓
                              In-Memory Store (process-local)
                                       ↓
                              Response → Client
                                       ↓
                              Auto-expires (no persistence)
```

**What We Store:**
- ✅ Session key (UUID) in localStorage
- ✅ Profile data (age, ZIP, income) in memory
- ✅ User preferences (theme, settings) in localStorage
- ✅ Aggregated spending data (mock) in memory

**What We Don't Store:**
- ❌ Bank credentials
- ❌ SSN or tax IDs
- ❌ Real transaction data
- ❌ Credit card numbers
- ❌ PII in logs or AI prompts

### 9.3 API Security

**Rate Limiting:**
```typescript
// /middleware/rateLimit.ts
import { RateLimiter } from 'limiter';

const limiters = new Map<string, RateLimiter>();

export function checkRateLimit(sessionKey: string): boolean {
  if (!limiters.has(sessionKey)) {
    limiters.set(
      sessionKey,
      new RateLimiter({ tokensPerInterval: 60, interval: 'minute' })
    );
  }
  
  const limiter = limiters.get(sessionKey)!;
  return limiter.tryRemoveTokens(1);
}
```

**Input Validation:**
```typescript
// /lib/validation.ts
import { z } from 'zod';

export const ProfileSchema = z.object({
  age: z.number().int().min(16).max(100),
  zipcode: z.string().regex(/^\d{5}$/),
  monthlyIncome: z.number().positive().max(1000000),
  incomeStability: z.enum(['low', 'med', 'high']),
  dependents: z.number().int().min(0).max(20).optional(),
  hasDebt: z.boolean().optional(),
});

export const PortfolioCreateSchema = z.object({
  name: z.string().min(1).max(50),
  riskBand: z.enum(['Conservative', 'Moderate', 'Aggressive']),
  allocations: z.array(
    z.object({
      symbol: z.string(),
      weightPct: z.number().min(0).max(100),
    })
  ).refine(
    allocs => allocs.reduce((sum, a) => sum + a.weightPct, 0) === 100,
    { message: 'Allocations must sum to 100%' }
  ),
  monthlyContribution: z.number().positive(),
});
```

**Session Validation:**
```typescript
// /middleware/session.ts
export async function validateSession(
  req: NextRequest
): Promise<string | null> {
  const sessionKey = req.headers.get('x-ns-session');
  
  if (!sessionKey || !sessionKey.startsWith('ns:session:')) {
    return null;
  }
  
  // Validate UUID format
  const uuid = sessionKey.split(':')[2];
  if (!isValidUUID(uuid)) {
    return null;
  }
  
  return sessionKey;
}
```

### 9.4 Disclaimers & Legal

**Required Disclaimers:**

**Investment Disclaimer:**
> "NorthStar is an educational tool. This is not investment advice. All portfolio suggestions are for demonstration purposes only. Consult a licensed financial advisor before making investment decisions. Past performance does not guarantee future results."

**Budget Disclaimer:**
> "Budget insights are generated by AI and may not reflect your complete financial situation. Always verify recommendations with your own analysis."

**Privacy Notice:**
> "Your data is stored temporarily in your browser session and is not persisted to any database. When you close your session or reset the demo, all data is permanently deleted."

---

## 10. Performance Optimization

### 10.1 Frontend Performance

**Code Splitting:**
```typescript
// Dynamic imports for heavy components
const InvestingLayout = dynamic(
  () => import('@/components/investing/InvestingLayout'),
  { loading: () => <Skeleton />, ssr: false }
);

const BudgetingLayout = dynamic(
  () => import('@/components/budgeting/BudgetingLayout'),
  { loading: () => <Skeleton /> }
);
```

**Image Optimization:**
```typescript
// Use Next.js Image component
import Image from 'next/image';

<Image
  src="/assets/logo.svg"
  alt="NorthStar"
  width={120}
  height={40}
  priority={isAboveTheFold}
/>
```

**Chart Optimization:**
```typescript
// Lazy load Recharts
const PieChart = dynamic(
  () => import('recharts').then(mod => mod.PieChart),
  { ssr: false }
);

// Memoize chart data
const chartData = useMemo(
  () => transformToChartFormat(budgetSnapshot),
  [budgetSnapshot]
);
```

### 10.2 API Performance

**Response Caching:**
```typescript
// Edge caching for static data
export const runtime = 'edge';
export const revalidate = 300; // 5 minutes

// In-memory cache for expensive operations
const cache = new Map<string, { data: any; expires: number }>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && entry.expires > Date.now()) {
    return entry.data;
  }
  cache.delete(key);
  return null;
}
```

**Database-Free Speed:**
- All data in memory (no I/O latency)
- Calculations client-side (no server round-trip)
- Fixtures preloaded at server start

### 10.3 Metrics & Monitoring

**Core Web Vitals Targets:**
- LCP (Largest Contentful Paint): < 2.5s
- FID (First Input Delay): < 100ms
- CLS (Cumulative Layout Shift): < 0.1

**Monitoring:**
```typescript
// /lib/analytics.ts
export function reportWebVitals(metric: Metric) {
  // Send to Vercel Analytics
  if (metric.label === 'web-vital') {
    console.log(metric);
  }
  
  // Track custom events
  if (metric.name === 'FCP') {
    trackEvent('performance', {
      metric: 'FCP',
      value: metric.value,
      page: window.location.pathname,
    });
  }
}
```

---

## 11. Testing Strategy

### 11.1 Test Pyramid

```
         ┌─────────────┐
        │    E2E (5%)   │    ← User journeys
       ┌──────────────┐
      │ Integration(15%)│    ← API + components
     ┌────────────────┐
    │   Unit (80%)     │      ← Pure functions
   └──────────────────┘
```

### 11.2 Unit Tests

**Calculation Functions:**
```typescript
// /lib/__tests__/finance.test.ts
import { computeInvestmentSuggestion } from '../finance';

describe('computeInvestmentSuggestion', () => {
  it('suggests 25% for high-income stable earner', () => {
    const result = computeInvestmentSuggestion({
      age: 28,
      monthlyIncome: 5500,
      incomeStability: 'high',
      dependents: 0,
      hasDebt: false,
    });
    
    expect(result.suggestedInvestPct).toBe(25);
    expect(result.suggestedInvestAmount).toBe(1375);
  });

  it('reduces investment % for low stability', () => {
    const result = computeInvestmentSuggestion({
      age: 28,
      monthlyIncome: 5500,
      incomeStability: 'low',
      dependents: 0,
      hasDebt: false,
    });
    
    expect(result.suggestedInvestPct).toBeLessThan(25);
  });
});

// /lib/__tests__/investing.test.ts
import { computeRiskScore, getRiskBand } from '../investing';

describe('Risk scoring', () => {
  it('computes correct risk score', () => {
    const answers = [
      { qid: 'q1', value: 5 },
      { qid: 'q2', value: 4 },
      { qid: 'q3', value: 3 },
    ];
    
    const score = computeRiskScore(answers);
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('maps score to risk band correctly', () => {
    expect(getRiskBand(30)).toBe('Conservative');
    expect(getRiskBand(50)).toBe('Moderate');
    expect(getRiskBand(80)).toBe('Aggressive');
  });
});
```

### 11.3 Integration Tests

**API Route Tests:**
```typescript
// /app/api/v1/budget/__tests__/summary.test.ts
import { POST } from '../summary/route';
import { NextRequest } from 'next/server';

describe('/api/v1/budget/summary', () => {
  it('returns budget snapshot for valid session', async () => {
    const req = new NextRequest(
      'http://localhost:3000/api/v1/budget/summary?period=2025-10',
      {
        headers: { 'x-ns-session': 'ns:session:test-uuid' },
      }
    );
    
    const response = await POST(req);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.data.totalSpend).toBeGreaterThan(0);
    expect(data.data.byCategory).toBeInstanceOf(Array);
  });

  it('rejects invalid session key', async () => {
    const req = new NextRequest(
      'http://localhost:3000/api/v1/budget/summary',
      {
        headers: { 'x-ns-session': 'invalid' },
      }
    );
    
    const response = await POST(req);
    expect(response.status).toBe(401);
  });
});
```

**Component Integration Tests:**
```typescript
// /components/__tests__/Dashboard.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import Dashboard from '../dashboard/Dashboard';

describe('Dashboard', () => {
  it('renders KPIs and charts', async () => {
    render(
      <QueryClientProvider client={testQueryClient}>
        <Dashboard />
      </QueryClientProvider>
    );
    
    await waitFor(() => {
      expect(screen.getByText(/Monthly Income/i)).toBeInTheDocument();
      expect(screen.getByText(/Suggested Invest/i)).toBeInTheDocument();
    });
  });

  it('displays pie charts with data', async () => {
    const { container } = render(
      <QueryClientProvider client={testQueryClient}>
        <Dashboard />
      </QueryClientProvider>
    );
    
    await waitFor(() => {
      const charts = container.querySelectorAll('.recharts-wrapper');
      expect(charts.length).toBe(2); // Spend + Invest pies
    });
  });
});
```

### 11.4 E2E Tests

**Playwright Test Flows:**
```typescript
// /e2e/onboarding.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Onboarding flow', () => {
  test('completes onboarding and reaches dashboard', async ({ page }) => {
    await page.goto('/onboard');
    
    // Step 1: Age
    await page.fill('input[name="age"]', '28');
    await page.click('button:has-text("Next")');
    
    // Step 2: Location
    await page.fill('input[name="zipcode"]', '94105');
    await page.click('button:has-text("Next")');
    
    // Step 3: Income
    await page.fill('input[name="monthlyIncome"]', '5500');
    await page.selectOption('select[name="incomeStability"]', 'high');
    
    // Results panel should show suggestion
    await expect(page.locator('.results-panel')).toContainText('$1,375');
    
    // Continue to dashboard
    await page.click('button:has-text("Continue to Dashboard")');
    await expect(page).toHaveURL('/dashboard');
    
    // Verify dashboard loaded
    await expect(page.locator('h1')).toContainText('Dashboard');
  });
});

// /e2e/investing.spec.ts
test.describe('Investing flow', () => {
  test('creates portfolio from questionnaire', async ({ page }) => {
    // Setup: Complete onboarding first
    await setupOnboarding(page);
    
    await page.goto('/investing');
    
    // Fill questionnaire
    await page.click('input[value="4"]'); // Q1
    await page.click('input[value="5"]'); // Q2
    await page.click('button:has-text("Submit")');
    
    // View options
    await expect(page.locator('.portfolio-options')).toBeVisible();
    
    // Select Moderate
    await page.click('.portfolio-option:has-text("Moderate") button');
    
    // Confirm in builder
    await expect(page).toHaveURL(/\/investing\/build/);
    await page.click('button:has-text("Confirm & Create")');
    
    // Verify dashboard
    await expect(page.locator('.allocation-chart')).toBeVisible();
    await expect(page.locator('.holdings-table')).toBeVisible();
  });
});
```

### 11.5 Test Coverage Targets

- Unit tests: > 80% coverage
- Integration tests: All API routes
- E2E tests: Critical user paths
- Manual QA: Accessibility, mobile responsiveness

---

## 12. Deployment Architecture

### 12.1 Vercel Deployment

**Configuration:**
```json
// vercel.json
{
  "version": 2,
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["sfo1"],
  "env": {
    "OPENAI_API_KEY": "@openai-api-key",
    "ANTHROPIC_API_KEY": "@anthropic-api-key",
    "NEXT_PUBLIC_APP_ENV": "production"
  },
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ]
}
```

**Environment Variables:**
```bash
# Production
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_APP_URL=https://northstar.vercel.app
NEXT_PUBLIC_APP_ENV=production

# Development
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_ENV=development
```

### 12.2 CI/CD Pipeline

**GitHub Actions:**
```yaml
# .github/workflows/ci.yml
name: CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'
      
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npm run build
      
      - name: E2E tests
        run: npx playwright test
        
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### 12.3 Monitoring & Observability

**Vercel Analytics:**
- Page load metrics
- User session tracking
- Error reporting

**Custom Events:**
```typescript
// Track key user actions
trackEvent('onboarding_complete', { age, incomeRange });
trackEvent('portfolio_created', { riskBand, contribution });
trackEvent('insight_generated', { type, impactEstimate });
trackEvent('subscription_optimized', { savings });
```

**Error Tracking:**
```typescript
// /lib/errorTracking.ts
export function captureException(error: Error, context?: any) {
  console.error('Error:', error, context);
  
  // In production, send to error tracking service
  if (process.env.NODE_ENV === 'production') {
    // Sentry, Rollbar, etc.
  }
}
```

---

## 13. Scalability Considerations

### 13.1 Current MVP Constraints

1. **In-Memory Store**: Process-local, resets on redeploy
2. **No Database**: Not suitable for real user data
3. **Session-Scoped**: No cross-device sync
4. **Mock Data**: Predefined fixtures only

### 13.2 Future Scalability Path

**Phase 1: Add Persistence (Post-MVP)**
```
In-Memory Store → Redis (session cache)
                → PostgreSQL (user profiles)
                → S3 (document storage)
```

**Phase 2: Real Banking Integration**
```
Mock Transactions → Plaid API → Real transaction sync
Mock Portfolio → Broker API → Real paper trading
```

**Phase 3: Multi-Tenant Architecture**
```
Single Session → User Accounts → Team/Family Accounts
```

**Phase 4: Microservices (If Needed)**
```
Monolith → Budget Service + Invest Service + AI Service
```

### 13.3 Performance at Scale

**Projected Capacity (MVP):**
- Concurrent sessions: ~1,000 (limited by in-memory store)
- API requests: 60 req/min/session
- AI calls: Rate-limited by provider

**Scaling Strategy:**
1. Add Redis for session storage → 10K concurrent users
2. Add PostgreSQL for user data → 100K+ users
3. Cache AI responses → Reduce LLM costs 80%
4. CDN for static assets → Global low latency

---

## Appendix A: Calculation Reference

### A.1 Investment Suggestion Formula

```typescript
function computeInvestmentSuggestion(profile: Profile): FinanceSuggestion {
  let baseInvestPct = 0;
  
  // Age-based baseline
  if (profile.age < 30) baseInvestPct = 30;
  else if (profile.age < 40) baseInvestPct = 25;
  else if (profile.age < 50) baseInvestPct = 20;
  else baseInvestPct = 15;
  
  // Adjust for income stability
  if (profile.incomeStability === 'low') baseInvestPct -= 5;
  if (profile.incomeStability === 'high') baseInvestPct += 5;
  
  // Adjust for dependents
  if (profile.dependents && profile.dependents > 0) {
    baseInvestPct -= Math.min(profile.dependents * 2, 10);
  }
  
  // Adjust for debt
  if (profile.hasDebt) baseInvestPct -= 5;
  
  // Clamp to reasonable range
  baseInvestPct = Math.max(10, Math.min(40, baseInvestPct));
  
  const investAmount = Math.round(
    (profile.monthlyIncome * baseInvestPct) / 100 / 10
  ) * 10;
  
  const budgetAmount = profile.monthlyIncome - investAmount;
  
  return {
    suggestedInvestPct: baseInvestPct,
    suggestedBudgetPct: 100 - baseInvestPct,
    suggestedInvestAmount: investAmount,
    suggestedBudgetAmount: budgetAmount,
    rationale: generateRationale(profile, baseInvestPct),
  };
}
```

### A.2 Risk Scoring Formula

```typescript
interface RiskQuestion {
  id: string;
  weight: number;  // 0-1
}

function computeRiskScore(
  answers: { qid: string; value: number }[],
  questions: RiskQuestion[]
): number {
  let weightedSum = 0;
  let totalWeight = 0;
  
  answers.forEach(answer => {
    const question = questions.find(q => q.id === answer.qid);
    if (question) {
      weightedSum += answer.value * question.weight;
      totalWeight += question.weight;
    }
  });
  
  // Normalize to 0-100
  return Math.round((weightedSum / totalWeight) * 20); // Assuming 5-point Likert
}

function getRiskBand(score: number): RiskBand {
  if (score <= 35) return 'Conservative';
  if (score <= 70) return 'Moderate';
  return 'Aggressive';
}
```

---

## Appendix B: API Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `INVALID_SESSION` | Session key invalid or expired | 401 |
| `RATE_LIMIT_EXCEEDED` | Too many requests | 429 |
| `VALIDATION_ERROR` | Request body validation failed | 400 |
| `NOT_FOUND` | Resource not found | 404 |
| `AI_SERVICE_ERROR` | AI provider error | 503 |
| `INTERNAL_ERROR` | Unexpected server error | 500 |

---

## Appendix C: Fixture Data Examples

### Budget Snapshot Fixture
```json
{
  "period": "2025-10",
  "totalSpend": 3845.50,
  "byCategory": [
    {
      "name": "Housing",
      "amount": 1800,
      "pctOfTotal": 46.8,
      "trend": 0,
      "transactions": 1
    },
    {
      "name": "Food & Dining",
      "amount": 650,
      "pctOfTotal": 16.9,
      "trend": 8.2,
      "transactions": 42
    },
    {
      "name": "Transportation",
      "amount": 320,
      "pctOfTotal": 8.3,
      "trend": -5.1,
      "transactions": 18
    },
    {
      "name": "Subscriptions",
      "amount": 245.50,
      "pctOfTotal": 6.4,
      "trend": 18.3,
      "transactions": 12
    },
    {
      "name": "Shopping",
      "amount": 480,
      "pctOfTotal": 12.5,
      "trend": 12.0,
      "transactions": 25
    },
    {
      "name": "Utilities",
      "amount": 150,
      "pctOfTotal": 3.9,
      "trend": 2.1,
      "transactions": 3
    },
    {
      "name": "Healthcare",
      "amount": 200,
      "pctOfTotal": 5.2,
      "trend": 0,
      "transactions": 2
    }
  ],
  "cashflow": {
    "inflow": [
      { "date": "2025-10-01", "amount": 5500 }
    ],
    "outflow": [
      { "date": "2025-10-01", "amount": 1800 },
      { "date": "2025-10-05", "amount": 125.50 },
      { "date": "2025-10-08", "amount": 89.25 }
    ]
  },
  "kpis": {
    "fixedPct": 52.3,
    "variablePct": 47.7,
    "savingsDelta": 1654.50
  }
}
```

### Portfolio Template Fixture
```json
{
  "name": "Moderate",
  "description": "Balanced growth and stability for medium-term goals",
  "allocations": [
    {
      "symbol": "VTI",
      "name": "Vanguard Total Stock Market ETF",
      "assetClass": "equity",
      "weightPct": 50,
      "rationale": "Broad US market exposure with low fees"
    },
    {
      "symbol": "VXUS",
      "name": "Vanguard Total International Stock ETF",
      "assetClass": "equity",
      "weightPct": 20,
      "rationale": "International diversification reduces US-specific risk"
    },
    {
      "symbol": "BND",
      "name": "Vanguard Total Bond Market ETF",
      "assetClass": "bond",
      "weightPct": 25,
      "rationale": "Stability and income through investment-grade bonds"
    },
    {
      "symbol": "CASH",
      "name": "Cash & Money Market",
      "assetClass": "cash",
      "weightPct": 5,
      "rationale": "Liquidity buffer for rebalancing and emergencies"
    }
  ],
  "expectedReturn": 7.5,
  "volatility": 12.8,
  "maxDrawdown": -18.7
}
```

---

## Appendix D: Glossary

| Term | Definition |
|------|------------|
| **Risk Band** | Category of investor risk tolerance: Conservative, Moderate, or Aggressive |
| **Allocation** | Percentage distribution of portfolio across different assets |
| **Rebalancing** | Adjusting portfolio weights back to target allocations |
| **Drawdown** | Peak-to-trough decline in portfolio value |
| **COL (Cost of Living)** | Regional price index used to adjust suggestions |
| **MoM (Month-over-Month)** | Comparison metric between consecutive months |
| **Human Capital** | Future earning potential based on age and career stage |
| **Mock Store** | In-memory data store for demo purposes (non-persistent) |
| **Session Key** | UUID identifying a user's temporary session |
| **Fixture** | Predefined sample data for testing and demo |

---

## Document Version

**Version:** 1.0  
**Last Updated:** October 12, 2025  
**Authors:** NorthStar Engineering Team  
**Status:** MVP Specification

---

**End of System Design Document**


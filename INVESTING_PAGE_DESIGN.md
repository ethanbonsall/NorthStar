# NorthStar Investing Page - Comprehensive Design Document

## Executive Summary

This document provides a complete design specification for NorthStar's Investing page, detailing the user experience, technical implementation, and AI-powered portfolio management features.

**Purpose:** Enable users to build and manage diversified investment portfolios through an intelligent, educational, and user-friendly interface.

**Key Features:**
- Risk tolerance assessment questionnaire
- AI-generated portfolio recommendations
- Interactive portfolio builder
- Real-time portfolio dashboard
- AI copilot for investment questions

---

## Table of Contents

1. [Overview & Objectives](#1-overview--objectives)
2. [User Flows](#2-user-flows)
3. [Page Architecture](#3-page-architecture)
4. [Component Specifications](#4-component-specifications)
5. [Data Models](#5-data-models)
6. [API Integration](#6-api-integration)
7. [State Management](#7-state-management)
8. [UI/UX Design](#8-uiux-design)
9. [AI Integration](#9-ai-integration)
10. [Responsive Design](#10-responsive-design)
11. [Error Handling](#11-error-handling)
12. [Performance Optimization](#12-performance-optimization)
13. [Accessibility](#13-accessibility)
14. [Testing Strategy](#14-testing-strategy)

---

## 1. Overview & Objectives

### 1.1 Page Purpose

The Investing page serves as the primary interface for users to:
- Assess their investment risk tolerance
- Explore portfolio options tailored to their profile
- Build and customize investment portfolios
- Monitor portfolio performance and allocations
- Get AI-powered investment guidance

### 1.2 Success Metrics

- **Engagement:** 80%+ users who start questionnaire complete it
- **Conversion:** 60%+ users create a portfolio after viewing options
- **Education:** 40%+ users interact with AI copilot for questions
- **Satisfaction:** Users understand portfolio rationale and feel confident

### 1.3 User Goals

**Primary Goals:**
- Understand my investment risk tolerance
- Get personalized portfolio recommendations
- Create a diversified portfolio easily
- Monitor portfolio performance

**Secondary Goals:**
- Learn about different investment options
- Understand asset allocation strategies
- Explore "what-if" scenarios
- Adjust portfolio as goals change

---

## 2. User Flows

### 2.1 First-Time User Flow

```
Landing on /investing
    ↓
[No portfolio exists]
    ↓
Display: Welcome screen + Risk Questionnaire CTA
    ↓
User clicks "Get Started"
    ↓
STEP 1: Risk Questionnaire (5-7 questions)
    ↓
[Submit answers]
    ↓
Calculate risk score → Determine risk band
    ↓
STEP 2: Portfolio Options Display
    - Show 3 options (Conservative/Moderate/Aggressive)
    - Highlight recommended option based on risk band
    - Allow comparison
    ↓
User selects preferred option
    ↓
STEP 3: Portfolio Builder
    - Display selected allocations
    - Allow minor adjustments
    - Set monthly contribution amount
    - Review summary
    ↓
User confirms creation
    ↓
STEP 4: Portfolio Dashboard
    - Show allocation chart
    - Display holdings table
    - Show performance metrics
    - Access to AI Copilot
```

### 2.2 Returning User Flow

```
Landing on /investing
    ↓
[Portfolio exists]
    ↓
Portfolio Dashboard displays automatically
    ↓
User can:
    - View current allocations
    - See performance metrics
    - Check rebalance alerts
    - Chat with AI Copilot
    - Edit portfolio (retake quiz or adjust)
```

### 2.3 Portfolio Editing Flow

```
From Portfolio Dashboard
    ↓
User clicks "Edit Portfolio"
    ↓
Options presented:
    1. Retake risk questionnaire
    2. Switch to different risk band
    3. Adjust allocations manually
    ↓
User makes changes
    ↓
Show impact preview:
    - New allocation breakdown
    - Expected return change
    - Risk/volatility change
    ↓
User confirms changes
    ↓
Portfolio updated
    ↓
Show confirmation + new dashboard
```

### 2.4 AI Copilot Interaction Flow

```
User opens chat panel
    ↓
AI greeting + context awareness
    ↓
User asks question (examples):
    - "What if I switch to Aggressive?"
    - "Why do you recommend bonds?"
    - "Should I rebalance now?"
    ↓
AI processes with portfolio context
    ↓
AI responds with:
    - Clear explanation
    - Relevant data/numbers
    - Educational content
    - Suggested actions (optional)
    ↓
User can:
    - Ask follow-up questions
    - Execute suggested actions
    - Simulate scenarios
```

---

## 3. Page Architecture

### 3.1 Route Structure

```
/investing                          # Main investing page
  ├─ [first-time]                  # Risk questionnaire view
  ├─ [options]                     # Portfolio options comparison
  ├─ [builder]                     # Portfolio builder/editor
  └─ [dashboard]                   # Portfolio dashboard (default for existing users)
```

### 3.2 Component Hierarchy

```
InvestingPage (app/investing/page.tsx)
│
├─ InvestingLayout (components/investing/InvestingLayout.tsx)
│   │
│   ├─ Header
│   │   ├─ PageTitle
│   │   ├─ ProgressIndicator (if in creation flow)
│   │   └─ HelpTooltip
│   │
│   ├─ MainContent (conditional rendering based on state)
│   │   │
│   │   ├─ RiskQuestionnaire (Step 1)
│   │   │   ├─ QuestionCard (x5-7)
│   │   │   ├─ ProgressBar
│   │   │   └─ NavigationButtons
│   │   │
│   │   ├─ PortfolioOptions (Step 2)
│   │   │   ├─ OptionsHeader
│   │   │   ├─ PortfolioOptionCard (x3)
│   │   │   │   ├─ AllocationChart
│   │   │   │   ├─ MetricsDisplay
│   │   │   │   └─ SelectButton
│   │   │   └─ ComparisonTable
│   │   │
│   │   ├─ PortfolioBuilder (Step 3)
│   │   │   ├─ AllocationEditor
│   │   │   │   ├─ AllocationChart
│   │   │   │   └─ AllocationSliders
│   │   │   ├─ ContributionInput
│   │   │   ├─ ImpactPreview
│   │   │   └─ ConfirmationButton
│   │   │
│   │   └─ InvestDashboard (Step 4 / Existing users)
│   │       ├─ OverviewSection
│   │       │   ├─ PerformanceKPIs
│   │       │   ├─ AllocationPieChart
│   │       │   └─ RebalanceAlerts
│   │       ├─ HoldingsTable
│   │       │   ├─ AssetRows
│   │       │   └─ TotalRow
│   │       └─ ActionsPanel
│   │           ├─ RebalanceButton
│   │           ├─ EditButton
│   │           └─ ExportButton
│   │
│   └─ SidePanel
│       ├─ InvestChat (AI Copilot)
│       │   ├─ ChatHeader
│       │   ├─ MessageList
│       │   ├─ ChatInput
│       │   └─ SuggestedQuestions
│       └─ EducationalResources
│           ├─ GlossaryLinks
│           └─ ArticleRecommendations
```

### 3.3 State Machine

```typescript
type InvestingPageState = 
  | 'loading'
  | 'questionnaire'
  | 'options'
  | 'builder'
  | 'dashboard'
  | 'editing'
  | 'error';

interface InvestingContext {
  state: InvestingPageState;
  riskAnswers: RiskAnswers | null;
  selectedOption: PortfolioOption | null;
  portfolio: Portfolio | null;
  isLoading: boolean;
  error: Error | null;
}
```

---

## 4. Component Specifications

### 4.1 RiskQuestionnaire Component

**Purpose:** Assess user's investment risk tolerance through targeted questions.

**Props:**
```typescript
interface RiskQuestionnaireProps {
  onComplete: (answers: RiskAnswers) => void;
  initialAnswers?: RiskAnswers;
  onBack?: () => void;
}
```

**Questions Structure:**
```typescript
const RISK_QUESTIONS: RiskQuestion[] = [
  {
    id: 'q1',
    text: 'What is your primary investment timeline?',
    type: 'choice',
    options: [
      { value: 1, label: 'Less than 3 years' },
      { value: 2, label: '3-5 years' },
      { value: 3, label: '5-10 years' },
      { value: 4, label: '10-20 years' },
      { value: 5, label: 'More than 20 years' }
    ],
    weight: 0.25,
    explanation: 'Longer timelines allow for more aggressive growth strategies.'
  },
  {
    id: 'q2',
    text: 'How would you react if your portfolio dropped 20% in value?',
    type: 'choice',
    options: [
      { value: 1, label: 'Sell everything immediately' },
      { value: 2, label: 'Sell some investments' },
      { value: 3, label: 'Hold steady' },
      { value: 4, label: 'Buy more at lower prices' },
      { value: 5, label: 'Significantly increase investments' }
    ],
    weight: 0.30,
    explanation: 'Your emotional response to losses indicates risk tolerance.'
  },
  {
    id: 'q3',
    text: 'What percentage of your monthly income can you invest?',
    type: 'choice',
    options: [
      { value: 1, label: 'Less than 5%' },
      { value: 2, label: '5-10%' },
      { value: 3, label: '10-20%' },
      { value: 4, label: '20-30%' },
      { value: 5, label: 'More than 30%' }
    ],
    weight: 0.15,
    explanation: 'Higher contribution capacity allows for diversified risk strategies.'
  },
  {
    id: 'q4',
    text: 'How would you describe your investment knowledge?',
    type: 'choice',
    options: [
      { value: 1, label: 'Beginner - Very limited' },
      { value: 2, label: 'Basic - Some understanding' },
      { value: 3, label: 'Intermediate - Good understanding' },
      { value: 4, label: 'Advanced - Strong knowledge' },
      { value: 5, label: 'Expert - Professional level' }
    ],
    weight: 0.10,
    explanation: 'Experience level affects comfort with complex strategies.'
  },
  {
    id: 'q5',
    text: 'What is your primary investment goal?',
    type: 'choice',
    options: [
      { value: 1, label: 'Capital preservation' },
      { value: 2, label: 'Stable income generation' },
      { value: 3, label: 'Balanced growth and income' },
      { value: 4, label: 'Long-term growth' },
      { value: 5, label: 'Maximum growth potential' }
    ],
    weight: 0.20,
    explanation: 'Your goals determine appropriate risk levels.'
  }
];
```

**UI Design:**
- One question per screen for focus
- Progress indicator at top
- Clear, large option buttons
- Tooltip with explanation for each question
- "Back" and "Next" navigation
- Final "Submit" shows loading state

**Calculation Logic:**
```typescript
function computeRiskScore(answers: Answer[]): number {
  const weightedSum = answers.reduce((sum, answer, index) => {
    const question = RISK_QUESTIONS[index];
    return sum + (answer.value * question.weight);
  }, 0);
  
  // Normalize to 0-100 scale
  const maxPossible = RISK_QUESTIONS.reduce((sum, q) => sum + (5 * q.weight), 0);
  return Math.round((weightedSum / maxPossible) * 100);
}

function getRiskBand(score: number): RiskBand {
  if (score <= 35) return 'Conservative';
  if (score <= 70) return 'Moderate';
  return 'Aggressive';
}
```

---

### 4.2 PortfolioOptions Component

**Purpose:** Display three portfolio options for user comparison and selection.

**Props:**
```typescript
interface PortfolioOptionsProps {
  riskBand: RiskBand;
  monthlyContribution: number;
  onSelect: (option: PortfolioOption) => void;
  onRetakeQuiz: () => void;
}
```

**Portfolio Templates:**

**Conservative Portfolio:**
```typescript
{
  name: 'Conservative',
  description: 'Stable growth with lower volatility, ideal for near-term goals',
  riskLevel: 'Low',
  allocations: [
    {
      symbol: 'BND',
      name: 'Vanguard Total Bond Market ETF',
      assetClass: 'bond',
      weightPct: 60,
      rationale: 'Provides stability and predictable income'
    },
    {
      symbol: 'VTI',
      name: 'Vanguard Total Stock Market ETF',
      assetClass: 'equity',
      weightPct: 30,
      rationale: 'Diversified US equity exposure for growth'
    },
    {
      symbol: 'VXUS',
      name: 'Vanguard Total International Stock ETF',
      assetClass: 'equity',
      weightPct: 5,
      rationale: 'International diversification'
    },
    {
      symbol: 'CASH',
      name: 'Cash & Money Market',
      assetClass: 'cash',
      weightPct: 5,
      rationale: 'Liquidity for rebalancing'
    }
  ],
  expectedReturn: 5.2,
  volatility: 8.5,
  maxDrawdown: -12.3,
  timeHorizon: '1-5 years',
  bestFor: ['Preserving capital', 'Near-term goals', 'Low risk tolerance']
}
```

**Moderate Portfolio:**
```typescript
{
  name: 'Moderate',
  description: 'Balanced growth and stability for medium-term goals',
  riskLevel: 'Medium',
  allocations: [
    {
      symbol: 'VTI',
      name: 'Vanguard Total Stock Market ETF',
      assetClass: 'equity',
      weightPct: 50,
      rationale: 'Core US market exposure'
    },
    {
      symbol: 'VXUS',
      name: 'Vanguard Total International Stock ETF',
      assetClass: 'equity',
      weightPct: 20,
      rationale: 'Global diversification'
    },
    {
      symbol: 'BND',
      name: 'Vanguard Total Bond Market ETF',
      assetClass: 'bond',
      weightPct: 25,
      rationale: 'Stability and income'
    },
    {
      symbol: 'CASH',
      name: 'Cash & Money Market',
      assetClass: 'cash',
      weightPct: 5,
      rationale: 'Liquidity buffer'
    }
  ],
  expectedReturn: 7.5,
  volatility: 12.8,
  maxDrawdown: -18.7,
  timeHorizon: '5-10 years',
  bestFor: ['Balanced approach', 'Retirement planning', 'Medium risk tolerance']
}
```

**Aggressive Portfolio:**
```typescript
{
  name: 'Aggressive',
  description: 'Maximum growth potential for long-term wealth building',
  riskLevel: 'High',
  allocations: [
    {
      symbol: 'VTI',
      name: 'Vanguard Total Stock Market ETF',
      assetClass: 'equity',
      weightPct: 60,
      rationale: 'Strong US equity exposure'
    },
    {
      symbol: 'VXUS',
      name: 'Vanguard Total International Stock ETF',
      assetClass: 'equity',
      weightPct: 25,
      rationale: 'International growth opportunities'
    },
    {
      symbol: 'VGT',
      name: 'Vanguard Information Technology ETF',
      assetClass: 'equity',
      weightPct: 10,
      rationale: 'Growth sector exposure'
    },
    {
      symbol: 'CASH',
      name: 'Cash & Money Market',
      assetClass: 'cash',
      weightPct: 5,
      rationale: 'Minimal liquidity buffer'
    }
  ],
  expectedReturn: 9.8,
  volatility: 16.2,
  maxDrawdown: -28.5,
  timeHorizon: '10+ years',
  bestFor: ['Long-term growth', 'Young investors', 'High risk tolerance']
}
```

**UI Layout:**
```
┌────────────────────────────────────────────────────────────────┐
│  Your Risk Profile: Moderate                    [Retake Quiz]  │
│  Based on your answers, we recommend the Moderate portfolio    │
└────────────────────────────────────────────────────────────────┘

┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Conservative │  │  Moderate ★  │  │  Aggressive  │
│              │  │              │  │              │
│ [Pie Chart]  │  │ [Pie Chart]  │  │ [Pie Chart]  │
│              │  │              │  │              │
│ Return: 5.2% │  │ Return: 7.5% │  │ Return: 9.8% │
│ Risk: Low    │  │ Risk: Medium │  │ Risk: High   │
│              │  │              │  │              │
│ • Bonds 60%  │  │ • Stocks 70% │  │ • Stocks 95% │
│ • Stocks 35% │  │ • Bonds 25%  │  │ • Cash 5%    │
│ • Cash 5%    │  │ • Cash 5%    │  │              │
│              │  │              │  │              │
│  [Select]    │  │  [Select]    │  │  [Select]    │
└──────────────┘  └──────────────┘  └──────────────┘

[Compare Details]  [Learn More About Asset Classes]
```

---

### 4.3 PortfolioBuilder Component

**Purpose:** Allow users to review and optionally customize their portfolio before creation.

**Props:**
```typescript
interface PortfolioBuilderProps {
  selectedOption: PortfolioOption;
  monthlyContribution: number;
  onConfirm: (portfolio: PortfolioCreate) => void;
  onBack: () => void;
}
```

**Features:**
- Visual allocation chart
- Editable allocation sliders (with constraints)
- Monthly contribution amount input
- Real-time impact preview
- Warning when deviating from recommended allocations
- Summary of portfolio characteristics

**UI Layout:**
```
┌────────────────────────────────────────────────────────────────┐
│  Build Your Portfolio                               [← Back]   │
└────────────────────────────────────────────────────────────────┘

┌─────────────────────────┐  ┌──────────────────────────────────┐
│                         │  │  Portfolio Allocations           │
│    [Allocation Chart]   │  │                                  │
│      (Interactive)      │  │  VTI - US Stocks         50%     │
│                         │  │  ├─────────────────────┤         │
│                         │  │                                  │
│                         │  │  VXUS - Intl Stocks      20%     │
│                         │  │  ├────────────┤                  │
│                         │  │                                  │
│                         │  │  BND - Bonds             25%     │
│                         │  │  ├─────────────┤                 │
│                         │  │                                  │
│                         │  │  CASH                    5%      │
│                         │  │  ├──┤                            │
│                         │  │                                  │
│                         │  │  [Reset to Recommended]          │
└─────────────────────────┘  └──────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│  Monthly Contribution                                          │
│  $1,375.00  [────────────────┤]                               │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│  Portfolio Summary                                             │
│                                                                │
│  Expected Annual Return:    7.5%                               │
│  Volatility (Risk):         12.8%                              │
│  Time Horizon:             5-10 years                          │
│                                                                │
│  ℹ️ This portfolio is designed for moderate risk tolerance    │
└────────────────────────────────────────────────────────────────┘

                    [Confirm & Create Portfolio]
```

**Validation Rules:**
```typescript
const VALIDATION_RULES = {
  minAllocation: 0,      // Can't have negative allocation
  maxAllocation: 100,    // Can't exceed 100%
  totalMustEqual: 100,   // All allocations must sum to 100%
  minContribution: 50,   // Minimum $50/month
  maxDeviation: 15,      // Max 15% deviation from recommended
};

function validateAllocation(allocations: Allocation[]): ValidationResult {
  const total = allocations.reduce((sum, a) => sum + a.weightPct, 0);
  
  if (Math.abs(total - 100) > 0.01) {
    return {
      valid: false,
      error: 'Allocations must sum to exactly 100%'
    };
  }
  
  for (const alloc of allocations) {
    if (alloc.weightPct < 0 || alloc.weightPct > 100) {
      return {
        valid: false,
        error: `${alloc.symbol} allocation must be between 0% and 100%`
      };
    }
  }
  
  return { valid: true };
}
```

---

### 4.4 InvestDashboard Component

**Purpose:** Display portfolio status, performance, and provide management tools.

**Props:**
```typescript
interface InvestDashboardProps {
  portfolio: Portfolio;
  summary: PortfolioSummary;
  onEdit: () => void;
  onRebalance: () => void;
}
```

**UI Layout:**
```
┌────────────────────────────────────────────────────────────────┐
│  My Portfolio: Moderate                           [Edit] [⋮]   │
└────────────────────────────────────────────────────────────────┘

┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Total Value  │ │ Day Change   │ │ Month Change │
│  $15,324.50  │ │  +$125 (0.8%)│ │ +$482 (3.2%) │
└──────────────┘ └──────────────┘ └──────────────┘

⚠️ Rebalance Alert: VTI is 4% overweight. Consider rebalancing.

┌─────────────────────────┐  ┌──────────────────────────────────┐
│                         │  │  Holdings                        │
│   [Allocation Chart]    │  │                                  │
│     Current vs Target   │  │  Asset    Target  Current  Value │
│                         │  │  ────────────────────────────────│
│                         │  │  VTI      50%     54%    $8,275  │
│                         │  │  VXUS     20%     19%    $2,912  │
│                         │  │  BND      25%     24%    $3,678  │
│                         │  │  CASH     5%      3%     $459    │
│                         │  │  ────────────────────────────────│
│                         │  │  Total    100%    100%   $15,324 │
└─────────────────────────┘  └──────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│  Performance Insights                                          │
│                                                                │
│  ✓ Your portfolio is tracking well with expected returns      │
│  • VTI has gained 8.2% this month, outperforming expectations │
│  • Consider rebalancing to maintain target allocations        │
│                                                                │
│  [Rebalance Now]  [View Detailed Analytics]                   │
└────────────────────────────────────────────────────────────────┘
```

**Key Metrics Display:**
```typescript
interface PerformanceMetrics {
  totalValue: number;
  dayChange: {
    amount: number;
    percentage: number;
  };
  monthChange: {
    amount: number;
    percentage: number;
  };
  totalReturn: {
    amount: number;
    percentage: number;
  };
  contributionTotal: number;
  gainLoss: number;
}
```

---

### 4.5 InvestChat Component (AI Copilot)

**Purpose:** Provide contextual AI assistance for investment questions and scenarios.

**Props:**
```typescript
interface InvestChatProps {
  portfolio: Portfolio;
  isOpen: boolean;
  onClose: () => void;
}
```

**UI Layout:**
```
┌────────────────────────────────────────────────────────────────┐
│  Investment Copilot                                        [×] │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  👋 Hi! I'm here to help you understand your portfolio and    │
│  explore different strategies. What would you like to know?   │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ You: Why do you recommend 25% in bonds?                 │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                │
│  Bonds serve as a stabilizer in your Moderate portfolio. They │
│  typically move inversely to stocks, reducing overall         │
│  volatility. At 25%, bonds can cushion losses during stock   │
│  market downturns while still allowing 70% equity exposure    │
│  for growth. This balance aligns with your 5-10 year timeline.│
│                                                                │
│  [What if I remove bonds?] [Tell me more about BND]          │
│                                                                │
├────────────────────────────────────────────────────────────────┤
│  Ask a question...                                      [Send] │
└────────────────────────────────────────────────────────────────┘

Suggested questions:
• What if I switch to Aggressive?
• Should I rebalance now?
• Why did my portfolio drop today?
• How does international diversification help?
```

**AI Capabilities:**
```typescript
interface ChatCapabilities {
  // Portfolio analysis
  explainAllocation: (symbol: string) => string;
  compareOptions: (current: string, alternative: string) => Comparison;
  
  // Scenario simulation
  simulateChange: (changes: AllocationChange[]) => ImpactAnalysis;
  projectGrowth: (years: number, contribution: number) => Projection;
  
  // Educational content
  explainConcept: (term: string) => Explanation;
  recommendResources: (topic: string) => Resource[];
  
  // Actionable guidance
  shouldRebalance: () => RebalanceRecommendation;
  optimizeForGoal: (goal: InvestmentGoal) => Suggestion[];
}
```

**Example Interactions:**

**Scenario Exploration:**
```
User: "What if I switch to Aggressive?"

AI: "Switching to Aggressive would make these changes:

Current (Moderate) → Aggressive
• Equity allocation: 70% → 95% (+25%)
• Bond allocation: 25% → 0% (-25%)

Impact:
• Expected return: 7.5% → 9.8% (+2.3% annually)
• Volatility: 12.8% → 16.2% (higher swings)
• Max drawdown: -18.7% → -28.5% (larger potential losses)

With your current $1,375/month contribution:
• 10-year projection: $225K → $268K (+$43K)

Trade-off: Higher potential gains but larger short-term losses. 
Good fit if you have 10+ year timeline and can handle volatility.

Would you like to see the specific allocation changes?"

[Yes, show allocations] [Simulate this change]
```

**Rebalancing Guidance:**
```
User: "Should I rebalance now?"

AI: "Let me analyze your current positions:

Drift Analysis:
• VTI: 54% (target 50%) → +4% overweight ⚠️
• VXUS: 19% (target 20%) → -1% underweight
• BND: 24% (target 25%) → -1% underweight  
• CASH: 3% (target 5%) → -2% underweight

Recommendation: Yes, consider rebalancing.

Your US stocks (VTI) have grown above target, increasing your 
concentration risk. Rebalancing would:
• Sell ~$600 of VTI
• Buy ~$150 VXUS, ~$150 BND, ~$300 cash position

This maintains your risk profile and captures VTI gains.

Best time: During your next monthly contribution to minimize 
transactions. Simply direct more of your $1,375 to underweight 
positions.

[Show rebalance plan] [Schedule for next contribution]"
```

---

## 5. Data Models

### 5.1 Complete Type Definitions

```typescript
// Risk Assessment
interface RiskQuestion {
  id: string;
  text: string;
  type: 'choice' | 'likert' | 'numeric';
  options: Array<{
    value: number;
    label: string;
  }>;
  weight: number;
  explanation: string;
  category?: 'timeline' | 'tolerance' | 'capacity' | 'knowledge' | 'goals';
}

interface RiskAnswer {
  questionId: string;
  value: number;
  label: string;
}

interface RiskAnswers {
  answers: RiskAnswer[];
  riskScore: number;
  riskBand: 'Conservative' | 'Moderate' | 'Aggressive';
  computedAt: string;
  profileContext?: {
    age: number;
    timeline: string;
    goals: string[];
  };
}

// Portfolio Models
interface PortfolioAllocation {
  symbol: string;
  name: string;
  assetClass: 'equity' | 'bond' | 'cash' | 'alternative';
  weightPct: number;
  currentWeightPct?: number;
  rationale: string;
  expenseRatio?: number;
  dividendYield?: number;
}

interface PortfolioOption {
  name: 'Conservative' | 'Moderate' | 'Aggressive';
  description: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  allocations: PortfolioAllocation[];
  expectedReturn: number;
  volatility: number;
  maxDrawdown: number;
  timeHorizon: string;
  bestFor: string[];
  historicalReturns?: {
    year1: number;
    year3: number;
    year5: number;
    year10: number;
  };
}

interface Portfolio {
  id: string;
  userId: string;
  name: string;
  riskBand: 'Conservative' | 'Moderate' | 'Aggressive';
  allocations: PortfolioAllocation[];
  monthlyContribution: number;
  createdAt: string;
  lastRebalancedAt?: string;
  lastModifiedAt?: string;
  isActive: boolean;
}

interface Holding {
  symbol: string;
  name: string;
  assetClass: string;
  shares: number;
  costBasis: number;
  currentValue: number;
  currentWeightPct: number;
  targetWeightPct: number;
  drift: number;
  dayChange: number;
  totalReturn: number;
}

interface PortfolioSummary {
  portfolio: Portfolio;
  holdings: Holding[];
  totalValue: number;
  totalCostBasis: number;
  totalReturn: number;
  totalReturnPct: number;
  alerts: PortfolioAlert[];
  performance: {
    dayChange: number;
    dayChangePct: number;
    monthChange: number;
    monthChangePct: number;
    yearChange: number;
    yearChangePct: number;
    allTimeReturn: number;
    allTimeReturnPct: number;
  };
  rebalanceNeeded: boolean;
  lastUpdated: string;
}

interface PortfolioAlert {
  id: string;
  type: 'rebalance' | 'contribution' | 'performance' | 'market' | 'info';
  severity: 'low' | 'medium' | 'high';
  message: string;
  details?: string;
  actionable: boolean;
  action?: {
    label: string;
    handler: string;
  };
  dismissible: boolean;
  createdAt: string;
}

// AI Chat Models
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestions?: string[];
  actions?: ChatAction[];
}

interface ChatAction {
  label: string;
  action: 'simulate' | 'navigate' | 'explain' | 'execute';
  params: Record<string, any>;
}

interface ChatThread {
  id: string;
  userId: string;
  messages: ChatMessage[];
  context: {
    portfolio: Portfolio;
    recentActivity: string[];
  };
  createdAt: string;
  updatedAt: string;
}

// Simulation Models
interface SimulationInput {
  basePortfolio: Portfolio;
  changes: {
    allocations?: PortfolioAllocation[];
    monthlyContribution?: number;
    riskBand?: string;
  };
  projection?: {
    years: number;
    assumedReturn?: number;
  };
}

interface SimulationResult {
  newAllocations: PortfolioAllocation[];
  impact: {
    expectedReturnChange: number;
    volatilityChange: number;
    maxDrawdownChange: number;
  };
  projection?: {
    years: number;
    finalValue: number;
    totalContributions: number;
    totalGains: number;
    averageReturn: number;
  };
  risks: string[];
  opportunities: string[];
}
```

---

## 6. API Integration

### 6.1 API Endpoints

**Risk Assessment:**
```typescript
// POST /api/invest/risk-score
interface RiskScoreRequest {
  answers: RiskAnswer[];
}

interface RiskScoreResponse {
  data: {
    riskScore: number;
    riskBand: 'Conservative' | 'Moderate' | 'Aggressive';
    explanation: string;
    computedAt: string;
  };
}
```

**Portfolio Options:**
```typescript
// POST /api/invest/options
interface OptionsRequest {
  riskBand: string;
  monthlyContribution: number;
  profile?: {
    age: number;
    timeline: string;
  };
}

interface OptionsResponse {
  data: {
    recommended: PortfolioOption;
    alternatives: PortfolioOption[];
    reasoning: string;
  };
}
```

**Portfolio Creation:**
```typescript
// POST /api/invest/portfolio
interface CreatePortfolioRequest {
  name: string;
  riskBand: string;
  allocations: PortfolioAllocation[];
  monthlyContribution: number;
}

interface CreatePortfolioResponse {
  data: {
    portfolioId: string;
    portfolio: Portfolio;
    message: string;
  };
}
```

**Portfolio Summary:**
```typescript
// GET /api/invest/summary
interface SummaryResponse {
  data: PortfolioSummary;
  meta: {
    lastUpdated: string;
    marketStatus: 'open' | 'closed';
  };
}
```

**AI Chat:**
```typescript
// POST /api/invest/chat
interface ChatRequest {
  threadId?: string;
  message: string;
  context?: {
    portfolioId: string;
    currentView?: string;
  };
}

interface ChatResponse {
  data: {
    threadId: string;
    message: ChatMessage;
    suggestedFollowUps?: string[];
  };
}
```

**Simulation:**
```typescript
// POST /api/invest/simulate
interface SimulateRequest {
  portfolioId: string;
  changes: {
    allocations?: PortfolioAllocation[];
    riskBand?: string;
  };
  projectYears?: number;
}

interface SimulateResponse {
  data: SimulationResult;
}
```

### 6.2 API Client Wrapper

```typescript
// lib/api/invest.ts
export const investApi = {
  // Risk assessment
  async submitRiskAnswers(answers: RiskAnswer[]): Promise<RiskAnswers> {
    const response = await fetch('/api/invest/risk-score', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify({ answers }),
    });
    
    if (!response.ok) throw new Error('Failed to compute risk score');
    const { data } = await response.json();
    return data;
  },
  
  // Get portfolio options
  async getOptions(riskBand: string, contribution: number): Promise<PortfolioOption[]> {
    const response = await fetch('/api/invest/options', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify({ riskBand, monthlyContribution: contribution }),
    });
    
    if (!response.ok) throw new Error('Failed to fetch options');
    const { data } = await response.json();
    return [data.recommended, ...data.alternatives];
  },
  
  // Create portfolio
  async createPortfolio(portfolio: CreatePortfolioRequest): Promise<Portfolio> {
    const response = await fetch('/api/invest/portfolio', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify(portfolio),
    });
    
    if (!response.ok) throw new Error('Failed to create portfolio');
    const { data } = await response.json();
    return data.portfolio;
  },
  
  // Get portfolio summary
  async getSummary(): Promise<PortfolioSummary> {
    const response = await fetch('/api/invest/summary', {
      headers: {
        'x-ns-session': getSessionKey(),
      },
    });
    
    if (!response.ok) {
      if (response.status === 404) return null; // No portfolio exists
      throw new Error('Failed to fetch portfolio');
    }
    
    const { data } = await response.json();
    return data;
  },
  
  // Chat with AI
  async sendChatMessage(message: string, threadId?: string): Promise<ChatMessage> {
    const response = await fetch('/api/invest/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify({ message, threadId }),
    });
    
    if (!response.ok) throw new Error('Failed to send message');
    const { data } = await response.json();
    return data.message;
  },
  
  // Simulate changes
  async simulate(input: SimulationInput): Promise<SimulationResult> {
    const response = await fetch('/api/invest/simulate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-ns-session': getSessionKey(),
      },
      body: JSON.stringify(input),
    });
    
    if (!response.ok) throw new Error('Failed to simulate');
    const { data } = await response.json();
    return data;
  },
};
```

---

## 7. State Management

### 7.1 React Query Hooks

```typescript
// hooks/useInvesting.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { investApi } from '@/lib/api/invest';

export const investQueryKeys = {
  summary: ['invest', 'summary'] as const,
  options: (riskBand: string) => ['invest', 'options', riskBand] as const,
  chat: (threadId: string) => ['invest', 'chat', threadId] as const,
};

// Get portfolio summary
export function usePortfolioSummary() {
  return useQuery({
    queryKey: investQueryKeys.summary,
    queryFn: () => investApi.getSummary(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 2,
  });
}

// Submit risk questionnaire
export function useSubmitRiskAnswers() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (answers: RiskAnswer[]) => investApi.submitRiskAnswers(answers),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invest'] });
    },
  });
}

// Get portfolio options
export function usePortfolioOptions(riskBand: string, contribution: number) {
  return useQuery({
    queryKey: investQueryKeys.options(riskBand),
    queryFn: () => investApi.getOptions(riskBand, contribution),
    enabled: !!riskBand && contribution > 0,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Create portfolio
export function useCreatePortfolio() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreatePortfolioRequest) => investApi.createPortfolio(data),
    onSuccess: (portfolio) => {
      queryClient.setQueryData(investQueryKeys.summary, (old: any) => ({
        ...old,
        portfolio,
      }));
      queryClient.invalidateQueries({ queryKey: investQueryKeys.summary });
    },
  });
}

// Send chat message
export function useSendChatMessage(threadId?: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (message: string) => investApi.sendChatMessage(message, threadId),
    onMutate: async (message) => {
      // Optimistic update
      const queryKey = threadId ? investQueryKeys.chat(threadId) : undefined;
      if (queryKey) {
        await queryClient.cancelQueries({ queryKey });
        
        const previous = queryClient.getQueryData(queryKey);
        
        queryClient.setQueryData(queryKey, (old: ChatMessage[]) => [
          ...old,
          {
            id: 'temp-' + Date.now(),
            role: 'user',
            content: message,
            timestamp: new Date().toISOString(),
          },
        ]);
        
        return { previous };
      }
    },
    onError: (err, message, context) => {
      if (context?.previous) {
        const queryKey = threadId ? investQueryKeys.chat(threadId) : undefined;
        if (queryKey) {
          queryClient.setQueryData(queryKey, context.previous);
        }
      }
    },
  });
}

// Simulate portfolio changes
export function useSimulatePortfolio() {
  return useMutation({
    mutationFn: (input: SimulationInput) => investApi.simulate(input),
  });
}
```

### 7.2 Local State Management

```typescript
// contexts/InvestingContext.tsx
interface InvestingState {
  currentStep: 'questionnaire' | 'options' | 'builder' | 'dashboard';
  riskAnswers: RiskAnswers | null;
  selectedOption: PortfolioOption | null;
  customAllocations: PortfolioAllocation[] | null;
  chatOpen: boolean;
  chatThreadId: string | null;
}

interface InvestingContextValue extends InvestingState {
  setRiskAnswers: (answers: RiskAnswers) => void;
  selectOption: (option: PortfolioOption) => void;
  updateAllocations: (allocations: PortfolioAllocation[]) => void;
  toggleChat: () => void;
  resetFlow: () => void;
}

export const InvestingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<InvestingState>({
    currentStep: 'questionnaire',
    riskAnswers: null,
    selectedOption: null,
    customAllocations: null,
    chatOpen: false,
    chatThreadId: null,
  });
  
  const setRiskAnswers = (answers: RiskAnswers) => {
    setState(prev => ({
      ...prev,
      riskAnswers: answers,
      currentStep: 'options',
    }));
  };
  
  const selectOption = (option: PortfolioOption) => {
    setState(prev => ({
      ...prev,
      selectedOption: option,
      customAllocations: option.allocations,
      currentStep: 'builder',
    }));
  };
  
  const updateAllocations = (allocations: PortfolioAllocation[]) => {
    setState(prev => ({
      ...prev,
      customAllocations: allocations,
    }));
  };
  
  const toggleChat = () => {
    setState(prev => ({
      ...prev,
      chatOpen: !prev.chatOpen,
    }));
  };
  
  const resetFlow = () => {
    setState({
      currentStep: 'questionnaire',
      riskAnswers: null,
      selectedOption: null,
      customAllocations: null,
      chatOpen: false,
      chatThreadId: null,
    });
  };
  
  return (
    <InvestingContext.Provider
      value={{
        ...state,
        setRiskAnswers,
        selectOption,
        updateAllocations,
        toggleChat,
        resetFlow,
      }}
    >
      {children}
    </InvestingContext.Provider>
  );
};
```

---

## 8. UI/UX Design

### 8.1 Color System

```typescript
const COLORS = {
  // Asset class colors
  equity: {
    primary: '#3B82F6',    // Blue
    light: '#93C5FD',
    dark: '#1E40AF',
  },
  bond: {
    primary: '#10B981',    // Green
    light: '#6EE7B7',
    dark: '#047857',
  },
  cash: {
    primary: '#F59E0B',    // Amber
    light: '#FCD34D',
    dark: '#B45309',
  },
  alternative: {
    primary: '#8B5CF6',    // Purple
    light: '#C4B5FD',
    dark: '#5B21B6',
  },
  
  // Risk levels
  risk: {
    low: '#10B981',        // Green
    medium: '#F59E0B',     // Amber
    high: '#EF4444',       // Red
  },
  
  // Performance indicators
  positive: '#10B981',     // Green
  negative: '#EF4444',     // Red
  neutral: '#6B7280',      // Gray
  
  // UI elements
  primary: '#3B82F6',
  secondary: '#6B7280',
  background: '#F9FAFB',
  surface: '#FFFFFF',
  border: '#E5E7EB',
  text: {
    primary: '#111827',
    secondary: '#6B7280',
    muted: '#9CA3AF',
  },
};
```

### 8.2 Typography

```typescript
const TYPOGRAPHY = {
  // Headings
  h1: 'text-4xl font-bold tracking-tight',
  h2: 'text-3xl font-semibold tracking-tight',
  h3: 'text-2xl font-semibold',
  h4: 'text-xl font-semibold',
  h5: 'text-lg font-semibold',
  
  // Body text
  body: 'text-base',
  bodyLarge: 'text-lg',
  bodySmall: 'text-sm',
  
  // Special
  number: 'font-mono font-semibold',
  label: 'text-sm font-medium uppercase tracking-wide',
  caption: 'text-xs text-gray-600',
};
```

### 8.3 Chart Visualizations

**Allocation Pie Chart:**
```typescript
<ResponsiveContainer width="100%" height={300}>
  <PieChart>
    <Pie
      data={allocations}
      dataKey="weightPct"
      nameKey="name"
      cx="50%"
      cy="50%"
      outerRadius={100}
      label={({ name, weightPct }) => `${name} ${weightPct}%`}
    >
      {allocations.map((entry, index) => (
        <Cell 
          key={index} 
          fill={getAssetClassColor(entry.assetClass)} 
        />
      ))}
    </Pie>
    <Tooltip 
      content={<CustomTooltip />}
    />
    <Legend />
  </PieChart>
</ResponsiveContainer>
```

**Current vs Target Allocation:**
```typescript
// Donut chart showing drift
const chartData = holdings.map(h => ({
  name: h.symbol,
  target: h.targetWeightPct,
  current: h.currentWeightPct,
  drift: h.drift,
}));

<ResponsiveContainer width="100%" height={300}>
  <PieChart>
    <Pie
      data={chartData}
      dataKey="current"
      innerRadius={60}
      outerRadius={90}
      label={(entry) => `${entry.name}: ${entry.current}%`}
    >
      {chartData.map((entry, index) => (
        <Cell 
          key={index}
          fill={getColorByDrift(entry.drift)}
          stroke={entry.drift > 3 ? '#EF4444' : '#E5E7EB'}
          strokeWidth={entry.drift > 3 ? 2 : 1}
        />
      ))}
    </Pie>
    <Tooltip />
  </PieChart>
</ResponsiveContainer>
```

### 8.4 Interaction Patterns

**Allocation Slider:**
```typescript
<div className="space-y-4">
  {allocations.map((alloc, index) => (
    <div key={alloc.symbol} className="flex items-center gap-4">
      <div className="w-32">
        <div className="font-semibold">{alloc.symbol}</div>
        <div className="text-sm text-gray-600">{alloc.assetClass}</div>
      </div>
      
      <Slider
        value={[alloc.weightPct]}
        onValueChange={([value]) => handleAllocationChange(index, value)}
        max={100}
        step={1}
        className="flex-1"
      />
      
      <div className="w-20 text-right">
        <Input
          type="number"
          value={alloc.weightPct}
          onChange={(e) => handleAllocationChange(index, parseInt(e.target.value))}
          className="w-full text-right"
          min={0}
          max={100}
        />
      </div>
      
      <div className="w-8 text-right font-mono font-semibold">
        {alloc.weightPct}%
      </div>
    </div>
  ))}
  
  <div className="pt-4 border-t">
    <div className="flex justify-between items-center">
      <span className="font-semibold">Total:</span>
      <span className={cn(
        'font-mono font-bold text-lg',
        totalAllocation === 100 ? 'text-green-600' : 'text-red-600'
      )}>
        {totalAllocation}%
      </span>
    </div>
  </div>
</div>
```

**Alert Banner:**
```typescript
<Alert variant={alert.severity === 'high' ? 'destructive' : 'warning'}>
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>{alert.type === 'rebalance' ? 'Rebalance Recommended' : alert.type}</AlertTitle>
  <AlertDescription>
    {alert.message}
    {alert.actionable && (
      <Button 
        variant="link" 
        className="mt-2"
        onClick={() => handleAlertAction(alert)}
      >
        {alert.action?.label || 'Take Action'} →
      </Button>
    )}
  </AlertDescription>
</Alert>
```

---

## 9. AI Integration

### 9.1 Portfolio Summary Generation

**Prompt Template:**
```typescript
const PORTFOLIO_SUMMARY_PROMPT = `
You are an investment advisor providing portfolio analysis.

Portfolio Details:
- Name: {{portfolioName}}
- Risk Band: {{riskBand}}
- Created: {{createdDate}}

Target Allocation:
{{targetAllocations}}

Current Allocation:
{{currentAllocations}}

Performance:
- Day Change: {{dayChange}}%
- Month Change: {{monthChange}}%
- Total Return: {{totalReturn}}%

Alerts:
{{alerts}}

Task: Write a 3-4 sentence summary that:
1. Comments on overall performance
2. Highlights any significant drifts or alerts
3. Provides next steps or recommendations
4. Uses an educational, supportive tone

Constraints:
- No specific buy/sell recommendations
- No tax or legal advice
- Focus on portfolio mechanics and education
- Be specific with numbers and percentages
`;

async function generatePortfolioSummary(summary: PortfolioSummary): Promise<string> {
  const prompt = PORTFOLIO_SUMMARY_PROMPT
    .replace('{{portfolioName}}', summary.portfolio.name)
    .replace('{{riskBand}}', summary.portfolio.riskBand)
    .replace('{{createdDate}}', formatDate(summary.portfolio.createdAt))
    .replace('{{targetAllocations}}', formatAllocations(summary.portfolio.allocations))
    .replace('{{currentAllocations}}', formatHoldings(summary.holdings))
    .replace('{{dayChange}}', summary.performance.dayChangePct.toFixed(2))
    .replace('{{monthChange}}', summary.performance.monthChangePct.toFixed(2))
    .replace('{{totalReturn}}', summary.totalReturnPct.toFixed(2))
    .replace('{{alerts}}', formatAlerts(summary.alerts));

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 500,
  });

  return response.choices[0].message.content;
}
```

### 9.2 Chat System Prompt

```typescript
const INVEST_CHAT_SYSTEM_PROMPT = `
You are NorthStar's investment copilot. Your role is to help users understand their portfolio, explore scenarios, and learn about investing.

Current Context:
- Portfolio: {{portfolioName}} ({{riskBand}})
- Allocations: {{allocations}}
- Performance: {{performance}}
- Recent Activity: {{recentActivity}}

Capabilities:
1. Explain portfolio allocations and asset classes
2. Simulate "what-if" scenarios (allocation changes, risk band switches)
3. Provide rebalancing guidance
4. Answer investment education questions
5. Project growth based on different assumptions

Critical Rules:
- NEVER provide specific buy/sell recommendations
- NEVER give tax, legal, or personalized financial advice
- ALWAYS encourage consulting with licensed professionals for major decisions
- Focus on education and helping users understand trade-offs
- Be specific with numbers and data when available
- Acknowledge uncertainty and limitations

Tone: Friendly, educational, data-driven, supportive

When simulating changes:
1. Show before/after comparison
2. Explain expected return and risk implications
3. Highlight trade-offs clearly
4. Provide balanced perspective

When explaining concepts:
1. Use simple language
2. Provide relevant examples
3. Link to the user's actual portfolio when applicable
4. Offer to elaborate if needed
`;
```

### 9.3 Scenario Simulation

```typescript
async function simulateAllocationChange(
  portfolio: Portfolio,
  newAllocations: PortfolioAllocation[]
): Promise<SimulationResult> {
  // Calculate impact
  const oldExpectedReturn = calculateExpectedReturn(portfolio.allocations);
  const newExpectedReturn = calculateExpectedReturn(newAllocations);
  
  const oldVolatility = calculateVolatility(portfolio.allocations);
  const newVolatility = calculateVolatility(newAllocations);
  
  // Generate AI explanation
  const prompt = `
Analyze the impact of these portfolio allocation changes:

Current Allocation:
${formatAllocations(portfolio.allocations)}

Proposed Allocation:
${formatAllocations(newAllocations)}

Expected Return: ${oldExpectedReturn}% → ${newExpectedReturn}%
Volatility: ${oldVolatility}% → ${newVolatility}%

Provide:
1. A brief summary of key changes
2. 2-3 main risks of this change
3. 2-3 main opportunities
4. Overall assessment

Keep each point to one sentence.
`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 400,
  });

  const analysis = parseAIResponse(response.choices[0].message.content);

  return {
    newAllocations,
    impact: {
      expectedReturnChange: newExpectedReturn - oldExpectedReturn,
      volatilityChange: newVolatility - oldVolatility,
      maxDrawdownChange: calculateMaxDrawdown(newAllocations) - calculateMaxDrawdown(portfolio.allocations),
    },
    projection: projectGrowth(
      portfolio.monthlyContribution,
      newExpectedReturn,
      10 // years
    ),
    risks: analysis.risks,
    opportunities: analysis.opportunities,
  };
}
```

---

## 10. Responsive Design

### 10.1 Breakpoints

```typescript
const BREAKPOINTS = {
  mobile: '0px',      // 0-639px
  tablet: '640px',    // 640-1023px
  desktop: '1024px',  // 1024-1279px
  wide: '1280px',     // 1280px+
};
```

### 10.2 Mobile Layout Adaptations

**Questionnaire:**
- Full-screen question cards
- Larger touch targets (min 44px)
- Swipe gestures for navigation
- Sticky progress bar at top

**Portfolio Options:**
- Stack cards vertically
- Simplified comparison view
- Expandable details
- Fixed CTA button at bottom

**Dashboard:**
- Stack sections vertically
- Chart takes full width
- Collapsible sections
- Bottom sheet for chat

**Desktop Enhancements:**
- Side-by-side comparisons
- Persistent sidebar for chat
- Hover states and tooltips
- Keyboard shortcuts

### 10.3 Touch Interactions

```typescript
// Swipe navigation in questionnaire
const { swipeHandlers } = useSwipe({
  onSwipedLeft: goToNextQuestion,
  onSwipedRight: goToPreviousQuestion,
  threshold: 50,
});

<div {...swipeHandlers} className="touch-pan-x">
  <QuestionCard {...question} />
</div>
```

---

## 11. Error Handling

### 11.1 Error States

**No Portfolio Exists:**
```typescript
if (!portfolio) {
  return (
    <EmptyState
      icon={<TrendingUp />}
      title="Start Investing Today"
      description="Take our quick risk assessment to get personalized portfolio recommendations."
      action={
        <Button onClick={startQuestionnaire}>
          Get Started
        </Button>
      }
    />
  );
}
```

**API Error:**
```typescript
if (error) {
  return (
    <ErrorState
      title="Unable to Load Portfolio"
      description="We're having trouble connecting to our servers."
      action={
        <Button onClick={() => refetch()}>
          Try Again
        </Button>
      }
    />
  );
}
```

**Validation Error:**
```typescript
if (validationError) {
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Invalid Allocation</AlertTitle>
      <AlertDescription>
        {validationError.message}
        <Button 
          variant="link" 
          onClick={resetToRecommended}
          className="mt-2"
        >
          Reset to Recommended
        </Button>
      </AlertDescription>
    </Alert>
  );
}
```

### 11.2 Fallback Strategies

**AI Service Failure:**
```typescript
async function generateInsightsWithFallback(summary: PortfolioSummary): Promise<string> {
  try {
    return await generatePortfolioSummary(summary);
  } catch (error) {
    console.error('AI generation failed:', error);
    
    // Rule-based fallback
    return generateRuleBasedSummary(summary);
  }
}

function generateRuleBasedSummary(summary: PortfolioSummary): string {
  const { performance, rebalanceNeeded, alerts } = summary;
  
  let summary = `Your ${summary.portfolio.name} portfolio `;
  
  if (performance.monthChangePct > 0) {
    summary += `is up ${performance.monthChangePct.toFixed(2)}% this month. `;
  } else {
    summary += `is down ${Math.abs(performance.monthChangePct).toFixed(2)}% this month. `;
  }
  
  if (rebalanceNeeded) {
    summary += `Some holdings have drifted from target allocations. Consider rebalancing to maintain your risk profile. `;
  }
  
  if (alerts.length > 0) {
    summary += `You have ${alerts.length} active alert${alerts.length > 1 ? 's' : ''} to review.`;
  }
  
  return summary;
}
```

---

## 12. Performance Optimization

### 12.1 Code Splitting

```typescript
// Lazy load heavy components
const InvestChat = dynamic(() => import('@/components/investing/InvestChat'), {
  loading: () => <ChatSkeleton />,
  ssr: false,
});

const AllocationChart = dynamic(() => import('@/components/investing/AllocationChart'), {
  loading: () => <ChartSkeleton />,
});

// Prefetch next step
useEffect(() => {
  if (currentStep === 'options') {
    // Prefetch builder component
    import('@/components/investing/PortfolioBuilder');
  }
}, [currentStep]);
```

### 12.2 Data Caching

```typescript
// Cache portfolio options for current session
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

const portfolioOptionsCache = new Map<string, {
  data: PortfolioOption[];
  timestamp: number;
}>();

function getCachedOptions(riskBand: string): PortfolioOption[] | null {
  const cached = portfolioOptionsCache.get(riskBand);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}
```

### 12.3 Chart Performance

```typescript
// Memoize chart data transformations
const chartData = useMemo(() => {
  return holdings.map(h => ({
    name: h.symbol,
    value: h.currentValue,
    percentage: h.currentWeightPct,
    color: getAssetClassColor(h.assetClass),
  }));
}, [holdings]);

// Debounce slider updates
const debouncedUpdateAllocation = useDebouncedCallback(
  (index: number, value: number) => {
    updateAllocation(index, value);
  },
  300 // 300ms delay
);
```

---

## 13. Accessibility

### 13.1 ARIA Labels

```typescript
<button
  aria-label="Increase VTI allocation"
  aria-describedby="vti-allocation-value"
  onClick={() => increaseAllocation('VTI')}
>
  <Plus className="w-4 h-4" />
</button>

<div id="vti-allocation-value" role="status" aria-live="polite">
  Current VTI allocation: {allocations.VTI}%
</div>
```

### 13.2 Keyboard Navigation

```typescript
// Questionnaire navigation
function QuestionCard({ question, onAnswer }: QuestionCardProps) {
  return (
    <div role="radiogroup" aria-labelledby="question-text">
      <h3 id="question-text">{question.text}</h3>
      {question.options.map((option, index) => (
        <button
          key={option.value}
          role="radio"
          aria-checked={selectedValue === option.value}
          onClick={() => onAnswer(option.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              onAnswer(option.value);
            }
            if (e.key === 'ArrowDown' && index < question.options.length - 1) {
              // Focus next option
            }
            if (e.key === 'ArrowUp' && index > 0) {
              // Focus previous option
            }
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
```

### 13.3 Screen Reader Support

```typescript
// Announce portfolio changes
function announceToScreenReader(message: string) {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', 'polite');
  announcement.classList.add('sr-only');
  announcement.textContent = message;
  document.body.appendChild(announcement);
  
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

// Usage
const handleRebalance = () => {
  performRebalance();
  announceToScreenReader('Portfolio rebalanced successfully');
};
```

---

## 14. Testing Strategy

### 14.1 Unit Tests

```typescript
// Test risk score calculation
describe('computeRiskScore', () => {
  it('returns correct score for conservative answers', () => {
    const answers = [
      { questionId: 'q1', value: 1 },
      { questionId: 'q2', value: 1 },
      { questionId: 'q3', value: 2 },
      { questionId: 'q4', value: 2 },
      { questionId: 'q5', value: 1 },
    ];
    
    const score = computeRiskScore(answers);
    expect(score).toBeLessThan(35);
    expect(getRiskBand(score)).toBe('Conservative');
  });
  
  it('returns correct score for aggressive answers', () => {
    const answers = [
      { questionId: 'q1', value: 5 },
      { questionId: 'q2', value: 5 },
      { questionId: 'q3', value: 5 },
      { questionId: 'q4', value: 4 },
      { questionId: 'q5', value: 5 },
    ];
    
    const score = computeRiskScore(answers);
    expect(score).toBeGreaterThan(70);
    expect(getRiskBand(score)).toBe('Aggressive');
  });
});

// Test allocation validation
describe('validateAllocation', () => {
  it('passes for valid allocations', () => {
    const allocations = [
      { symbol: 'VTI', weightPct: 50 },
      { symbol: 'BND', weightPct: 40 },
      { symbol: 'CASH', weightPct: 10 },
    ];
    
    const result = validateAllocation(allocations);
    expect(result.valid).toBe(true);
  });
  
  it('fails when total does not equal 100%', () => {
    const allocations = [
      { symbol: 'VTI', weightPct: 50 },
      { symbol: 'BND', weightPct: 40 },
    ];
    
    const result = validateAllocation(allocations);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('must sum to exactly 100%');
  });
});
```

### 14.2 Integration Tests

```typescript
// Test portfolio creation flow
describe('Portfolio creation flow', () => {
  it('creates portfolio successfully', async () => {
    const { getByText, getByRole } = render(<InvestingPage />);
    
    // Start questionnaire
    fireEvent.click(getByText('Get Started'));
    
    // Answer questions
    for (let i = 0; i < 5; i++) {
      const option = getByRole('radio', { name: /Moderate/i });
      fireEvent.click(option);
      fireEvent.click(getByText('Next'));
    }
    
    // Select portfolio
    await waitFor(() => {
      expect(getByText('Portfolio Options')).toBeInTheDocument();
    });
    
    fireEvent.click(getByText('Select Moderate'));
    
    // Confirm in builder
    await waitFor(() => {
      expect(getByText('Build Your Portfolio')).toBeInTheDocument();
    });
    
    fireEvent.click(getByText('Confirm & Create Portfolio'));
    
    // Verify dashboard
    await waitFor(() => {
      expect(getByText('My Portfolio')).toBeInTheDocument();
      expect(getByText('Total Value')).toBeInTheDocument();
    });
  });
});
```

### 14.3 E2E Tests

```typescript
// Playwright test
test('Complete investing flow', async ({ page }) => {
  await page.goto('/investing');
  
  // Take risk assessment
  await page.click('text=Get Started');
  
  for (let i = 0; i < 5; i++) {
    await page.click('[role="radio"]:nth-child(3)'); // Select middle option
    await page.click('button:has-text("Next")');
  }
  
  // Review options
  await expect(page.locator('text=Portfolio Options')).toBeVisible();
  await page.click('button:has-text("Select"):nth-child(2)'); // Select Moderate
  
  // Customize in builder
  await expect(page.locator('text=Build Your Portfolio')).toBeVisible();
  
  // Adjust one allocation
  await page.fill('input[aria-label="VTI allocation"]', '55');
  await expect(page.locator('text=55%')).toBeVisible();
  
  // Create portfolio
  await page.click('button:has-text("Confirm & Create Portfolio")');
  
  // Verify dashboard
  await expect(page.locator('text=My Portfolio')).toBeVisible();
  await expect(page.locator('text=Total Value')).toBeVisible();
  
  // Test chat
  await page.click('[aria-label="Open chat"]');
  await page.fill('[placeholder="Ask a question"]', 'Why 55% in VTI?');
  await page.click('button:has-text("Send")');
  
  await expect(page.locator('.chat-message').last()).toContainText('VTI');
});
```

---

## Appendix A: Mock Data

### Risk Questions Fixture

```json
{
  "questions": [
    {
      "id": "q1",
      "text": "What is your primary investment timeline?",
      "type": "choice",
      "options": [
        { "value": 1, "label": "Less than 3 years" },
        { "value": 2, "label": "3-5 years" },
        { "value": 3, "label": "5-10 years" },
        { "value": 4, "label": "10-20 years" },
        { "value": 5, "label": "More than 20 years" }
      ],
      "weight": 0.25,
      "explanation": "Longer timelines allow for more aggressive growth strategies."
    },
    {
      "id": "q2",
      "text": "How would you react if your portfolio dropped 20% in value?",
      "type": "choice",
      "options": [
        { "value": 1, "label": "Sell everything immediately" },
        { "value": 2, "label": "Sell some investments" },
        { "value": 3, "label": "Hold steady" },
        { "value": 4, "label": "Buy more at lower prices" },
        { "value": 5, "label": "Significantly increase investments" }
      ],
      "weight": 0.30,
      "explanation": "Your emotional response to losses indicates risk tolerance."
    }
  ]
}
```

---

## Document Metadata

**Version:** 1.0  
**Last Updated:** October 12, 2025  
**Author:** NorthStar Design Team  
**Status:** Implementation Ready

---

**End of Investing Page Design Document**


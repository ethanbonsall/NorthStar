# Budgeting Page System Design Document

## Document Information
**Version:** 1.0  
**Last Updated:** October 12, 2025  
**Purpose:** Detailed specification for NorthStar's AI-powered Budgeting Page  
**Target Audience:** Development AI Agents

---

## Table of Contents

1. [Overview](#1-overview)
2. [Component Architecture](#2-component-architecture)
3. [Data Models](#3-data-models)
4. [Page Layout & Structure](#4-page-layout--structure)
5. [Core Features](#5-core-features)
6. [AI Integration (Google Gemini)](#6-ai-integration-google-gemini)
7. [User Flows](#7-user-flows)
8. [API Specifications](#8-api-specifications)
9. [UI/UX Requirements](#9-uiux-requirements)
10. [State Management](#10-state-management)
11. [Implementation Checklist](#11-implementation-checklist)

---

## 1. Overview

### 1.1 Page Purpose
The Budgeting Page is the primary interface for users to:
- View and analyze their spending habits across categories
- Visualize spending distribution via pie charts
- Manage monthly income and category budgets
- Track upcoming financial events (subscriptions, income)
- Leverage AI-powered budget optimization using Google Gemini

### 1.2 Key Principles
- **AI-First**: AI optimization is the centerpiece feature
- **Visual Clarity**: Charts and tables make data instantly understandable
- **Actionable**: Users can immediately modify budgets and see impacts
- **Proactive**: Carousel alerts users to upcoming financial events
- **Flexible**: AI can be guided by user priorities

### 1.3 Route
- **Path:** `/budgeting`
- **Auth Required:** Yes (session-based)
- **Parent Layout:** App layout with header/footer

---

## 2. Component Architecture

### 2.1 Component Hierarchy

```
/budgeting
└─ BudgetingPage.tsx (Main container)
    ├─ BudgetHeader.tsx
    │   ├─ PageTitle
    │   └─ MonthSelector
    │
    ├─ IncomeSection.tsx
    │   ├─ IncomeDisplay
    │   └─ IncomeEditModal
    │
    ├─ BudgetVisualization.tsx
    │   ├─ SpendingPieChart.tsx (Recharts)
    │   └─ ChartLegend.tsx
    │
    ├─ BudgetTable.tsx
    │   ├─ CategoryRow.tsx (repeatable)
    │   │   ├─ CategoryName
    │   │   ├─ ActualSpend
    │   │   ├─ BudgetedAmount
    │   │   ├─ DifferenceIndicator
    │   │   └─ EditButton
    │   └─ TableFooter (totals)
    │
    ├─ UpcomingEventsCarousel.tsx
    │   ├─ CarouselContainer
    │   ├─ EventCard.tsx (repeatable)
    │   │   ├─ EventIcon
    │   │   ├─ EventTitle
    │   │   ├─ EventAmount
    │   │   ├─ EventDate
    │   │   └─ EventType (subscription/income)
    │   └─ CarouselNavigation
    │
    └─ AIBudgetOptimizer.tsx
        ├─ OptimizeButton (primary CTA)
        ├─ PrioritySelector.tsx
        │   ├─ PriorityChips (saving/investing/entertainment)
        │   └─ CustomPriorityInput
        ├─ OptimizationResults.tsx
        │   ├─ ChangesPreview
        │   ├─ ImpactSummary
        │   └─ AcceptRejectButtons
        └─ LoadingState.tsx
```

### 2.2 Component File Structure

```
/src/components/budgeting/
├─ BudgetingPage.tsx           # Main page container
├─ BudgetHeader.tsx            # Title and month selector
├─ IncomeSection.tsx           # Income display/edit
├─ BudgetVisualization.tsx     # Pie chart wrapper
├─ BudgetTable.tsx             # Category spending table
├─ CategoryRow.tsx             # Individual category row
├─ UpcomingEventsCarousel.tsx  # Financial events carousel
├─ EventCard.tsx               # Single event card
├─ AIBudgetOptimizer.tsx       # AI optimization panel
├─ PrioritySelector.tsx        # AI priority controls
└─ OptimizationResults.tsx     # AI suggestions display
```

---

## 3. Data Models

### 3.1 Budget Category

```typescript
interface BudgetCategory {
  id: string;                    // Unique identifier
  name: string;                  // "Health", "Fitness", "Entertainment", etc.
  icon: string;                  // Icon name or emoji
  color: string;                 // Hex color for charts/UI
  actualSpend: number;           // Current spending in USD
  budgetedAmount: number;        // Allocated budget in USD
  percentOfIncome: number;       // % of total income
  transactionCount: number;      // Number of transactions
  trend: number;                 // MoM change percentage
  isEssential: boolean;          // Fixed expense flag
}
```

### 3.2 Budget State

```typescript
interface BudgetState {
  monthlyIncome: number;         // Total monthly income (USD)
  categories: BudgetCategory[];  // All budget categories
  totalSpent: number;            // Sum of actual spending
  totalBudgeted: number;         // Sum of budgets
  remainingBudget: number;       // Income - totalBudgeted
  period: string;                // "YYYY-MM" format
  lastUpdated: string;           // ISO timestamp
}
```

### 3.3 Upcoming Event

```typescript
interface UpcomingEvent {
  id: string;
  type: 'subscription' | 'income'; // Event type
  title: string;                  // "Netflix Premium" or "Paycheck"
  amount: number;                 // USD (negative for expenses, positive for income)
  date: string;                   // ISO date string
  category?: string;              // Category if subscription
  status: 'pending' | 'confirmed' | 'overdue';
  merchantLogo?: string;          // URL to logo image
  isRecurring: boolean;           // True for subscriptions
  nextOccurrence?: string;        // ISO date for next recurrence
}
```

### 3.4 AI Optimization

```typescript
interface AIOptimizationRequest {
  currentBudget: BudgetState;
  priority: 'balanced' | 'saving' | 'investing' | 'entertainment' | 'custom';
  customPriority?: string;        // User-specified text
  constraints?: {
    lockCategories?: string[];    // Categories to not modify
    minSavingsRate?: number;      // Minimum % to save
  };
}

interface AIOptimizationResponse {
  optimizedCategories: BudgetCategory[];
  changes: BudgetChange[];
  summary: {
    totalSavings: number;         // Amount saved vs current
    savingsRate: number;          // % of income saved
    riskReduction: number;        // Score 0-100
    rationale: string;            // AI explanation
  };
  aiModel: string;                // "gemini-pro"
  generatedAt: string;            // ISO timestamp
}

interface BudgetChange {
  categoryId: string;
  categoryName: string;
  oldAmount: number;
  newAmount: number;
  difference: number;
  reason: string;                 // AI explanation for change
}
```

---

## 4. Page Layout & Structure

### 4.1 Overall Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                         HEADER (Global)                          │
└─────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│  BUDGETING PAGE                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ Budget Header                                              │  │
│  │ • Title: "Budgeting"                                      │  │
│  │ • Month Selector: [< October 2025 >]                     │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ Income Section                                             │  │
│  │ Monthly Income: $5,500  [Edit Icon]                      │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌─────────────────────────┬─────────────────────────────────┐  │
│  │  Pie Chart              │  Budget Table                   │  │
│  │  Visualization          │  Category | Actual | Budget     │  │
│  │                         │  Health   | $250   | $300       │  │
│  │  [Interactive Chart]    │  Fitness  | $180   | $200       │  │
│  │                         │  ...                            │  │
│  │                         │                                 │  │
│  └─────────────────────────┴─────────────────────────────────┘  │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ Upcoming Events Carousel                                   │  │
│  │ ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐       │  │
│  │ │ Netflix │  │Paycheck │  │ Spotify │  │  Gym    │  →    │  │
│  │ │ $15.99  │  │ +$2,750 │  │ $9.99   │  │ $45.00  │       │  │
│  │ │ Oct 15  │  │ Oct 16  │  │ Oct 18  │  │ Oct 20  │       │  │
│  │ └─────────┘  └─────────┘  └─────────┘  └─────────┘       │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ AI Budget Optimizer                                        │  │
│  │ ┌─────────────────────────────────────────────────────┐   │  │
│  │ │ Let AI optimize your budget                          │   │  │
│  │ │ [🤖 Optimize Budget with AI]  (Primary Button)      │   │  │
│  │ └─────────────────────────────────────────────────────┘   │  │
│  │                                                            │  │
│  │ Priority:  [💰 Saving] [📈 Investing] [🎉 Entertainment] │  │
│  │            [Custom: _______________]                      │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│                         FOOTER (Global)                          │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|------------|-------|----------------|
| Mobile | < 768px | Stack all sections vertically; Full-width chart and table |
| Tablet | 768px - 1024px | Chart and table side-by-side; Carousel shows 2 cards |
| Desktop | > 1024px | Full layout as shown; Carousel shows 4 cards |

---

## 5. Core Features

### 5.1 Income Management

**Display:**
- Large, prominent display of monthly income
- Format: `$5,500.00` (with commas, 2 decimals)
- Edit icon/button next to amount

**Edit Flow:**
1. User clicks edit icon
2. Modal opens with:
   - Input field (pre-filled with current income)
   - Save and Cancel buttons
   - Validation: Must be positive number
3. On save:
   - Update budget state
   - Recalculate all percentages
   - Persist to session
   - Show success toast

**Validation Rules:**
- Minimum: $0.01
- Maximum: $1,000,000
- Format: Numeric only, up to 2 decimal places

### 5.2 Budget Visualization (Pie Chart)

**Chart Library:** Recharts (already in tech stack)

**Requirements:**
- **Type:** Pie chart with labels
- **Data:** Each category's actual spending
- **Colors:** Use category-specific colors
- **Labels:** Show category name and percentage
- **Interactivity:**
  - Hover: Highlight segment, show tooltip with exact amount
  - Click: Jump to that category in table
- **Legend:** Show below chart with color squares

**Example Data:**
```typescript
const pieData = [
  { name: 'Health', value: 250, color: '#10B981' },
  { name: 'Fitness', value: 180, color: '#3B82F6' },
  { name: 'Entertainment', value: 320, color: '#8B5CF6' },
  { name: 'Food', value: 650, color: '#F59E0B' },
  { name: 'Housing', value: 1800, color: '#EF4444' },
];
```

**Empty State:**
- Show placeholder circle with text: "No spending data yet"
- Display when all categories have $0 actual spend

### 5.3 Budget Table

**Columns:**

| Column | Description | Format | Editable |
|--------|-------------|--------|----------|
| Category | Name + icon | Text with icon | No |
| Actual Spend | Current spending | $X,XXX.XX | No |
| Budget | Allocated amount | $X,XXX.XX | Yes (inline edit) |
| Difference | Budget - Actual | +/- $XXX with color | No (calculated) |
| Progress | Visual bar | Progress bar % | No (calculated) |
| Actions | Edit button | Icon button | N/A |

**Row Appearance:**
- Hover: Light background highlight
- Over budget: Red tint and warning icon
- Under budget: Green tint and checkmark icon
- On budget (within 5%): Neutral color

**Inline Editing:**
1. User clicks edit icon or double-clicks budget cell
2. Input field appears in-place
3. User types new amount
4. Press Enter to save, Escape to cancel
5. Validate: Must be positive number
6. Update state and recalculate totals

**Table Footer:**
- Row showing totals:
  - Total Actual Spend: Sum of all actual
  - Total Budgeted: Sum of all budgets
  - Remaining: Income - Total Budgeted
  - Color-coded: Green if positive, red if negative

**Sorting:**
- Allow sorting by: Category name, Actual Spend, Budget, Difference
- Default sort: By actual spend (descending)

### 5.4 Upcoming Events Carousel

**Carousel Library:** Use `react-slick` or `embla-carousel-react`

**Layout:**
- Horizontal scrolling carousel
- Show 4 cards on desktop, 2 on tablet, 1 on mobile
- Smooth auto-scroll every 5 seconds (pause on hover)
- Navigation arrows on sides
- Dot indicators below

**Event Card Design:**

```
┌─────────────────────┐
│  [Icon/Logo]        │
│                     │
│  Title              │
│  Category           │
│                     │
│  Amount             │  ← Large, color-coded
│  Date               │  ← "in 3 days" format
│                     │
│  [Status Badge]     │
└─────────────────────┘
```

**Card Types:**

1. **Subscription Card:**
   - Red/orange border
   - Merchant logo (if available)
   - Negative amount: `-$15.99`
   - Category badge: "Entertainment"
   - Date: "Oct 15 (in 3 days)"

2. **Income Card:**
   - Green border
   - Dollar sign icon or bank logo
   - Positive amount: `+$2,750`
   - Type badge: "Paycheck"
   - Date: "Oct 16 (in 4 days)"

**Sorting:**
- Sort by date (soonest first)
- Only show next 30 days

**Empty State:**
- Show message: "No upcoming events scheduled"
- Display when no events in next 30 days

### 5.5 AI Budget Optimizer

#### 5.5.1 Primary Button

**Appearance:**
- Large, prominent button
- Text: "🤖 Optimize Budget with AI"
- Primary color (blue/gradient)
- Position: Above priority selector

**States:**
- Default: Ready to click
- Loading: Spinner + "AI is optimizing..."
- Success: Checkmark + "Optimization complete!"
- Error: Warning icon + "Try again"

#### 5.5.2 Priority Selector

**Options:**

1. **Balanced (Default)**
   - Icon: ⚖️
   - Description: "Optimize across all areas"
   
2. **Saving**
   - Icon: 💰
   - Description: "Maximize monthly savings"
   
3. **Investing**
   - Icon: 📈
   - Description: "Increase investment allocation"
   
4. **Entertainment**
   - Icon: 🎉
   - Description: "Protect entertainment budget"

5. **Custom**
   - Icon: ✏️
   - Text input: "e.g., Save for vacation, reduce subscriptions"
   - Max 200 characters

**UI Pattern:**
- Chips/buttons in a row
- Single-select (radio behavior)
- Active priority: Highlighted border/background
- Custom option: Expands to show text input

#### 5.5.3 Optimization Flow

**Step 1: User Action**
```
User clicks "Optimize Budget with AI"
  ↓
Check if priority is selected (default: balanced)
  ↓
Validate current budget state
  ↓
Show loading state
```

**Step 2: API Call**
```
Send request to /api/budgeting/optimize
  ↓
Include: current budget, priority, income
  ↓
Google Gemini API processes request
  ↓
Receive optimized budget + explanations
```

**Step 3: Results Display**
```
Show modal/panel with:
  ↓
• Summary card
  - Total savings: $X/month
  - Savings rate: X%
  - AI rationale: "By reducing..."
  ↓
• Changes table
  Category | Current | Suggested | Difference | Reason
  Health   | $300    | $250      | -$50       | "Reduce gym..."
  ↓
• Action buttons
  [Accept Changes] [Reject] [Modify Priority]
```

**Step 4: User Decision**

**Option A: Accept**
```
Apply all suggested changes
  ↓
Update budget table
  ↓
Show success message
  ↓
Persist to session
```

**Option B: Reject**
```
Close modal
  ↓
No changes applied
  ↓
Return to normal view
```

**Option C: Modify Priority**
```
Return to step 1
  ↓
User changes priority selection
  ↓
Re-run optimization
```

---

## 6. AI Integration (Google Gemini)

### 6.1 API Configuration

**Service:** Google Gemini API  
**Model:** `gemini-pro` (text generation)  
**Endpoint:** `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent`

**Environment Variable:**
```bash
GOOGLE_GEMINI_API_KEY=your_api_key_here
```

### 6.2 Prompt Engineering

**System Context:**
```typescript
const SYSTEM_CONTEXT = `
You are a professional financial advisor helping optimize monthly budgets.

Your goal: Create budget recommendations that are:
1. Realistic and achievable
2. Based on financial best practices (50/30/20 rule as baseline)
3. Aligned with the user's stated priority
4. Respectful of essential expenses (housing, utilities, healthcare)

NEVER suggest:
- Reducing essential expenses below safe levels
- Eliminating all entertainment (quality of life matters)
- Changes that would leave < 10% emergency buffer

ALWAYS provide:
- Specific dollar amounts for each category
- Clear rationale for each change
- Overall savings/investment impact
`;
```

**Prompt Template:**

```typescript
function buildOptimizationPrompt(request: AIOptimizationRequest): string {
  const { currentBudget, priority, customPriority } = request;
  
  return `
${SYSTEM_CONTEXT}

USER FINANCIAL DATA:
Monthly Income: $${currentBudget.monthlyIncome}
Current Budget Allocation:
${currentBudget.categories.map(cat => 
  `- ${cat.name}: $${cat.budgetedAmount} (${cat.percentOfIncome}% of income, essential: ${cat.isEssential})`
).join('\n')}

Total Budgeted: $${currentBudget.totalBudgeted}
Remaining: $${currentBudget.remainingBudget}

USER PRIORITY: ${priority}
${customPriority ? `Custom Instructions: "${customPriority}"` : ''}

TASK: Optimize this budget according to the user's priority. 

OUTPUT FORMAT (JSON):
{
  "optimizedCategories": [
    {
      "name": "Category Name",
      "newBudget": 250.00,
      "change": -50.00,
      "reason": "Brief explanation (1 sentence)"
    }
  ],
  "summary": {
    "totalSavings": 200.00,
    "savingsRate": 15,
    "rationale": "Overall explanation of optimization strategy (2-3 sentences)"
  }
}

Ensure all amounts are realistic and total exactly to $${currentBudget.monthlyIncome}.
`;
}
```

### 6.3 Request/Response Flow

**Request Structure:**
```typescript
// POST /api/budgeting/optimize
{
  "sessionKey": "ns:session:uuid",
  "currentBudget": {
    "monthlyIncome": 5500,
    "categories": [
      {
        "id": "cat_health",
        "name": "Health",
        "budgetedAmount": 300,
        "actualSpend": 250,
        "isEssential": false
      }
      // ... more categories
    ]
  },
  "priority": "saving",
  "customPriority": null
}
```

**Response Structure:**
```typescript
// 200 OK
{
  "data": {
    "optimizedCategories": [
      {
        "id": "cat_health",
        "name": "Health",
        "newBudget": 250,
        "change": -50,
        "reason": "Reducing gym membership to basic plan saves $50/month"
      }
      // ... all categories
    ],
    "summary": {
      "totalSavings": 275,
      "savingsRate": 20,
      "riskReduction": 15,
      "rationale": "By optimizing discretionary spending and subscriptions, you can save an additional $275/month (5% of income), bringing your total savings rate to 20%."
    },
    "aiModel": "gemini-pro",
    "generatedAt": "2025-10-12T15:30:00Z"
  },
  "meta": {
    "processingTime": 2.3,
    "tokensUsed": 850
  }
}
```

**Error Response:**
```typescript
// 503 Service Unavailable
{
  "error": {
    "code": "AI_SERVICE_ERROR",
    "message": "AI optimization temporarily unavailable",
    "details": "Google Gemini API rate limit exceeded"
  }
}
```

### 6.4 Error Handling & Fallbacks

**Timeout Handling:**
- Timeout: 15 seconds
- On timeout: Show fallback message
- Fallback: "AI service is busy. Try again in a moment."

**Rate Limiting:**
- Limit: 5 optimizations per session per hour
- On exceed: Show message with retry timer
- Message: "Optimization limit reached. Try again in X minutes."

**API Failure:**
- Catch all API errors
- Log error (do not expose to user)
- Show user-friendly message: "Unable to optimize right now. Please try again."
- Provide manual budgeting option

**Fallback Optimization (Rule-Based):**
If Gemini API is unavailable, use simple rule-based optimization:

```typescript
function fallbackOptimization(budget: BudgetState, priority: string) {
  switch (priority) {
    case 'saving':
      // Reduce non-essential by 15%
      // Allocate savings to savings category
      break;
    case 'investing':
      // Reduce entertainment by 20%
      // Allocate to investment category
      break;
    case 'entertainment':
      // Protect entertainment budget
      // Reduce other discretionary by 10%
      break;
    default:
      // Apply 50/30/20 rule
      break;
  }
}
```

### 6.5 Caching Strategy

**Cache Key:** `optimize:${sessionKey}:${hash(currentBudget)}:${priority}`

**Cache Duration:** 1 hour

**Cache Behavior:**
- If same inputs within 1 hour: Return cached result instantly
- If inputs changed: Bust cache and call API
- Display indicator: "Using recent AI suggestion" vs "Generating new optimization"

---

## 7. User Flows

### 7.1 First Visit Flow

```
User navigates to /budgeting
  ↓
Load budget data from session
  ↓
IF no budget data exists:
  ↓
  Show onboarding prompt
  "Let's set up your budget. What's your monthly income?"
  ↓
  User enters income
  ↓
  Generate default categories (preset list)
  ↓
  Set default budgets (50/30/20 rule)
  ↓
ELSE:
  ↓
  Display existing budget
  ↓
END
```

### 7.2 Edit Income Flow

```
User clicks edit icon on income section
  ↓
Modal opens with input field (pre-filled)
  ↓
User modifies amount
  ↓
User clicks "Save"
  ↓
Validate input (positive number)
  ↓
IF valid:
  ↓
  Update state
  Recalculate percentages
  Persist to session
  Show success toast: "Income updated"
  Close modal
  ↓
ELSE:
  ↓
  Show error: "Please enter valid amount"
  Keep modal open
```

### 7.3 Edit Category Budget Flow

```
User clicks edit on a category row
  ↓
Input field appears in budget column
  ↓
User types new amount
  ↓
User presses Enter (or clicks checkmark)
  ↓
Validate input
  ↓
IF valid:
  ↓
  Update category budget
  Recalculate totals
  Recalculate pie chart
  Show checkmark animation
  Persist to session
  ↓
ELSE:
  ↓
  Show error indicator
  Revert to original value
```

### 7.4 AI Optimization Flow

```
User views budgeting page
  ↓
User selects priority (or uses default "balanced")
  ↓
User clicks "Optimize Budget with AI"
  ↓
Show loading spinner
  ↓
Send API request to /api/budgeting/optimize
  ↓
Wait for response (15s timeout)
  ↓
IF success:
  ↓
  Display optimization results modal
  ↓
  Show summary: savings, rate, rationale
  Show changes table: category by category
  ↓
  User reviews changes
  ↓
  User clicks "Accept Changes":
    ↓
    Apply all new budget amounts
    Update table
    Update pie chart
    Persist to session
    Show success: "Budget optimized! Saving $X/month"
    Close modal
  ↓
  OR User clicks "Reject":
    ↓
    Close modal
    No changes applied
  ↓
  OR User clicks "Modify Priority":
    ↓
    Return to priority selector
    Keep modal open
    Allow re-optimization
  ↓
ELSE (error):
  ↓
  Show error message
  Offer retry button
  Offer manual budgeting option
```

### 7.5 Carousel Interaction Flow

```
User views upcoming events carousel
  ↓
Carousel auto-scrolls every 5 seconds
  ↓
User hovers over carousel:
  ↓
  Pause auto-scroll
  ↓
User clicks left/right arrows:
  ↓
  Scroll to prev/next card
  Reset auto-scroll timer
  ↓
User clicks on event card:
  ↓
  Show event details modal
  Display full info about subscription/income
  Offer actions:
    - For subscriptions: "Pause" or "Cancel"
    - For income: "View history"
```

---

## 8. API Specifications

### 8.1 Get Budget Data

**Endpoint:** `GET /api/budgeting/data`

**Headers:**
```
x-ns-session: ns:session:uuid
```

**Query Params:**
```
?period=2025-10  (optional, defaults to current month)
```

**Response:**
```json
{
  "data": {
    "monthlyIncome": 5500,
    "categories": [
      {
        "id": "cat_health",
        "name": "Health",
        "icon": "heart",
        "color": "#10B981",
        "actualSpend": 250,
        "budgetedAmount": 300,
        "percentOfIncome": 5.45,
        "transactionCount": 8,
        "trend": -5.2,
        "isEssential": false
      }
      // ... more categories
    ],
    "totalSpent": 3845,
    "totalBudgeted": 5225,
    "remainingBudget": 275,
    "period": "2025-10",
    "lastUpdated": "2025-10-12T14:20:00Z"
  }
}
```

### 8.2 Update Income

**Endpoint:** `PUT /api/budgeting/income`

**Headers:**
```
x-ns-session: ns:session:uuid
Content-Type: application/json
```

**Body:**
```json
{
  "monthlyIncome": 6000
}
```

**Response:**
```json
{
  "data": {
    "monthlyIncome": 6000,
    "categories": [ /* updated with new percentages */ ],
    "message": "Income updated successfully"
  }
}
```

### 8.3 Update Category Budget

**Endpoint:** `PUT /api/budgeting/category/:categoryId`

**Headers:**
```
x-ns-session: ns:session:uuid
Content-Type: application/json
```

**Body:**
```json
{
  "budgetedAmount": 250
}
```

**Response:**
```json
{
  "data": {
    "category": {
      "id": "cat_health",
      "name": "Health",
      "budgetedAmount": 250,
      "percentOfIncome": 4.54
    },
    "totalBudgeted": 5175,
    "remainingBudget": 325
  }
}
```

### 8.4 Get Upcoming Events

**Endpoint:** `GET /api/budgeting/upcoming-events`

**Headers:**
```
x-ns-session: ns:session:uuid
```

**Query Params:**
```
?days=30  (optional, default 30)
```

**Response:**
```json
{
  "data": {
    "events": [
      {
        "id": "evt_001",
        "type": "subscription",
        "title": "Netflix Premium",
        "amount": -15.99,
        "date": "2025-10-15",
        "category": "Entertainment",
        "status": "pending",
        "merchantLogo": "https://logo.clearbit.com/netflix.com",
        "isRecurring": true,
        "nextOccurrence": "2025-11-15"
      },
      {
        "id": "evt_002",
        "type": "income",
        "title": "Paycheck",
        "amount": 2750,
        "date": "2025-10-16",
        "status": "confirmed",
        "isRecurring": true,
        "nextOccurrence": "2025-10-30"
      }
      // ... more events
    ],
    "totalUpcomingExpenses": -245.50,
    "totalUpcomingIncome": 5500
  }
}
```

### 8.5 Optimize Budget (AI)

**Endpoint:** `POST /api/budgeting/optimize`

**Headers:**
```
x-ns-session: ns:session:uuid
Content-Type: application/json
```

**Body:**
```json
{
  "priority": "saving",
  "customPriority": null,
  "constraints": {
    "lockCategories": ["Housing", "Healthcare"],
    "minSavingsRate": 15
  }
}
```

**Response:** (See section 6.3 for full response structure)

---

## 9. UI/UX Requirements

### 9.1 Design System

**Colors:**

| Purpose | Color | Hex |
|---------|-------|-----|
| Primary | Blue | #3B82F6 |
| Success | Green | #10B981 |
| Warning | Orange | #F59E0B |
| Danger | Red | #EF4444 |
| Over Budget | Light Red | #FEE2E2 |
| Under Budget | Light Green | #D1FAE5 |
| Neutral | Gray | #6B7280 |

**Typography:**

| Element | Font | Size | Weight |
|---------|------|------|--------|
| Page Title | Inter | 32px | 700 |
| Section Title | Inter | 24px | 600 |
| Body | Inter | 16px | 400 |
| Table Header | Inter | 14px | 600 |
| Table Cell | Inter | 14px | 400 |
| Button | Inter | 16px | 500 |

**Spacing:**

| Size | Value |
|------|-------|
| xs | 4px |
| sm | 8px |
| md | 16px |
| lg | 24px |
| xl | 32px |
| 2xl | 48px |

### 9.2 Accessibility

**Requirements:**
- ARIA labels on all interactive elements
- Keyboard navigation support (Tab, Enter, Escape)
- Focus indicators on all focusable elements
- Screen reader announcements for dynamic changes
- Color contrast ratio: Minimum 4.5:1 for text
- Alt text for all icons and images

**Keyboard Shortcuts:**
- `E`: Edit income
- `O`: Open AI optimizer
- `Tab`: Navigate through table rows
- `Enter`: Edit selected category
- `Esc`: Cancel edit/close modal
- `Arrow Left/Right`: Navigate carousel

**Screen Reader Support:**
```html
<button aria-label="Optimize budget with AI">
  🤖 Optimize Budget with AI
</button>

<table aria-label="Budget categories table">
  <thead>
    <tr>
      <th scope="col">Category</th>
      <th scope="col">Actual Spend</th>
      <th scope="col">Budget</th>
      <th scope="col">Difference</th>
    </tr>
  </thead>
</table>

<div role="region" aria-label="Upcoming financial events" aria-live="polite">
  <!-- Carousel content -->
</div>
```

### 9.3 Animations & Transitions

**Timing:**
- Fast: 150ms (hover effects, button presses)
- Medium: 300ms (modals, dropdowns)
- Slow: 500ms (page transitions, charts)

**Effects:**
- Modal entrance: Fade in + scale up
- Table row edit: Highlight + fade
- Chart updates: Smooth interpolation
- Carousel scroll: Smooth slide (300ms ease-out)
- Button click: Scale down slightly (0.98)
- Success actions: Checkmark animation (bounce)

**Loading States:**
- Skeleton screens for initial load
- Spinner for AI optimization (with progress text)
- Pulse animation for pending actions

### 9.4 Responsive Design

**Mobile (< 768px):**
```
┌─────────────────────┐
│ Header              │
├─────────────────────┤
│ Income: $5,500 ✏️   │
├─────────────────────┤
│ [Pie Chart]         │
│ Full width          │
├─────────────────────┤
│ [Table]             │
│ Scrollable →        │
├─────────────────────┤
│ [Carousel]          │
│ 1 card visible      │
├─────────────────────┤
│ [AI Optimizer]      │
│ Stack buttons       │
└─────────────────────┘
```

**Tablet (768px - 1024px):**
```
┌───────────────────────────┐
│ Header                     │
├─────────────┬──────────────┤
│ Income      │              │
├─────────────┴──────────────┤
│ [Pie Chart] | [Table]      │
│             |              │
├────────────────────────────┤
│ [Carousel - 2 cards]       │
├────────────────────────────┤
│ [AI Optimizer]             │
└────────────────────────────┘
```

**Desktop (> 1024px):**
- Full layout as shown in section 4.1

### 9.5 Empty States

**No Budget Data:**
```
┌─────────────────────────────┐
│  📊 No Budget Yet            │
│                              │
│  Let's set up your budget!   │
│  [Get Started]               │
└─────────────────────────────┘
```

**No Spending Data:**
```
┌─────────────────────────────┐
│  💳 No Transactions          │
│                              │
│  Start tracking expenses to  │
│  see your spending breakdown │
└─────────────────────────────┘
```

**No Upcoming Events:**
```
┌─────────────────────────────┐
│  📅 All Clear!               │
│                              │
│  No upcoming subscriptions   │
│  or payments in next 30 days │
└─────────────────────────────┘
```

---

## 10. State Management

### 10.1 React State Structure

```typescript
// BudgetingPage.tsx main state
interface BudgetingPageState {
  budget: BudgetState | null;
  upcomingEvents: UpcomingEvent[];
  isLoading: boolean;
  isOptimizing: boolean;
  optimizationResult: AIOptimizationResponse | null;
  selectedPriority: string;
  customPriority: string;
  error: string | null;
  
  // UI state
  isIncomeModalOpen: boolean;
  editingCategoryId: string | null;
  isOptimizationModalOpen: boolean;
}
```

### 10.2 React Query Hooks

```typescript
// /hooks/useBudgeting.ts

export function useBudgetData(period: string) {
  return useQuery({
    queryKey: ['budgeting', 'data', period],
    queryFn: async () => {
      const res = await fetch(`/api/budgeting/data?period=${period}`, {
        headers: { 'x-ns-session': getSessionKey() }
      });
      return res.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUpdateIncome() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (income: number) => {
      const res = await fetch('/api/budgeting/income', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': getSessionKey(),
        },
        body: JSON.stringify({ monthlyIncome: income }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['budgeting', 'data']);
    },
  });
}

export function useUpdateCategoryBudget() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ categoryId, amount }: { categoryId: string; amount: number }) => {
      const res = await fetch(`/api/budgeting/category/${categoryId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': getSessionKey(),
        },
        body: JSON.stringify({ budgetedAmount: amount }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['budgeting', 'data']);
    },
  });
}

export function useUpcomingEvents() {
  return useQuery({
    queryKey: ['budgeting', 'upcoming-events'],
    queryFn: async () => {
      const res = await fetch('/api/budgeting/upcoming-events', {
        headers: { 'x-ns-session': getSessionKey() }
      });
      return res.json();
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useOptimizeBudget() {
  return useMutation({
    mutationFn: async (request: AIOptimizationRequest) => {
      const res = await fetch('/api/budgeting/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': getSessionKey(),
        },
        body: JSON.stringify(request),
      });
      
      if (!res.ok) {
        throw new Error('Optimization failed');
      }
      
      return res.json();
    },
  });
}
```

### 10.3 Local Storage

**Stored Data:**
- Session key: `ns:sessionKey`
- Last viewed period: `ns:budgeting:lastPeriod`
- AI priority preference: `ns:budgeting:lastPriority`

**Cache Strategy:**
- Cache AI responses: `ns:budgeting:aiCache:{hash}`
- TTL: 1 hour
- Clear on income/budget changes

---

## 11. Implementation Checklist

### Phase 1: Basic Structure ✓
- [ ] Create `/budgeting` route
- [ ] Set up main `BudgetingPage.tsx` component
- [ ] Implement basic layout (header, sections)
- [ ] Add responsive grid system

### Phase 2: Income & Categories ✓
- [ ] Build `IncomeSection` component
- [ ] Create income edit modal
- [ ] Implement validation and update logic
- [ ] Build category data table
- [ ] Add inline editing for budgets
- [ ] Implement sorting functionality

### Phase 3: Visualization ✓
- [ ] Integrate Recharts library
- [ ] Build `SpendingPieChart` component
- [ ] Implement hover tooltips
- [ ] Add click-to-focus functionality
- [ ] Create responsive chart sizing

### Phase 4: Upcoming Events ✓
- [ ] Install carousel library
- [ ] Build `UpcomingEventsCarousel` component
- [ ] Create `EventCard` component
- [ ] Implement auto-scroll functionality
- [ ] Add navigation controls
- [ ] Fetch upcoming events data

### Phase 5: AI Integration ✓
- [ ] Set up Google Gemini API connection
- [ ] Create `/api/budgeting/optimize` endpoint
- [ ] Build prompt engineering logic
- [ ] Implement `AIBudgetOptimizer` component
- [ ] Create `PrioritySelector` UI
- [ ] Build optimization results modal
- [ ] Add accept/reject flow
- [ ] Implement error handling & fallbacks

### Phase 6: API Endpoints ✓
- [ ] `GET /api/budgeting/data`
- [ ] `PUT /api/budgeting/income`
- [ ] `PUT /api/budgeting/category/:id`
- [ ] `GET /api/budgeting/upcoming-events`
- [ ] `POST /api/budgeting/optimize`

### Phase 7: State Management ✓
- [ ] Set up React Query hooks
- [ ] Implement cache invalidation
- [ ] Add optimistic updates
- [ ] Configure error boundaries

### Phase 8: Polish & Accessibility ✓
- [ ] Add loading states (skeletons, spinners)
- [ ] Implement empty states
- [ ] Add success/error toasts
- [ ] Keyboard navigation support
- [ ] ARIA labels and roles
- [ ] Screen reader testing
- [ ] Color contrast validation

### Phase 9: Testing ✓
- [ ] Unit tests for calculations
- [ ] Component tests (React Testing Library)
- [ ] API endpoint tests
- [ ] Integration tests for AI flow
- [ ] E2E tests (Playwright)
- [ ] Accessibility audit

### Phase 10: Documentation ✓
- [ ] Add code comments
- [ ] Document API endpoints
- [ ] Create user guide
- [ ] Write developer README

---

## Appendix A: Default Budget Categories

When initializing a new budget, use these default categories:

```typescript
const DEFAULT_CATEGORIES: BudgetCategory[] = [
  {
    id: 'cat_housing',
    name: 'Housing',
    icon: 'home',
    color: '#EF4444',
    budgetedAmount: 0, // 30% of income
    isEssential: true,
  },
  {
    id: 'cat_transportation',
    name: 'Transportation',
    icon: 'car',
    color: '#F59E0B',
    budgetedAmount: 0, // 15% of income
    isEssential: true,
  },
  {
    id: 'cat_food',
    name: 'Food & Dining',
    icon: 'utensils',
    color: '#10B981',
    budgetedAmount: 0, // 12% of income
    isEssential: true,
  },
  {
    id: 'cat_utilities',
    name: 'Utilities',
    icon: 'bolt',
    color: '#3B82F6',
    budgetedAmount: 0, // 5% of income
    isEssential: true,
  },
  {
    id: 'cat_healthcare',
    name: 'Healthcare',
    icon: 'heart',
    color: '#EC4899',
    budgetedAmount: 0, // 8% of income
    isEssential: true,
  },
  {
    id: 'cat_insurance',
    name: 'Insurance',
    icon: 'shield',
    color: '#8B5CF6',
    budgetedAmount: 0, // 5% of income
    isEssential: true,
  },
  {
    id: 'cat_savings',
    name: 'Savings',
    icon: 'piggy-bank',
    color: '#059669',
    budgetedAmount: 0, // 10% of income
    isEssential: false,
  },
  {
    id: 'cat_fitness',
    name: 'Fitness',
    icon: 'dumbbell',
    color: '#6366F1',
    budgetedAmount: 0, // 3% of income
    isEssential: false,
  },
  {
    id: 'cat_entertainment',
    name: 'Entertainment',
    icon: 'tv',
    color: '#8B5CF6',
    budgetedAmount: 0, // 5% of income
    isEssential: false,
  },
  {
    id: 'cat_shopping',
    name: 'Shopping',
    icon: 'shopping-bag',
    color: '#F97316',
    budgetedAmount: 0, // 4% of income
    isEssential: false,
  },
  {
    id: 'cat_subscriptions',
    name: 'Subscriptions',
    icon: 'repeat',
    color: '#14B8A6',
    budgetedAmount: 0, // 3% of income
    isEssential: false,
  },
];
```

**Initial Budget Distribution (50/30/20 Rule):**
- 50% Needs (Essential categories)
- 30% Wants (Non-essential categories)
- 20% Savings/Investing

---

## Appendix B: Google Gemini API Setup

### Installation

```bash
npm install @google/generative-ai
```

### Environment Configuration

```bash
# .env.local
GOOGLE_GEMINI_API_KEY=your_api_key_here
```

### API Client Setup

```typescript
// /lib/ai/gemini.ts
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!);

export async function generateBudgetOptimization(
  prompt: string
): Promise<string> {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  
  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  
  return text;
}

export async function streamBudgetOptimization(
  prompt: string,
  onChunk: (chunk: string) => void
): Promise<void> {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  
  const result = await model.generateContentStream(prompt);
  
  for await (const chunk of result.stream) {
    const chunkText = chunk.text();
    onChunk(chunkText);
  }
}
```

### Rate Limits

- Free tier: 60 requests per minute
- Paid tier: 1000 requests per minute
- Implement client-side throttling
- Cache responses aggressively

---

## Appendix C: Mock Data Examples

### Sample Budget State

```typescript
const MOCK_BUDGET_STATE: BudgetState = {
  monthlyIncome: 5500,
  categories: [
    {
      id: 'cat_housing',
      name: 'Housing',
      icon: 'home',
      color: '#EF4444',
      actualSpend: 1800,
      budgetedAmount: 1650,
      percentOfIncome: 30,
      transactionCount: 1,
      trend: 0,
      isEssential: true,
    },
    {
      id: 'cat_food',
      name: 'Food & Dining',
      icon: 'utensils',
      color: '#10B981',
      actualSpend: 650,
      budgetedAmount: 660,
      percentOfIncome: 12,
      transactionCount: 42,
      trend: 8.2,
      isEssential: true,
    },
    {
      id: 'cat_fitness',
      name: 'Fitness',
      icon: 'dumbbell',
      color: '#6366F1',
      actualSpend: 180,
      budgetedAmount: 165,
      percentOfIncome: 3,
      transactionCount: 8,
      trend: -5.1,
      isEssential: false,
    },
    {
      id: 'cat_entertainment',
      name: 'Entertainment',
      icon: 'tv',
      color: '#8B5CF6',
      actualSpend: 320,
      budgetedAmount: 275,
      percentOfIncome: 5,
      transactionCount: 15,
      trend: 12.5,
      isEssential: false,
    },
  ],
  totalSpent: 2950,
  totalBudgeted: 2750,
  remainingBudget: 2750,
  period: '2025-10',
  lastUpdated: '2025-10-12T10:00:00Z',
};
```

### Sample Upcoming Events

```typescript
const MOCK_UPCOMING_EVENTS: UpcomingEvent[] = [
  {
    id: 'evt_001',
    type: 'subscription',
    title: 'Netflix Premium',
    amount: -15.99,
    date: '2025-10-15',
    category: 'Entertainment',
    status: 'pending',
    merchantLogo: 'https://logo.clearbit.com/netflix.com',
    isRecurring: true,
    nextOccurrence: '2025-11-15',
  },
  {
    id: 'evt_002',
    type: 'income',
    title: 'Paycheck - Tech Corp',
    amount: 2750,
    date: '2025-10-16',
    status: 'confirmed',
    isRecurring: true,
    nextOccurrence: '2025-10-30',
  },
  {
    id: 'evt_003',
    type: 'subscription',
    title: 'Spotify Premium',
    amount: -9.99,
    date: '2025-10-18',
    category: 'Entertainment',
    status: 'pending',
    merchantLogo: 'https://logo.clearbit.com/spotify.com',
    isRecurring: true,
    nextOccurrence: '2025-11-18',
  },
  {
    id: 'evt_004',
    type: 'subscription',
    title: 'Planet Fitness',
    amount: -45.00,
    date: '2025-10-20',
    category: 'Fitness',
    status: 'pending',
    isRecurring: true,
    nextOccurrence: '2025-11-20',
  },
];
```

---

## Document End

**This document provides complete specifications for building the NorthStar Budgeting Page with AI-powered optimization.**

All implementation details, API contracts, component structures, and user flows are defined for autonomous development.



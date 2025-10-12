# AI Portfolio Allocator

## Overview
The AI Portfolio Allocator is a new feature on the investing page that allows users to dynamically adjust their portfolio allocations using natural language prompts. It sits next to the AI Copilot chat feature and provides an interactive way to reallocate investments.

## Features

### 1. **Natural Language Input**
Users can describe their investment preferences in plain English:
- "I want to invest more in tech stocks like Apple and Google"
- "Shift to 60% bonds and 40% stocks for a safer portfolio"
- "Increase my allocation to index funds"

### 2. **AI-Powered Analysis**
- Uses Gemini AI to analyze requests and generate optimal allocations
- Maintains proper diversification
- Respects user's risk profile
- Provides detailed explanations for each change

### 3. **Visual Results Display**
Similar to the AI Budget Optimizer, results show:
- Typing animation for AI explanation
- Summary of changes
- Detailed breakdown of each allocation change
- Before/after percentages

### 4. **Persistent Changes**
When users accept the new allocation:
- Portfolio is updated in real-time
- Changes persist across sessions
- Dashboard pie chart updates immediately
- Investing page reflects new allocations

## Implementation Details

### Components
- **`AIPortfolioAllocator.tsx`**: Main component with UI and state management
- **`InvestDashboard.tsx`**: Integrated the allocator next to performance insights

### API Endpoints
- **POST `/api/invest/reallocate`**: Generates new allocations based on user prompt
  - Takes: `prompt` (string), `currentAllocations` (array)
  - Returns: `newAllocations`, `changes`, `explanation`, `summary`
  
- **PUT `/api/invest/portfolio`**: Updates portfolio allocations
  - Takes: `allocations` (array)
  - Updates session data and invalidates queries

### Hooks
- **`useUpdatePortfolioAllocations()`**: React Query hook for updating allocations
  - Automatically invalidates portfolio summary on success
  - Triggers UI refresh across dashboard and investing pages

### Data Flow
1. User enters prompt → POST `/api/invest/reallocate`
2. Gemini AI analyzes and generates allocations
3. User accepts → `useUpdatePortfolioAllocations()` → PUT `/api/invest/portfolio`
4. Session data updates in `mockStore`
5. React Query invalidates `['invest', 'summary']`
6. All components using `usePortfolioSummary()` refetch
7. Dashboard pie chart updates with new data

## Usage

### From the Investing Page
1. Navigate to `/investing`
2. Scroll down to the "AI Tools Section"
3. Click on "AI Portfolio Allocator" card
4. Enter your investment preferences
5. Click "Generate New Allocation"
6. Review the AI's suggestions
7. Click "Accept & Apply" or "Reject"

### Example Prompts
- "I want 40% in tech stocks"
- "Make my portfolio more conservative with 60% bonds"
- "Focus on growth with more equity exposure"
- "Shift 20% from bonds to international stocks"
- "Balance between VTI and VOO"

## Technical Notes

- **Fallback Mode**: If Gemini API is unavailable, uses keyword-based fallback logic
- **Validation**: All allocations are validated to sum to 100%
- **Type Safety**: Full TypeScript support with proper types
- **Error Handling**: Graceful error messages for network/API failures
- **Animation**: Smooth typing animation for AI explanations (15ms per character)

## Future Enhancements
- Support for adding new assets to portfolio
- Historical tracking of allocation changes
- Comparison view between current and previous allocations
- Export/share allocation strategies
- AI-powered rebalancing recommendations based on market conditions


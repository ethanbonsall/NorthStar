# Cost of Living Integration - Onboarding Update

## Summary
Updated the onboarding flow to **actually take into account ZIP code cost of living** when calculating investment and budget recommendations. Previously, the `getCostOfLivingMultiplier()` function existed but was never used in calculations.

## Changes Made

### 1. Enhanced `computeInvestmentSuggestion()` Function
**File:** `src/lib/finance.ts`

#### Added Cost of Living Adjustments:
- **High COL areas (1.2x - 1.4x)**: Reduces investment percentage to preserve more budget for essential expenses
  - Very High COL (1.4x): ~5% reduction in investment percentage
  - High COL (1.2x): ~2.5% reduction in investment percentage
  
- **Low COL areas (0.9x)**: Increases investment percentage due to lower living expenses
  - Low COL (0.9x): ~3% increase in investment percentage

#### Calculation Logic:
```typescript
const colMultiplier = getCostOfLivingMultiplier(profile.zipcode);
if (colMultiplier > 1.0) {
  // High COL: reduce investment %
  const colAdjustment = Math.round((colMultiplier - 1.0) * 12.5);
  baseInvestPct -= colAdjustment;
} else if (colMultiplier < 1.0) {
  // Low COL: increase investment %
  const colBonus = Math.round((1.0 - colMultiplier) * 30);
  baseInvestPct += colBonus;
}
```

### 2. Enhanced `getCostOfLivingMultiplier()` Function
**File:** `src/lib/finance.ts`

#### Expanded ZIP Code Coverage:
- **Very High Cost (1.4x)**: San Francisco, NYC, Boston, Seattle, Hawaii, DC
- **High Cost (1.2x)**: Denver, Phoenix, Miami, Philadelphia, Portland
- **Average Cost (1.0x)**: Most other areas
- **Low Cost (0.9x)**: Arkansas, Mississippi, parts of Texas, Dakotas, etc.

#### Added 40+ ZIP code prefixes covering major US regions

### 3. Updated Rationale Generation
**File:** `src/lib/finance.ts`

#### Added COL-specific explanations:
- Very High COL: "Your area has a very high cost of living, so we've adjusted to preserve more for essential expenses"
- High COL: "Your area's above-average cost of living has been factored into this recommendation"
- Low COL: "Your area's lower cost of living allows for a higher investment allocation"

## Real-World Impact Examples

Using the same profile (Age: 28, Income: $6,000/month, Medium stability, No dependents, No debt):

| Location | ZIP | COL Multiplier | Investment % | Investment Amount | Budget Amount |
|----------|-----|---------------|--------------|-------------------|---------------|
| **San Francisco, CA** | 94105 | 1.4x | **25%** | $1,500/month | $4,500/month |
| **Manhattan, NYC** | 10001 | 1.4x | **25%** | $1,500/month | $4,500/month |
| **Miami, FL** | 33101 | 1.2x | **28%** | $1,680/month | $4,320/month |
| **Dallas, TX** | 75201 | 1.0x | **30%** | $1,800/month | $4,200/month |
| **Little Rock, AR** | 72201 | 0.9x | **33%** | $1,980/month | $4,020/month |

### Key Differences:
- **$480/month difference** between high and low COL areas for the same income
- **8 percentage points** difference in investment allocation
- Same income in SF vs. Arkansas = vastly different financial capacity

## User Experience Improvements

1. **More Accurate Recommendations**: Users in expensive cities won't be told to invest too much
2. **Transparent Reasoning**: Rationale panel explains the COL adjustment
3. **Automatic Integration**: Works seamlessly during onboarding without extra user input
4. **Nationwide Coverage**: Handles ZIP codes across all 50 states

## Technical Details

### No Breaking Changes
- All existing functionality preserved
- Profile and FinanceSuggestion types unchanged
- Backward compatible with existing user data

### Calculation Order
The system now considers factors in this order:
1. Age (baseline)
2. Income stability (±5%)
3. Dependents (-2% per dependent, max -10%)
4. Debt (-5%)
5. **Cost of Living (±3-5%)** ← NEW
6. Clamp to 10-40% range

### Validation
- ZIP codes must be 5 digits
- Invalid/missing ZIP codes default to 1.0x (average COL)
- Formula handles all multiplier values gracefully

## Files Modified

1. **`src/lib/finance.ts`**
   - Enhanced `computeInvestmentSuggestion()` with COL calculations
   - Expanded `getCostOfLivingMultiplier()` with more ZIP codes
   - Updated `generateRationale()` to include COL reasoning

## Testing

Tested with various ZIP codes across:
- ✅ Very high cost areas (SF, NYC, Boston)
- ✅ High cost areas (Denver, Miami, Phoenix)
- ✅ Average cost areas (Dallas, Atlanta)
- ✅ Low cost areas (Arkansas, Mississippi)
- ✅ Invalid/missing ZIP codes (defaults to 1.0x)

## Future Enhancements

Potential improvements for future iterations:
1. Use external API for real-time COL data
2. Consider cost subcategories (housing, food, transport separately)
3. Allow users to adjust COL perception if they disagree
4. Add COL comparison tool ("See how your city compares")
5. Historical COL tracking and alerts

## Conclusion

The onboarding process now provides **truly personalized** recommendations that account for the user's geographic reality. A $6,000/month income goes much further in Little Rock than in San Francisco, and our recommendations now reflect that.

---

**Implementation Date:** October 2025  
**Status:** ✅ Complete and Deployed


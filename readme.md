# 🌟 NorthStar - AI-Backed Budgeting & Investing

An AI-assisted personal finance application that helps users manage their budget and build personalized investment portfolios.

## 🚀 Quick Start

```bash
# Switch to proper branch
git switch a

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📱 What's Built

### ✅ Fully Functional

1. **Onboarding Flow** - Complete 3-step wizard with real-time calculations
2. **Dashboard** - Overview with KPIs, charts, and navigation
3. **Session Management** - localStorage-based user sessions
4. **Financial Calculations** - Intelligent invest/budget split recommendations

### 🚧 Ready for Development

1. **Budgeting Page** - Placeholder with specifications (for your partner)
2. **Investing Page** - Placeholder with specifications (for you)

## 📂 Key Files

- **`SYSTEM_DESIGN.md`** - Complete technical specification (200+ pages)
- **`DEVELOPMENT.md`** - Detailed development guide for both developers
- **`src/app/`** - All pages and API routes
- **`src/components/`** - Reusable UI components
- **`src/lib/finance.ts`** - Core financial calculation logic
- **`src/types/index.ts`** - All TypeScript type definitions

## 🎯 Features

### Onboarding
- Age-based investment recommendations
- Location-aware cost of living adjustments
- Income stability analysis
- Real-time calculation preview
- Smart validation and error handling

### Dashboard
- Monthly income, investment, and budget KPIs
- Spending breakdown pie chart (mock data)
- Investment allocation visualization
- Quick navigation to all sections
- Reset demo functionality

## 🏗️ Architecture

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4.0
- **Charts**: Recharts 3.x
- **State**: React Context + localStorage
- **Data**: Mock in-memory store (no database for MVP)

## 🔄 User Flow

```
Landing → Onboarding (3 steps) → Dashboard → Budgeting/Investing
```

### Example Onboarding

1. **Age**: 28
2. **ZIP Code**: 94105
3. **Monthly Income**: $5,500
4. **Stability**: High

**Result**: Invest $1,375/month (25%) | Budget $4,125/month (75%)

## 🎨 Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 15.5.4 | React framework |
| React | 19.1.0 | UI library |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.0 | Styling |
| Recharts | 3.2.1 | Data visualization |
| Lucide React | 0.545.0 | Icons |

## 📖 Documentation

### For Developers

- **`DEVELOPMENT.md`** - Start here for development workflow
- **`SYSTEM_DESIGN.md`** - Complete technical specifications

### Division of Work

**Budgeting (Partner):**
- Spending analytics with charts
- Subscription management
- Cashflow timeline
- AI insights panel

**Investing (You):**
- Risk questionnaire
- Portfolio builder
- Investment dashboard
- AI copilot chat

## 🧪 Test the App

1. Start the dev server: `npm run dev`
2. Visit `http://localhost:3000`
3. Complete onboarding with sample data
4. Explore the dashboard
5. Check out placeholder pages

## 🗂️ Project Structure

```
NorthStar/
├── src/
│   ├── app/              # Next.js pages & API routes
│   ├── components/       # React components
│   ├── context/          # React Context providers
│   ├── lib/              # Utility functions
│   └── types/            # TypeScript definitions
├── public/               # Static assets
├── SYSTEM_DESIGN.md      # Technical specification
├── DEVELOPMENT.md        # Development guide
└── README.md             # This file
```

## 🎯 Next Steps

### Immediate
1. Review `DEVELOPMENT.md` for detailed setup
2. Read `SYSTEM_DESIGN.md` for your assigned section
3. Create your feature branch
4. Start building!

### For Budgeting Developer
- Implement spending analytics (Section 6 of SYSTEM_DESIGN.md)
- Build subscription manager
- Add cashflow visualization

### For Investing Developer
- Implement risk questionnaire (Section 7 of SYSTEM_DESIGN.md)
- Build portfolio builder
- Create AI copilot interface

## 🔐 Session Management

- **Session Key**: Auto-generated UUID in localStorage
- **Profile Data**: User age, income, location
- **Suggestions**: Investment/budget recommendations
- **Reset**: Clear all data with "Reset Demo" button

## 🎨 Design Tokens

### Colors
- **Primary**: Blue (#2563eb)
- **Success**: Green (#059669)
- **Warning**: Amber (#d97706)
- **Error**: Red (#dc2626)

### Typography
- **Font**: Geist Sans (system font)
- **Sizes**: sm (14px), base (16px), lg (18px), xl (20px)

## 🚀 Deployment

Ready to deploy on Vercel:

```bash
vercel
```

Or push to GitHub and connect to Vercel for automatic deployments.

## 📊 Mock Data

The app includes realistic mock data for:
- Budget snapshots with 7 categories
- Spending trends and transactions
- Subscriptions (Netflix, Spotify, etc.)
- All data is client-side for MVP demo

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Create a pull request
5. Get review from partner

## 📄 License

MIT License - Educational project for hackathons and demos.

## 💡 Tips

- **Use the system design doc** - It has complete API specs and data models
- **Check existing components** - Lots of reusable UI in `src/components/ui/`
- **Test frequently** - Run the dev server and test your changes live
- **Communicate** - Coordinate with your partner on shared dependencies

## 🎉 Features Highlight

### Intelligent Recommendations
- Age-based investment allocation (younger = more aggressive)
- Income stability adjustments
- Dependent-aware budget calculations
- Debt consideration in recommendations

### Beautiful UI
- Modern gradient backgrounds
- Responsive design (mobile & desktop)
- Smooth animations and transitions
- Accessible components

### Developer-Friendly
- Full TypeScript coverage
- Clear component hierarchy
- Comprehensive documentation
- Mock data for quick development

---

**Built with ❤️ for the NorthStar hackathon**

For questions or issues, refer to `DEVELOPMENT.md` or `SYSTEM_DESIGN.md`.

**Ready to build something amazing! 🚀**

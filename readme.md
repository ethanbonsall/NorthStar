# NorthStar - Financial Planning Web App

A comprehensive financial planning web application built with Next.js, TypeScript, and Tailwind CSS. NorthStar helps users create personalized investment portfolios based on their financial situation, risk tolerance, and goals.

## Features

### 🔐 Authentication System
- Sign in/Sign up with email and password
- Secure user session management
- Local storage persistence

### 📋 Personalized Questionnaire
- Age-based investment recommendations
- Job stability assessment
- Income variance analysis
- Location-based cost of living adjustments
- Dynamic risk level calculation

### 💰 Investment Calculator
- Monthly investment amount calculation
- Retirement target estimation
- Risk level assessment (Conservative, Moderate, Aggressive)
- Cost of living adjustments

### 📊 Portfolio Builder
- Direct-index-style portfolio templates
- Risk parity and factor tilt balancing
- Asset exclusion and overweight options
- Real-time portfolio allocation

### 🎨 Animated Dashboard
- Interactive portfolio visualization
- Pie charts showing asset allocation
- Hover explanations for each component
- Investment summary cards
- Responsive design

### 🤖 AI Financial Advisor
- Powered by Google Gemini AI
- Personalized financial advice based on user profile
- Real-time chat interface
- Context-aware recommendations
- Investment strategy guidance
- Portfolio optimization suggestions

### 📈 Portfolio Components
- **Stocks**: Total Stock Market (VTI), Tech Megacaps (QQQ), International (VXUS)
- **Bonds**: Intermediate Treasuries (VGIT), Short-term Treasuries (VGSH)
- **Real Estate**: REITs (VNQ)
- **Commodities**: Commodity ETFs (DJP)
- **Sector ETFs**: Energy (VDE), Healthcare (VHT)

## Technology Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Lucide React
- **State Management**: React Context API
- **AI**: Google Gemini API

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd NorthStar
```

2. Install dependencies:
```bash
npm install
```

3. Set up Google Gemini API (Free):
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Sign in with your Google account
   - Click "Get API Key" and create a new key
   - Create a `.env.local` file in the root directory:
   ```bash
   echo "GEMINI_API_KEY=your_api_key_here" > .env.local
   ```
   - Replace `your_api_key_here` with your actual API key
   - The app uses the free `gemini-2.5-flash` model via REST API

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout with AuthProvider
│   └── page.tsx           # Main page component
├── components/            # React components
│   ├── auth/             # Authentication components
│   ├── chatbot/          # AI chatbot components
│   ├── dashboard/        # Dashboard components
│   ├── questionnaire/   # Questionnaire components
│   └── ui/              # Reusable UI components
├── context/             # React Context providers
├── types/               # TypeScript type definitions
└── lib/                 # Utility functions
```

## Key Components

### AuthPage
- Handles user authentication flow
- Toggles between login and signup forms
- Manages questionnaire flow for new users

### Questionnaire
- Multi-step form collecting user financial data
- Calculates investment recommendations
- Progress tracking with animations

### Dashboard
- Main application interface
- Tabbed navigation (Overview, Portfolio, Settings)
- Investment summary and portfolio visualization

### PortfolioVisualization
- Interactive pie chart showing asset allocation
- Hover explanations for each component
- Risk level indicators

### PortfolioBuilder
- Custom portfolio creation tool
- Asset exclusion and overweight options
- Real-time portfolio generation

### ChatbotPage
- AI-powered financial advisor interface
- Real-time chat with Google Gemini
- Context-aware responses based on user profile
- Investment advice and portfolio recommendations

## Investment Logic

The app uses sophisticated algorithms to determine optimal investment strategies:

1. **Age-based adjustments**: Younger investors can take more risk
2. **Job stability factors**: Stable jobs allow for more aggressive investing
3. **Income variance**: Lower variance enables higher investment amounts
4. **Cost of living**: Adjusts recommendations based on local expenses
5. **Risk parity**: Balances portfolio risk across different asset classes

## Portfolio Explanations

Each portfolio component includes plain English explanations:
- "We added Intermediate Treasuries to stabilize drawdowns; weight = 25%"
- "Tech Megacaps for higher growth potential; weight = 15%"
- "Real estate for diversification; weight = 10%"

## Future Enhancements

- [ ] Real-time market data integration
- [ ] Advanced portfolio optimization algorithms
- [ ] Tax-loss harvesting strategies
- [ ] Rebalancing recommendations
- [ ] Performance tracking
- [ ] Social features and sharing
- [ ] Mobile app development

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For questions or support, please open an issue in the repository.
# ☀️ Surya-Shakti Solar Monitor
### *Your Personal Solar Energy Dashboard*

> Built with **Expo (React Native)** | Powered by **Grok AI (Grok)**

---

## 🎨 Color Theme

| Role | Color | Hex |
|------|-------|-----|
| Primary Background | Deep Black | `#0D0D0D` |
| Card Background | Charcoal | `#1C1C1E` |
| Primary Accent | Solar Yellow | `#FFD60A` |
| Secondary Accent | Amber Orange | `#FF9F0A` |
| Success / Surplus | Leaf Green | `#30D158` |
| Danger / Deficit | Soft Red | `#FF453A` |
| Text Primary | Pure White | `#FFFFFF` |
| Text Secondary | Light Grey | `#ABABAB` |
| Border / Divider | Dark Grey | `#2C2C2E` |

> **Design Philosophy:** High-contrast Yellow + Black theme for **outdoor sunlight readability**.
> Clean card-based layout. Minimal, bold, and purpose-driven.

---

## 📱 App Overview

**Surya-Shakti** is a simple, attractive React Native app for households with rooftop solar panels.
It helps users understand how much energy they **generate vs consume**, tracks their **savings in ₹**,
and gives **AI-powered suggestions** through a friendly chatbot called **Surya Mitra 🤖**.

The app turns raw energy data into a **Visual Energy Budget** and helps users graduate from
being mere consumers to **Prosumers** (Producer + Consumer). 

*Recently upgraded from local storage to a full-stack architecture with a Node.js/Express backend and MongoDB data persistence!*

---

## 🗂️ App Structure — 5 Screens (Bottom Tab Navigation)

```
App
├── 🏠 Dashboard       → Live energy overview & independence score
├── 📋 Log             → Enter daily generation & consumption
├── 📊 Report          → 30-day savings history & chart
├── 💡 Suggestions     → Tips based on weather & usage
└── 🤖 Chat            → AI Chatbot (Surya Mitra)
```

---

## ✨ Features

### 🏠 1. Dashboard Screen
- **Circular Progress Bar** (SVG) → shows Solar % vs Grid % usage
- **Net Energy Analytics:** View your overall 30-day aggregate totals.
- **Weather-Based Insights:** Intelligently group and analyze your energy performance based on specific weather conditions.
- **Dynamic Empty States:** Keeps the structure clean and professional even when no data is logged.
- **Today's Stats Cards:**
  - ⚡ Energy Generated (kWh)
  - 🏠 Energy Consumed (kWh)
  - 💰 Money Saved Today (₹)
  - 🌿 Green Independence Score (0–100)
- **Status Badge:** "⚡ Exporting to Grid" when surplus
- **Peak Alert Banner:** "🌞 High Sun! Run heavy appliances now"

---

### 📋 2. Log Screen
- Input: **kWh Generated today** (manual or simulated by weather)
- Input: **Current meter reading** (kWh consumed)
- Input: **Electricity rate** (₹ per unit) — saved for future use
- **Save Entry** button → stores to AsyncStorage
- Shows **last 7 entries** in a clean list

---

### 📊 3. Report Screen
- **Bar Chart** → Daily generation vs consumption (last 30 days)
- **2x2 Square Grid Summary:**
  - 💰 Total Saved This Month (₹)
  - ☀️ Best Generation Day
  - 📈 Average Daily Generation
  - 🔋 Export Days (over-generation count)

---

### 💡 4. Suggestions Screen
- **Dynamic tip cards** based on:
  - Today's weather condition
  - Generation vs consumption ratio
  - Time of day
- Example tips:
  - *"Run your washing machine between 11am–2pm for free solar power"*
  - *"Battery is low tonight — avoid heavy loads"*
  - *"Tomorrow looks sunny — schedule your water pump for morning"*

---

### 🤖 5. Chat Screen — Surya Mitra AI
**Powered by Grok AI (Grok API)**

When opened, shows **3 Quick-Action Buttons:**

| Button | What it does |
|--------|-------------|
| 📊 Today's Summary | Explains generation, consumption, savings, score in plain language |
| 💡 Suggestions for Tomorrow | Weather-based appliance scheduling advice |
| 📈 How to Improve? | Personalized tips based on 30-day usage pattern |

**Chat Features:**
- User can also **free-type** any energy question
- Bot responses use user's **actual daily data** as context
- Typing indicator while waiting for AI response
- User messages → right-aligned, **Yellow bubbles**
- Bot messages → left-aligned with 🤖 icon, **Charcoal cards**
- Full conversation history maintained within session

---

## 🧮 Core Calculations

```
Net Energy     = Generation (kWh) − Consumption (kWh)

Savings (₹)   = Net > 0  →  Net × Rate per unit
               = Net ≤ 0  →  ₹0 (drawing from grid)

Independence   = min(100, (Generation ÷ Consumption) × 100)
Score (0–100)

Status         = Net > 0  →  ✅ Surplus (Exporting to Grid)
               = Net < 0  →  ⚠️  Deficit (Using Grid Power)
               = Net = 0  →  ⚡ Balanced
```

---

## 🗄️ Data Storage & Backend

- **Backend Architecture:** Robust Node.js & Express RESTful API.
- **Database:** MongoDB (with Mongoose schemas) for permanent, scalable cloud data persistence.
- Replaced the initial `AsyncStorage` local implementation to support infinite history and real-time syncing.
- Each log entry structure (Mongoose Schema):

```json
{
  "date": "2026-05-15",
  "generation_kwh": 8.4,
  "consumption_kwh": 6.1,
  "rate_per_unit": 8,
  "weather": "Sunny",
  "savings": 18.4,
  "independence_score": 100,
  "status": "Surplus"
}
```

---

## 🤖 AI Chatbot — System Prompt Design

The Grok API is called with this context injected automatically:

```
You are Surya Mitra, a friendly solar energy assistant for Indian rural households.

User's Data Today:
- Generation: {X} kWh
- Consumption: {Y} kWh
- Net Savings: ₹{Z}
- Weather: {condition}
- Independence Score: {score}/100
- Electricity Rate: ₹{rate}/unit

Last 30 Days:
- Total Saved: ₹{total}
- Avg Daily Generation: {avg} kWh
- Best Day: {best} kWh
- Export Days: {n}

Rules:
- Speak in simple, warm, encouraging Hindi-English (Hinglish is fine)
- Use ₹ for all currency
- Give practical, actionable advice
- Keep responses short and friendly (2–4 lines max)
- Use emojis occasionally to feel friendly
```

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| Frontend | Expo (React Native) |
| Backend API | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Navigation | Expo Router / React Navigation (Bottom Tabs) |
| Storage | API Fetching (Replaced AsyncStorage) |
| Charts | react-native-svg + custom SVG bar chart |
| Circular Progress | react-native-svg |
| AI Chatbot | Groq API / LLaMA-3 (Replaced Grok) |
| Icons | @expo/vector-icons (Ionicons) |
| Fonts | Expo Google Fonts (Inter or Poppins) |

---

## 📦 Key Dependencies

```bash
# Frontend
npx expo install react-native-svg @expo/vector-icons
npm install @react-navigation/native @react-navigation/bottom-tabs react-native-safe-area-context react-native-screens

# Backend
npm install express mongoose dotenv cors
```

---

## 🚀 Getting Started

```bash
# 1. Start the Backend Server
cd backend
npm install
# Add .env with MONGODB_URI and PORT=5000
npm start

# 2. Start the Mobile App
cd ../surya-shakti
npm install
# Add .env with EXPO_PUBLIC_GROQ_API_KEY and EXPO_PUBLIC_API_URL
npx expo start -c
```

---

## 📁 Folder Structure

```
surya-shakti/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          → Dashboard
│   │   ├── log.tsx            → Generation Log
│   │   ├── report.tsx         → 30-Day Report
│   │   ├── suggestions.tsx    → Tips
│   │   └── chat.tsx           → Surya Mitra Chatbot
│   └── _layout.tsx            → Tab Navigator + Theme
├── components/
│   ├── CircularProgress.tsx   → SVG circular bar
│   ├── EnergyCard.tsx         → Stat card component
│   ├── BarChart.tsx           → SVG bar chart
│   └── ChatBubble.tsx         → Message bubble
├── utils/
│   ├── calculations.ts        → Energy math functions
│   ├── storage.ts             → API fetch helpers (MongoDB)
│   └── groqApi.ts             → Groq API call
├── constants/
│   └── theme.ts               → All colors & fonts
└── .env                       → API key (gitignored)

backend/
├── src/
│   ├── controllers/           → Logic for handling logs and chat
│   ├── models/                → MongoDB Mongoose schemas
│   ├── routes/                → Express API endpoints
│   └── server.js              → Express entry point
└── .env                       → MongoDB URI

```

---

## 🎯 Success Criteria

- [x] Accurately calculates **Net Savings in ₹** based on user-set rate
- [x] High-contrast **Yellow/Black** UI readable in direct sunlight
- [x] Handles **Over-generation** → shows "Exporting to Grid" state
- [x] AI chatbot uses **real user data** for personalized advice
- [x] Weather simulation changes **daily generation estimate**
- [x] Data **persists** across app restarts via AsyncStorage

---

## 💡 THE FULL BUILD PROMPT
Build a complete React Native app called "Surya-Shakti Solar Monitor" using Expo.
It is a solar energy dashboard for rural Indian households with a built-in AI chatbot.

COLOR THEME (strict):
- Background: #0D0D0D, Cards: #1C1C1E, Accent Yellow: #FFD60A
- Amber: #FF9F0A, Green: #30D158, Red: #FF453A
- Text White: #FFFFFF, Text Grey: #ABABAB, Border: #2C2C2E

NAVIGATION:
Bottom tab navigator with 5 tabs:
Dashboard | Log | Report | Suggestions | Chat

--- DASHBOARD TAB ---
- SVG Circular progress bar showing solar % vs grid %
- Stat cards: Generation (kWh), Consumption (kWh), Savings (₹), Independence Score (0-100)
- Weather selector: Sunny / Partly Cloudy / Cloudy / Rainy
  → Each weather auto-sets a simulated generation value
- Show "⚡ Exporting to Grid" yellow badge when surplus
- Show "🌞 High Sun! Run heavy appliances now" banner when sunny

--- LOG TAB ---
- Text input: kWh generated today
- Button: Simulate (uses weather-based value)
- Text input: kWh consumed today
- Text input: ₹ rate per unit
- Save button → stores entry with date to AsyncStorage
- List of last 7 entries below

--- REPORT TAB ---
- SVG bar chart: last 30 days generation vs consumption
- Summary cards: Total Saved (₹), Best Day, Avg Generation, Export Days

--- SUGGESTIONS TAB ---
- Dynamic tip cards based on weather + generation/consumption ratio
- At least 4 cards with icons and yellow accent borders

--- CHAT TAB (Surya Mitra 🤖) ---
- On open, show 3 quick-action yellow buttons:
  [📊 Today's Summary] [💡 Tomorrow's Plan] [📈 How to Improve]
- Free-text input at bottom with send button
- User messages: right-aligned yellow bubbles
- Bot messages: left-aligned charcoal cards with 🤖 icon
- Typing indicator (animated dots) while waiting
- Call Grok API via fetch
- Inject system prompt with all user data from AsyncStorage:
  Today's generation, consumption, savings, weather, independence score,
  30-day summary, electricity rate
- System persona: "You are Surya Mitra, a friendly solar energy assistant
  for Indian rural households. Use simple language, ₹ for currency,
  be warm and encouraging, give short practical tips."

CALCULATIONS:
net = generation - consumption
savings = net > 0 ? net * rate : 0
independence_score = Math.min(100, (generation/consumption) * 100)
status = net > 0 ? "Surplus" : net < 0 ? "Deficit" : "Balanced"

STORAGE:
Use AsyncStorage. Each entry: { date, generation_kwh, consumption_kwh,
rate_per_unit, weather, savings, independence_score, status }

DESIGN RULES:
- All screens dark background (#0D0D0D)
- Cards with #1C1C1E background and #2C2C2E border
- Yellow (#FFD60A) for all primary actions, highlights, and accents
- Rounded corners (borderRadius: 16) on all cards
- Bold white headings, grey subtitles
- Mobile-first, touch-friendly (min 48px buttons)
- Use Ionicons from @expo/vector-icons

Generate all files with complete working code.
```

---

## 🌟 Impact Goals

| Goal | Description |
|------|------------|
| ♻️ Renewable Transition | Accelerate clean energy adoption at household level |
| 🔋 Energy Security | Reduce load on the central power grid |
| 💰 Economic Savings | Lower electricity bills for rural families |
| 📊 Energy Literacy | Help citizens understand and optimize their energy use |

---

*Made with ☀️ for India's solar future*

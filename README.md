# NutriSnap — AI-Powered Calorie Tracker

Snap a photo of your meal and instantly get detailed nutrition information powered by Claude AI. NutriSnap detects multiple food items in a single photo, estimates portion sizes in grams, and calculates calories and macronutrients for each item.

## Features

- **AI Food Detection** — Upload or photograph any meal; Claude Vision identifies each food item automatically
- **Accurate Portion Estimation** — Estimates weight in grams per item with a confidence score
- **Full Macro Breakdown** — Calories, protein, carbs, and fat per item and total
- **Manual Correction** — Edit food names, adjust grams (macros recalculate automatically), add or remove items
- **Meal Logging** — Save meals with image, category (breakfast/lunch/dinner/snack), and notes
- **Daily Dashboard** — Calorie ring, macro progress rings, and remaining targets
- **Weekly Chart** — 7-day calorie bar chart with your goal reference line
- **Meal History** — Browse all past meals with thumbnails and full detail view
- **Custom Goals** — Set your daily calorie goal and macro targets
- **Demo Mode** — Works without any API keys using mock analysis data
- **Auth (optional)** — Clerk authentication when configured

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v3 + shadcn/ui |
| Database | PostgreSQL via Prisma ORM |
| AI | Anthropic Claude claude-sonnet-4-6 (Vision) |
| Auth | Clerk (optional) |
| Charts | Recharts |

## Project Structure

```
app/
├── (auth)/                    # Sign-in / sign-up pages
├── (dashboard)/               # Dashboard layout
│   ├── dashboard/page.tsx     # Daily overview
│   ├── scan/page.tsx          # Photo upload & AI analysis
│   ├── history/page.tsx       # Meal history
│   └── settings/page.tsx      # Goals & preferences
├── api/
│   ├── analyze-food/          # Claude Vision food analysis
│   ├── meals/                 # CRUD for meal logs
│   ├── settings/              # User nutrition goals
│   ├── daily-summary/         # Today's totals
│   └── weekly-summary/        # 7-day chart data
├── layout.tsx                 # Root layout (Clerk optional)
└── page.tsx                   # Landing page
components/
├── dashboard/                 # CalorieCard, MacroRing, WeeklyChart, RecentMeals
├── food/                      # ImageUploader, FoodItemEditor, AnalysisResults
├── layout/                    # Navbar (desktop sidebar + mobile bottom nav)
└── ui/                        # shadcn/ui base components
lib/
├── ai.ts                      # Claude API integration + mock fallback
├── auth.ts                    # Safe auth helper (Clerk optional)
├── db.ts                      # Prisma client singleton
└── utils.ts                   # Formatting, calculations
prisma/
├── schema.prisma              # Database schema
└── seed.ts                    # Sample data for testing
types/index.ts                 # Shared TypeScript types
```

## Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd Calorie-Tracker
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Required for full functionality
DATABASE_URL="postgresql://postgres:password@localhost:5432/calorie_tracker"
ANTHROPIC_API_KEY="sk-ant-..."

# Optional — enables user accounts
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/dashboard"
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/dashboard"
```

### 3. Set up the database

```bash
# Push schema to your database
npm run db:push

# (Optional) Seed with sample data
npm run db:seed
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Running Without API Keys (Demo Mode)

The app works fully without any API keys configured:

- **No `ANTHROPIC_API_KEY`** — Uses realistic mock food analysis data
- **No Clerk keys** — App runs without authentication; all data saved under `demo-user-1`

This is great for development and UI testing.

## Database Schema

### `UserSettings`
Stores per-user nutrition goals (calorieGoal, proteinGoal, carbsGoal, fatGoal).

### `Meal`
A logged meal with optional base64 image, category, timestamps, and cached totals.

### `MealItem`
Individual food item within a meal, including per-100g values for recalculation when grams are edited.

## AI Integration

Food images are sent to **Claude claude-sonnet-4-6** (Vision) with a structured prompt requesting JSON output with detected foods, estimated grams, calories, protein, carbs, fats, and confidence score per item. The response is validated in `lib/ai.ts`. If the AI call fails, mock data is returned so the UX is never broken.

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze-food` | Analyze food image with Claude AI |
| GET | `/api/meals` | List meals (`?date=`, `?limit=`, `?page=`) |
| POST | `/api/meals` | Save a new meal |
| GET | `/api/meals/[id]` | Get single meal |
| DELETE | `/api/meals/[id]` | Delete a meal |
| GET | `/api/settings` | Get user nutrition goals |
| PUT | `/api/settings` | Update nutrition goals |
| GET | `/api/daily-summary` | Today's totals (`?date=YYYY-MM-DD`) |
| GET | `/api/weekly-summary` | Last 7 days for charts |

## Useful Scripts

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run start        # Start production server
npm run db:push      # Sync schema to database
npm run db:generate  # Regenerate Prisma client
npm run db:studio    # Open Prisma Studio (database GUI)
npm run db:seed      # Seed sample data
```

## Setting Up Clerk (Optional)

1. Create a free account at [clerk.com](https://clerk.com)
2. Create a new application
3. Copy the Publishable Key and Secret Key to `.env.local`
4. Enable Email and/or Google sign-in in the Clerk dashboard
5. Restart the dev server

## Disclaimer

Nutritional values provided by NutriSnap are AI estimates and may not be 100% accurate. Always consult a registered dietitian or healthcare provider for medical nutrition guidance.

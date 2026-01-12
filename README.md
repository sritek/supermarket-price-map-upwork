# Jupiler Price Map - Ghent Supermarkets

A minimal, single-page web application displaying Jupiler crate (24×25cl) prices across supermarkets in Ghent, Belgium. Prices are visualized on an interactive map with a green-to-red color gradient indicating relative prices.

## Features

- **Static Map**: Non-zoomable, non-pannable map of Ghent centered on the city
- **Price Visualization**: Supermarkets displayed as colored dots (green = cheap, red = expensive)
- **Hover/Tap Tooltips**: View supermarket name, price, and last updated date
- **Admin Panel**: Password-protected CSV upload for data management
- **Analytics Ready**: Plausible analytics integration (privacy-friendly)
- **Interest CTA**: Minimal call-to-action for user interest collection

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Map**: Mapbox GL JS
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Mapbox account (for access token)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd supermarket-map

# Install dependencies
npm install

# Copy environment file
cp env.example .env.local

# Edit .env.local with your values
```

### Environment Variables

Create a `.env.local` file with the following:

```env
# Required: Mapbox access token
MAPBOX_ACCESS_TOKEN=pk.your_mapbox_token_here
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_mapbox_token_here

# Required: Admin password for CSV upload
ADMIN_PASSWORD=your_secure_password_here

# Optional: Plausible analytics domain
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=your-domain.com
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## CSV Data Format

Upload supermarket data via the admin panel (`/admin`) using the following CSV format:

```csv
name,latitude,longitude,price,updated_date
Colruyt Gent-Zuid,51.0380,3.7250,14.99,2026-01-10
Delhaize Kouter,51.0510,3.7230,16.49,2026-01-10
Albert Heijn Veldstraat,51.0530,3.7200,15.99,2026-01-10
```

### CSV Columns

| Column | Type | Description |
|--------|------|-------------|
| name | string | Supermarket name |
| latitude | number | GPS latitude (e.g., 51.0380) |
| longitude | number | GPS longitude (e.g., 3.7250) |
| price | number | Price in euros (e.g., 14.99) |
| updated_date | string | Date in YYYY-MM-DD format |

## Deployment

### Vercel (Recommended)

1. Push code to GitHub/GitLab
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

```bash
# Or deploy via CLI
npm i -g vercel
vercel
```

### Other Platforms

The app can be deployed to any platform supporting Next.js:
- Netlify
- Railway
- DigitalOcean App Platform

## Project Structure

```
supermarket-map/
├── app/
│   ├── page.tsx           # Main public page
│   ├── layout.tsx         # Root layout with analytics
│   ├── globals.css        # Tailwind + custom styles
│   ├── admin/
│   │   └── page.tsx       # Admin CSV upload page
│   └── api/
│       ├── supermarkets/  # GET supermarket data
│       └── upload/        # POST CSV upload
├── components/
│   ├── Map.tsx            # Mapbox map component
│   ├── Tooltip.tsx        # Hover/tap tooltip
│   ├── CTA.tsx            # Interest signal CTA
│   └── AdminUpload.tsx    # CSV upload form
├── lib/
│   ├── colors.ts          # Price-to-color gradient
│   ├── csv-parser.ts      # CSV parsing & validation
│   └── types.ts           # TypeScript interfaces
└── data/
    └── supermarkets.json  # Supermarket data storage
```

## Analytics Setup

### Plausible Analytics

1. Create account at [plausible.io](https://plausible.io)
2. Add your domain
3. Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` environment variable

### Tracked Events

- `map_interaction` - First hover/tap on a supermarket
- `cta_click` - CTA button clicked
- `cta_submit` - Email interest submitted

## Updating Data

1. Navigate to `/admin`
2. Enter admin password
3. Download CSV template or prepare your own
4. Upload CSV file
5. Data is immediately updated on the map

## License

All rights reserved. Code and assets belong to the client upon project completion.

---

Built with ❤️ for Ghent beer enthusiasts

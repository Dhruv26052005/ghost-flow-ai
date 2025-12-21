# Ghost Flow AI - Frontend

This is the frontend dashboard for Ghost Flow AI, built with React, TypeScript, Vite, and Tailwind CSS.

## Technology Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS 4** - Styling
- **Lucide React** - Icons

## Getting Started

### Install Dependencies

```bash
npm install
```

### Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/         # React components
│   ├── dashboard/     # Dashboard-specific components
│   ├── AIReasoningPanel.tsx
│   ├── ExecutionTimeline.tsx
│   ├── MonitoringDashboard.tsx
│   └── ...
├── hooks/             # Custom React hooks
├── types/             # TypeScript type definitions
├── data/              # Mock data
├── App.tsx            # Main app component
└── main.tsx           # App entry point
```

## Features

- Real-time workflow status monitoring
- AI reasoning visualization
- Execution timeline with step details
- Responsive design with dark theme
- Auto-refresh capabilities

## Configuration

The frontend connects to the backend API at `http://localhost:3000` by default. Update the API URL in the components if needed.

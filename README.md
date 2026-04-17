# Tax Loss Harvesting Dashboard

A modern, interactive React application built with Vite that helps users analyze and visualize their cryptocurrency tax loss harvesting opportunities. 

## Features
- **Real-time Tax Calculations**: Dynamically updates Net Capital Gains, Profits, and Losses as you select/deselect assets.
- **Tax Savings Estimation**: Displays an animated "savings banner" if your post-harvesting effective capital gains are lower than your pre-harvesting gains.
- **Smart Currency Formatting**: Automatically abbreviates large numbers (e.g., ₹104.39K) for readability, while allowing you to view the exact precision amount by hovering over it.
- **Interactive Holdings Table**: Sort assets by short-term or long-term gains natively by clicking on the column headers.
- **Responsive Layout**: Designed to be fully responsive. The tables are horizontally scrollable on mobile devices, and the layout smartly stacks for smaller screens.
- **Dark / Light Mode**: A fully featured theme toggler that instantly switches the entire dashboard aesthetic.

## Setup Instructions

Follow these simple steps to get the project running locally on your computer.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Installation
Open your terminal (PowerShell, Command Prompt, or VS Code Terminal) in the project folder and run:
```bash
npm install
```
*(Note: If you run into an execution policy error on Windows PowerShell, you can fix it by running `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` as an Administrator).*

### 2. Run the Development Server
Once the dependencies are installed, start the local Vite server:
```bash
npm run dev
```

### 3. View the App
Open your web browser and navigate to the local URL provided in the terminal (usually `http://localhost:5173`).

### 4. Testing on Mobile
To view the app on your mobile device:
1. Connect your phone and computer to the **same Wi-Fi network**.
2. Run the server with the host flag:
   ```bash
   npm run dev -- --host
   ```
3. Look for the **Network** URL in your terminal (e.g., `http://192.168.x.x:5173`) and enter that address into your mobile browser.

---

## Project Structure

```text
tax-loss-harvesting/
│
├── public/                 # Static assets
├── src/                    # Main source code directory
│   ├── App.jsx             # The core React component containing UI and logic
│   └── main.jsx            # The React entry point
│
├── index.html              # The main HTML template
├── styles.css              # Custom CSS styling and Dark Mode CSS variables
├── package.json            # Project dependencies and npm scripts
└── vite.config.js          # Vite configuration
```

---

## Assumptions Made During Development
- **Currency Abbreviation Format:** We assumed the use of the US-style `K` and `M` (Thousands/Millions) notation over the Indian `L` and `Cr` (Lakhs/Crores) notation for compactness, based on user preference. The `en-US` locale was specifically used in `Intl.NumberFormat` alongside the `INR` currency code to achieve this.
- **Data Source:** Currently, the application relies on hardcoded JSON payload structures (`HOLDINGS_RESPONSE` and `CG_RESPONSE`) directly inside `App.jsx` to simulate the Capital Gains API endpoints. In a production environment, these should be replaced with live API calls (e.g., using `fetch` or `axios` inside a `useEffect` hook).
- **Tax Rate:** A flat standard tax assumption of `30%` was used to calculate the hypothetical "Tax Savings" banner.

---

## Screenshots

### Desktop View (Light Theme)
![Desktop View (Light)](./public/screenshot-desktop-light.png)

### Desktop View (Dark Theme)
![Desktop View (Dark)](./public/screenshot-desktop-dark.png)

### Mobile View (Light Theme)
![Mobile View (Light)](./public/screenshot-mobile-light.jpeg)

### Mobile View (Dark Theme)
![Mobile View (Dark)](./public/screenshot-mobile-dark.jpeg)

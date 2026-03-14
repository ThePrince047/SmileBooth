# ✨ SmileStudio

A modern, web-based Photo Booth application built with React and Vite. SmileStudio brings the fun of a classic photo booth right to your browser with dynamic layouts, beautiful image filters, and an animated, interactive user experience!

## 🌟 Features

- **Virtual Booth Experience:** Enjoy an interactive "insert coin" start and a curtain-reveal animation using Framer Motion.
- **Dynamic Layouts:** Choose your favorite photo style:
  - 1 Photo Portrait
  - 3-Photo Vertical Strip
  - 4-Photo Vertical Strip
  - 2x2 Classic Grid
- **Real-Time Filters:** Apply beautifully crafted CSS filters to your webcam feed (Normal, Vintage, Cyberpunk, B&W, Soft Glow, Film).
- **Automated Capture:** Smooth countdowns between each shot for a hands-free snapping experience.
- **Cute Randomized Messages:** Every downloaded photo strip features a uniquely generated cute message at the bottom (e.g., "Capturing the magic! 🪄").
- **High-Quality Export:** Download your final branded photo strip securely and in high resolution using `html2canvas`.

## 🛠️ Tech Stack

- **Framework:** React + Vite
- **Animations:** Framer Motion
- **Webcam Integration:** `react-webcam`
- **Image Processing/Export:** `html2canvas`
- **Styling:** Pure Modern CSS (Glassmorphism, CSS Grid/Flexbox)

## 🚀 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/smilestudio.git
   ```

2. **Navigate to the project directory:**
   ```bash
   cd smilestudio
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:5173` to see SmileStudio in action!

## 📂 Project Structure

- `src/components/PhotoBooth.jsx`: Handles the initial entry animations (curtain and coin slot).
- `src/components/PhotoStudio.jsx`: The core engine for webcam control, filter application, layouts, and exporting.
- `src/components/*.css`: The stylesheets focusing on sleek animations and responsive, print-like layout properties.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](../../issues).

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

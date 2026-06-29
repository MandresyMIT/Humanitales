# 📚 Human History Book

An interactive web application that presents **human history as a digital book of 100 pages**, where each page represents a major historical event.

Each page is clickable and opens a detailed animated modal showing full information about the event.

---

## 🌍 Concept

History is visualized as a **storybook experience**:
- 100 pages = 100 historical events
- Each page is an interactive card
- Clicking a page opens a smooth animated popup
- Users explore history like flipping a digital book

---

## ✨ Features

- 📄 Dynamic generation of 100 history pages
- 🧠 JSON-based dataset structure
- 🎨 Clean interactive UI (emoji + title + page number)
- 🪄 Modal popup with smooth animations (fade + scale)
- ❌ Close modal via:
  - Close button
  - Outside click
  - ESC key
- 📱 Fully responsive design ready
- 🧩 Modular and readable JavaScript code

---

## 🧱 Data Structure

Each historical event follows this format:

```js
{
  page: number,
  emoji: string,
  title: string,
  year: string,
  type: string,
  description: string
}

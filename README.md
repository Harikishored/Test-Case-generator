# 🦙 Local AI Test Case Generator

A minimal, secure, and high-performance web application that converts user stories into structured manual test cases using local LLMs via **Ollama**. Perfect for QA engineers who want the power of AI without sending sensitive requirements to the cloud.

## ✨ Features

- **100% Private:** Runs entirely on your local machine. Your data remains yours.
- **Smart Generation:** Instantly transforms raw user stories into detailed test cases (Scenario, Preconditions, Steps, Test Data, Expected Results, and Priority).
- **Elaborate Steps:** Configured to generate detailed, step-by-step UI interactions suitable for manual testing.
- **Flexible Export:** Download results as **CSV** or copy to clipboard as **JSON** for easy integration with tools like Jira, TestRail, or Zephyr.
- **Modern UI:** A premium, responsive dashboard built with a focus on UX.
- **Customizable:** Works with any model supported by Ollama (Llama 3, Mistral, Gemma, etc.).

## 🚀 Getting Started

### Prerequisites

1.  **Node.js** (v18 or higher recommended)
2.  **Ollama** installed and running on your machine.
3.  A model pulled in Ollama (e.g., `ollama pull llama3`).

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/testcase-generator.git
    cd testcase-generator
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Start the application:
    ```bash
    npm start
    ```

4.  Open your browser and navigate to:
    `http://localhost:3000`

## 🛠️ Tech Stack

- **Frontend:** Vanilla HTML5, CSS3 (Custom Design System), JavaScript (ES6+)
- **Backend:** Node.js, Express
- **AI Integration:** Ollama API
- **Typography:** Google Fonts (Outfit)

## 📖 Usage

1.  Ensure Ollama is running (`ollama serve`).
2.  Enter the name of your local model (default is `llama3`).
3.  Paste your **User Story** or feature description.
4.  Click **Generate Test Cases**.
5.  Review the generated table and export as needed!

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request if you have ideas for new features or improvements.

## 📄 License

This project is licensed under the ISC License.

---
Built with ❤️ by [Your Name] using Antigravity.

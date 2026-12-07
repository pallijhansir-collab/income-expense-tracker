# MoneyMate – Income & Expense Tracker

A responsive browser-based income and expense tracker built using **HTML5, CSS3 and vanilla JavaScript (ES6+)**. No frameworks or backend are required.

## Features
- Add income and expense transactions with description, amount, type, category and date.
- Live total income, total expenses and balance summary.
- View, edit and delete transactions.
- Search by description/category and filter by income or expense.
- Form validation for required fields and positive amounts.
- Saves transactions in browser `localStorage`.
- Friendly empty state and category-wise expense summary.
- Responsive layout for mobile, tablet and desktop.
- Dark/light mode and CSV export (bonus features).

## Project structure
```text
income-expense-tracker/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── README.md
```

## Run the project
1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Add a transaction to test the summary and transaction list.

## How data is stored
Transactions are saved in the browser's `localStorage` under the key `moneymate-transactions`. Data stays in that browser on that device. Clearing browser site data will remove it.

## Git & GitHub
```bash
git init
git add .
git commit -m "Create income and expense tracker"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

## Deployment
You can deploy the static project using GitHub Pages:
1. Push the project to a GitHub repository.
2. Open the repository's **Settings → Pages**.
3. Select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. Wait for the published site link to appear in the Pages section.

## Viva preparation
- **HTML:** Provides the semantic page structure, form, summary cards and transaction table.
- **CSS:** Uses Grid, Flexbox and media queries for responsive design.
- **JavaScript:** Handles form submission, validation, DOM updates, filtering, editing and deleting.
- **localStorage:** Stores transaction data in the browser so it remains after refreshing the page.
- **ES6+:** Uses `const`, `let`, arrow functions, template literals, array methods and destructuring-style array operations.

🚀 CryptoTracker – Real-Time Cryptocurrency Dashboard

CryptoTracker is a responsive, feature-rich React application that displays live cryptocurrency data using the CoinGecko API.
It includes advanced features such as search, sorting, filters, pagination, favorites, dark mode, auto-refresh, and a full details panel for searched coins.

📌 Features
🔍 Search & Detailed View

Live search by name or symbol

Displays a details card showing full information for the searched coin

📊 Full Cryptocurrency Table

100+ top cryptocurrencies

Columns include: Rank, Price, Market Cap, Supply, Volume, and 24h Change

Clickable sort on all major columns

Highlight trends with color-coded price changes

🎛 Filters

Price range filter

Market cap filter

Rows per page

⭐ Favorites

Mark any coin as a favorite

Option to show favorites only

Saved automatically in localStorage

🌗 Light / Dark Theme

Beautiful UI with smooth transitions

Theme preference stored in localStorage

🔁 Auto-Refresh

Refresh data every 30s, 60s, or 120s

Toggle on/off anytime

📅 Pagination

Choose 10 / 25 / 50 / 100 rows per page

Easily navigate between pages

⚡ Real-Time API Powered

Uses CoinGecko public API

Live price updates

Displays last updated timestamp

🛠 Tech Stack
Technology	Purpose
React + Vite / CRA	UI framework
Axios	API requests
CoinGecko API	Crypto market data
CSS3	UI styling and theming
LocalStorage	Persist favorites & theme
📂 Folder Structure
CryptoTracker/
 ├── src/
 │   ├── App.jsx
 │   ├── App.css
 │   ├── main.jsx
 │   └── components/
 │        └── (optional reusable components)
 ├── public/
 ├── package.json
 ├── README.md
 └── vite.config.js / webpack config

⚙️ Installation & Setup
1️⃣ Clone the repository
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name

2️⃣ Install dependencies
npm install

3️⃣ Run the development server
npm run dev

4️⃣ Build for production
npm run build

5️⃣ Preview production build (optional)
npm run preview

🌍 API Reference (CoinGecko)

This project uses:

https://api.coingecko.com/api/v3/coins/markets


With parameters:

vs_currency

order

per_page

page

price_change_percentage

🚧 Known Limitations

CoinGecko rate limits may throttle too frequent API refreshes.

Data accuracy depends entirely on CoinGecko’s API updates.

Some exotic coins may not appear in the top 100 list.

📌 Future Improvements

✔ Add chart visualization (price history graph)
✔ Add multi-currency comparisons
✔ Add watchlist page
✔ Add export to CSV / Excel
✔ Add WebSocket real-time updates

🤝 Contributing

Contributions are welcome!
Feel free to open an issue or submit a pull request.

📜 License

This project is completely open source under the MIT License.

⭐ Show Your Support

If you like this project, please give it a ⭐ on GitHub — it helps a lot!

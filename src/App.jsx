import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [search, setSearch] = useState("");
  const [crypto, setCrypto] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortKey, setSortKey] = useState("market_cap_rank");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currency, setCurrency] = useState("inr");

  // Filters
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [marketCapRange, setMarketCapRange] = useState([0, 100000000000]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Auto-refresh
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshSeconds, setRefreshSeconds] = useState(60);

  // Theme
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    return localStorage.getItem("theme") || "light";
  });

  // Favorites
  const [favorites, setFavorites] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  // Last updated time
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=100&page=1&price_change_percentage=24h`
      );
      setCrypto(res.data || []);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("API Error:", err);
      setError("Failed to fetch cryptocurrency data");
    } finally {
      setLoading(false);
    }
  };

  // Initial + currency change
  useEffect(() => {
    fetchData();
  }, [currency]);

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh || refreshSeconds <= 0) return;

    const intervalId = setInterval(() => {
      fetchData();
    }, refreshSeconds * 1000);

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, refreshSeconds, currency]);

  // Theme effect
  useEffect(() => {
    document.body.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Reset page when filters/search/currency change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, priceRange, marketCapRange, currency, showOnlyFavorites]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const renderSortIndicator = (key) => {
    if (sortKey !== key) return "↕";
    return sortOrder === "asc" ? "↑" : "↓";
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      let updated;
      if (prev.includes(id)) {
        updated = prev.filter((favId) => favId !== id);
      } else {
        updated = [...prev, id];
      }
      localStorage.setItem("favorites", JSON.stringify(updated));
      return updated;
    });
  };

  const formatNumber = (value) => {
    if (value === null || value === undefined) return "-";
    return value.toLocaleString();
  };

  // Filtered & Sorted Data
  const filteredCrypto = crypto
    .filter((coin) => {
      const searchTerm = search.toLowerCase().trim();
      const matchesSearch =
        !searchTerm ||
        coin.name?.toLowerCase().includes(searchTerm) ||
        coin.symbol?.toLowerCase().includes(searchTerm);

      const matchesPrice =
        coin.current_price >= priceRange[0] &&
        coin.current_price <= priceRange[1];

      const matchesMarketCap =
        coin.market_cap >= marketCapRange[0] &&
        coin.market_cap <= marketCapRange[1];

      const matchesFavorites = !showOnlyFavorites || favorites.includes(coin.id);

      return matchesSearch && matchesPrice && matchesMarketCap && matchesFavorites;
    })
    .sort((a, b) => {
      let aValue = a[sortKey];
      let bValue = b[sortKey];

      if (aValue === undefined || aValue === null) aValue = -Infinity;
      if (bValue === undefined || bValue === null) bValue = -Infinity;

      if (typeof aValue === "string") aValue = aValue.toLowerCase();
      if (typeof bValue === "string") bValue = bValue.toLowerCase();

      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      return 0;
    });

  // 👉 NEW: pick the corresponding value for the search (first match)
  const detailCoin =
    search.trim() && filteredCrypto.length > 0 ? filteredCrypto[0] : null;

  // Pagination logic
  const totalPages = Math.max(1, Math.ceil(filteredCrypto.length / rowsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * rowsPerPage;
  const paginatedCrypto = filteredCrypto.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  return (
    <div className={`app-container ${theme}`}>
      <header className="header">
        <h1 className="title">All Cryptocurrencies</h1>

        <div className="header-right">
          <button
            className="theme-toggle"
            onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
          >
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>
      </header>

      {/* Top status bar */}
      <div className="status-bar">
        <span>
          Showing {filteredCrypto.length} results
          {filteredCrypto.length !== crypto.length && ` (filtered from ${crypto.length})`}
        </span>
        {lastUpdated && (
          <span className="last-updated">
            Last updated:{" "}
            {lastUpdated.toLocaleString(undefined, {
              hour12: true,
            })}
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="controls">
        <input
          type="text"
          className="search-box"
          placeholder="Search cryptocurrency..."
          onChange={(e) => setSearch(e.target.value)}
          value={search}
        />

        <button className="refresh-btn" onClick={fetchData} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Data"}
        </button>

        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="currency-dropdown"
        >
          <option value="inr">INR</option>
          <option value="usd">USD</option>
          <option value="eur">EUR</option>
          <option value="btc">BTC</option>
          <option value="eth">ETH</option>
        </select>

        <label className="auto-refresh">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
          />
          Auto-refresh
        </label>

        <select
          className="refresh-interval"
          value={refreshSeconds}
          onChange={(e) => setRefreshSeconds(Number(e.target.value))}
          disabled={!autoRefresh}
        >
          <option value={30}>30s</option>
          <option value={60}>60s</option>
          <option value={120}>120s</option>
        </select>

        <label className="favorites-toggle">
          <input
            type="checkbox"
            checked={showOnlyFavorites}
            onChange={(e) => setShowOnlyFavorites(e.target.checked)}
          />
          Show favorites only
        </label>
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="filter-group">
          <label>
            Price Range ({currency.toUpperCase()}): {priceRange[0]} - {priceRange[1]}
          </label>
          <div className="slider-group">
            <input
              type="range"
              min="0"
              max="100000"
              value={priceRange[0]}
              onChange={(e) =>
                setPriceRange([Number(e.target.value), priceRange[1]])
              }
            />
            <input
              type="range"
              min="0"
              max="100000"
              value={priceRange[1]}
              onChange={(e) =>
                setPriceRange([priceRange[0], Number(e.target.value)])
              }
            />
          </div>
        </div>

        <div className="filter-group">
          <label>
            Market Cap ({currency.toUpperCase()}): {marketCapRange[0]} -{" "}
            {marketCapRange[1]}
          </label>
          <div className="slider-group">
            <input
              type="range"
              min="0"
              max="100000000000"
              value={marketCapRange[0]}
              onChange={(e) =>
                setMarketCapRange([Number(e.target.value), marketCapRange[1]])
              }
            />
            <input
              type="range"
              min="0"
              max="100000000000"
              value={marketCapRange[1]}
              onChange={(e) =>
                setMarketCapRange([marketCapRange[0], Number(e.target.value)])
              }
            />
          </div>
        </div>

        <div className="filter-group">
          <label>
            Rows per page:
            <select
              value={rowsPerPage}
              onChange={(e) => setRowsPerPage(Number(e.target.value))}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>
        </div>
      </div>

      {/* 👉 NEW: Details for the searched coin */}
      {detailCoin && (
        <div className="detail-card">
          <div className="detail-header">
            <img
              src={detailCoin.image}
              alt={`${detailCoin.name} logo`}
              width="40"
              height="40"
            />
            <div>
              <h2>
                {detailCoin.name} ({detailCoin.symbol.toUpperCase()})
              </h2>
              <p>Rank #{detailCoin.market_cap_rank}</p>
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-row">
              <span className="detail-label">Price:</span>
              <span className="detail-value">
                {formatNumber(detailCoin.current_price)} {currency.toUpperCase()}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Market Cap:</span>
              <span className="detail-value">
                {formatNumber(detailCoin.market_cap)} {currency.toUpperCase()}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">24h Volume:</span>
              <span className="detail-value">
                {formatNumber(detailCoin.total_volume)} {currency.toUpperCase()}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Circulating Supply:</span>
              <span className="detail-value">
                {formatNumber(detailCoin.circulating_supply)}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">24h Change:</span>
              <span
                className="detail-value"
                style={{
                  color:
                    detailCoin.price_change_percentage_24h >= 0 ? "green" : "red",
                }}
              >
                {detailCoin.price_change_percentage_24h != null
                  ? detailCoin.price_change_percentage_24h.toFixed(2)
                  : "-"}
                %
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="table-wrapper">
        {loading && <div className="loading-overlay">Loading data...</div>}
        <table>
          <thead>
            <tr>
              <th></th>
              <th onClick={() => handleSort("market_cap_rank")}>
                Rank {renderSortIndicator("market_cap_rank")}
              </th>
              <th onClick={() => handleSort("name")}>
                Name {renderSortIndicator("name")}
              </th>
              <th onClick={() => handleSort("symbol")}>
                Symbol {renderSortIndicator("symbol")}
              </th>
              <th onClick={() => handleSort("market_cap")}>
                Market Cap {renderSortIndicator("market_cap")}
              </th>
              <th onClick={() => handleSort("current_price")}>
                Price {renderSortIndicator("current_price")}
              </th>
              <th onClick={() => handleSort("circulating_supply")}>
                Available Supply {renderSortIndicator("circulating_supply")}
              </th>
              <th onClick={() => handleSort("total_volume")}>
                Volume (24h) {renderSortIndicator("total_volume")}
              </th>
              <th onClick={() => handleSort("price_change_percentage_24h")}>
                24h Change {renderSortIndicator("price_change_percentage_24h")}
              </th>
            </tr>
          </thead>

          <tbody>
            {paginatedCrypto.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: "center" }}>
                  {error || "No cryptocurrencies found matching search/filters"}
                </td>
              </tr>
            ) : (
              paginatedCrypto.map((coin) => {
                const priceChange = coin.price_change_percentage_24h;
                const isPositive = priceChange >= 0;
                const isFavorite = favorites.includes(coin.id);

                return (
                  <tr key={coin.id}>
                    <td
                      className="favorite-cell"
                      onClick={() => toggleFavorite(coin.id)}
                      title={isFavorite ? "Remove from favorites" : "Add to favorites"}
                    >
                      {isFavorite ? "★" : "☆"}
                    </td>
                    <td>{coin.market_cap_rank}</td>
                    <td className="coin-info">
                      <a
                        href={`https://www.coingecko.com/en/coins/${coin.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={coin.image}
                          alt={`${coin.name} logo`}
                          width="30"
                          height="30"
                        />
                      </a>
                      <span>{coin.name}</span>
                    </td>
                    <td>{coin.symbol.toUpperCase()}</td>
                    <td>{formatNumber(coin.market_cap)}</td>
                    <td>{formatNumber(coin.current_price)}</td>
                    <td>{formatNumber(coin.circulating_supply)}</td>
                    <td>{formatNumber(coin.total_volume)}</td>
                    <td
                      style={{
                        color: isPositive ? "green" : "red",
                        fontWeight: 500,
                      }}
                    >
                      {isPositive ? "↑" : "↓"}{" "}
                      {priceChange !== null && priceChange !== undefined
                        ? Math.abs(priceChange).toFixed(2)
                        : "-"}
                      %
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      <div className="pagination">
        <button onClick={handlePrevPage} disabled={safeCurrentPage === 1}>
          ⟨ Prev
        </button>
        <span>
          Page {safeCurrentPage} / {totalPages}
        </span>
        <button onClick={handleNextPage} disabled={safeCurrentPage === totalPages}>
          Next ⟩
        </button>
      </div>
    </div>
  );
}

export default App;

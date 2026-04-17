import { useState, useEffect, useMemo } from 'react';

// Mock API Data
const HOLDINGS_RESPONSE = [
    { "coin": "USDC", "coinName": "USDC", "logo": "https://coin-images.coingecko.com/coins/images/6319/large/usdc.png?1696506694", "currentPrice": 85.41, "totalHolding": 0.0015339999999994802, "averageBuyPrice": 1.5863185433764244, "stcg": { "balance": 0.0015339999999994802, "gain": 0.12858552735441697 }, "ltcg": { "balance": 0, "gain": 0 } },
    { "coin": "WETH", "coinName": "Polygon PoS Bridged WETH (Polygon POS)", "logo": "https://coin-images.coingecko.com/coins/images/2518/large/weth.png?1696503332", "currentPrice": 211756, "totalHolding": 0.00023999998390319965, "averageBuyPrice": 3599.856066001555, "stcg": { "balance": 0.00023999998390319965, "gain": -49.957471193511736 }, "ltcg": { "balance": 0, "gain": 0 } },
    { "coin": "SOL", "coinName": "SOL (Wormhole)", "logo": "https://coin-images.coingecko.com/coins/images/22876/large/SOL_wh_small.png?1696522175", "currentPrice": 14758.01, "totalHolding": 3.469446951953614e-17, "averageBuyPrice": 221.42847548590152, "stcg": { "balance": 3.469446951953614e-17, "gain": 5.043389846205066e-13 }, "ltcg": { "balance": 0, "gain": 0 } },
    { "coin": "WPOL", "coinName": "Wrapped POL", "logo": "https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg", "currentPrice": 22.08, "totalHolding": 2.3172764293128694, "averageBuyPrice": 0.5227311370876341, "stcg": { "balance": 1.3172764293128694, "gain": 49.954151016387065 }, "ltcg": { "balance": 1, "gain": 20 } },
    { "coin": "MATIC", "coinName": "Polygon", "logo": "https://coin-images.coingecko.com/coins/images/4713/large/polygon.png?1698233745", "currentPrice": 22.22, "totalHolding": 2.75145540184285, "averageBuyPrice": 0.6880274617804887, "stcg": { "balance": 2.75145540184285, "gain": -59.244262152615974 }, "ltcg": { "balance": 0, "gain": -12 } },
    { "coin": "ETH", "coinName": "Ethereum", "logo": "https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628", "currentPrice": 216182, "totalHolding": 0.0004211938732637162, "averageBuyPrice": 3909.792264648455, "stcg": { "balance": 0.0004211938732637162, "gain": 89.40775336229291 }, "ltcg": { "balance": 0, "gain": 0 } },
    { "coin": "EZ", "coinName": "EasyFi V2", "logo": "https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg", "currentPrice": 0.885074, "totalHolding": 0.0005424384664524931, "averageBuyPrice": 6.539367177529248, "stcg": { "balance": 0.0005424384664524931, "gain": -0.0030671061200917595 }, "ltcg": { "balance": 0, "gain": 0 } }
]; // Shortened for performance

const CG_RESPONSE = {
    "capitalGains": {
        "stcg": {
            "profits": 70200.88,
            "losses": 1548.53
        },
        "ltcg": {
            "profits": 5020,
            "losses": 3050
        }
    }
};

const formatCurrency = (value) => {
    const isNegative = value < 0;
    const absoluteValue = Math.abs(value);
    const formatted = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(absoluteValue);
    return isNegative ? `- ${formatted}` : formatted;
};

const formatGainValue = (value) => {
    if (value === 0) return "₹0";
    const formatted = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(Math.abs(value));
    return value > 0 ? `+${formatted}` : `-${formatted}`;
};

const formatCurrencyApprox = (value) => {
    const isNegative = value < 0;
    const absoluteValue = Math.abs(value);
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'INR',
        notation: "compact",
        maximumFractionDigits: 2
    }).format(absoluteValue);
    return isNegative ? `- ${formatted}` : formatted;
};

const formatGainValueApprox = (value) => {
    if (value === 0) return "₹0";
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'INR',
        notation: "compact",
        maximumFractionDigits: 2
    }).format(Math.abs(value));
    return value > 0 ? `+${formatted}` : `-${formatted}`;
};

const ApproxCurrency = ({ value }) => (
    <span title={formatCurrency(value)} style={{ cursor: 'help', borderBottom: '1px dotted #888' }}>
        {formatCurrencyApprox(value)}
    </span>
);

const ApproxGain = ({ value, className }) => (
    <span title={formatGainValue(value)} className={className} style={{ cursor: 'help', borderBottom: '1px dotted currentColor' }}>
        {formatGainValueApprox(value)}
    </span>
);

const App = () => {
    const [holdings, setHoldings] = useState([]);
    const [capitalGains, setCapitalGains] = useState(null);
    const [selectedAssets, setSelectedAssets] = useState(new Set());
    
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [showAll, setShowAll] = useState(false);
    const [showNotes, setShowNotes] = useState(false);
    const [theme, setTheme] = useState('light');
    const [showHowItWorks, setShowHowItWorks] = useState(false);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            setHoldings(HOLDINGS_RESPONSE);
            setCapitalGains(CG_RESPONSE.capitalGains);
        }, 500);
    }, []);

    const toggleAsset = (coin) => {
        const newSet = new Set(selectedAssets);
        if (newSet.has(coin)) {
            newSet.delete(coin);
        } else {
            newSet.add(coin);
        }
        setSelectedAssets(newSet);
    };

    const afterHarvestingGains = useMemo(() => {
        if (!capitalGains) return null;

        let stcgProfits = capitalGains.stcg.profits;
        let stcgLosses = capitalGains.stcg.losses;
        let ltcgProfits = capitalGains.ltcg.profits;
        let ltcgLosses = capitalGains.ltcg.losses;

        selectedAssets.forEach(coin => {
            const asset = holdings.find(h => h.coin === coin);
            if (asset) {
                if (asset.stcg.gain > 0) stcgProfits += asset.stcg.gain;
                else stcgLosses += Math.abs(asset.stcg.gain);

                if (asset.ltcg.gain > 0) ltcgProfits += asset.ltcg.gain;
                else ltcgLosses += Math.abs(asset.ltcg.gain);
            }
        });

        const netStcg = stcgProfits - stcgLosses;
        const netLtcg = ltcgProfits - ltcgLosses;
        const effective = netStcg + netLtcg;

        return {
            stcg: { profits: stcgProfits, losses: stcgLosses, net: netStcg },
            ltcg: { profits: ltcgProfits, losses: ltcgLosses, net: netLtcg },
            effective: effective
        };
    }, [selectedAssets, capitalGains, holdings]);

    const toggleAllAssets = (e) => {
        if (e.target.checked) {
            setSelectedAssets(new Set(holdings.map(h => h.coin)));
        } else {
            setSelectedAssets(new Set());
        }
    };
    
    const allSelected = holdings.length > 0 && selectedAssets.size === holdings.length;

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedHoldings = useMemo(() => {
        let sortableHoldings = [...holdings];
        if (sortConfig.key !== null) {
            sortableHoldings.sort((a, b) => {
                let aValue = sortConfig.key === 'stcg' ? a.stcg.gain : a.ltcg.gain;
                let bValue = sortConfig.key === 'stcg' ? b.stcg.gain : b.ltcg.gain;
                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return sortableHoldings;
    }, [holdings, sortConfig]);

    const displayedHoldings = showAll ? sortedHoldings : sortedHoldings.slice(0, 4);

    if (!capitalGains) return <div className="container">Loading...</div>;

    const preStcgNet = capitalGains.stcg.profits - capitalGains.stcg.losses;
    const preLtcgNet = capitalGains.ltcg.profits - capitalGains.ltcg.losses;
    const preRealised = preStcgNet + preLtcgNet;

    const savings = Math.max(0, (preRealised - afterHarvestingGains.effective) * 0.3); // 30% tax assumption

    return (
        <div>
            <header className="header" style={{ justifyContent: 'space-between' }}>
                <div className="logo">Koin<span>X</span>&reg;</div>
                <button 
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    style={{ 
                        background: 'transparent', 
                        border: '1px solid var(--border-color)', 
                        padding: '0.5rem 1rem', 
                        borderRadius: '0.5rem', 
                        cursor: 'pointer',
                        color: 'var(--text-dark)',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.875rem'
                    }}
                >
                    {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
                </button>
            </header>
            <div className="container">
                <div className="page-title">
                    Tax Harvesting <span className="how-it-works" onClick={() => setShowHowItWorks(true)}>How it works?</span>
                </div>
                
                {showHowItWorks && (
                    <div style={{
                        position: 'fixed',
                        top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '1rem'
                    }} onClick={() => setShowHowItWorks(false)}>
                        <div style={{
                            backgroundColor: 'var(--card-bg)',
                            color: 'var(--text-dark)',
                            padding: '2rem',
                            borderRadius: '0.5rem',
                            maxWidth: '500px',
                            width: '100%',
                            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                        }} onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>How Tax Loss Harvesting Works</h2>
                                <button onClick={() => setShowHowItWorks(false)} style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)' }}>&times;</button>
                            </div>
                            <p style={{ marginBottom: '1rem', fontSize: '0.875rem', lineHeight: 1.6 }}>
                                Tax-loss harvesting is the practice of selling a security that has experienced a loss. By realizing, or "harvesting," a loss, investors are able to offset taxes on both gains and income.
                            </p>
                            <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>
                                Select the assets you want to sell from your holdings to see how it affects your net capital gains and potential tax savings!
                            </p>
                            <button 
                                onClick={() => setShowHowItWorks(false)}
                                style={{
                                    marginTop: '1.5rem',
                                    width: '100%',
                                    backgroundColor: 'var(--primary-blue)',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.75rem',
                                    borderRadius: '0.5rem',
                                    cursor: 'pointer',
                                    fontWeight: 500
                                }}
                            >
                                Got it
                            </button>
                        </div>
                    </div>
                )}
                
                <div className="info-box" style={{ cursor: 'pointer', transition: 'all 0.3s ease' }} onClick={() => setShowNotes(!showNotes)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                            Important Notes & Disclaimers
                        </div>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: showNotes ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}>
                            <path d="M6 9l6 6 6-6"/>
                        </svg>
                    </div>
                    {showNotes && (
                        <div style={{ marginTop: '1rem', borderTop: '1px solid #bfdbfe', paddingTop: '1rem' }}>
                            <ul style={{ paddingLeft: '1.5rem', listStyleType: 'disc', color: 'var(--info-text)', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontWeight: 400 }}>
                                <li>Harvesting tax losses might not be permissible under current Indian tax laws. Always seek advice from a certified tax professional before proceeding.</li>
                                <li>The tax harvesting feature excludes futures and derivatives, as tax regulations treat them separately as business income.</li>
                                <li>Market prices are sourced from CoinGecko rather than your specific exchange, so you might notice slight variations in the exact values.</li>
                                <li>If your jurisdiction does not differentiate between short and long-term gains, everything is currently calculated under the long-term bracket by default.</li>
                                <li>Harvesting only applies to realized losses; unrealized losses on assets you still hold are not factored into the calculation.</li>
                            </ul>
                        </div>
                    )}
                </div>

                <div className="summary-grid">
                    {/* Pre Harvesting */}
                    <div className="summary-card">
                        <h3>Pre Harvesting</h3>
                        <table className="summary-table">
                            <thead>
                                <tr>
                                    <th></th>
                                    <th>Short-term</th>
                                    <th>Long-term</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Profits</td>
                                    <td><ApproxCurrency value={capitalGains.stcg.profits} /></td>
                                    <td><ApproxCurrency value={capitalGains.ltcg.profits} /></td>
                                </tr>
                                <tr>
                                    <td>Losses</td>
                                    <td><ApproxCurrency value={capitalGains.stcg.losses} /></td>
                                    <td><ApproxCurrency value={capitalGains.ltcg.losses} /></td>
                                </tr>
                                <tr className="total-row">
                                    <td>Net Capital Gains</td>
                                    <td><ApproxCurrency value={preStcgNet} /></td>
                                    <td><ApproxCurrency value={preLtcgNet} /></td>
                                </tr>
                            </tbody>
                        </table>
                        <div className="realised-gains">
                            Realised Capital Gains: <span><ApproxCurrency value={preRealised} /></span>
                        </div>
                    </div>

                    {/* After Harvesting */}
                    <div className="summary-card blue-card">
                        <h3>After Harvesting</h3>
                        <table className="summary-table">
                            <thead>
                                <tr>
                                    <th></th>
                                    <th>Short-term</th>
                                    <th>Long-term</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Profits</td>
                                    <td><ApproxCurrency value={afterHarvestingGains.stcg.profits} /></td>
                                    <td><ApproxCurrency value={afterHarvestingGains.ltcg.profits} /></td>
                                </tr>
                                <tr>
                                    <td>Losses</td>
                                    <td><ApproxCurrency value={afterHarvestingGains.stcg.losses} /></td>
                                    <td><ApproxCurrency value={afterHarvestingGains.ltcg.losses} /></td>
                                </tr>
                                <tr className="total-row">
                                    <td>Net Capital Gains</td>
                                    <td><ApproxCurrency value={afterHarvestingGains.stcg.net} /></td>
                                    <td><ApproxCurrency value={afterHarvestingGains.ltcg.net} /></td>
                                </tr>
                            </tbody>
                        </table>
                        <div className="realised-gains">
                            Effective Capital Gains: <span><ApproxCurrency value={afterHarvestingGains.effective} /></span>
                        </div>
                        {preRealised > afterHarvestingGains.effective && (
                            <div className="savings-banner">
                                🎉 You are going to save upto <ApproxCurrency value={savings} />
                            </div>
                        )}
                    </div>
                </div>

                {/* Holdings Table */}
                <div className="holdings-section">
                    <h3>Holdings</h3>
                    <div className="holdings-table-wrapper">
                        <table className="holdings-table">
                            <thead>
                                <tr>
                                    <th>
                                        <input 
                                            type="checkbox"
                                            checked={allSelected}
                                            onChange={toggleAllAssets}
                                        />
                                    </th>
                                    <th>Asset</th>
                                    <th>Holdings<br/><span className="sub-text">Avg. Buy Price</span></th>
                                    <th>Current Price</th>
                                    <th onClick={() => requestSort('stcg')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                                        Short-Term Gain {sortConfig.key === 'stcg' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                                    </th>
                                    <th onClick={() => requestSort('ltcg')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                                        Long-Term Gain {sortConfig.key === 'ltcg' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}
                                    </th>
                                    <th>Amount to Sell</th>
                                </tr>
                            </thead>
                            <tbody>
                                {displayedHoldings.map((asset) => {
                                    const isSelected = selectedAssets.has(asset.coin);
                                    const totalValue = asset.totalHolding * asset.currentPrice;
                                    
                                    return (
                                        <tr key={asset.coin} className={isSelected ? 'selected' : ''}>
                                            <td>
                                                <input 
                                                    type="checkbox" 
                                                    checked={isSelected}
                                                    onChange={() => toggleAsset(asset.coin)}
                                                />
                                            </td>
                                            <td>
                                                <div className="asset-cell">
                                                    <img src={asset.logo} alt={asset.coin} className="asset-icon" />
                                                    <div className="asset-info">
                                                        <span 
                                                            className="asset-name" 
                                                            title={asset.coinName}
                                                            style={{ 
                                                                maxWidth: '120px', 
                                                                display: 'inline-block', 
                                                                overflow: 'hidden', 
                                                                textOverflow: 'ellipsis', 
                                                                whiteSpace: 'nowrap',
                                                                cursor: 'help'
                                                            }}
                                                        >
                                                            {asset.coinName}
                                                        </span>
                                                        <span className="asset-ticker">{asset.coin}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                {asset.totalHolding.toFixed(4)} {asset.coin}
                                                <br/><span className="sub-text"><ApproxCurrency value={asset.averageBuyPrice} /></span>
                                            </td>
                                            <td>
                                                <ApproxCurrency value={asset.currentPrice} />
                                            </td>
                                            <td>
                                                <ApproxGain value={asset.stcg.gain} className={asset.stcg.gain >= 0 ? 'text-green' : 'text-red'} />
                                                <br/><span className="sub-text">{asset.stcg.balance.toFixed(4)} {asset.coin}</span>
                                            </td>
                                            <td>
                                                <ApproxGain value={asset.ltcg.gain} className={asset.ltcg.gain >= 0 ? 'text-green' : 'text-red'} />
                                                <br/><span className="sub-text">{asset.ltcg.balance.toFixed(4)} {asset.coin}</span>
                                            </td>
                                            <td>
                                                {isSelected ? `${asset.totalHolding.toFixed(4)} ${asset.coin}` : '-'}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {holdings.length > 4 && (
                        <div style={{ textAlign: 'center', marginTop: '1rem', paddingBottom: '1rem' }}>
                            <span 
                                className="view-all cursor-pointer" 
                                onClick={() => setShowAll(!showAll)} 
                                style={{ color: '#2563eb', textDecoration: 'underline', cursor: 'pointer', fontWeight: 500 }}
                            >
                                {showAll ? 'View less' : 'View all'}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default App;

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function ProductionPage() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [scannedCount, setScannedCount] = useState(0);
  const [filledProducts, setFilledProducts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("filledProducts") || "[]");
    } catch {
      return [];
    }
  });

  // Load and aggregate production data
  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("productionData") || "[]");
    const map = {};
    data.forEach((customer) => {
      if (!customer.products) return;
      customer.products.forEach((product) => {
        const name = String(product.name).trim();
        const qty = Number(product.quantity);
        if (name && qty > 0) {
          map[name] = (map[name] || 0) + qty;
        }
      });
    });
    const allProducts = Object.entries(map).map(([name, quantity]) => ({ name, quantity }));
    setProducts(allProducts);
  }, []);

  // Persist filled status in localStorage
  useEffect(() => {
    localStorage.setItem("filledProducts", JSON.stringify(filledProducts));
  }, [filledProducts]);

  const handleGenerateClick = (product) => {
    setSelectedProduct(product);
    setScannedCount(0);
  };

  const handleScan = () => {
    if (!selectedProduct) return;
    setScannedCount(selectedProduct.quantity);

    // Mark as filled
    setFilledProducts((prev) => {
      if (prev.includes(selectedProduct.name)) return prev;
      return [...prev, selectedProduct.name];
    });

    // Close popup automatically
    setSelectedProduct(null);
    setScannedCount(0);
  };

  const handleClosePopup = () => {
    setSelectedProduct(null);
    setScannedCount(0);
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>Production Summary</h1>

      {products.length > 0 ? (
        <table style={{ margin: "0 auto", borderCollapse: "collapse", width: "80%", marginTop: "20px" }}>
          <thead>
            <tr>
              <th style={{ border: "1px solid #ccc", padding: "10px", backgroundColor: "#dc3545", color: "white" }}>S.No</th>
              <th style={{ border: "1px solid #ccc", padding: "10px", backgroundColor: "#dc3545", color: "white" }}>Product</th>
              <th style={{ border: "1px solid #ccc", padding: "10px", backgroundColor: "#dc3545", color: "white" }}>Total Order</th>
              <th style={{ border: "1px solid #ccc", padding: "10px", backgroundColor: "#dc3545", color: "white" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, idx) => {
              const isFilled = filledProducts.includes(p.name);
              return (
                <tr key={p.name} style={{ backgroundColor: idx % 2 === 0 ? "#f9f9f9" : "white" }}>
                  <td style={{ border: "1px solid #ccc", padding: "10px" }}>{idx + 1}</td>
                  <td style={{ border: "1px solid #ccc", padding: "10px" }}>{p.name}</td>
                  <td style={{ border: "1px solid #ccc", padding: "10px" }}>{p.quantity}</td>
                  <td style={{ border: "1px solid #ccc", padding: "10px" }}>
                    <button
                      onClick={() => handleGenerateClick(p)}
                      disabled={isFilled}
                      style={{
                        backgroundColor: isFilled ? "gray" : "#007bff",
                        color: "white",
                        border: "none",
                        padding: "8px 16px",
                        borderRadius: "4px",
                        cursor: isFilled ? "not-allowed" : "pointer",
                      }}
                    >
                      {isFilled ? "Filled" : "Generate"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p>No production data available. Please upload files in the dashboard first.</p>
      )}

      <div style={{ marginTop: "20px" }}>
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>

      {/* Popup */}
      {selectedProduct && (
        <>
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              zIndex: 999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                backgroundColor: "white",
                padding: "20px",
                borderRadius: "8px",
                textAlign: "center",
                minWidth: "300px",
              }}
            >
              <h3>Production for {selectedProduct.name}</h3>
              <p>
                {scannedCount} / {selectedProduct.quantity}
              </p>
              <button
                onClick={handleScan}
                disabled={scannedCount >= selectedProduct.quantity}
                style={{
                  backgroundColor: scannedCount >= selectedProduct.quantity ? "gray" : "#28a745",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "4px",
                  cursor: scannedCount >= selectedProduct.quantity ? "not-allowed" : "pointer",
                  marginRight: "10px",
                }}
              >
                {scannedCount >= selectedProduct.quantity ? "Filled" : "Scan"}
              </button>
              <button
                onClick={handleClosePopup}
                style={{
                  backgroundColor: "red",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

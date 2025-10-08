import React, { useState } from "react";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx"; // For XLSX/XLS file parsing

export default function DashboardPage() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [currentCustomerId, setCurrentCustomerId] = useState(null);
  const [uploadFiles, setUploadFiles] = useState([]); // Changed to array for multiple files

  // Add a customer to the dashboard
  const handleAddCustomer = () => {
    if (!selectedCustomer) {
      alert("Please select a customer");
      return;
    }

    if (customers.some(c => c.name === selectedCustomer)) {
      alert("Customer already added!");
      return;
    }

    const newCustomer = {
      id: customers.length + 1,
      name: selectedCustomer,
      orderStatus: "Pending",
      products: []
    };

    setCustomers([...customers, newCustomer]);
    setSelectedCustomer("");
  };

  const handleUploadClick = (customerId) => {
    setCurrentCustomerId(customerId);
    setShowUploadModal(true);
  };

  const handleRemoveCustomer = (customerId) => {
    setCustomers(customers.filter(c => c.id !== customerId));
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files); // Convert FileList to array
    setUploadFiles(files); // Store all selected files
  };

  const handleRemoveFile = (fileToRemove) => {
    setUploadFiles(uploadFiles.filter(file => file !== fileToRemove)); // Remove specific file
  };

  const parseCSV = (csvText) => {
    const lines = csvText.split('\n').filter(line => line.trim());
    const products = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line) {
        const [name, quantity] = line.split(',').map(item => item.trim());
        if (name && quantity && !isNaN(quantity)) {
          products.push({
            name: name.replace(/"/g, ''),
            quantity: parseInt(quantity) || 0
          });
        }
      }
    }

    return products;
  };

  const parseExcel = async (file) => {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    const products = [];

    for (let i = 1; i < jsonData.length; i++) {
      const [name, quantity] = jsonData[i];
      if (name && quantity && !isNaN(quantity)) {
        products.push({
          name: String(name).trim(),
          quantity: parseInt(quantity)
        });
      }
    }

    return products;
  };

  const handleFileUpload = async () => {
    if (uploadFiles.length === 0) {
      alert("Please select at least one file to upload");
      return;
    }

    try {
      let allProducts = [];
      const customer = customers.find(c => c.id === currentCustomerId);
      if (!customer) {
        alert("Customer not found!");
        return;
      }

      for (const file of uploadFiles) {
        const fileName = file.name.toLowerCase();
        const fileBaseName = fileName.substring(0, fileName.lastIndexOf(".")); // Name without extension

        // Validate file name matches customer name
        if (fileBaseName !== customer.name.toLowerCase()) {
          alert(`❌ File name "${fileName}" must match customer name (${customer.name})`);
          return;
        }

        let products = [];
        // Parse file based on extension
        if (fileName.endsWith(".csv")) {
          const text = await file.text();
          products = parseCSV(text);
        } else if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
          products = await parseExcel(file);
        } else {
          alert(`Unsupported file format for "${fileName}". Please upload CSV or Excel file.`);
          return;
        }

        if (products.length === 0) {
          alert(`No valid product data found in "${fileName}".`);
          return;
        }

        allProducts = [...allProducts, ...products]; // Aggregate products from all files
      }

      // Update customers with new products
      const updatedCustomers = customers.map(c =>
        c.id === currentCustomerId
          ? { ...c, orderStatus: "Uploaded", products: allProducts }
          : c
      );

      setCustomers(updatedCustomers);

      // Save only uploaded customers to localStorage
      const uploadedData = updatedCustomers.filter(c => c.orderStatus === "Uploaded");
      localStorage.setItem("productionData", JSON.stringify(uploadedData));

      alert(`Files uploaded successfully! Found ${allProducts.length} products.`);
      handleModalClose();
    } catch (error) {
      alert("Error reading file(s): " + error.message);
    }
  };

  const handleModalClose = () => {
    setShowUploadModal(false);
    setUploadFiles([]); // Reset to empty array
    setCurrentCustomerId(null);
  };

  const generateProduction = () => {
    const uploadedCustomers = customers.filter(c => c.orderStatus === "Uploaded");
    if (uploadedCustomers.length === 0) {
      alert("No uploaded orders available for production");
      return;
    }
    alert(`Production summary generated for ${uploadedCustomers.length} customer(s)!`);
  };

  const clearData = () => {
    localStorage.removeItem('productionData');
    setCustomers([]);
    alert("All data cleared!");
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>Order Dashboard</h1>

      <div style={{ marginBottom: "20px" }}>
        <label>Select Customer: </label>
        <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)}>
          <option value="">--Choose--</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Delhi">Delhi</option>
          <option value="Bangalore">Bangalore</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Chennai">Chennai</option>
          <option value="Kochi">Kochi</option>
        </select>
        <button onClick={handleAddCustomer}>Add</button>
      </div>

      <table style={{ margin: "0 auto", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ border: "1px solid #ccc", padding: "10px" }}>S.No</th>
            <th style={{ border: "1px solid #ccc", padding: "10px" }}>Customer</th>
            <th style={{ border: "1px solid #ccc", padding: "10px" }}>Order</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(c => (
            <tr key={c.id}>
              <td style={{ border: "1px solid #ccc", padding: "10px" }}>{c.id}</td>
              <td style={{ border: "1px solid #ccc", padding: "10px" }}>{c.name}</td>
              <td style={{ border: "1px solid #ccc", padding: "10px" }}>
                {c.orderStatus === "Uploaded" ? (
                  <span>Uploaded ✓</span>
                ) : (
                  <>
                    <button onClick={() => handleUploadClick(c.id)}>Upload</button>
                    <button
                      onClick={() => handleRemoveCustomer(c.id)}
                      style={{
                        marginLeft: "10px",
                        color: "red",
                        border: "none",
                        background: "none",
                        cursor: "pointer"
                      }}
                    >
                      ✕
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "20px" }}>
        <button onClick={generateProduction}>Generate Production</button>
        <button onClick={clearData} style={{ marginLeft: "10px", backgroundColor: "red", color: "white" }}>
          Clear Data
        </button>
      </div>

      <div style={{ marginTop: "20px" }}>
        <Link to="/production">Go to Production Summary</Link>
      </div>

      {showUploadModal && (
        <div style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          backgroundColor: "white",
          padding: "20px",
          border: "1px solid #ccc",
          zIndex: 1000
        }}>
          <h3>Upload Order File(s)</h3>
          <input
            type="file"
            onChange={handleFileSelect}
            accept=".csv,.xlsx,.xls"
            multiple // Allow multiple file selection
          />
          {uploadFiles.length > 0 && (
            <div style={{ marginTop: "10px" }}>
              <p>Selected files:</p>
              <ul style={{ listStyleType: "none", padding: 0 }}>
                {uploadFiles.map((file, index) => (
                  <li key={index} style={{ margin: "5px 0" }}>
                    {file.name}
                    <button
                      onClick={() => handleRemoveFile(file)}
                      style={{
                        marginLeft: "10px",
                        color: "red",
                        border: "none",
                        background: "none",
                        cursor: "pointer"
                      }}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div style={{ marginTop: "10px" }}>
            <button onClick={handleFileUpload} style={{ marginRight: "10px" }}>Upload File(s)</button>
            <button onClick={handleModalClose}>Cancel</button>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div style={{
          position: "fixed",
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          zIndex: 999
        }}></div>
      )}
    </div>
  );
}
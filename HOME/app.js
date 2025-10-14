// app.js

// Local in-memory request history
let requestHistory = [];

// Show home page
function showHome() {
  const content = document.getElementById('content');

  content.innerHTML = `
    <div class="home-container">
      <div class="upper-section" id="upperSection">
        <button class="txn-btn" onclick="showTxnForm()">INITIATE TRANSACTION</button>
      </div>

      <div class="lower-section">
        <h3>Request History (Last 10)</h3>
        <div id="historyTableContainer">${renderHistoryTable()}</div>
      </div>
    </div>
  `;
}

// Function to render the transaction form
function showTxnForm() {
  const upper = document.getElementById('upperSection');
  upper.innerHTML = `
    <form id="txnForm" onsubmit="submitTxn(event)">
      <label>PAYER VPA:</label>
      <input type="text" id="payerva" placeholder="Enter payer va" required>

      <label>PAYEE VPA:</label>
      <input type="text" id="payeeva" placeholder="Enter payee Name" required>

      <label>AMOUNT:</label>
      <input type="number" id="amount" placeholder="Enter Amount" required>

      <label>CITY :</label>
      <select id="city" required>
        <option value="">-- Select City --</option>
        <option value="Pune">Pune</option>
        <option value="Varanasi">Varanasi</option>
        <option value="Lucknow">Lucknow</option>
        <option value="Ghazipur">Ghazipur</option>
        <option value="Noida">Noida</option>
      </select>

      <label>AREA :</label>
      <select id="area" required>
        <option value="">-- Select Area --</option>
      </select>

      <button type="submit">Submit</button>
      <button type="button" onclick="cancelForm()">Cancel</button>
    </form>
  `;

  // Dynamically populate areas based on city
  const citySelect = document.getElementById('city');
  const areaSelect = document.getElementById('area');

  const cityAreas = {
    Pune: ["Baner", "AIT College", "Hinjewadi"],
    Varanasi: ["Gadaulia Ghat", "IIT BHU", "Kashi Vishwanath Mandir"],
    Lucknow: ["Gomti Nagar","IIIT Lucknow","IIM Lucknow"],
    Ghazipur: ["Lord Cornwallis statue","PG college","Zamania"],
    Noida: ["IT Park","DLF Mall","Okhla Bird Sanctuary"]
  };

  citySelect.addEventListener('change', () => {
    const selectedCity = citySelect.value;
    areaSelect.innerHTML = '<option value="">-- Select Area --</option>';
    if (selectedCity && cityAreas[selectedCity]) {
      cityAreas[selectedCity].forEach(area => {
        const option = document.createElement('option');
        option.value = area;
        option.textContent = area;
        areaSelect.appendChild(option);
      });
    }
  });
}

// Cancel the form
function cancelForm() {
  const upper = document.getElementById('upperSection');
  upper.innerHTML = `<button class="txn-btn" onclick="showTxnForm()">INITIATE TRANSACTION</button>`;
}

// Submit transaction
async function submitTxn(event) {
  event.preventDefault();

  const payerva = document.getElementById('payerva').value;
  const amount = document.getElementById('amount').value;
  const payeeva = document.getElementById('payeeva').value;
  const city = document.getElementById('city').value;
  const area = document.getElementById('area').value;

  const requestData = { payerva, payeeva, amount, city, area };

  

  // Send request to backend
  const response = await sendRequest(requestData);

  // Safely read riskScore
  const risk = response?.riskscore?.value ?? response?.riskscore;
  const message = response?.message ?? "Risk score received";


  // For demo/testing: keep a transaction object for history
  const txnData = {
    id: Date.now(), // unique ID
    amount,
    payeeva: payeeva,
    payerva: payerva,
    city: city,
    area: area,
    time: new Date().toLocaleTimeString(),
    risk: risk
  };

  // Store only last 10 requests
  requestHistory.unshift(txnData);
  requestHistory = requestHistory.slice(0, 10);


  console.log("Risk Score:", risk);
  showAlert(risk, message);

  cancelForm();
  updateHistory();
}

// Send request to backend with dummy fallback
async function sendRequest(requestData) {
  try {
    const response = await fetch("http://localhost:8080/api/get-risk-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

    const data = await response.json();
    console.log("Server Response:", data);
    return data;

  } catch (error) {
    console.error("Error sending request:", error);
    const demoResponse = { riskscore: 100, message: "P2P AMOUNT VALIDATION" };
    console.warn("Using dummy response:", demoResponse);
    return demoResponse;
  }
}

// Show alert box
function showAlert(riskScore, message) {
  const overlay = document.getElementById("alertOverlay");
  const alertBox = document.getElementById("alertBox");

  if (!overlay || !alertBox) {
    console.error("Alert overlay or box not found!");
    return;
  }

  // Show overlay and reset class
  overlay.style.display = "flex";
  alertBox.className = "alert";
  
  

  // Determine risk category
  if (riskScore === null || riskScore === undefined) {
    alertBox.classList.add("high");
    alertBox.textContent = message || "No data available";
    return;
  }

  if (riskScore < 30) {
    alertBox.classList.add("low");
    alertBox.textContent = `LOW RISK - CONTINUING WITH TRANSACTION`;
  } else if (riskScore < 70) {
    alertBox.classList.add("medium");
    alertBox.innerHTML = `RISK SCORE : ${riskScore}<br>REASON : ${message}`;
  } else {
    alertBox.classList.add("high");
    alertBox.innerHTML = `RISK SCORE : ${riskScore}<br>REASON : ${message}`;
  }


}

// Render request history table
function renderHistoryTable() {
  if (requestHistory.length === 0) return `<p>No transactions yet.</p>`;

  const rows = requestHistory.map(txn => `
    <tr>
      <td>${txn.id}</td>
      <td>${txn.amount}</td>
      <td>${txn.payerva}</td>
      <td>${txn.payeeva}</td>
      <td>${txn.risk}</td>
      <td>${txn.city}</td>
      <td>${txn.area}</td>
      <td>${txn.time}</td>

    </tr>
  `).join('');

  return `
    <table>
      <tr>
        <th>Txn ID</th>
        <th>Amount</th>
        <th>Payer</th>
        <th>Payee</th>
        <th>RiskScore</th>
        <th>City</th>
        <th>Area</th>
        <th>Time</th>
      </tr>
      ${rows}
    </table>
  `;
}

// Update history section
function updateHistory() {
  const container = document.getElementById('historyTableContainer');
  if (container) container.innerHTML = renderHistoryTable();
}

document.getElementById("alertOverlay").addEventListener("click", () => {
  document.getElementById("alertOverlay").style.display = "none";
});

// Load Home Page by default
showHome();

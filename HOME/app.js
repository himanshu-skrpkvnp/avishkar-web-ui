// app.js

// Local in-memory request history
let requestHistory = [];

function showHome() {
  const content = document.getElementById('content');

  content.innerHTML = `
    <div class="home-container">
      <div class="upper-section" id="upperSection">
        <button class="txn-btn" onclick="showTxnForm()">Initiate Transaction</button>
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
      <h3>Initiate Transaction</h3>
      <label>Transaction ID:</label>
      <input type="text" id="txnId" placeholder="Enter Transaction ID" required>

      <label>Amount:</label>
      <input type="number" id="amount" placeholder="Enter Amount" required>

      <label>Receiver:</label>
      <input type="text" id="receiver" placeholder="Enter Receiver Name" required>

      <button type="submit">Submit</button>
      <button type="button" onclick="cancelForm()">Cancel</button>
    </form>
  `;
}

// Cancel the form
function cancelForm() {
  const upper = document.getElementById('upperSection');
  upper.innerHTML = `<button class="txn-btn" onclick="showTxnForm()">Initiate Transaction</button>`;
}

// Submit transaction
function submitTxn(event) {
  event.preventDefault();

  const txnId = document.getElementById('txnId').value;
  const amount = document.getElementById('amount').value;
  const receiver = document.getElementById('receiver').value;

  // Simulating backend call (you can replace with fetch to Spring Boot API)
  const txnData = {
    id: txnId,
    amount: amount,
    receiver: receiver,
    time: new Date().toLocaleTimeString(),
    status: 'SUCCESS'
  };

  // Store only last 10 requests
  requestHistory.unshift(txnData);
  requestHistory = requestHistory.slice(0, 10);

  alert('Transaction submitted successfully!');
  cancelForm();
  updateHistory();
}

// Render request history table
function renderHistoryTable() {
  if (requestHistory.length === 0) {
    return `<p>No transactions yet.</p>`;
  }

  let rows = requestHistory.map(txn => `
    <tr>
      <td>${txn.id}</td>
      <td>${txn.amount}</td>
      <td>${txn.receiver}</td>
      <td>${txn.status}</td>
      <td>${txn.time}</td>
    </tr>
  `).join('');

  return `
    <table>
      <tr>
        <th>Txn ID</th>
        <th>Amount</th>
        <th>Receiver</th>
        <th>Status</th>
        <th>Time</th>
      </tr>
      ${rows}
    </table>
  `;
}

// Update history section
function updateHistory() {
  document.getElementById('historyTableContainer').innerHTML = renderHistoryTable();
}

// Load Home Page by default
showHome();

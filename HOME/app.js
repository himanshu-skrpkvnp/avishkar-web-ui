// app.js

// Local in-memory request history
let requestHistory = [];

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
        
        <label>TRANSACTION ID:</label>
        <input type="text" id="txnId" placeholder="Enter Transaction ID" required>
  
        <label>PAYEE VPA:</label>
        <input type="text" id="receiver" placeholder="Enter Receiver Name" required>
  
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
  
    // using for dynamically showing the area within the city :
    const citySelect = document.getElementById('city');
    const areaSelect = document.getElementById('area');
  
    const cityAreas = {
      Pune: ["Baner", "AIT College", "Hinjewadi"],
      Varanasi: ["Gadaulia Ghat", "IIT BHU", "Kashi Vishwanath Mandir"],
      Lucknow: ["Gomti Nager"," "," IIIT Lucknow" ,"IIM Lucknow"],
      Ghazipur: ["Lord Cornwallis statue" , "PG college" , "Zamania"],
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
function submitTxn(event) {
  event.preventDefault();

  const txnId = document.getElementById('txnId').value;
  const amount = document.getElementById('amount').value;
  const receiver = document.getElementById('receiver').value;

  // TODO : just for simulation to update when  backend is ready 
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

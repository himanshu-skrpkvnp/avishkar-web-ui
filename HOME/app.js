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
  
    // using for dynamically showing the area within the city :
    const citySelect = document.getElementById('city');
    const areaSelect = document.getElementById('area');
  
    const cityAreas = {
      Pune: ["Baner", "AIT College", "Hinjewadi"],
      Varanasi: ["Gadaulia Ghat", "IIT BHU", "Kashi Vishwanath Mandir"],
      Lucknow: ["Gomti Nagar","IIIT Lucknow" ,"IIM Lucknow"],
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
async function submitTxn(event) {
  event.preventDefault();

  const payerva = document.getElementById('payerva').value;
  const amount = document.getElementById('amount').value;
  const payeeva = document.getElementById('payeeva').value;
  const city = document.getElementById('city').value ;
  const area = document.getElementById('area').value ;
  

  const requestData = {
    payerva: payerva,
    payeeva: payeeva,
    amount: amount,
    city:city,
    area: area
  };

  
  // const response = sendRequest(requestData);

  // const risk = response.riskScore;




  // TODO : just for simulation to update when  backend is ready 
  const txnData = {
    id: "2324",
    amount: amount,
    receiver: "receiver",
    time: new Date().toLocaleTimeString(),
    status: 'SUCCESS'
  };

  // Store only last 10 requests
  requestHistory.unshift(txnData);
  requestHistory = requestHistory.slice(0, 10);




  const response =  await sendRequest(requestData);
  const risk = response?.riskScore?.value ?? response?.riskScore; 
  console.log(" after the response :" + risk ) ;

  showAlert(risk) ;

  console.log("after risk " + risk ) ;




  cancelForm();
  updateHistory();
}


// function for http call 


async function sendRequest(requestData) {
  try {
    const response = await fetch("http://localhost:8080/api/get-risk-score", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestData)
    });

    const data = await response.json();
    console.log("Response:", data);
    return data ;
  } catch (error) {
    console.error("Error sending request :", error);
    const demoresponse = {
       riskScore : 50 
    }
    console.error("utilizing dummy response :", demoresponse);
    return demoresponse ;
  }
}




// handling the alert box after the risk score handling 


function showAlert(riskScore) {
  const alertBox = document.getElementById("alertBox");
  alertBox.style.display = "block";
  alertBox.className = "alert"; // reset class
   
  console.log(" inside the alert  ") ;

  if (riskScore === null) {
    alertBox.classList.add("high");
    alertBox.textContent = message;

    console.log(" inside the alert null function ") ;

    return;
  }

  if (riskScore < 30) {
    alertBox.classList.add("low");
    alertBox.textContent = `Low Risk (${riskScore}) — IS IT WORTH TAKING IT ???`;
  } else if (riskScore < 70) {
     
    console.log(" inside this for medium risk ") ;

    alertBox.classList.add("medium");
    alertBox.textContent = `Medium Risk (${riskScore}) — KYA AAP SEH LENGE ???`;
  } else {
    alertBox.classList.add("high");
    alertBox.textContent = `High Risk (${riskScore}) — JANAB CYBER CRIME KO REPORT KRE !!!`;
  }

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

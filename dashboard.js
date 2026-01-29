const USER_KEY = "ebms_user";
const SESSION_KEY = "ebms_session";

let bills = [];
let selectedBills = [];
let totalPayable = 0;

function initDashboard() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY));
  const user = JSON.parse(localStorage.getItem(USER_KEY));

  if (!session || !user) {
    window.location.href = "index.html";
    return;
  }

  document.getElementById("welcomeText").innerText = "Welcome " + user.name;

  // dummy bills data (static)
  bills = [
    { consumer: user.consumerId, billNo: user.billNumber, amount: 500 },
    { consumer: "5678345212321", billNo: "45678", amount: 1110 },
    { consumer: "1122334455662", billNo: "34567", amount: 2028 },
  ];

  renderBills();
  showSection("homeSec");
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "index.html";
}

function showSection(id) {
  const sections = ["homeSec", "payBillSec", "paymentSec", "cardSec", "receiptSec", "complaintSec", "statusSec"];
  sections.forEach(sec => {
    const el = document.getElementById(sec);
    if (el) el.style.display = "none";
  });

  document.getElementById(id).style.display = "block";
}

// ---------------- PAY BILL ----------------
function renderBills() {
  const body = document.getElementById("billTableBody");
  body.innerHTML = "";

  bills.forEach((b, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${b.consumer}</td>
      <td style="text-align:center;">
        <input type="checkbox" onchange="toggleBill(${idx}, this)">
      </td>
      <td>${b.amount.toFixed(2)}</td>
      <td id="payable_${idx}">0.00</td>
    `;
    body.appendChild(tr);
  });

  updateTotal();
}

function toggleBill(index, checkbox) {
  const bill = bills[index];

  if (checkbox.checked) {
    selectedBills.push(bill);
    document.getElementById(`payable_${index}`).innerText = bill.amount.toFixed(2);
  } else {
    selectedBills = selectedBills.filter(x => !(x.consumer === bill.consumer && x.billNo === bill.billNo));
    document.getElementById(`payable_${index}`).innerText = "0.00";
  }

  updateTotal();
}

function updateTotal() {
  totalPayable = selectedBills.reduce((sum, b) => sum + b.amount, 0);
  document.getElementById("totalPayable").innerText = totalPayable.toFixed(2);
}

function proceedToPay() {
  const msg = document.getElementById("billMsg");
  msg.textContent = "";
  msg.className = "";

  if (selectedBills.length === 0) {
    msg.className = "error";
    msg.textContent = "Please select at least one bill.";
    return;
  }

  // Pass to payment screen (show first bill details)
  const first = selectedBills[selectedBills.length - 1];

  document.getElementById("billAmountText").innerText = totalPayable.toFixed(2);
  document.getElementById("totalAmountText").innerText = totalPayable.toFixed(2);

  document.getElementById("payConsumer").innerText = first.consumer;
  document.getElementById("payBillNo").innerText = first.billNo;
  document.getElementById("payAmount").innerText = totalPayable.toFixed(2);

  showSection("paymentSec");
}

function goToCard() {
  showSection("cardSec");
}

// ---------------- CARD PAYMENT ----------------
function makePayment() {
  const msg = document.getElementById("cardMsg");
  msg.textContent = "";
  msg.className = "";

  const cardNumber = document.getElementById("cardNumber").value.trim();
  const cvv = document.getElementById("cvv").value.trim();
  const expMonth = document.getElementById("expMonth").value.trim();
  const expYear = document.getElementById("expYear").value.trim();
  const holder = document.getElementById("cardHolder").value.trim();

  if (!/^\d{16}$/.test(cardNumber)) {
    msg.className = "error";
    msg.textContent = "Card number must be 16 digits.";
    return;
  }

  if (holder.length < 10) {
    msg.className = "error";
    msg.textContent = "Card holder name must be minimum 10 characters.";
    return;
  }

  if (!/^\d{2}$/.test(expMonth) || Number(expMonth) < 1 || Number(expMonth) > 12) {
    msg.className = "error";
    msg.textContent = "Expiry month must be valid MM (01-12).";
    return;
  }

  if (!/^\d{4}$/.test(expYear)) {
    msg.className = "error";
    msg.textContent = "Expiry year must be YYYY.";
    return;
  }

  if (!/^\d{3}$/.test(cvv)) {
    msg.className = "error";
    msg.textContent = "CVV must be 3 digits.";
    return;
  }

  // Generate transaction details
  const txnNo = Math.floor(10000000 + Math.random() * 90000000);
  const receiptNo = Math.floor(100000000000 + Math.random() * 900000000000);
  const now = new Date().toLocaleString();

  const user = JSON.parse(localStorage.getItem(USER_KEY));

  document.getElementById("paidTotal").innerText = totalPayable.toFixed(2);

  document.getElementById("tno").innerText = txnNo;
  document.getElementById("rno").innerText = receiptNo;
  document.getElementById("tdate").innerText = now;

  document.getElementById("rcConsumer").innerText = user.consumerId;
  document.getElementById("rcPaid").innerText = totalPayable.toFixed(2);

  // Store receipt for download
  localStorage.setItem("last_receipt", JSON.stringify({
    txnNo, receiptNo, now,
    consumer: user.consumerId,
    amount: totalPayable.toFixed(2),
    status: "Payment Done Successfully"
  }));

  showSection("receiptSec");
}

// ---------------- DOWNLOAD RECEIPT ----------------
function downloadReceipt() {
  const receipt = JSON.parse(localStorage.getItem("last_receipt"));
  if (!receipt) return;

  const content =
`ONLINE PAYMENT - TRANSACTION DETAILS

Transaction Number: ${receipt.txnNo}
Receipt Number: ${receipt.receiptNo}
Transaction Date: ${receipt.now}
Transaction Type: DC
Payment Type: Registered User
Payment Gateway: EBill Gateway
Section Name: ABC
Consumer Number: ${receipt.consumer}
Paid Amount: ₹${receipt.amount}
Transaction Amount: ₹${receipt.amount}
Status: ${receipt.status}
Acknowledgement Date: ${receipt.now}
`;

  const blob = new Blob([content], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "receipt.txt";
  link.click();
}


// ---------------- COMPLAINT MODULE (US004) ----------------
const COMPLAINT_KEY = "ebms_complaints";

const categoryMap = {
  "Billing Related": [
    "Wrong Bill Amount",
    "Bill Not Generated",
    "Payment Not Updated"
  ],
  "Voltage Related": [
    "Low Voltage",
    "High Voltage",
    "Voltage Fluctuation"
  ],
  "Frequent Disruption": [
    "Power Cut Frequently",
    "Frequent Load Shedding"
  ],
  "Street Light Related": [
    "Streetlight Not Switched ON",
    "Streetlight Not Switched OFF",
    "Streetlight Damaged"
  ],
  "Pole Related": [
    "Pole Damaged",
    "Wire Issue",
    "Sparking"
  ]
};

function updateCategories() {
  const type = document.getElementById("cmpServiceType").value;
  const categorySelect = document.getElementById("cmpCategory");

  categorySelect.innerHTML = `<option value="">Select category</option>`;

  if (!type) return;

  categoryMap[type].forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  });
}

function generateComplaintId() {
  return "CMP" + Math.floor(1000 + Math.random() * 9000);
}

function resetComplaintForm() {
  document.getElementById("cmpServiceType").value = "";
  document.getElementById("cmpCategory").innerHTML = `<option value="">Select category</option>`;
  document.getElementById("cmpLandmark").value = "";
  document.getElementById("cmpConsumerNo").value = "";
  document.getElementById("cmpContactPerson").value = "";
  document.getElementById("cmpMobile").value = "";
  document.getElementById("cmpProblem").value = "";
  document.getElementById("cmpAddress").value = "";

  const msg = document.getElementById("cmpSubmitMsg");
  msg.textContent = "";
  msg.className = "";
}

function submitComplaint() {
  const msg = document.getElementById("cmpSubmitMsg");
  msg.textContent = "";
  msg.className = "";

  const type = document.getElementById("cmpServiceType").value;
  const category = document.getElementById("cmpCategory").value;
  const landmark = document.getElementById("cmpLandmark").value.trim();
  const consumerNo = document.getElementById("cmpConsumerNo").value.trim();
  const contactPerson = document.getElementById("cmpContactPerson").value.trim();
  const mobile = document.getElementById("cmpMobile").value.trim();
  const problem = document.getElementById("cmpProblem").value.trim();
  const address = document.getElementById("cmpAddress").value.trim();

  if (!type) {
    msg.className = "error";
    msg.textContent = "Please select Complaint/Service Type.";
    return;
  }

  if (!category) {
    msg.className = "error";
    msg.textContent = "Please select Category.";
    return;
  }

  if (!contactPerson) {
    msg.className = "error";
    msg.textContent = "Please enter Contact Person.";
    return;
  }

  if (!/^\d{13}$/.test(consumerNo)) {
    msg.className = "error";
    msg.textContent = "Consumer Number must be exactly 13 digits.";
    return;
  }

  if (!problem) {
    msg.className = "error";
    msg.textContent = "Please enter Problem Description.";
    return;
  }

  if (!/^\d{10}$/.test(mobile)) {
    msg.className = "error";
    msg.textContent = "Mobile Number must be exactly 10 digits.";
    return;
  }

  if (!address) {
    msg.className = "error";
    msg.textContent = "Please enter Address.";
    return;
  }

  const complaintId = generateComplaintId();

  const complaints = JSON.parse(localStorage.getItem(COMPLAINT_KEY)) || [];

  complaints.push({
    complaintId,
    type,
    category,
    landmark,
    consumerNo,
    contactPerson,
    mobile,
    problem,
    address,
    status: "In Progress",
    createdAt: new Date().toLocaleString()
  });

  localStorage.setItem(COMPLAINT_KEY, JSON.stringify(complaints));

  msg.className = "success";
  msg.textContent = `Complaint Registered Successfully Complaint ID: ${complaintId}`;

  // OPTIONAL: Auto-open status section with complaintId filled
  setTimeout(() => {
    showSection("statusSec");
    document.getElementById("cmpStatusInput").value = complaintId;
  }, 1000);
}

function resetStatus() {
  document.getElementById("cmpStatusInput").value = "";
  const msg = document.getElementById("statusMsg");
  msg.textContent = "";
  msg.className = "";
}

function getComplaintStatus() {
  const id = document.getElementById("cmpStatusInput").value.trim().toUpperCase();
  const msg = document.getElementById("statusMsg");

  msg.textContent = "";
  msg.className = "";

  if (!id) {
    msg.className = "error";
    msg.textContent = "Please enter Complaint Number.";
    return;
  }

  const complaints = JSON.parse(localStorage.getItem(COMPLAINT_KEY)) || [];
  const found = complaints.find((c) => c.complaintId === id);

  if (!found) {
    msg.className = "error";
    msg.textContent = "Complaint ID not found.";
    return;
  }

  msg.className = "success";
  msg.textContent =
    `Complaint Found Status: ${found.status} | Type: ${found.type} | Category: ${found.category}`;
}

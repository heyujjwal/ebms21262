// ---------- Storage Keys ----------
const USER_KEY = "ebms_user";
const SESSION_KEY = "ebms_session";

// ---------- Page Init ----------
function initPage() {
  // Always show login first (as you asked)
  showLogin();
}

// ---------- UI Helpers ----------
function showLogin() {
  document.getElementById("loginCard").style.display = "block";
  document.getElementById("registerCard").style.display = "none";
  document.getElementById("loaderCard").style.display = "none";
  document.getElementById("ackCard").style.display = "none";

  document.getElementById("loginMsg").textContent = "";
  document.getElementById("regMsg").textContent = "";
}


function showRegister() {
  document.getElementById("loginCard").style.display = "none";
  document.getElementById("registerCard").style.display = "block";
  document.getElementById("loaderCard").style.display = "none";
  document.getElementById("ackCard").style.display = "none";

  document.getElementById("loginMsg").textContent = "";
  document.getElementById("regMsg").textContent = "";
}


function showLoader() {
  document.getElementById("loginCard").style.display = "none";
  document.getElementById("registerCard").style.display = "none";
  document.getElementById("ackCard").style.display = "none";
  document.getElementById("loaderCard").style.display = "block";
}


function showAck() {
  document.getElementById("loginCard").style.display = "none";
  document.getElementById("registerCard").style.display = "none";
  document.getElementById("loaderCard").style.display = "none";
  document.getElementById("ackCard").style.display = "block";
}

function goDashboard() {
  showLoader();
  setTimeout(() => {
    window.location.href = "dashboard.html";
  }, 1000);
}

// ---------- Utils ----------
function createCustomerId() {
  return "CT" + Math.floor(10000 + Math.random() * 90000);
}

function getSavedUser() {
  return JSON.parse(localStorage.getItem(USER_KEY));
}

// ---------- Register ----------
function registerUser() {
  const msg = document.getElementById("regMsg");
  msg.textContent = "";
  msg.className = "";

  const consumerId = document.getElementById("consumerId").value.trim();
  const billNumber = document.getElementById("billNumber").value.trim();
  const title = document.getElementById("title").value;
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const code = document.getElementById("code").value;
  const mobile = document.getElementById("mobile").value.trim();
  const userId = document.getElementById("userId").value.trim();
  const pass = document.getElementById("pass").value.trim();
  const cpass = document.getElementById("cpass").value.trim();

  // Required minimal validations (based on acceptance criteria)
  if (!/^\d{13}$/.test(consumerId)) {
    msg.className = "error";
    msg.textContent = "Consumer ID must be exactly 13 digits.";
    return;
  }

  if (!/^\d{5}$/.test(billNumber)) {
    msg.className = "error";
    msg.textContent = "Bill Number must be exactly 5 digits.";
    return;
  }

  if (!title) {
    msg.className = "error";
    msg.textContent = "Please select Title.";
    return;
  }

  if (!name || name.length > 50) {
    msg.className = "error";
    msg.textContent = "Customer Name required (max 50 chars).";
    return;
  }

  if (!email.includes("@")) {
    msg.className = "error";
    msg.textContent = "Enter a valid Email.";
    return;
  }

  if (!/^\d{10}$/.test(mobile)) {
    msg.className = "error";
    msg.textContent = "Mobile must be exactly 10 digits.";
    return;
  }

  if (userId.length < 5 || userId.length > 20) {
    msg.className = "error";
    msg.textContent = "User ID must be 5 to 20 characters.";
    return;
  }

  if (!pass || pass.length > 30) {
    msg.className = "error";
    msg.textContent = "Password required (max 30 chars).";
    return;
  }

  if (pass !== cpass) {
    msg.className = "error";
    msg.textContent = "Password and Confirm Password do not match.";
    return;
  }

  const customerId = createCustomerId();

  // Save user (static localStorage)
  localStorage.setItem(USER_KEY, JSON.stringify({
    consumerId,
    billNumber,
    title,
    name,
    email,
    mobile: code + mobile,
    userId,
    pass,
    customerId
  }));

  // Auto login session after register
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId }));

  // Show acknowledgement screen (required for acceptance criteria)
    document.getElementById("ackCustomerId").textContent = customerId;
    document.getElementById("ackCustomerName").textContent = name;
    document.getElementById("ackCustomerEmail").textContent = email;

    showAck();

}

function resetRegister() {
  document.getElementById("consumerId").value = "";
  document.getElementById("billNumber").value = "";
  document.getElementById("title").value = "";
  document.getElementById("name").value = "";
  document.getElementById("email").value = "";
  document.getElementById("code").value = "+91";
  document.getElementById("mobile").value = "";
  document.getElementById("userId").value = "";
  document.getElementById("pass").value = "";
  document.getElementById("cpass").value = "";
  document.getElementById("regMsg").textContent = "";
}

// ---------- Login ----------
function loginUser() {
  const msg = document.getElementById("loginMsg");
  msg.textContent = "";
  msg.className = "";

  const u = document.getElementById("loginUser").value.trim();
  const p = document.getElementById("loginPass").value.trim();

  const savedUser = getSavedUser();

  // If first time no user => alert + go register
  if (!savedUser) {
    alert("No registered user found. Please register first.");
    showRegister();
    return;
  }

  if (u === savedUser.userId && p === savedUser.pass) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: u }));

    showLoader();
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 900);
  } else {
    msg.className = "error";
    msg.textContent = "Invalid login credentials.";
  }
}

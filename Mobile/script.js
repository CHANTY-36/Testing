/*
  Replace this with your deployed Vercel backend URL.
  Example: https://your-project.vercel.app/api/lookup
  Do not put private API credentials in this browser file.
*/
const BACKEND_URL = "https://aayanxrai07.vercel.app/api?key=AayanOp&type=mobile&term=9876543210";

const form = document.getElementById("lookupForm");
const statusBox = document.getElementById("status");
const resultBox = document.getElementById("result");
const searchButton = document.getElementById("searchButton");

function showValue(id, value) {
  document.getElementById(id).textContent =
    value === undefined || value === null || value === "" ? "Not available" : String(value);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  resultBox.hidden = true;
  statusBox.className = "status";

  const mobile = document.getElementById("mobile").value.trim();
  const accessCode = document.getElementById("accessCode").value;
  const authorised = document.getElementById("authorised").checked;

  if (!/^\+?[0-9]{10,15}$/.test(mobile)) {
    statusBox.textContent = "Enter a valid mobile number (10–15 digits, optional +).";
    statusBox.classList.add("error");
    return;
  }
  if (!authorised) {
    statusBox.textContent = "Please confirm that you are authorised to access this record.";
    statusBox.classList.add("error");
    return;
  }
  if (BACKEND_URL.includes("YOUR-VERCEL-PROJECT")) {
    statusBox.textContent = "Replace BACKEND_URL in script.js with your deployed backend URL first.";
    statusBox.classList.add("error");
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = "Searching…";
  statusBox.textContent = "Checking the authorised customer record…";

  try {
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile, accessCode })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Lookup failed. Please try again.");

    showValue("phone", data.mobile);
    showValue("country", data.country);
    showValue("name", data.name);
    showValue("father", data.father_name);
    showValue("address", data.address);

    resultBox.hidden = false;
    statusBox.textContent = "Record retrieved successfully.";
  } catch (error) {
    statusBox.textContent = error.message || "Unable to retrieve the record.";
    statusBox.classList.add("error");
  } finally {
    searchButton.disabled = false;
    searchButton.textContent = "Search";
  }
});

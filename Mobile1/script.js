// Replace this with your deployed Vercel backend URL.
const BACKEND_URL = "https://aayanxrai07.vercel.app/api?key=AayanOp&type=mobile&term=9876543210";

const form = document.getElementById("lookupForm");
const mobileInput = document.getElementById("mobile");
const searchButton = document.getElementById("searchButton");
const statusEl = document.getElementById("status");
const results = document.getElementById("results");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const mobile = mobileInput.value.trim();

  if (!/^\+?[0-9]{7,15}$/.test(mobile)) {
    results.hidden = true;
    statusEl.textContent = "Please enter a valid mobile number (7–15 digits).";
    return;
  }
  if (BACKEND_URL.includes("YOUR-VERCEL-PROJECT")) {
    statusEl.textContent = "First add your deployed Vercel backend URL in script.js.";
    return;
  }

  searchButton.disabled = true;
  statusEl.textContent = "Searching…";
  results.hidden = true;

  try {
    const response = await fetch(`${BACKEND_URL}?mobile=${encodeURIComponent(mobile)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Lookup failed.");

    const record = data.customer || data.data || data.result || data;
    const value = (...keys) => {
      for (const key of keys) {
        if (record && record[key] !== undefined && record[key] !== null && record[key] !== "") return record[key];
      }
      return "Not available";
    };

    document.getElementById("r-mobile").textContent = value("mobile", "mobile_number", "phone", "number");
    document.getElementById("r-country").textContent = value("country");
    document.getElementById("r-name").textContent = value("name", "full_name", "fullName");
    document.getElementById("r-father").textContent = value("father_name", "fatherName", "father");
    document.getElementById("r-address").textContent = value("address", "full_address", "fullAddress");
    results.hidden = false;
    statusEl.textContent = "Search completed.";
  } catch (error) {
    statusEl.textContent = error.message || "Unable to complete the search. Check your API configuration.";
  } finally {
    searchButton.disabled = false;
  }
});

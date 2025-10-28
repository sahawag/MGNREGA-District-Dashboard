// --- CONFIG ---
// Fallback data cache if API fails
const fallbackData = {
  "Bhopal": { households: 48213, persondays: 110234, women: 46, month: "September 2025" },
  "Indore": { households: 40122, persondays: 120542, women: 49, month: "September 2025" },
  "Gwalior": { households: 37700, persondays: 87000, women: 52, month: "September 2025" }
};

// State and districts (you can add more)
const states = {
  "Madhya Pradesh": ["Bhopal", "Indore", "Gwalior"],
  "Uttar Pradesh": ["Lucknow", "Varanasi", "Kanpur"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur"]
};

// HTML Elements
const stateSelect = document.getElementById("stateSelect");
const districtSelect = document.getElementById("districtSelect");
const loadBtn = document.getElementById("loadBtn");
const resultDiv = document.getElementById("result");
const loadingDiv = document.getElementById("loading");
const errorDiv = document.getElementById("error");

// Populate states
Object.keys(states).forEach(state => {
  const opt = document.createElement("option");
  opt.value = state;
  opt.textContent = state;
  stateSelect.appendChild(opt);
});

// Load districts on state change
stateSelect.addEventListener("change", () => {
  districtSelect.innerHTML = "";
  states[stateSelect.value].forEach(d => {
    const opt = document.createElement("option");
    opt.value = d;
    opt.textContent = d;
    districtSelect.appendChild(opt);
  });
});

// --- MAIN FUNCTION ---
loadBtn.addEventListener("click", async () => {
  const state = stateSelect.value;
  const district = districtSelect.value;

  if (!state || !district) {
    alert("Please select both State and District");
    return;
  }

  loadingDiv.classList.remove("hidden");
  resultDiv.classList.add("hidden");
  errorDiv.classList.add("hidden");

  try {
    // Example: Data.gov.in MGNREGA API (mocked here for demo)
    const url = `https://api.data.gov.in/resource/abcd1234?format=json&filters[district_name]=${district}`;
    const res = await fetch(url);

    if (!res.ok) throw new Error("API unavailable");
    const json = await res.json();

    // You would parse actual fields from the API here
    const data = {
      households: json.records?.[0]?.households || 0,
      persondays: json.records?.[0]?.persondays || 0,
      women: json.records?.[0]?.women || 0,
      month: json.records?.[0]?.month || "N/A"
    };

    displayData(district, data);

  } catch (err) {
    console.warn("API failed, using fallback data");
    if (fallbackData[district]) {
      displayData(district, fallbackData[district]);
    } else {
      loadingDiv.classList.add("hidden");
      errorDiv.classList.remove("hidden");
      errorDiv.textContent = "⚠️ Data not available right now. Please try later.";
    }
  }
});

// --- DISPLAY FUNCTION ---
function displayData(district, data) {
  loadingDiv.classList.add("hidden");
  resultDiv.classList.remove("hidden");

  document.getElementById("districtTitle").textContent = district;
  document.getElementById("households").textContent = data.households.toLocaleString();
  document.getElementById("persondays").textContent = data.persondays.toLocaleString();
  document.getElementById("women").textContent = data.women + "%";
  document.getElementById("month").textContent = data.month;

  new Chart(document.getElementById("chart"), {
    type: "bar",
    data: {
      labels: ["Households", "Persondays", "Women %"],
      datasets: [{
        label: "Performance",
        data: [data.households, data.persondays, data.women],
        backgroundColor: ["#4CAF50", "#2196F3", "#FF9800"]
      }]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true } }
    }
  });
}

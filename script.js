let salesData = [];

const uploadArea = document.querySelector("#upload-area");
const fileInput = document.querySelector("#csv-file");

function cleanNumber(value) {
  if (!value) return 0;

  let cleaned = value.toString().trim();

  cleaned = cleaned.replace(/\$/g, "");
  cleaned = cleaned.replace(/\s/g, "");

  // If the number uses Argentine format: 1.234,56
  if (cleaned.includes(",") && cleaned.includes(".")) {
    cleaned = cleaned.replace(/\./g, "");
    cleaned = cleaned.replace(",", ".");
  }

  // If the number uses comma decimal format: 1234,56
  else if (cleaned.includes(",")) {
    cleaned = cleaned.replace(",", ".");
  }

  // If the number uses normal decimal format: 1234.56
  // leave the dot as decimal separator

  const number = parseFloat(cleaned);

  return isNaN(number) ? 0 : number;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function calculateTotals(data) {
  return {
    totalRevenue: data.reduce((sum, item) => sum + item.revenue, 0),
    totalProfit: data.reduce((sum, item) => sum + item.profit, 0),
    totalUnits: data.reduce((sum, item) => sum + item.quantity, 0),
    totalProducts: data.length,
  };
}

function displayTotals(data) {
  const totals = calculateTotals(data);

  document.querySelector("#total-revenue").textContent = formatCurrency(
    totals.totalRevenue,
  );
  document.querySelector("#total-profit").textContent = formatCurrency(
    totals.totalProfit,
  );
  document.querySelector("#total-units").textContent = totals.totalUnits;
  document.querySelector("#total-products").textContent = totals.totalProducts;
}

function displayProductTable(data) {
  const tableBody = document.querySelector("#product-table-body");
  tableBody.innerHTML = "";

  data.forEach((item) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${item.product}</td>
      <td>${item.quantity}</td>
      <td>${formatCurrency(item.revenue)}</td>
      <td>${formatCurrency(item.cost)}</td>
      <td>${formatCurrency(item.profit)}</td>
    `;

    tableBody.appendChild(row);
  });
}

let topProductsChart;
let profitChart;

function displayTopProductsChart(data) {
  const topProducts = [...data]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const labels = topProducts.map((item) => item.product);
  const quantities = topProducts.map((item) => item.quantity);

  const ctx = document.querySelector("#topProductsChart").getContext("2d");

  if (topProductsChart) {
    topProductsChart.destroy();
  }

  topProductsChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Units Sold",
          data: quantities,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false,
        },
      },
    },
  });
}

function displayProfitChart(data) {
  const topProducts = [...data].sort((a, b) => b.profit - a.profit).slice(0, 5);

  const labels = topProducts.map((item) => item.product);
  const profits = topProducts.map((item) => item.profit);

  const ctx = document.querySelector("#profitChart").getContext("2d");

  if (profitChart) {
    profitChart.destroy();
  }

  profitChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Profit",
          data: profits,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false,
        },
      },
    },
  });
}

function updateDashboard(data) {
  displayTotals(data);
  displayProductTable(data);

  displayTopProductsChart(data);
  displayProfitChart(data);
}

fileInput.addEventListener("change", function (event) {
  const file = event.target.files[0];

  if (file) {
    handleCSVFile(file);
  }
});

function handleCSVFile(file) {
  Papa.parse(file, {
    header: false,
    skipEmptyLines: true,
    complete: function (results) {
      const rows = results.data;

      const headerIndex = rows.findIndex(
        (row) => row.includes("Código") || row.includes("Codigo"),
      );

      if (headerIndex === -1) {
        alert(
          "Could not find the expected CSV headers. Please upload a valid Facil Virtual sales report.",
        );
        return;
      }

      const dataRows = rows.slice(headerIndex + 1);

      salesData = dataRows
        .map((row) => {
          return {
            code: row[0] || "",
            product: row[1] || "",
            quantity: cleanNumber(row[2]),
            revenue: cleanNumber(row[3]),
            cost: cleanNumber(row[4]),
            profit: cleanNumber(row[5]),
          };
        })
        .filter((item) => item.product !== "");

      productSearch.value = "";
      updateDashboard(salesData);
    },
  });
}

uploadArea.addEventListener("click", () => {
  fileInput.click();
});

uploadArea.addEventListener("dragover", (event) => {
  event.preventDefault();
  uploadArea.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", () => {
  uploadArea.classList.remove("dragover");
});

uploadArea.addEventListener("drop", (event) => {
  event.preventDefault();

  uploadArea.classList.remove("dragover");

  const file = event.dataTransfer.files[0];

  if (file) {
    handleCSVFile(file);
  }
});

const productSearch = document.querySelector("#product-search");

productSearch.addEventListener("input", function (event) {
  const searchText = event.target.value.toLowerCase();

  const filteredData = salesData.filter((item) =>
    item.product.toLowerCase().includes(searchText),
  );

  updateDashboard(filteredData);
});

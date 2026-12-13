const form = document.getElementById("form");
const input = document.getElementById("value");
const unit = document.getElementById("unit");
const errorBox = document.getElementById("error");
const result = document.getElementById("result");
const note = document.getElementById("note");

// Turn the input into Celsius first, then convert Celsius to every unit.
function toCelsius(value, from) {
  if (from === "F") return (value - 32) * 5 / 9;
  if (from === "K") return value - 273.15;
  return value;
}

function showError(message) {
  errorBox.textContent = message;
  result.innerHTML = "";
  note.textContent = "";
}

// A short, everyday description of the temperature.
function describe(celsius) {
  if (celsius <= 0) return "Freezing: water turns to ice.";
  if (celsius < 18) return "Cool: you may want a jacket.";
  if (celsius < 30) return "Comfortable to warm.";
  if (celsius < 100) return "Hot.";
  return "Water boils at sea level.";
}

function convert() {
  const text = input.value.trim();
  if (!text) {
    showError("");
    return;
  }

  const value = Number(text);

  // Accept ordinary decimal numbers only (Number() alone also accepts "0x10").
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(text) || !Number.isFinite(value)) {
    showError("Please enter a number, for example 36.6 or -10.");
    return;
  }

  const celsius = toCelsius(value, unit.value);
  // The tiny margin allows for rounding in decimal arithmetic.
  if (celsius < -273.15 - 1e-9) {
    showError("That is below absolute zero (−273.15 °C), which is impossible.");
    return;
  }

  errorBox.textContent = "";
  result.innerHTML = `
    <li><span class="unit-label">Celsius</span><strong>${celsius.toFixed(2)} °C</strong></li>
    <li><span class="unit-label">Fahrenheit</span><strong>${(celsius * 9 / 5 + 32).toFixed(2)} °F</strong></li>
    <li><span class="unit-label">Kelvin</span><strong>${(celsius + 273.15).toFixed(2)} K</strong></li>`;
  note.textContent = describe(celsius);
}

// Live feedback while typing
form.addEventListener("input", () => {
  const text = input.value.trim();
  if (!text) {
    showError("");
    return;
  }
  const typing = /^[+-]?\d*\.?\d*$/.test(text);
  if (!typing) {
    showError("Please enter a number, for example 36.6 or -10.");
    return;
  }
  convert();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  convert();
});

unit.addEventListener("change", convert);

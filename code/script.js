const apiKey = "2d7a0deaac7329ea1b38e9158a765ce4";

let useFahrenheit = false;
let currentWeatherData = null;
let forecastData = null;


document.getElementById("unitSwitch").addEventListener("change", function () {
  useFahrenheit = this.checked;
  if (currentWeatherData) displayWeather(currentWeatherData);
  if (forecastData) displayForecast(forecastData);
});


function convertTemp(tempCelsius) {
  return useFahrenheit ? (tempCelsius * 9/5 + 32) : tempCelsius;
}
function formatTemp(tempCelsius) {
  return `${Math.round(convertTemp(tempCelsius))}°${useFahrenheit ? "F" : "C"}`;
}


async function getWeather() {
  const city = document.getElementById("cityInput").value;
  if (!city) return alert("Please enter a city name!");

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
  );
  const data = await response.json();
  if (data.cod !== 200) {
    document.getElementById("weatherResult").innerHTML = `<p>City not found!</p>`;
    return;
  }
  currentWeatherData = data;
  displayWeather(data);
  getForecastByCoords(data.coord.lat, data.coord.lon);
}


function getWeatherByLocation(lat, lon) {
  fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
    .then(res => res.json())
    .then(data => {
      currentWeatherData = data;
      displayWeather(data);
      getForecastByCoords(lat, lon);
    })
    .catch(() => {
      document.getElementById("weatherResult").innerHTML = `<p>Unable to fetch location weather.</p>`;
    });
}


async function getForecastByCoords(lat, lon) {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
  );
  const data = await response.json();
  forecastData = data;
  displayForecast(data);
}

function displayWeather(data) {
  const weatherBox = document.getElementById("weatherResult");
  const iconCode = data.weather[0].icon;
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  weatherBox.innerHTML = `
    <h3>${data.name}, ${data.sys.country}</h3>
    <img src="${iconUrl}" alt="${data.weather[0].description}">
    <p><strong>${data.weather[0].description}</strong></p>
    <p>🌡️ Temp: ${formatTemp(data.main.temp)}</p>
    <p>💨 Wind: ${data.wind.speed} m/s</p>
    <p>💧 Humidity: ${data.main.humidity}%</p>
  `;

  
  setBackground(data.weather[0].main);
}

function displayForecast(data) {
  const forecastContainer = document.getElementById("forecast");
  forecastContainer.innerHTML = "";

  
  const days = {};
  data.list.forEach(item => {
    const date = item.dt_txt.split(' ')[0];
    if (!days[date]) days[date] = [];
    days[date].push(item);
  });

 
  const today = new Date().toISOString().split('T')[0];


  const sortedDates = Object.keys(days)
    .sort()
    .filter(date => date !== today)
    .slice(0, 5);

  sortedDates.forEach(date => {
    
    const dayData = days[date].reduce((prev, curr) => {
      return Math.abs(new Date(curr.dt_txt).getHours() - 12) <
        Math.abs(new Date(prev.dt_txt).getHours() - 12)
        ? curr
        : prev;
    });

   
    const dayName = new Date(date).toLocaleDateString("en-US", { weekday: "long" });
    const iconUrl = `https://openweathermap.org/img/wn/${dayData.weather[0].icon}@2x.png`;
    const temp = formatTemp(dayData.main.temp);

    const card = document.createElement("div");
    card.classList.add("forecast-day");
    card.innerHTML = `
      <div>${dayName}</div>
      <img src="${iconUrl}" alt="${dayData.weather[0].description}">
      <div>${temp}</div>
    `;
    forecastContainer.appendChild(card);
  });
}

function setBackground(weatherMain) {
  let bg = "";

  switch (weatherMain.toLowerCase()) {
    case "clear":
      bg = "linear-gradient(to right, #56ccf2, #2f80ed)"; // blue sky
      break;
    case "clouds":
      bg = "linear-gradient(to right, #757f9a, #d7dde8)"; // gray clouds
      break;
    case "rain":
    case "drizzle":
      bg = "linear-gradient(to right, #00c6fb, #005bea)"; // rainy blue
      break;
    case "thunderstorm":
      bg = "linear-gradient(to right, #232526, #414345)"; // dark storm
      break;
    case "snow":
      bg = "linear-gradient(to right, #e0eafc, #cfdef3)"; // icy white
      break;
    case "mist":
    case "fog":
    case "haze":
      bg = "linear-gradient(to right, #606c88, #3f4c6b)"; // foggy gray
      break;
    default:
      bg = "linear-gradient(to right, #4facfe, #00f2fe)"; // fallback
  }

  document.body.style.background = bg;
}

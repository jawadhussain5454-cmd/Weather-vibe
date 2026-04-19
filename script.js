// API Configuration - Using OpenWeatherMap
const API_KEY = "85c337ec72b6bf42ccde2dc087807ec9";
const WEATHER_API = "https://api.openweathermap.org/data/2.5";
const GEOCODING_API = "https://api.openweathermap.org/geo/1.0";

// Weather icons mapping
const weatherIcons = {
    // Clear
    "01d": "fas fa-sun",
    "01n": "fas fa-moon",
    // Clouds
    "02d": "fas fa-cloud-sun",
    "02n": "fas fa-cloud-moon",
    "03d": "fas fa-cloud",
    "03n": "fas fa-cloud",
    "04d": "fas fa-cloud",
    "04n": "fas fa-cloud",
    // Drizzle
    "09d": "fas fa-cloud-rain",
    "09n": "fas fa-cloud-rain",
    "10d": "fas fa-cloud-sun-rain",
    "10n": "fas fa-cloud-moon-rain",
    // Rain
    "11d": "fas fa-cloud-bolt",
    "11n": "fas fa-cloud-bolt",
    // Snow
    "13d": "fas fa-snowflake",
    "13n": "fas fa-snowflake",
    // Mist/Fog
    "50d": "fas fa-smog",
    "50n": "fas fa-smog"
};

// Initialize the app
document.addEventListener("DOMContentLoaded", () => {
    initializeCanvas();
    loadDarkModePreference();
    updateDateTime();
    setInterval(updateDateTime, 1000);

    // Hide install button initially
    const installBtn = document.getElementById("install-btn");
    if (installBtn) {
        installBtn.classList.add("hidden");
    }
});

// Canvas particle animation
function initializeCanvas() {
    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = Math.random() * 2 - 1;
            this.speedY = Math.random() * 2 - 1;
            this.opacity = Math.random() * 0.5 + 0.2;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x > canvas.width) this.x = 0;
            if (this.x < 0) this.x = canvas.width;
            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
        }

        draw() {
            ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Create particles
    for (let i = 0; i < 50; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let particle of particles) {
            particle.update();
            particle.draw();
        }

        requestAnimationFrame(animate);
    }

    animate();

    window.addEventListener("resize", () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Dark Mode Toggle
function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("darkMode", document.body.classList.contains("dark-mode"));

    const btn = document.querySelector(".theme-toggle i");
    if (document.body.classList.contains("dark-mode")) {
        btn.classList.remove("fa-moon");
        btn.classList.add("fa-sun");
    } else {
        btn.classList.remove("fa-sun");
        btn.classList.add("fa-moon");
    }
}

function loadDarkModePreference() {
    if (localStorage.getItem("darkMode") === "true") {
        toggleDarkMode();
    }
}

// Update date and time
function updateDateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    const dateTimeStr = now.toLocaleDateString('en-US', options);

    const dateElement = document.getElementById("date-time");
    if (dateElement) {
        dateElement.textContent = dateTimeStr;
    }
}

// Show/Hide elements
function showLoading() {
    document.getElementById("loading").classList.remove("hidden");
    document.getElementById("result").classList.add("hidden");
    document.getElementById("error").classList.add("hidden");
}

function showResult() {
    document.getElementById("loading").classList.add("hidden");
    document.getElementById("result").classList.remove("hidden");
    document.getElementById("error").classList.add("hidden");
}

function showError(message) {
    document.getElementById("error").textContent = message;
    document.getElementById("error").classList.remove("hidden");
    document.getElementById("loading").classList.add("hidden");
    document.getElementById("result").classList.add("hidden");
}

// Get weather icon
function getWeatherIcon(iconCode) {
    return weatherIcons[iconCode] || "fas fa-cloud";
}

// Format temperature
function formatTemp(temp) {
    return Math.round(temp);
}

// Fetch weather by city
async function getWeather() {
    const city = document.getElementById("city").value.trim();

    if (!city) {
        showError("Please enter a city name!");
        return;
    }

    showLoading();

    try {
        // Geocode the city name
        const geoResponse = await fetch(
            `${GEOCODING_API}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
        );
        const geoData = await geoResponse.json();

        if (!geoData || geoData.length === 0) {
            showError("❌ City not found. Please try another city name!");
            return;
        }

        const location = geoData[0];
        const { lat, lon, name, country } = location;

        // Get current weather data
        const weatherResponse = await fetch(
            `${WEATHER_API}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        const currentWeather = await weatherResponse.json();

        // Get 5-day forecast data
        const forecastResponse = await fetch(
            `${WEATHER_API}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        const forecastData = await forecastResponse.json();

        displayWeather(currentWeather, forecastData, name, country);
        showResult();
    } catch (error) {
        console.error("Error:", error);
        showError("❌ Failed to fetch weather data. Please try again!");
    }
}

// Get weather by geolocation
async function getLocationWeather() {
    showLoading();

    if (!navigator.geolocation) {
        showError("Geolocation is not supported in your browser");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;

            try {
                // Get current weather data
                const weatherResponse = await fetch(
                    `${WEATHER_API}/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
                );
                const currentWeather = await weatherResponse.json();

                // Get 5-day forecast data
                const forecastResponse = await fetch(
                    `${WEATHER_API}/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
                );
                const forecastData = await forecastResponse.json();

                const locationName = currentWeather.name || "Your Location";
                const country = currentWeather.sys?.country || "";

                displayWeather(currentWeather, forecastData, locationName, country);
                showResult();
            } catch (error) {
                console.error("Error:", error);
                showError("Failed to fetch weather data from your location");
            }
        },
        (error) => {
            showError("❌ Unable to access your location. " + error.message);
        }
    );
}

// Display weather data
function displayWeather(currentWeather, forecastData, cityName, country) {
    // Current weather
    document.getElementById("city-name").textContent = `${cityName}${country ? ', ' + country : ''}`;
    document.getElementById("temperature").textContent = `${formatTemp(currentWeather.main.temp)}°C`;
    document.getElementById("condition").textContent = currentWeather.weather[0].main.toUpperCase();

    const iconElement = document.getElementById("weather-icon");
    iconElement.className = getWeatherIcon(currentWeather.weather[0].icon);

    // Weather details
    document.getElementById("humidity").textContent = `${currentWeather.main.humidity}%`;
    document.getElementById("wind-speed").textContent = `${Math.round(currentWeather.wind.speed * 3.6)} km/h`; // Convert m/s to km/h
    document.getElementById("pressure").textContent = `${currentWeather.main.pressure} hPa`;
    document.getElementById("visibility").textContent = `${(currentWeather.visibility / 1000).toFixed(1)} km`;
    document.getElementById("feels-like").textContent = `${formatTemp(currentWeather.main.feels_like)}°C`;
    document.getElementById("uv-index").textContent = "N/A";

    // Forecast
    displayForecast(forecastData);
}

// Display 5-day forecast
function displayForecast(forecastData) {
    const forecastContainer = document.getElementById("forecast");
    forecastContainer.innerHTML = "";

    // Group forecasts by day
    const dailyForecasts = {};
    forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toDateString();

        if (!dailyForecasts[dayKey]) {
            dailyForecasts[dayKey] = {
                date: date,
                temps: [],
                icons: [],
                main: item.weather[0].main
            };
        }

        dailyForecasts[dayKey].temps.push(item.main.temp);
        dailyForecasts[dayKey].icons.push(item.weather[0].icon);
    });

    // Display first 5 days (skip today)
    const days = Object.values(dailyForecasts).slice(1, 6);

    days.forEach(dayData => {
        const day = dayData.date.toLocaleDateString('en-US', { weekday: 'short' });
        const maxTemp = Math.max(...dayData.temps);
        const minTemp = Math.min(...dayData.temps);
        const icon = dayData.icons[Math.floor(dayData.icons.length / 2)]; // Use middle of day icon

        const forecastItem = document.createElement("div");
        forecastItem.className = "forecast-item";
        forecastItem.innerHTML = `
            <div class="day">${day}</div>
            <div class="icon"><i class="${getWeatherIcon(icon)}"></i></div>
            <div class="temp">${formatTemp(maxTemp)}°</div>
            <div class="temp-min">${formatTemp(minTemp)}°</div>
        `;

        forecastContainer.appendChild(forecastItem);
    });
}

// Allow Enter key to search
document.addEventListener("DOMContentLoaded", () => {
    const cityInput = document.getElementById("city");
    if (cityInput) {
        cityInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") {
                getWeather();
            }
        });
    }
});

// Handle install button display
window.addEventListener("beforeinstallprompt", (e) => {
    const installBtn = document.getElementById("install-btn");
    if (installBtn) {
        installBtn.classList.remove("hidden");
    }
});

// Hide install button when app is installed
window.addEventListener("appinstalled", () => {
    const installBtn = document.getElementById("install-btn");
    if (installBtn) {
        installBtn.classList.add("hidden");
    }
});
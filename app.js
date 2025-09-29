const apiKey = "c474724859994732c3109ed9929a7930";
const favoritesKey = "weatherFavorites";
const tempUnitKey = "tempUnitPref";
const darkModeKey = "darkModePref";

let currentCity = "";
let isFahrenheit = false;
let errorModal;

$(document).ready(function () {
    errorModal = new bootstrap.Modal(document.getElementById('errorModal'));

    loadPreferences();
    loadFavorites();

    $("#searchForm").on("submit", function (e) {
        e.preventDefault();
        const city = $("#cityInput").val().trim();
        
        if (!city) {
            showError("City name cannot be empty.");
            return;
        }
        fetchWeather(city);
    });

    $("#favorites").on("click", ".list-group-item", function () {
        const city = $(this).data("city");
        if (city) fetchWeather(city);
    });

    $("#favorites").on("click", ".delete-fav", function (e) {
        e.stopPropagation();
        const city = $(this).parent().data("city");
        removeFavorite(city);
    });

    $("#tempToggle").on("change", function () {
        isFahrenheit = $(this).is(":checked");
        localStorage.setItem(tempUnitKey, isFahrenheit);
        if (currentCity) {
            fetchWeather(currentCity);
        }
    });

    $("#darkModeToggle").on("change", function () {
        const isDarkMode = $(this).is(":checked");
        $("body").toggleClass("dark-mode", isDarkMode);
        localStorage.setItem(darkModeKey, isDarkMode);
    });
});

function fetchWeather(city) {
    const units = isFahrenheit ? "imperial" : "metric";

    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${units}`;
    $.getJSON(currentWeatherUrl)
        .done(function (data) {
            currentCity = data.name;
            displayCurrent(data);
            addFavorite(data.name);
        })
        .fail(function () {
            showError(`Kota "${city}" Tidak Di Temukan. Silhkan Coba Lagi.`);
        });

    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${units}`;
    $.getJSON(forecastUrl)
        .done(function (data) {
            displayForecast(data.list);
        });
}

function displayCurrent(data) {
    const tempUnit = isFahrenheit ? "°F" : "°C";
    const windUnit = isFahrenheit ? "mph" : "m/s";

    $("#currentWeather").html(`
        <div class="card p-3 shadow-sm">
            <h3>${data.name} <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}.png" alt="weather icon"></h3>
            <p class="text-capitalize">${data.weather[0].description}</p>
            <h2>${data.main.temp.toFixed(1)} ${tempUnit}</h2>
            <p>Humidity: ${data.main.humidity}% | Wind: ${data.wind.speed} ${windUnit}</p>
        </div>`);
}

function displayForecast(list) {
    const tempUnit = isFahrenheit ? "°F" : "°C";
    const days = list.filter((_, i) => i % 8 === 0).slice(0, 5);
    let html = "<h5>5-Day Forecast</h5>";

    days.forEach((d) => {
        const date = new Date(d.dt_txt).toLocaleDateString("en-US", { weekday: 'short' });
        html += `
            <div class="col-md forecast-card">
                <div class="card p-2 text-center h-100">
                    <h6>${date}</h6>
                    <img src="https://openweathermap.org/img/wn/${d.weather[0].icon}.png" alt="weather icon">
                    <p class="mb-0">${d.main.temp.toFixed(1)} ${tempUnit}</p>
                </div>
            </div>`;
    });
    $("#forecast").html(html);
}

function addFavorite(city) {
    let favs = getFavorites();
    if (!favs.includes(city)) {
        favs.push(city);
        localStorage.setItem(favoritesKey, JSON.stringify(favs));
        loadFavorites();
    }
}

function removeFavorite(city) {
    let favs = getFavorites();
    favs = favs.filter((c) => c !== city);
    localStorage.setItem(favoritesKey, JSON.stringify(favs));
    loadFavorites();
}

function loadFavorites() {
    let favs = getFavorites();
    const html = favs.map(c => `
        <li class="list-group-item list-group-item-action d-flex justify-content-between align-items-center" data-city="${c}">
            ${c}
            <i class="bi bi-x-circle-fill delete-fav text-danger"></i>
        </li>`
    ).join("");
    $("#favorites").html(html);
}

function getFavorites() {
    return JSON.parse(localStorage.getItem(favoritesKey) || "[]");
}

function showError(message) {
    $("#errorModalBody").text(message);
    errorModal.show();
}

function loadPreferences() {
    const tempPref = localStorage.getItem(tempUnitKey) === 'true';
    isFahrenheit = tempPref;
    $("#tempToggle").prop("checked", isFahrenheit);

    const darkModePref = localStorage.getItem(darkModeKey) === 'true';
    $("#darkModeToggle").prop("checked", darkModePref);
    $("body").toggleClass("dark-mode", darkModePref);
}
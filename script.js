const API_KEY = "1a6259306c9040b08d5a019317070846";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");
const historyList = document.getElementById("historyList");

async function getWeather(city) {
    weatherResult.classList.add("show");
    weatherResult.innerHTML = "<p>جاري تحميل بيانات الطقس...</p>";

    try {
        const domain = "api.openweathermap.org";
        const path = "/data/2.5/weather?q=";
        const url = `https://${domain}${path}${city}&appid=${API_KEY}&units=metric&lang=ar`;
        const response = await fetch(url);

        if (response.status === 404) {
            throw new Error("المدينة غير موجودة، تأكد من كتابة الاسم بشكل صحيح");
        }
        if (response.status === 401) {
            throw new Error("مفتاح API غير مفعل بعد، تأكد من تفعيل حسابك عبر الإيميل أو انتظر قليلاً");
        }
        if (!response.ok) {
            throw new Error("تعذر جلب بيانات الطقس حالياً");
        }

        const data = await response.json();

        const weather = {
            city: data.name,
            temp: Math.round(data.main.temp),
            feels_like: Math.round(data.main.feels_like),
            humidity: data.main.humidity,
            description: data.weather[0].description,
            icon: data.weather[0].icon,
            wind: data.wind.speed
        };

        displayWeather(weather);
        saveSearch(weather.city);

    } catch (error) {
        weatherResult.innerHTML = `<p class="error-msg">${error.message}</p>`;
    }
}

function displayWeather(weather) {
    const imgDomain = "openweathermap.org";
    const imgPath = "/img/wn/";
    const iconUrl = `https://${imgDomain}${imgPath}${weather.icon}@2x.png`;

    weatherResult.innerHTML = `
        <h2>${weather.city}</h2>
        <img src="${iconUrl}" alt="أيقونة الطقس">
        <div class="temp">${weather.temp}°C</div>
        <p>${weather.description}</p>
        <div class="details">
            <span>الشعور الفعلي: ${weather.feels_like}°C</span>
            <span>الرطوبة: ${weather.humidity}%</span>
            <span>الرياح: ${weather.wind} م/ث</span>
        </div>
    `;
}

function saveSearch(city) {
    let history = JSON.parse(localStorage.getItem("searchHistory")) || [];
    history = history.filter(h => h.toLowerCase() !== city.toLowerCase());
    history.unshift(city);
    history = history.slice(0, 10);
    localStorage.setItem("searchHistory", JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem("searchHistory")) || [];
    historyList.innerHTML = history.map(city => 
        `<button class="history-btn" onclick="getWeather('${city}')">${city}</button>`
    ).join("");
}

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
        cityInput.value = "";
    }
});

cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

renderHistory();
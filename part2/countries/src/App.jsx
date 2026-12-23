import { useState, useEffect } from 'react'
import axios from 'axios'

const Weather = ({ capital }) => {
  const [weather, setWeather] = useState(null)
  const apiKey = import.meta.env.VITE_SOME_KEY

  useEffect(() => {
    if (!capital || !apiKey) return
    axios
      .get(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          capital
        )}&units=metric&appid=${apiKey}`
      )
      .then((res) => setWeather(res.data))
      .catch(() => setWeather(null))
  }, [capital, apiKey])

  if (!apiKey) return <p>Set VITE_SOME_KEY in .env to display weather.</p>
  if (!weather) return null

  const iconUrl = `https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`

  return (
    <div>
      <h3>Weather in {capital}</h3>
      <p>temperature {weather.main.temp} Celsius</p>
      <img src={iconUrl} alt={weather.weather[0].description} />
      <p>wind {weather.wind.speed} m/s</p>
    </div>
  )
}

const CountryDetail = ({ country }) => {
  const capital = country.capital ? country.capital[0] : ''
  const languages = country.languages ? Object.values(country.languages) : []

  return (
    <div>
      <h2>{country.name.common}</h2>
      <p>capital {capital}</p>
      <p>area {country.area}</p>
      <h3>languages:</h3>
      <ul>
        {languages.map((lang) => (
          <li key={lang}>{lang}</li>
        ))}
      </ul>
      <img
        src={country.flags.png}
        alt={`Flag of ${country.name.common}`}
        width="150"
      />
      <Weather capital={capital} />
    </div>
  )
}

const App = () => {
  const [query, setQuery] = useState('')
  const [countries, setCountries] = useState([])
  const [selectedCountry, setSelectedCountry] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then((res) => setCountries(res.data))
  }, [])

  const handleQueryChange = (e) => {
    setQuery(e.target.value)
    setSelectedCountry(null)
  }

  const filtered = query
    ? countries.filter((c) =>
        c.name.common.toLowerCase().includes(query.toLowerCase())
      )
    : []

  return (
    <div>
      <div>
        find countries <input value={query} onChange={handleQueryChange} />
      </div>
      {selectedCountry ? (
        <CountryDetail country={selectedCountry} />
      ) : filtered.length > 10 ? (
        <p>Too many matches, specify another filter</p>
      ) : filtered.length === 1 ? (
        <CountryDetail country={filtered[0]} />
      ) : (
        filtered.map((country) => (
          <div key={country.cca3}>
            {country.name.common}{' '}
            <button onClick={() => setSelectedCountry(country)}>show</button>
          </div>
        ))
      )}
    </div>
  )
}

export default App

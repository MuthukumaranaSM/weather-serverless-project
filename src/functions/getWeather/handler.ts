process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
import fetch from 'node-fetch';
import type { ValidatedEventAPIGatewayProxyEvent } from '@libs/api-gateway';
import { successResponse, errorResponse } from '@libs/api-gateway';
import { middyfy } from '@libs/lambda';
import schema from './schema';


const getWeather: ValidatedEventAPIGatewayProxyEvent<typeof schema> = async (event) => {
  try {
    const city = event.queryStringParameters?.city;

    if (!city) {
      return errorResponse({ error: 'City name is required' });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    const response = await fetch(apiUrl);
    const data = await response.json();

    // If city not found
    if (response.status === 404) {
      return errorResponse({ error: `City ${city} not found` });
    }

    if (!response.ok) {
      return errorResponse({ error: 'Failed to fetch weather data' });
    }

    // Success
    return successResponse({
      city: data.name,
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      humidity: data.main.humidity,
      description: data.weather[0].description,
      windSpeed: data.wind.speed
    });

  } catch (error) {
    return errorResponse({ error: 'Internal server error', details: error.message });
  }
};

export const main = middyfy(getWeather);
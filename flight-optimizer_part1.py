#!/usr/bin/env python3
"""
Flight Optimizer - Find the cheapest flight per kilometer
"""

import argparse
import requests
import math
import sys
from datetime import datetime, timedelta
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Kiwi API configuration
API_KEY = os.getenv("API_KEY")
BASE_URL = os.getenv("BASE_URL")

def haversine_distance(lat1, lon1, lat2, lon2):
    """
    Calculate the great-circle distance between two points 
    on Earth using the Haversine formula
    """
    R = 6371  # Earth's radius in kilometers
    
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)
    
    a = (math.sin(delta_lat/2) * math.sin(delta_lat/2) + 
         math.cos(lat1_rad) * math.cos(lat2_rad) * 
         math.sin(delta_lon/2) * math.sin(delta_lon/2))
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    
    return R * c

def get_main_airport(city_name):
    """
    Get the main airport for a city
    """
    params = {
        "term": city_name,
        "location_types": "airport",
        "limit": 10,
        "active_only": "true",
        "sort": "rank"
    }
    
    headers = {
        "apikey": API_KEY
    }
    
    try:
        response = requests.get(
            f"{BASE_URL}/locations/query",
            headers=headers,
            params=params
        )
        print(f"Status Code: {response.status_code}")
        print(f"Response Headers: {response.headers}")
        
        response.raise_for_status()
        
        data = response.json()
        print(f"Response Data: {data}")
        
        if data.get("locations"):
            # Find airports in the specified city and return the first one
            for location in data["locations"]:
                if location.get("type") == "airport":
                    return {
                        "code": location["code"],
                        "name": location["name"],
                        "city": location["city"]["name"],
                        "lat": float(location["location"]["lat"]),
                        "lon": float(location["location"]["lon"])
                    }
    except requests.exceptions.HTTPError as e:
        print(f"HTTP Error getting airport for {city_name}: {e}")
        print(f"Response content: {response.text}")
    except Exception as e:
        print(f"Error getting airport for {city_name}: {e}")
    
    return None

def search_flights(fly_from, fly_to, date_from, date_to):
    """
    Search for flights using Kiwi Search API
    """
    params = {
        "fly_from": f"airport:{fly_from}",
        "fly_to": f"airport:{fly_to}",
        "date_from": date_from,
        "date_to": date_to,
        "adults": 1,
        "flight_type": "oneway",
        "max_fly_duration": 20,
        "partner_market": "us",
        "curr": "USD",
        "locale": "en",
        "limit": 1,
        "sort": "price"
    }
    
    headers = {
        "apikey": API_KEY
    }
    
    try:
        response = requests.get(
            f"{BASE_URL}/v2/search",
            headers=headers,
            params=params
        )
        response.raise_for_status()
        
        data = response.json()
        if data.get("data") and len(data["data"]) > 0:
            return data["data"][0]
    except Exception as e:
        print(f"Error searching flights from {fly_from} to {fly_to}: {e}")
    
    return None

def main():
    parser = argparse.ArgumentParser(description="Find the cheapest flight per kilometer")
    parser.add_argument("--from", dest="from_city", required=True, help="Departure city")
    parser.add_argument("--to", dest="to_cities", nargs="+", required=True, help="Destination cities")
    
    args = parser.parse_args()
    
    # Get departure airport
    print(f"Finding main airport for {args.from_city}...")
    departure_airport = get_main_airport(args.from_city)
    if not departure_airport:
        print(f"Error: Could not find main airport for {args.from_city}")
        sys.exit(1)
    
    print(f"Departure airport: {departure_airport['name']} ({departure_airport['code']})")
    
    # Set date range for next 6 months (since next 24 hours might not have flights)
    today = datetime.now()
    date_from = today.strftime("%d/%m/%Y")
    date_to = (today + timedelta(days=180)).strftime("%d/%m/%Y")  # 6 months from now
    
    best_destination = None
    best_price_per_km = float('inf')
    best_flight_data = None
    
    # Search for flights to each destination
    for dest_city in args.to_cities:
        print(f"\nProcessing {dest_city}...")
        
        # Get destination airport
        dest_airport = get_main_airport(dest_city)
        if not dest_airport:
            print(f"  Could not find main airport for {dest_city}, skipping...")
            continue
        
        print(f"  Destination airport: {dest_airport['name']} ({dest_airport['code']})")
        
        # Calculate distance
        distance = haversine_distance(
            departure_airport["lat"], departure_airport["lon"],
            dest_airport["lat"], dest_airport["lon"]
        )
        print(f"  Distance: {distance:.2f} km")
        
        # Search for flights
        flight = search_flights(departure_airport["code"], dest_airport["code"], date_from, date_to)
        
        if flight:
            price = flight["price"]
            price_per_km = price / distance
            print(f"  Flight found: ${price} -> ${price_per_km:.4f}/km")
            
            if price_per_km < best_price_per_km:
                best_price_per_km = price_per_km
                best_destination = dest_city
                best_flight_data = {
                    "city": dest_city,
                    "price": price,
                    "distance": distance,
                    "price_per_km": price_per_km,
                    "airport": dest_airport["name"]
                }
        else:
            print(f"  No flights found for {dest_city}")
    
    # Output results
    print("\n" + "="*50)
    if best_destination:
        print(f"Best destination: {best_destination}")
        print(f"Price per kilometer: ${best_flight_data['price_per_km']:.4f}/km")
        print(f"Details: ${best_flight_data['price']} for {best_flight_data['distance']:.2f} km")
        print(f"Airport: {best_flight_data['airport']}")
    else:
        print("No suitable flights found to any destination.")

if __name__ == "__main__":
    main()
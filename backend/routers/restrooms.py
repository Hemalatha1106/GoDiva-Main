import os
import math
import random
import requests
from fastapi import APIRouter, Query, HTTPException
from typing import List, Dict, Any
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

router = APIRouter(prefix="/restrooms", tags=["Restrooms"])

API_KEY = os.environ.get("GOOGLE_PLACES_API_KEY", "")

# Search keywords for our 10 washroom friendly categories
CATEGORY_KEYWORDS = {
    "Shopping Mall": "shopping mall",
    "Hotel": "hotel lodging",
    "Petrol Station": "gas station petrol station",
    "Restaurant": "restaurant",
    "Cafe": "cafe coffee shop",
    "Hospital": "hospital medical clinic",
    "Metro Station": "subway station metro station transit station",
    "Railway Station": "railway station train station",
    "Airport": "airport terminal",
    "Bus Terminal": "bus terminal bus station"
}

def map_google_result_to_category(types: List[str], name: str) -> str:
    name_lower = name.lower()
    
    if "shopping_mall" in types or "mall" in name_lower:
        return "Shopping Mall"
    if "lodging" in types or "hotel" in name_lower or "resort" in name_lower:
        return "Hotel"
    if "gas_station" in types or "petrol" in name_lower or "fuel" in name_lower:
        return "Petrol Station"
    if "cafe" in types or "coffee" in name_lower:
        return "Cafe"
    if "restaurant" in types or "food" in name_lower or "dining" in name_lower or "eatery" in name_lower:
        return "Restaurant"
    if "hospital" in types or "medical" in name_lower or "clinic" in name_lower or "health" in name_lower:
        return "Hospital"
    if "subway_station" in types or "metro" in name_lower:
        return "Metro Station"
    if "train_station" in types or "railway" in name_lower or "rail" in name_lower:
        return "Railway Station"
    if "airport" in types or "airport" in name_lower:
        return "Airport"
    if "bus_station" in types or "bus terminal" in name_lower or "bus stop" in name_lower:
        return "Bus Terminal"
        
    for t in types:
        if t in ["subway_station", "transit_station"]:
            return "Metro Station"
        if t == "lodging":
            return "Hotel"
        if t == "gas_station":
            return "Petrol Station"
        if t == "cafe":
            return "Cafe"
        if t == "restaurant":
            return "Restaurant"
        if t == "hospital":
            return "Hospital"
        if t == "train_station":
            return "Railway Station"
        if t == "airport":
            return "Airport"
        if t == "bus_station":
            return "Bus Terminal"
            
    return "Establishment"

def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371000.0  # Earth's radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = math.sin(delta_phi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c

def format_distance(distance_meters: float) -> str:
    if distance_meters < 1000.0:
        return f"{int(distance_meters)} m"
    else:
        return f"{distance_meters / 1000.0:.1f} km"

def generate_mock_places(lat: float, lng: float, radius_meters: float = 3000, category_filter: str = None) -> List[Dict[str, Any]]:
    categories = [
        {"name": "Shopping Mall", "templates": ["{} Galleria", "{} Premium Mall", "{} Square"]},
        {"name": "Hotel", "templates": ["{} Orchid Hotel", "{} Heritage Inn", "{} Grand Stay"]},
        {"name": "Petrol Station", "templates": ["{} Fuel Station", "{} Petrol Depot", "{} Energy Stop"]},
        {"name": "Restaurant", "templates": ["{} Fine Dining", "{} Spice Restaurant", "{} Kitchen & Bar"]},
        {"name": "Cafe", "templates": ["{} Roast Cafe", "{} Daily Brew", "{} Corner Cafe"]},
        {"name": "Hospital", "templates": ["{} Women's Hospital", "{} Care Center", "{} General Hospital"]},
        {"name": "Metro Station", "templates": ["{} Junction Metro", "{} Line Station", "{} Central Subway"]},
        {"name": "Railway Station", "templates": ["{} Junction Railway", "{} Station Terminal"]},
        {"name": "Airport", "templates": ["{} International Terminal", "{} Domestic Airport"]},
        {"name": "Bus Terminal", "templates": ["{} Bus Junction", "{} Depot Station"]}
    ]
    
    prefixes = [
        "Rose", "Lavender", "Tulip", "Orchid", "Lily", "Daisy", "Blossom", "Diva", "Aurora", 
        "Serene", "Crystal", "Emerald", "Sapphire", "Golden", "Silver", "Grace", "Harmony", "Pacific"
    ]
    
    places = []
    
    # Filter categories if requested
    if category_filter:
        categories = [c for c in categories if c["name"].lower() == category_filter.lower()]
        
    random.seed(int((lat + lng) * 10000))
    place_id_counter = 1
    
    for cat in categories:
        num_places = random.randint(1, 3)
        for _ in range(num_places):
            prefix = random.choice(prefixes)
            tpl = random.choice(cat["templates"])
            name = tpl.format(prefix)
            
            # Generate random coordinate within radius
            r_deg = (radius_meters / 1000.0) / 111.0
            angle = random.uniform(0, 2 * math.pi)
            dist_fraction = random.uniform(0.1, 1.0)
            offset_lat = r_deg * dist_fraction * math.sin(angle)
            cos_lat = math.cos(math.radians(lat))
            offset_lng = (r_deg / (cos_lat if cos_lat > 0 else 0.1)) * dist_fraction * math.cos(angle)
            
            place_lat = lat + offset_lat
            place_lng = lng + offset_lng
            
            dist_meters = calculate_haversine_distance(lat, lng, place_lat, place_lng)
            
            rating = round(random.uniform(3.5, 4.9), 1)
            user_ratings_total = random.randint(10, 850)
            open_now = random.choice([True, False])
            
            # Encode coordinates in mock place ID so we can query details statelessly
            place_id = f"mock_{cat['name'].replace(' ', '').lower()}_{place_id_counter}_{lat:.4f}_{lng:.4f}"
            place_id_counter += 1
            
            places.append({
                "id": place_id,
                "name": name,
                "lat": place_lat,
                "lng": place_lng,
                "category": cat["name"],
                "rating": rating,
                "user_ratings_total": user_ratings_total,
                "open_now": open_now,
                "distance": format_distance(dist_meters),
                "distance_meters": dist_meters,
                "address": f"{random.randint(10, 999)} {prefix} Road, near central area",
                "phone_number": f"+91 98765 {random.randint(10000, 99999)}",
                "opening_hours": [
                    "Monday: 9:00 AM – 10:00 PM",
                    "Tuesday: 9:00 AM – 10:00 PM",
                    "Wednesday: 9:00 AM – 10:00 PM",
                    "Thursday: 9:00 AM – 10:00 PM",
                    "Friday: 9:00 AM – 11:00 PM",
                    "Saturday: 9:00 AM – 11:00 PM",
                    "Sunday: 10:00 AM – 8:00 PM"
                ]
            })
            
    places.sort(key=lambda x: x["distance_meters"])
    return places

@router.get("", response_model=List[Dict[str, Any]])
def get_nearby_restrooms(
    lat: float = 28.6304,
    lng: float = 77.2177,
    radius: float = 3000.0,
    category: str = Query(None)
):
    if API_KEY:
        try:
            if category:
                keyword = CATEGORY_KEYWORDS.get(category, category)
            else:
                keyword = "shopping mall OR hotel OR gas station OR restaurant OR cafe OR hospital OR subway station OR train station OR airport OR bus station"
                
            url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
            params = {
                "location": f"{lat},{lng}",
                "radius": int(radius),
                "keyword": keyword,
                "key": API_KEY
            }
            
            response = requests.get(url, params=params, timeout=10)
            data = response.json()
            
            if data.get("status") in ["OK", "ZERO_RESULTS"]:
                results = data.get("results", [])
                places = []
                for res in results:
                    res_lat = res["geometry"]["location"]["lat"]
                    res_lng = res["geometry"]["location"]["lng"]
                    dist_meters = calculate_haversine_distance(lat, lng, res_lat, res_lng)
                    
                    types = res.get("types", [])
                    res_name = res.get("name", "")
                    mapped_cat = map_google_result_to_category(types, res_name)
                    
                    # If specific category filter, verify matching
                    if category and mapped_cat.lower() != category.lower():
                        continue
                        
                    open_now = res.get("opening_hours", {}).get("open_now") if "opening_hours" in res else None
                    
                    places.append({
                        "id": res["place_id"],
                        "name": res_name,
                        "lat": res_lat,
                        "lng": res_lng,
                        "category": mapped_cat,
                        "rating": res.get("rating"),
                        "user_ratings_total": res.get("user_ratings_total"),
                        "open_now": open_now,
                        "distance": format_distance(dist_meters),
                        "distance_meters": dist_meters,
                        "address": res.get("vicinity", "")
                    })
                
                places.sort(key=lambda x: x["distance_meters"])
                return places
            else:
                print(f"Google Places API Error status: {data.get('status')}. Message: {data.get('error_message')}")
        except Exception as e:
            print(f"Failed to query Google Places API: {e}")
            
    return generate_mock_places(lat, lng, radius, category)

@router.get("/{place_id}", response_model=Dict[str, Any])
def get_restroom_details(place_id: str):
    if place_id.startswith("mock_"):
        try:
            parts = place_id.split("_")
            lat = float(parts[-2])
            lng = float(parts[-1])
            places = generate_mock_places(lat, lng)
            for p in places:
                if p["id"] == place_id:
                    return p
            raise HTTPException(status_code=404, detail="Mock place details not found")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid mock place ID format: {e}")
            
    if not API_KEY:
        raise HTTPException(status_code=400, detail="Google Places API Key not configured")
        
    try:
        url = "https://maps.googleapis.com/maps/api/place/details/json"
        params = {
            "place_id": place_id,
            "fields": "name,formatted_address,geometry,rating,user_ratings_total,opening_hours,formatted_phone_number,types",
            "key": API_KEY
        }
        
        response = requests.get(url, params=params, timeout=10)
        data = response.json()
        
        if data.get("status") == "OK":
            res = data.get("result", {})
            res_lat = res["geometry"]["location"]["lat"]
            res_lng = res["geometry"]["location"]["lng"]
            
            opening_hours_text = None
            open_now = None
            if "opening_hours" in res:
                opening_hours_text = res["opening_hours"].get("weekday_text")
                open_now = res["opening_hours"].get("open_now")
                
            types = res.get("types", [])
            res_name = res.get("name", "")
            mapped_cat = map_google_result_to_category(types, res_name)
            
            return {
                "id": place_id,
                "name": res_name,
                "lat": res_lat,
                "lng": res_lng,
                "category": mapped_cat,
                "rating": res.get("rating"),
                "user_ratings_total": res.get("user_ratings_total"),
                "open_now": open_now,
                "distance": "Nearby",
                "address": res.get("formatted_address", ""),
                "phone_number": res.get("formatted_phone_number"),
                "opening_hours": opening_hours_text
            }
        else:
            raise HTTPException(status_code=400, detail=f"Google Places Details Error: {data.get('status')}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch place details: {str(e)}")

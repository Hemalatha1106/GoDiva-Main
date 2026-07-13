import { useState, useEffect } from 'react';
import { MapPin, Star, ShieldCheck, Filter, Compass } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { api } from '../api';
import { Restroom } from '../types';
import L from 'leaflet';

// Create premium custom map pins to bypass Leaflet asset loading bugs and match the app theme!
// SVG pin for Restroom
const restroomPinSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#C7548A" width="36" height="36">
  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
</svg>
`;

const restroomIcon = L.divIcon({
  html: restroomPinSvg,
  className: 'custom-leaflet-pin',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -32]
});

// User Mock Location SVG Pin
const userPinSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28">
  <circle cx="12" cy="12" r="8" fill="#3B82F6" stroke="white" stroke-width="2.5" />
  <circle cx="12" cy="12" r="11" fill="none" stroke="#3B82F6" stroke-width="1.5" opacity="0.4" />
</svg>
`;

const userIcon = L.divIcon({
  html: userPinSvg,
  className: 'custom-leaflet-user',
  iconSize: [28, 28],
  iconAnchor: [14, 14]
});

// Map helper component to programmatically handle "flyTo" fly movements when selecting list items
interface RecenterMapProps {
  center: [number, number];
}
function RecenterMap({ center }: RecenterMapProps) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 15);
  }, [center, map]);
  return null;
}

export default function RestroomLocator() {
  const [restrooms, setRestrooms] = useState<Restroom[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedRestroom, setSelectedRestroom] = useState<Restroom | null>(null);
  
  // Center of Delhi/Connaught Place
  const [mapCenter, setMapCenter] = useState<[number, number]>([28.6304, 77.2177]);
  
  // Filter checkboxes
  const [filterDispenser, setFilterDispenser] = useState<boolean>(false);
  const [filterFree, setFilterFree] = useState<boolean>(false);

  useEffect(() => {
    const fetchRestrooms = async () => {
      try {
        setLoading(true);
        const data = await api.getRestrooms(mapCenter[0], mapCenter[1]);
        setRestrooms(data);
        if (data.length > 0) {
          setSelectedRestroom(data[0]);
        }
      } catch (err) {
        console.error('Failed to load restrooms', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRestrooms();
  }, []);

  const handleRestroomSelect = (item: Restroom) => {
    setSelectedRestroom(item);
    setMapCenter([item.lat, item.lng]);
  };

  // Filter logic
  const filteredRestrooms = restrooms.filter((r) => {
    if (filterDispenser && !r.has_pad_dispenser) return false;
    if (filterFree && !r.is_free) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-brand-700 font-bold">
        Finding nearby restrooms...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-brand-50 rounded-xl text-brand-500">
            <MapPin size={18} />
          </span>
          <div>
            <h2 className="heading-font text-xl font-bold text-brand-900">Find Nearby Restrooms</h2>
            <p className="text-xs text-brand-700 mt-0.5">Locate clean public restrooms, sanitary pads, and disposal bins.</p>
          </div>
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-brand-700 flex items-center gap-1">
            <Filter size={12} /> Filters:
          </span>
          <button
            onClick={() => setFilterDispenser(!filterDispenser)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              filterDispenser 
                ? 'bg-brand-500 text-white border-transparent' 
                : 'bg-white border-brand-100 text-brand-700 hover:bg-brand-50'
            }`}
          >
            Has Pad Dispenser
          </button>
          <button
            onClick={() => setFilterFree(!filterFree)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              filterFree 
                ? 'bg-brand-500 text-white border-transparent' 
                : 'bg-white border-brand-100 text-brand-700 hover:bg-brand-50'
            }`}
          >
            Free
          </button>
        </div>
      </div>

      {/* Grid: Map left, list right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
        
        {/* Leaflet Map Card Container */}
        <div className="lg:col-span-8 bg-white border border-brand-100 rounded-3xl p-3 shadow-lg relative h-[450px] lg:h-auto min-h-[400px]">
          <MapContainer 
            center={mapCenter} 
            zoom={14} 
            scrollWheelZoom={false}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* User Mock Location marker */}
            <Marker position={[28.6304, 77.2177]} icon={userIcon}>
              <Popup>
                <div className="text-xs font-bold text-blue-600">Your Location</div>
              </Popup>
            </Marker>

            {/* Filtered Restrooms Markers */}
            {filteredRestrooms.map((r) => (
              <Marker 
                key={r.id} 
                position={[r.lat, r.lng]} 
                icon={restroomIcon}
                eventHandlers={{
                  click: () => setSelectedRestroom(r)
                }}
              >
                <Popup>
                  <div className="space-y-1.5 p-1">
                    <h5 className="heading-font text-xs font-bold text-brand-900 leading-tight">{r.name}</h5>
                    <p className="text-[10px] text-brand-700">{r.address}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-brand-50 text-brand-700 px-2 py-0.5 rounded font-bold">
                        {r.distance} away
                      </span>
                      <span className="text-[10px] font-bold text-amber-600 flex items-center gap-0.5">
                        <Star size={10} fill="orange" stroke="orange" /> {r.cleanliness_rating}
                      </span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Programmatic Recentering trigger */}
            <RecenterMap center={mapCenter} />
          </MapContainer>
        </div>

        {/* Side Panel: Restroom Detail & Proximity List */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Selected Restroom Highlights */}
          {selectedRestroom && (
            <div className="card-glass rounded-3xl p-5 border-l-4 border-l-brand-500 shadow-md">
              <span className="text-[10px] font-bold tracking-wider text-brand-600 uppercase flex items-center gap-1">
                <Compass size={11} /> Selected restroom
              </span>
              <h4 className="heading-font font-bold text-brand-900 text-sm mt-1.5">{selectedRestroom.name}</h4>
              <p className="text-xs text-brand-700 mt-1">{selectedRestroom.address}</p>

              <div className="flex items-center gap-3 mt-3 text-xs font-bold">
                <span className="text-amber-700 flex items-center gap-0.5 bg-amber-50 px-2 py-1 rounded-lg">
                  <Star size={12} fill="orange" stroke="orange" /> {selectedRestroom.cleanliness_rating} Rating
                </span>
                <span className="text-brand-600 bg-brand-50 px-2 py-1 rounded-lg">
                  {selectedRestroom.distance} distance
                </span>
              </div>

              <hr className="border-brand-50 my-3.5" />

              {/* Restroom Amenity Checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-brand-800">
                  <span>Sanitary Pad Dispenser</span>
                  {selectedRestroom.has_pad_dispenser ? (
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold flex items-center gap-0.5">
                      <ShieldCheck size={12} /> Available
                    </span>
                  ) : (
                    <span className="text-brand-600 bg-brand-50/50 px-2 py-0.5 rounded font-bold">None</span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-brand-800">
                  <span>Disposal Bins</span>
                  {selectedRestroom.has_disposal_bins ? (
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold flex items-center gap-0.5">
                      <ShieldCheck size={12} /> Yes
                    </span>
                  ) : (
                    <span className="text-brand-600 bg-brand-50/50 px-2 py-0.5 rounded font-bold">No</span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-brand-800">
                  <span>Pricing</span>
                  <span className="font-bold text-brand-900">
                    {selectedRestroom.is_free ? 'Free' : 'Paid / Metro token'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Restrooms Proximity List */}
          <div className="card-glass rounded-3xl p-5 flex-1 flex flex-col max-h-[350px]">
            <h4 className="heading-font font-bold text-brand-900 text-sm mb-3">Nearby Restrooms ({filteredRestrooms.length})</h4>
            
            {filteredRestrooms.length === 0 ? (
              <div className="text-center py-8 text-brand-600 text-xs font-semibold">
                No matching restrooms found.
              </div>
            ) : (
              <div className="space-y-2 overflow-y-auto flex-1 pr-1">
                {filteredRestrooms.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleRestroomSelect(item)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all text-xs flex flex-col gap-1 cursor-pointer ${
                      selectedRestroom?.id === item.id
                        ? 'bg-brand-50 border-brand-500 shadow-sm'
                        : 'bg-white border-brand-100 hover:border-brand-200'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="font-bold text-brand-900 line-clamp-1">{item.name}</span>
                      <span className="text-[10px] font-bold text-brand-600 whitespace-nowrap ml-2">
                        {item.distance}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-semibold text-amber-600 flex items-center gap-0.5">
                        <Star size={10} fill="orange" stroke="orange" /> {item.cleanliness_rating}
                      </span>
                      {item.has_pad_dispenser && (
                        <span className="text-[9px] bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded font-bold">
                          Pads
                        </span>
                      )}
                      {item.is_free && (
                        <span className="text-[9px] bg-brand-50 text-brand-850 px-1.5 py-0.5 rounded font-bold">
                          Free
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

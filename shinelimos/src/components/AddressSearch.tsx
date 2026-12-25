import { useState, useEffect, useRef } from "react";
import { Loader2, Navigation, X } from "lucide-react";
import axios from "axios";
import { MAPBOX_PUBLIC_TOKEN } from "../data";

interface AddressSearchProps {
  value: string;
  onChange: (address: string, details: any) => void;
  placeholder?: string;
 showCurrentLocation?: boolean;
  className?: string;
  hint?: boolean;
  onTextChange?: (value: string) => void;
  inputClassName?: string;
}

export default function AddressSearch({ value, onChange, placeholder, className, hint = true, showCurrentLocation = false, onTextChange, inputClassName }: AddressSearchProps) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
 const [locating, setLocating] = useState(false);
 const [locationError, setLocationError] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const useCurrentLocation = () => {
 if (!navigator.geolocation) { setLocationError("Location is not available in this browser. Please type your pickup address."); return; }
 setLocating(true); setLocationError("");
 navigator.geolocation.getCurrentPosition(async (pos) => {
  const lat = pos.coords.latitude; const lng = pos.coords.longitude;
  let address = lat.toFixed(5) + ", " + lng.toFixed(5); let postal = "";
  try { const res = await fetch("https://api.mapbox.com/geocoding/v5/mapbox.places/" + lng + "," + lat + ".json?access_token=" + MAPBOX_PUBLIC_TOKEN); const data = await res.json(); const f = data.features?.[0]; if (f?.place_name) address = f.place_name; postal = f?.context?.find((c: any) => String(c.id).startsWith("postcode"))?.text || ""; } catch { /* keep coordinates */ }
  onChange(address, { formatted_address: address, postal_code: postal, coordinates: { lat, lng }, lat, lng }); setLocating(false);
 }, () => { setLocating(false); setLocationError("Location permission denied. Please type your pickup address."); }, { enableHighAccuracy: true, timeout: 10000 });
};
const fetchSuggestions = async (searchText: string) => {
    if (searchText.length < 3) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        `https://api.mapbox.com/search/searchbox/v1/suggest`,
        {
          params: {
            q: searchText,
            access_token: MAPBOX_PUBLIC_TOKEN,
            session_token: "session-123",
            limit: 5,
            proximity: "-77.0369,38.9072", // DC area
            types: "address,poi,postcode,place"
          }
        }
      );
      setSuggestions(response.data.suggestions || []);
      setShowDropdown(true);
    } catch (error: any) {
      console.warn("Mapbox Searchbox error, falling back to Geocoding v5 API:", error?.message || error);
      try {
        const fallbackRes = await axios.get(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchText)}.json`,
          {
            params: {
              access_token: MAPBOX_PUBLIC_TOKEN,
              proximity: "-77.0369,38.9072",
              limit: 5
            }
          }
        );
        const mapped = (fallbackRes.data.features || []).map((feature: any) => ({
          mapbox_id: feature.id,
          name: feature.text || feature.place_name,
          full_address: feature.place_name,
          isGeocodingV5: true,
          featureData: feature
        }));
        setSuggestions(mapped);
        setShowDropdown(true);
      } catch (fallbackErr) {
        console.error("Mapbox Geocoding fallback error:", fallbackErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (suggestion: any) => {
    // Dismiss the list on selection and drop the stale suggestions
    // (item 26): the list must never linger over the field below
    // (e.g. Comments) after a pick.
    setShowDropdown(false);
    setSuggestions([]);

    if (suggestion.isGeocodingV5 && suggestion.featureData) {
      const feature = suggestion.featureData;
      const context = feature.context || [];
      const placeContext = context.find((c: any) => c.id?.startsWith("place"))?.text || "";
      const regionContext = context.find((c: any) => c.id?.startsWith("region"))?.short_code?.replace("US-", "") || context.find((c: any) => c.id?.startsWith("region"))?.text || "";
      const postcodeContext = context.find((c: any) => c.id?.startsWith("postcode"))?.text || "";

      // Same place-name rule as the Searchbox path (item 26):
      // place_name usually already starts with the POI name, but
      // never show a bare street address when a name exists.
      const poiName = feature.text || "";
      const placeName = feature.place_name || poiName;
      const displayAddress =
        poiName && placeName && !placeName.toLowerCase().startsWith(poiName.toLowerCase())
          ? `${poiName}, ${placeName}`
          : placeName;
      const details = {
        full_address: displayAddress,
        name: poiName,
        city: placeContext,
        state: regionContext,
        postal_code: postcodeContext,
        lat: feature.geometry?.coordinates[1] || feature.center?.[1],
        lng: feature.geometry?.coordinates[0] || feature.center?.[0]
      };

      setQuery(details.full_address);
      onChange(details.full_address, details);
      return;
    }

    setLoading(true);

    try {
      const response = await axios.get(
        `https://api.mapbox.com/search/searchbox/v1/retrieve/${suggestion.mapbox_id}`,
        {
          params: {
            access_token: MAPBOX_PUBLIC_TOKEN,
            session_token: "session-123"
          }
        }
      );

      const feature = response.data.features[0];
      // Keep the place name visible (item 26, round 2): for a POI the
      // retrieve's `full_address` is the parent place ("Dulles
      // International Airport"), not the street — the street lives in
      // the suggestion's `full_address` (the dropdown already shows
      // "1 Saarinen Circle, Dulles, VA 20166, USA") and in
      // `properties.address`. Compose "Name, street address" from
      // those, so the field reads "Main Terminal Arrivals,
      // 1 Saarinen Circle…". Coordinates still come from the retrieve
      // geometry below — the label never changes them.
      const poiName = feature.properties.name || suggestion.name || "";
      const streetAddress =
        suggestion.full_address ||
        feature.properties.address ||
        feature.properties.full_address ||
        poiName;
      const displayAddress =
        poiName && streetAddress && !streetAddress.toLowerCase().startsWith(poiName.toLowerCase())
          ? `${poiName}, ${streetAddress}`
          : streetAddress;
      const details = {
        full_address: displayAddress,
        name: poiName,
        city: feature.properties.context?.place?.name || "",
        state: feature.properties.context?.region?.region_code || "",
        postal_code: feature.properties.context?.postcode?.name || "",
        lat: feature.geometry?.coordinates[1],
        lng: feature.geometry?.coordinates[0]
      };

      setQuery(details.full_address);
      onChange(details.full_address, details);
    } catch (error) {
      console.error("Mapbox Retrieve error:", error);
      // Fallback: use suggestion name
      const fallbackDetails = {
        full_address: suggestion.full_address || suggestion.name,
        city: "",
        state: "",
        postal_code: ""
      };
      setQuery(fallbackDetails.full_address);
      onChange(fallbackDetails.full_address, fallbackDetails);
    } finally {
      setLoading(false);
    }
  };

  const handleManualBlur = () => {
    setShowDropdown(false);
    if (query && query !== value) {
      onChange(query, {
        full_address: query,
        city: "",
        state: "",
        postal_code: ""
      });
    }
  };

  return (
    <div className="relative w-full focus-within:z-50" ref={containerRef}>
      <div className="relative">
        <input
          type="text"
          className={`${inputClassName || className || ""} pl-11!`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value); onTextChange?.(e.target.value);
            fetchSuggestions(e.target.value);
            if (e.target.value === "") {
              onChange("", null);
            }
          }}
          onBlur={handleManualBlur}
          onFocus={() => { if (showCurrentLocation || suggestions.length > 0) setShowDropdown(true); }}
          placeholder={placeholder}
          autoComplete="off"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {loading && <Loader2 className="h-4 w-4 text-gold animate-spin" />}
          {query && (
            <button 
              type="button"
              onClick={() => {
                setQuery("");
                setSuggestions([]);
                onChange("", null); onTextChange?.("");
              }}
              className="text-neutral-400 hover:text-neutral-700 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {locationError && <p role="alert" className="mt-1.5 pl-1 text-xs font-medium text-red-600">{locationError}</p>}
{hint && (
        <p className="text-[10px] text-white/40 mt-1 pl-1">
          Start typing and select your address from the list.
        </p>
      )}

      {showDropdown && (showCurrentLocation || suggestions.length > 0) && (
        <div className="absolute left-0 top-full z-9999 mt-1.5 w-full bg-black border border-white/20 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] animate-in fade-in slide-in-from-top-2">
{showCurrentLocation && (<button type="button" onMouseDown={(e) => e.preventDefault()} onClick={useCurrentLocation} disabled={locating} className="flex w-full items-center gap-2 border-b border-white/10 px-5 py-3 text-left text-sm font-semibold text-white transition-colors hover:bg-gold/20 disabled:opacity-60"><Navigation className="h-4 w-4 shrink-0 text-gold" />{locating ? "Locating…" : "Use my current location"}</button>)}
          {suggestions.map((s) => (
            <button
              key={s.mapbox_id || s.name}
              type="button"
              // Keep the input focused on mousedown (round 2): without
              // this the input blurs first, the dropdown unmounts, and
              // the click can land on nothing — the pick silently never
              // registers and no coordinates are stored.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelect(s)}
              className="w-full text-left px-5 py-3 text-sm text-white hover:bg-gold/20 transition-colors border-b border-white/10 last:border-0 group"
            >
              <div className="font-semibold group-hover:text-gold transition-colors">{s.name}</div>
              <div className="text-[11px] text-white/50 mt-0.5 group-hover:text-white/80 transition-colors">{s.full_address || s.place_formatted}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

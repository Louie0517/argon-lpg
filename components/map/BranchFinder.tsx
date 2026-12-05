"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import type { Marker, Map as LeafletMap } from "leaflet";
import type { Branch, BranchDirectory, LocationSuggestion } from "@/app/api/branches/directory";
import styles from "./BranchFinder.module.css";

type SearchResults = {
  suggestions: LocationSuggestion[];
  addressUnavailable?: boolean;
};

type NearbyBranch = Branch & { meters: number };

function normalizeLocation(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function distanceLabel(meters: number) {
  return meters < 1000 ? `${Math.round(meters)} m` : `${(meters / 1000).toFixed(1)} km`;
}

export default function BranchFinder() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const markers = useRef(new Map<string, Marker>());
  const branchesRef = useRef<Branch[]>([]);
  const [directory, setDirectory] = useState<BranchDirectory | null>(null);
  const [mapError, setMapError] = useState("");
  const [reload, setReload] = useState(0);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");
  const [message, setMessage] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<LocationSuggestion | null>(null);
  const [nearby, setNearby] = useState<NearbyBranch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const visibleSuggestions = suggestionsOpen && suggestions.length > 0;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const branchMarkers = markers.current;
    let resizeObserver: ResizeObserver | undefined;

    async function loadMap() {
      const [L, response] = await Promise.all([
        import("leaflet"),
        fetch("/api/branches", { signal }),
      ]);
      if (!response.ok) throw new Error("Could not load branches");

      const data: BranchDirectory = await response.json();
      if (signal.aborted || !mapContainer.current) return;
      if (!data.branches.length) throw new Error("No branches returned");

      const map = L.map(mapContainer.current, { scrollWheelZoom: false, zoomControl: false });
      mapRef.current = map;
      map.fitBounds(data.branches.map(({ point }) => point), { padding: [32, 32] });
      L.control.zoom({ position: "bottomright" }).addTo(map);
      map.on("click", () => setSuggestionsOpen(false));
      resizeObserver = new ResizeObserver(() => map.invalidateSize({ pan: false }));
      resizeObserver.observe(mapContainer.current);

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      }).addTo(map);

      function positionPopup(marker: Marker) {
        const popup = marker.getPopup();
        const panel = inputRef.current?.closest("aside");
        if (!popup || !panel) return;

        const mapBox = map.getContainer().getBoundingClientRect();
        const panelBox = panel.getBoundingClientRect();
        popup.options.maxWidth = Math.min(250, mapBox.width - 72);
        popup.update();
        const popupBox = popup.getElement()?.getBoundingClientRect();
        if (!popupBox) return;

        const left = 12;
        const top = panelBox.bottom - mapBox.top + 12;
        const targetX = (left + mapBox.width - 12) / 2;
        const targetY = Math.max(top, (top + mapBox.height - 96 - popupBox.height) / 2);
        map.panBy([
          popupBox.left - mapBox.left + popupBox.width / 2 - targetX,
          popupBox.top - mapBox.top - targetY,
        ], { animate: false });
      }

      for (const { id, locationLabel, point } of data.branches) {
        const popup = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = locationLabel;
        const details = document.createElement("div");
        details.textContent = "Argon LPG branch";
        popup.append(title, details);

        const marker = L.marker(point, {
          icon: L.divIcon({
            className: styles.branchMarker,
            html: '<span><img src="/argon-logo.png" alt="" width="32" height="32" /></span>',
            iconSize: [44, 52],
            iconAnchor: [22, 50],
            popupAnchor: [0, -48],
          }),
          title: locationLabel,
          alt: `Argon LPG branch in ${locationLabel}`,
        }).addTo(map).bindPopup(popup, { maxWidth: 250, autoPan: false });
        branchMarkers.set(id, marker);

        let loading = false;
        let resolved = !data.addressLookup;
        marker.on("popupopen", async () => {
          positionPopup(marker);
          setSelectedBranch(id);
          setSuggestionsOpen(false);
          if (loading || resolved) return;
          loading = true;
          details.textContent = " Looking up nearby address…";
          try {
            const params = new URLSearchParams({ branchId: id });
            const response = await fetch(`/api/branches/locations?${params}`, { signal });
            if (!response.ok) throw new Error("Address lookup failed");
            const { address }: { address: string | null } = await response.json();
            if (signal.aborted) return;
            if (address) title.textContent = address;
            details.textContent = "Argon LPG branch";
            resolved = true;
          } catch {
            if (!signal.aborted) details.textContent = " Street address unavailable";
          } finally {
            loading = false;
            if (!signal.aborted && marker.isPopupOpen()) positionPopup(marker);
          }
        });
      }

      branchesRef.current = data.branches;
      setDirectory(data);
    }

    void loadMap().catch(() => {
      if (!signal.aborted) setMapError("The branch map could not load. Please try again.");
    });

    return () => {
      controller.abort();
      resizeObserver?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
      branchMarkers.clear();
      branchesRef.current = [];
    };
  }, [reload]);

  useEffect(() => {
    const term = query.trim();
    if (!directory || selectedPlace || term.length < 3) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: term });
        const response = await fetch(`/api/branches/locations?${params}`, { signal });
        if (!response.ok) throw new Error("Suggestions could not load");
        const data: SearchResults = await response.json();
        if (signal.aborted) return;
        setSuggestions(data.suggestions);
        setActiveSuggestion(-1);
        setSearchMessage(data.addressUnavailable
          ? "Street lookup is unavailable. City and barangay results are available."
          : data.suggestions.length ? "" : "No matching Metro Manila locations. Try a city or barangay.");
      } catch {
        if (!signal.aborted) setSearchMessage("Suggestions could not load. Please try again.");
      } finally {
        if (!signal.aborted) setSearching(false);
      }
    }, 350);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [directory, query, selectedPlace]);

  useEffect(() => {
    for (const [id, marker] of markers.current) {
      marker.getElement()?.classList.toggle(styles.selectedMarker, id === selectedBranch);
      marker.setZIndexOffset(id === selectedBranch ? 1000 : 0);
    }
  }, [selectedBranch]);

  useEffect(() => {
    if (visibleSuggestions && activeSuggestion >= 0) {
      document.getElementById(`branch-suggestion-${activeSuggestion}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [visibleSuggestions, activeSuggestion]);
  function focusBranch(branch: NearbyBranch) {
    const map = mapRef.current;
    if (!map) return;
    const panel = inputRef.current?.closest("aside");
    const panelBox = panel?.getBoundingClientRect();
    map.fitBounds([branch.point, branch.point], {
      maxZoom: 15,
      paddingTopLeft: [24, (panelBox?.height ?? 70) + 32],
      paddingBottomRight: [40, 64],
      animate: false,
    });
    setSelectedBranch(branch.id);
    markers.current.get(branch.id)?.openPopup();
  }

  function showNearest(place: LocationSuggestion) {
    const map = mapRef.current;
    if (!map) return;
    const closest = branchesRef.current
      .map((branch) => ({ ...branch, meters: map.distance(place.point, branch.point) }))
      .sort((a, b) => a.meters - b.meters)
      .slice(0, 3);

    setQuery(place.label);
    setSelectedPlace(place);
    setSuggestions([]);
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
    setSearching(false);
    setSearchMessage("");
    setNearby(closest);
    setMessage(closest.length ? "" : "No branches are available for this location.");
    window.requestAnimationFrame(() => {
      if (closest[0]) focusBranch(closest[0]);
    });
  }

  function resetSearch() {
    setQuery("");
    setSelectedPlace(null);
    setSuggestions([]);
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
    setSearching(false);
    setSearchMessage("");
    setMessage("");
    setNearby([]);
    setSelectedBranch("");
    const map = mapRef.current;
    if (map && branchesRef.current.length) {
      map.closePopup();
      map.fitBounds(branchesRef.current.map(({ point }) => point), { padding: [32, 32] });
    }
  }

  function findBranch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = normalizeLocation(query);
    const place = selectedPlace ?? suggestions.find(({ label }) => normalizeLocation(label) === term);
    const city = directory?.searchAreas.find(({ name }) => normalizeLocation(name) === term);
    if (place) showNearest(place);
    else if (city) showNearest({ label: city.name, point: city.point });
    else {
      setSuggestionsOpen(true);
      setMessage("Choose a suggested location to find nearby branches.");
      inputRef.current?.focus();
    }
  }

  function navigateSuggestions(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setSuggestionsOpen(false);
      setActiveSuggestion(-1);
    } else if (suggestions.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setSuggestionsOpen(true);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setActiveSuggestion((index) => {
        if (index < 0) return direction === 1 ? 0 : suggestions.length - 1;
        return (index + direction + suggestions.length) % suggestions.length;
      });
    } else if (event.key === "Enter" && visibleSuggestions && activeSuggestion >= 0) {
      event.preventDefault();
      showNearest(suggestions[activeSuggestion]);
    }
  }

  return (
    <section id="branches" className={styles.section} aria-labelledby="branches-title">
      <div className="container">
        <h2 id="branches-title" className={`${styles["map-title"]} fw-bolder mb-2`}>Find <span className={styles["branches-title-gradients"]}>an Argon LPG branch</span></h2>
        <p className="text-secondary mb-4">Search Metro Manila for a branch near you.</p>

        <div className={styles.mapFrame}>
          <div ref={mapContainer} className={styles.map} aria-label="Map of LPG branches" />
          <aside className={styles.searchPanel} aria-label="Branch search" onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setSuggestionsOpen(false);
              setActiveSuggestion(-1);
            }
          }}>
            <form onSubmit={findBranch} className={styles.form} role="search" aria-label="Find a branch">
              <label htmlFor="branch-city" className="visually-hidden">Search for a location</label>
              <div className={styles.inputRow}>
                <i className="bi bi-geo-alt" aria-hidden="true" />
                <input
                  ref={inputRef}
                  id="branch-city"
                  className={styles.input}
                  placeholder={directory?.addressLookup ? "Search a street, landmark or barangay" : "Search a city or barangay"}
                  autoComplete="off"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={visibleSuggestions}
                  aria-controls={visibleSuggestions ? "branch-suggestions" : undefined}
                  aria-activedescendant={visibleSuggestions && activeSuggestion >= 0 ? `branch-suggestion-${activeSuggestion}` : undefined}
                  aria-describedby="branch-search-status"
                  maxLength={160}
                  disabled={!directory}
                  value={query}
                  onFocus={() => setSuggestionsOpen(true)}
                  onKeyDown={navigateSuggestions}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSelectedPlace(null);
                    setSuggestions([]);
                    setSuggestionsOpen(true);
                    setActiveSuggestion(-1);
                    setSearching(event.target.value.trim().length >= 3);
                    setSearchMessage("");
                    setMessage("");
                    setNearby([]);
                    setSelectedBranch("");
                    mapRef.current?.closePopup();
                  }}
                  required
                />
                <button
                  className={styles.searchButton}
                  type={selectedPlace ? "button" : "submit"}
                  disabled={!directory || !query.trim()}
                  aria-label={selectedPlace ? "Clear search" : "Find nearest branches"}
                  onClick={() => {
                    if (selectedPlace) {
                      resetSearch();
                      inputRef.current?.focus();
                    }
                  }}
                >
                  <i
                    className={selectedPlace ? "bi bi-x-lg" : "bi bi-search"}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </form>

            <div id="branch-search-status" className={styles.status} role="status">
              {mapError || (!directory ? "Loading branches…" : searching ? "Finding locations…" : searchMessage || message)}
            </div>
            {mapError && (
              <button type="button" className="btn btn-sm btn-outline-primary mx-3 mb-3" onClick={() => {
                setMapError(""); setDirectory(null); setReload((value) => value + 1);
              }}>Try again</button>
            )}

            {visibleSuggestions && (
              <ul id="branch-suggestions" className={styles.suggestions} role="listbox" aria-label="Location suggestions">
                {suggestions.map((place, index) => (
                  <li key={place.label} role="presentation">
                    <button id={`branch-suggestion-${index}`} type="button" role="option"
                      aria-selected={activeSuggestion === index} tabIndex={-1}
                      className={activeSuggestion === index ? styles.activeSuggestion : undefined}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => showNearest(place)}>
                      <i className="bi bi-geo-alt" aria-hidden="true" />
                      <span>{place.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {nearby.length > 0 && (
              <div className={styles.results}>
                <p className={styles.resultsHeading} role="status">{nearby.length} nearby branches</p>
                <p className={styles.distanceNote}>Straight-line distance from your selected location</p>
                <ul className={styles.resultList} aria-label="Nearby branches">
                  {nearby.map((branch) => (
                    <li key={branch.id}>
                      <button type="button" aria-pressed={selectedBranch === branch.id}
                        className={styles.resultButton} onClick={() => focusBranch(branch)}>
                        <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                        <span className={styles.resultName}>{branch.locationLabel}</span>
                        <span className={styles.distance}>{distanceLabel(branch.meters)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>

          {directory && (
            <button type="button" className={styles.resetButton} onClick={resetSearch}>
              <i className="bi bi-arrows-fullscreen" aria-hidden="true" /> Show all branches
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

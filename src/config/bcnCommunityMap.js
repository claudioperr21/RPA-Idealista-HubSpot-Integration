// Maps REF. CLIENTE (free text) → HubSpot internal option values
// Left = keywords to match (case-insensitive); Right = dropdown internal values
const COMMUNITY_MAP = {
  "monumental community": "Monumental",
  "sagrada familia community": "Sagrada Familia",
  "poblenou community": "Poblenou",
  "la pedrera community": "La Pedrera",
  "sant antoni community": "Sant Antoni",
  "tetuan community": "Tetuan",
  "poble sec community": "Poble Sec",
  "parc guell community": "Park Güell",
  "park guell community": "Park Güell",
  "gracia community": "Gracia",
  "parlament community": "Parlament"
};

function resolveCommunityFromRef(ref) {
  const s = (ref || "").toLowerCase();
  for (const [needle, value] of Object.entries(COMMUNITY_MAP)) {
    if (s.includes(needle)) return value;
  }
  return null;
}

module.exports = { COMMUNITY_MAP, resolveCommunityFromRef };

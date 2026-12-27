import { ARTWORK } from "./artwork";

const pulseSidebar = (active, height) => [
  {
    type: "box", x: 0, y: 0, width: 220, height,
    backgroundColor: "#000000", borderWidth: 0, borderRadius: 0, content: "", color: "#ffffff", fontSize: 14, linkUrl: "",
  },
  {
    type: "heading", x: 24, y: 24, content: "Pulse", color: "#1db954", fontSize: 26, fontFamily: "inter", fontWeight: "800", linkUrl: "/",
  },
  {
    type: "paragraph", x: 24, y: 80, content: "Home", color: active === "/" ? "#ffffff" : "#b3b3b3", fontSize: 15, fontWeight: "700", linkUrl: "/",
  },
  {
    type: "paragraph", x: 24, y: 118, content: "Search", color: active === "/search" ? "#ffffff" : "#b3b3b3", fontSize: 15, fontWeight: "700", linkUrl: "/search",
  },
  {
    type: "paragraph", x: 24, y: 156, content: "Your Library", color: active === "/playlist" ? "#ffffff" : "#b3b3b3", fontSize: 15, fontWeight: "700", linkUrl: "/playlist",
  },
  { type: "divider", x: 24, y: 204, width: 172, height: 1, backgroundColor: "#282828", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
  { type: "paragraph", x: 24, y: 226, content: "PLAYLISTS", color: "#737373", fontSize: 11, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
  { type: "paragraph", x: 24, y: 256, content: "Midnight Synth", color: "#b3b3b3", fontSize: 14, linkUrl: "/playlist" },
  { type: "paragraph", x: 24, y: 288, content: "Lo-Fi Focus", color: "#b3b3b3", fontSize: 14, linkUrl: "/playlist" },
  { type: "paragraph", x: 24, y: 320, content: "Indie Drive", color: "#b3b3b3", fontSize: 14, linkUrl: "/playlist" },
  { type: "paragraph", x: 24, y: 352, content: "Acoustic Mornings", color: "#b3b3b3", fontSize: 14, linkUrl: "/playlist" },
];

const nowPlayingBar = (y) => [
  {
    type: "box", x: 0, y, width: 1000, height: 84,
    backgroundColor: "#181818", borderWidth: 1, borderColor: "#282828", borderRadius: 0, content: "", color: "#ffffff", fontSize: 13, linkUrl: "",
  },
  {
    type: "image", x: 20, y: y + 14, width: 56, height: 56, imageUrl: ARTWORK.albumSynth, altText: "Neon Horizon",
    objectFit: "cover", borderRadius: 6, content: "", color: "#64748b", fontSize: 11, linkUrl: "/playlist",
  },
  { type: "heading", x: 90, y: y + 20, content: "Neon Horizon", color: "#ffffff", fontSize: 14, fontWeight: "700", linkUrl: "/playlist" },
  { type: "paragraph", x: 90, y: y + 44, content: "Midnight Synth", color: "#a1a1aa", fontSize: 12, linkUrl: "" },
  { type: "divider", x: 340, y: y + 44, width: 360, height: 4, backgroundColor: "#3f3f46", borderRadius: 4, content: "", color: "#000000", fontSize: 12, linkUrl: "" },
  { type: "divider", x: 340, y: y + 44, width: 160, height: 4, backgroundColor: "#1db954", borderRadius: 4, content: "", color: "#000000", fontSize: 12, linkUrl: "" },
  {
    type: "button", x: 868, y: y + 22, width: 104, height: 40, content: "Play",
    color: "#000000", backgroundColor: "#1db954", borderWidth: 0, borderRadius: 20, fontSize: 14, fontWeight: "700", linkUrl: "/playlist",
  },
];

const albums = [
  { title: "Midnight Synth", desc: "Retro synthwave for late nights", img: ARTWORK.albumSynth },
  { title: "Lo-Fi Focus", desc: "Warm beats to code and study", img: ARTWORK.albumLofi },
  { title: "Indie Drive", desc: "Golden hour highway anthems", img: ARTWORK.albumIndie },
  { title: "Acoustic Mornings", desc: "Calm guitar & gentle vocals", img: ARTWORK.albumAcoustic },
];

export const musicAppTemplate = {
  id: "pulse-music-app",
  name: "Pulse Music Player",
  category: "Music & Media",
  description: "Dark-mode streaming app with sidebar navigation, quick-pick grid, genre search, playlist view, and player bar.",
  pageStyles: {
    "/": { backgroundColor: "#121212", height: 900 },
    "/search": { backgroundColor: "#121212", height: 860 },
    "/playlist": { backgroundColor: "#121212", height: 900 },
  },
  routes: {
    "/": [
      ...pulseSidebar("/", 816),
      { type: "heading", x: 252, y: 30, content: "Good evening", color: "#ffffff", fontSize: 32, fontFamily: "inter", fontWeight: "800", linkUrl: "" },

      // Quick-pick grid (2x2 compact rows)
      ...albums.flatMap((album, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 252 + col * 368;
        const y = 96 + row * 80;
        return [
          {
            type: "box", x, y, width: 350, height: 64,
            backgroundColor: "#27272a", borderWidth: 0, borderRadius: 8, content: "", color: "#ffffff", fontSize: 14, linkUrl: "/playlist",
          },
          {
            type: "image", x, y, width: 64, height: 64, imageUrl: album.img, altText: album.title,
            objectFit: "cover", borderRadius: 6, content: "", color: "#64748b", fontSize: 11, linkUrl: "/playlist",
          },
          { type: "heading", x: x + 80, y: y + 18, content: album.title, color: "#ffffff", fontSize: 15, fontWeight: "700", linkUrl: "/playlist" },
        ];
      }),

      { type: "heading", x: 252, y: 288, content: "Made For You", color: "#ffffff", fontSize: 22, fontFamily: "inter", fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 880, y: 294, content: "Browse all", color: "#b3b3b3", fontSize: 13, fontWeight: "600", linkUrl: "/search" },

      ...albums.flatMap((album, idx) => {
        const x = 252 + idx * 184;
        return [
          {
            type: "box", x, y: 336, width: 170, height: 260,
            backgroundColor: "#18181b", borderWidth: 1, borderColor: "#27272a", borderRadius: 10, content: "", color: "#ffffff", fontSize: 13, linkUrl: "/playlist",
          },
          {
            type: "image", x: x + 12, y: 348, width: 146, height: 146, imageUrl: album.img, altText: album.title,
            objectFit: "cover", borderRadius: 8, content: "", color: "#64748b", fontSize: 12, linkUrl: "/playlist",
          },
          { type: "heading", x: x + 12, y: 506, width: 146, content: album.title, color: "#ffffff", fontSize: 15, fontWeight: "700", linkUrl: "/playlist" },
          { type: "paragraph", x: x + 12, y: 536, width: 146, content: album.desc, color: "#a1a1aa", fontSize: 12, lineHeight: 1.4, linkUrl: "" },
        ];
      }),

      {
        type: "box", x: 252, y: 634, width: 718, height: 142,
        backgroundColor: "#1e1b4b", borderWidth: 0, borderRadius: 12, content: "", color: "#ffffff", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 284, y: 664, content: "Discover new moods & genres", color: "#ffffff", fontSize: 22, fontFamily: "inter", fontWeight: "800", linkUrl: "" },
      { type: "paragraph", x: 284, y: 706, content: "Jump straight into curated synthwave, focus beats, rock, and acoustic mixes.", color: "#c7d2fe", fontSize: 14, linkUrl: "" },
      {
        type: "button", x: 800, y: 682, width: 138, height: 42, content: "Open Search",
        color: "#000000", backgroundColor: "#1db954", borderWidth: 0, borderRadius: 21, fontSize: 14, fontWeight: "700", linkUrl: "/search",
      },

      ...nowPlayingBar(816),
    ],

    "/search": [
      ...pulseSidebar("/search", 776),
      { type: "heading", x: 252, y: 30, content: "Search", color: "#ffffff", fontSize: 32, fontFamily: "inter", fontWeight: "800", linkUrl: "" },
      {
        type: "input", x: 252, y: 88, width: 520, height: 46, placeholder: "What do you want to listen to?",
        backgroundColor: "#27272a", color: "#ffffff", borderColor: "#3f3f46", borderRadius: 24, fontSize: 15, content: "", linkUrl: "",
      },
      { type: "heading", x: 252, y: 168, content: "Browse all", color: "#ffffff", fontSize: 22, fontFamily: "inter", fontWeight: "700", linkUrl: "" },
      ...[
        { name: "Pop", bg: "#db2777" },
        { name: "Hip-Hop", bg: "#ea580c" },
        { name: "Electronic", bg: "#7c3aed" },
        { name: "Focus", bg: "#0d9488" },
        { name: "Rock", bg: "#dc2626" },
        { name: "Jazz", bg: "#2563eb" },
        { name: "Indie", bg: "#d97706" },
        { name: "Chill", bg: "#16a34a" },
      ].flatMap((genre, idx) => {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const x = 252 + col * 184;
        const y = 216 + row * 172;
        return [
          {
            type: "box", x, y, width: 170, height: 152,
            backgroundColor: genre.bg, borderWidth: 0, borderRadius: 12, content: "", color: "#ffffff", fontSize: 18, linkUrl: "/playlist",
          },
          { type: "heading", x: x + 16, y: y + 18, content: genre.name, color: "#ffffff", fontSize: 21, fontFamily: "inter", fontWeight: "800", linkUrl: "/playlist" },
          { type: "paragraph", x: x + 16, y: y + 108, content: "Open playlist →", color: "#f8fafc", fontSize: 12, fontWeight: "600", linkUrl: "/playlist" },
        ];
      }),
      ...nowPlayingBar(776),
    ],

    "/playlist": [
      ...pulseSidebar("/playlist", 816),
      {
        type: "box", x: 220, y: 0, width: 780, height: 260,
        backgroundColor: "#4c1d95", borderWidth: 0, borderRadius: 0, content: "", color: "#ffffff", fontSize: 14, linkUrl: "",
      },
      {
        type: "image", x: 256, y: 40, width: 180, height: 180, imageUrl: ARTWORK.albumSynth, altText: "Midnight Synth",
        objectFit: "cover", borderRadius: 10, boxShadow: "lg", content: "", color: "#64748b", fontSize: 12, linkUrl: "",
      },
      { type: "paragraph", x: 464, y: 66, content: "PLAYLIST", color: "#e9d5ff", fontSize: 12, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      { type: "heading", x: 464, y: 92, content: "Midnight Synth", color: "#ffffff", fontSize: 44, fontFamily: "inter", fontWeight: "800", linkUrl: "" },
      { type: "paragraph", x: 464, y: 164, content: "Retro synthwave & neon grooves · 5 songs · 19 min", color: "#ddd6fe", fontSize: 14, linkUrl: "" },
      {
        type: "button", x: 256, y: 290, width: 118, height: 44, content: "Play All",
        color: "#000000", backgroundColor: "#1db954", borderWidth: 0, borderRadius: 22, fontSize: 14, fontWeight: "700", linkUrl: "/playlist",
      },
      { type: "paragraph", x: 256, y: 364, content: "#   TITLE", color: "#737373", fontSize: 12, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      { type: "paragraph", x: 640, y: 364, content: "ARTIST", color: "#737373", fontSize: 12, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      { type: "paragraph", x: 900, y: 364, content: "TIME", color: "#737373", fontSize: 12, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      { type: "divider", x: 256, y: 394, width: 706, height: 1, backgroundColor: "#27272a", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
      ...[
        { num: "1", title: "Neon Horizon", artist: "Vector Club", time: "3:42" },
        { num: "2", title: "Chrome Highway", artist: "Nightrunner", time: "4:08" },
        { num: "3", title: "Laser Rain", artist: "Kite & Wave", time: "3:19" },
        { num: "4", title: "Afterglow City", artist: "Analog Dream", time: "4:21" },
        { num: "5", title: "Starlight Tape", artist: "Cassette 88", time: "3:55" },
      ].flatMap((track, idx) => {
        const y = 416 + idx * 62;
        return [
          {
            type: "box", x: 248, y: y - 6, width: 722, height: 50,
            backgroundColor: idx === 0 ? "#27272a" : "transparent", borderWidth: 0, borderRadius: 6, content: "", color: "#ffffff", fontSize: 14, linkUrl: "",
          },
          { type: "paragraph", x: 262, y: y + 6, content: `${track.num}   ${track.title}`, color: idx === 0 ? "#1db954" : "#f4f4f5", fontSize: 15, fontWeight: "600", linkUrl: "" },
          { type: "paragraph", x: 640, y: y + 6, content: track.artist, color: "#a1a1aa", fontSize: 14, linkUrl: "" },
          { type: "paragraph", x: 900, y: y + 6, content: track.time, color: "#a1a1aa", fontSize: 14, linkUrl: "" },
        ];
      }),
      ...nowPlayingBar(816),
    ],
  },
};

'use strict';

const obsidian = require('obsidian');
const {
  Plugin,
  PluginSettingTab,
  Setting,
  ItemView,
  Notice,
  Modal,
  TFile,
  TFolder,
  Platform,
  moment,
  requestUrl,
} = obsidian;

/* ════════════════════════════════════════════════════════════════
   ✦ AGENTIC DASHBOARD — constants & helpers
   ════════════════════════════════════════════════════════════════ */

const VIEW_TYPE_AGENTIC_DASHBOARD = 'agentic-dashboard-view';

const DEFAULT_SETTINGS = {
  openOnStartup: true,
  journalFolder: 'Journal',
  inboxFolder: 'Inbox',
  meetingsFolder: 'Meetings',
  tasksFolder: 'Tasks',
  dailyBriefingFolder: 'Daily Briefings',
  todosFolder: 'To Do',
  reflectionsFolder: 'Reflections',
  booksFolder: 'Books',
  moviesFolder: 'Movies',
  resourcesFolder: 'Attachments',
  articlesFolder: 'Articles',
  toolsFolder: 'Tools',
  skillsFolder: 'Skills',
  memoriesFolder: 'Memories',
  promptsFolder: 'Prompts',
  projectsFolder: 'Projects',
  tablesFolder: '',
  chatFolder: 'Chat',
  chatParticipants: [],
  memoryEnvironments: ['desktop', 'mobile', 'server'],
  videoPath: '',
  posterPath: '',
  posterPhonePath: '',
  linkNotes: false,
  dashboardNote: '',
  tasksCap: 18,
  refreshSeconds: 60,
  weatherEnabled: false,
  weatherCity: '',
  weatherUnits: 'metric',
  timeFormat: '24h',
};

// Quick captures (Inbox) — thought/idea only.
const QUICK_CAPTURE_TYPES = [
  { label: 'Thought 💭', slug: 'thought' },
  { label: 'Idea 💡', slug: 'idea' },
];

// Phase 2: Rich form types — dedicated fixed folders.
const RICH_FORM_TYPES = [
  { label: 'Book 📚', slug: 'book' },
  { label: 'Movie 🎬', slug: 'movie' },
  { label: 'Reflection 🌙', slug: 'reflection' },
];

// Backward-compat alias for code paths still reading CAPTURE_TYPES.
const CAPTURE_TYPES = [
  ...QUICK_CAPTURE_TYPES,
  ...RICH_FORM_TYPES,
  { label: 'To watch 📺', slug: 'to-watch' },
  { label: 'Article 📰', slug: 'article' },
];

// Broader capture types open a structured form instead of the one-liner input
const RICH_CAPTURE_SLUGS = ['reflection', 'to-watch', 'book', 'movie'];

// Basmilius Meteocons (filled, animated SVG) — https://github.com/basmilius/weather-icons (MIT)
const WEATHER_ICONS = {
  "clear-day": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"150\" x2=\"234\" y1=\"119.2\" y2=\"264.8\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#fbbf24\"/><stop offset=\".5\" stop-color=\"#fbbf24\"/><stop offset=\"1\" stop-color=\"#f59e0b\"/></linearGradient><symbol id=\"b\" viewBox=\"0 0 384 384\"><circle cx=\"192\" cy=\"192\" r=\"84\" fill=\"url(#a)\" stroke=\"#f8af18\" stroke-miterlimit=\"10\" stroke-width=\"6\"/><path fill=\"none\" stroke=\"#fbbf24\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"24\" d=\"M192 61.7V12m0 360v-49.7m92.2-222.5 35-35M64.8 319.2l35.1-35.1m0-184.4-35-35m254.5 254.5-35.1-35.1M61.7 192H12m360 0h-49.7\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 192 192; 45 192 192\"/></path></symbol></defs><use xlink:href=\"#b\" width=\"384\" height=\"384\" transform=\"translate(64 64)\"/></svg>",
  "partly-cloudy-day": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><symbol id=\"d\" viewBox=\"0 0 196 196\"><circle cx=\"98\" cy=\"98\" r=\"40\" fill=\"url(#b)\" stroke=\"#f8af18\" stroke-miterlimit=\"10\" stroke-width=\"4\"/><path fill=\"none\" stroke=\"#fbbf24\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"12\" d=\"M98 31.4V6m0 184v-25.4M145.1 51l18-17.9M33 163l18-17.9M51 51 33 33m130.1 130.1-18-18M6 98h25.4M190 98h-25.4\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 98 98; 45 98 98\"/></path></symbol><symbol id=\"e\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"c\" viewBox=\"0 0 363 258\"><use xlink:href=\"#d\" width=\"196\" height=\"196\"/><use xlink:href=\"#e\" width=\"350\" height=\"222\" transform=\"translate(13 36)\"/></symbol><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"78\" x2=\"118\" y1=\"63.4\" y2=\"132.7\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#fbbf24\"/><stop offset=\".5\" stop-color=\"#fbbf24\"/><stop offset=\"1\" stop-color=\"#f59e0b\"/></linearGradient></defs><use xlink:href=\"#c\" width=\"363\" height=\"258\" transform=\"translate(68 109)\"/></svg>",
  "overcast": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><symbol id=\"d\" viewBox=\"0 0 200.3 126.1\"><path fill=\"url(#b)\" stroke=\"#848b98\" stroke-miterlimit=\"10\" d=\"M.5 93.2a32.4 32.4 0 0032.4 32.4h129.8v-.1l2.3.1a34.8 34.8 0 006.5-68.9 32.4 32.4 0 00-48.5-33 48.6 48.6 0 00-88.6 37.1h-1.5A32.4 32.4 0 00.5 93.1Z\"/></symbol><symbol id=\"e\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"c\" overflow=\"visible\" viewBox=\"0 0 398 222\"><use xlink:href=\"#d\" width=\"200.3\" height=\"126.1\" transform=\"translate(198 27)\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"-9 0; 9 0; -9 0\"/></use><use xlink:href=\"#e\" width=\"350\" height=\"222\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"-18 0; 18 0; -18 0\"/></use></symbol><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"52.7\" x2=\"133.4\" y1=\"9.6\" y2=\"149.3\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#9ca3af\"/><stop offset=\".5\" stop-color=\"#9ca3af\"/><stop offset=\"1\" stop-color=\"#6b7280\"/></linearGradient></defs><use xlink:href=\"#c\" width=\"398\" height=\"222\" transform=\"translate(68.84 145)\"/></svg>",
  "fog": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"96\" x2=\"168\" y1=\"-2.4\" y2=\"122.3\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#d4d7dd\"/><stop offset=\".5\" stop-color=\"#d4d7dd\"/><stop offset=\"1\" stop-color=\"#bec1c6\"/></linearGradient><linearGradient xlink:href=\"#b\" id=\"c\" x2=\"168\" y1=\"-50.4\" y2=\"74.3\"/><symbol id=\"d\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"e\" overflow=\"visible\" viewBox=\"0 0 264 72\"><path fill=\"none\" stroke=\"url(#b)\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"24\" d=\"M12 60h240\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"-24 0; 24 0; -24 0\"/></path><path fill=\"none\" stroke=\"url(#c)\" stroke-linecap=\"round\" stroke-miterlimit=\"10\" stroke-width=\"24\" d=\"M12 12h240\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"24 0; -24 0; 24 0\"/></path></symbol></defs><use xlink:href=\"#d\" width=\"350\" height=\"222\" transform=\"translate(81 145)\"/><use xlink:href=\"#e\" width=\"264\" height=\"72\" transform=\"translate(124 402)\"/></svg>",
  "drizzle": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"1314.8\" x2=\"1324.2\" y1=\"-739.9\" y2=\"-715.3\" gradientTransform=\"rotate(-9 7682.04 6929.539)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#0b65ed\"/><stop offset=\".5\" stop-color=\"#0a5ad4\"/><stop offset=\"1\" stop-color=\"#0950bc\"/></linearGradient><linearGradient xlink:href=\"#b\" id=\"c\" x1=\"1370.1\" x2=\"1379.5\" y1=\"-731.1\" y2=\"-706.5\"/><linearGradient xlink:href=\"#b\" id=\"d\" x1=\"1425.4\" x2=\"1434.9\" y1=\"-722.4\" y2=\"-697.8\"/><symbol id=\"e\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol></defs><use xlink:href=\"#e\" width=\"350\" height=\"222\" transform=\"translate(81 145)\"/><path fill=\"url(#b)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M200 376a8 8 0 01-8-8v-12a8 8 0 0116 0v12a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x1\" additive=\"sum\" attributeName=\"transform\" begin=\"0s; x1.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" type=\"translate\" values=\"0 -32; 0 -32; 0 120;\"/><animate id=\"y1\" attributeName=\"opacity\" begin=\"0s; y1.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#c)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M256 376a8 8 0 01-8-8v-12a8 8 0 0116 0v12a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x2\" additive=\"sum\" attributeName=\"transform\" begin=\"1.34s; x2.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" type=\"translate\" values=\"0 -32; 0 -32; 0 120;\"/><animate id=\"y2\" attributeName=\"opacity\" begin=\"1.34s; y2.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#d)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M312 376a8 8 0 01-8-8v-12a8 8 0 0116 0v12a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x3\" additive=\"sum\" attributeName=\"transform\" begin=\".67s; x3.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" type=\"translate\" values=\"0 -32; 0 -32; 0 120;\"/><animate id=\"y3\" attributeName=\"opacity\" begin=\".67s; y3.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path></svg>",
  "extreme-drizzle": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"52.7\" x2=\"133.4\" y1=\"9.6\" y2=\"149.3\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#9ca3af\"/><stop offset=\".5\" stop-color=\"#9ca3af\"/><stop offset=\"1\" stop-color=\"#6b7280\"/></linearGradient><linearGradient id=\"b\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#6b7280\"/><stop offset=\".5\" stop-color=\"#6b7280\"/><stop offset=\"1\" stop-color=\"#4b5563\"/></linearGradient><linearGradient id=\"c\" x1=\"1198.7\" x2=\"1208.1\" y1=\"735.6\" y2=\"760.2\" gradientTransform=\"rotate(-9 -1750.027 6929.574)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#0b65ed\"/><stop offset=\".5\" stop-color=\"#0a5ad4\"/><stop offset=\"1\" stop-color=\"#0950bc\"/></linearGradient><linearGradient xlink:href=\"#c\" id=\"d\" x1=\"1254\" x2=\"1263.4\" y1=\"744.4\" y2=\"769\"/><linearGradient xlink:href=\"#c\" id=\"e\" x1=\"1309.3\" x2=\"1318.7\" y1=\"753.1\" y2=\"777.8\"/><symbol id=\"g\" viewBox=\"0 0 200.3 126.1\"><path fill=\"url(#a)\" stroke=\"#848b98\" stroke-miterlimit=\"10\" d=\"M.5 93.2a32.4 32.4 0 0032.4 32.4h129.8v-.1l2.3.1a34.8 34.8 0 006.5-68.9 32.4 32.4 0 00-48.5-33 48.6 48.6 0 00-88.6 37.1h-1.5A32.4 32.4 0 00.5 93.1Z\"/></symbol><symbol id=\"h\" viewBox=\"0 0 350 222\"><path fill=\"url(#b)\" stroke=\"#5b6472\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"f\" overflow=\"visible\" viewBox=\"0 0 398 222\"><use xlink:href=\"#g\" width=\"200.3\" height=\"126.1\" transform=\"translate(198 27)\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"-9 0; 9 0; -9 0\"/></use><use xlink:href=\"#h\" width=\"350\" height=\"222\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"-18 0; 18 0; -18 0\"/></use></symbol></defs><use xlink:href=\"#f\" width=\"398\" height=\"222\" transform=\"translate(68.84 145)\"/><path fill=\"url(#c)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M200 376a8 8 0 01-8-8v-12a8 8 0 0116 0v12a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x1\" additive=\"sum\" attributeName=\"transform\" begin=\"0s; x1.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" type=\"translate\" values=\"0 -32; 0 -32; 0 120;\"/><animate id=\"y1\" attributeName=\"opacity\" begin=\"0s; y1.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#d)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M256 376a8 8 0 01-8-8v-12a8 8 0 0116 0v12a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x2\" additive=\"sum\" attributeName=\"transform\" begin=\"1.34s; x2.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" type=\"translate\" values=\"0 -32; 0 -32; 0 120;\"/><animate id=\"y2\" attributeName=\"opacity\" begin=\"1.34s; y2.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#e)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M312 376a8 8 0 01-8-8v-12a8 8 0 0116 0v12a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x3\" additive=\"sum\" attributeName=\"transform\" begin=\".67s; x3.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" type=\"translate\" values=\"0 -32; 0 -32; 0 120;\"/><animate id=\"y3\" attributeName=\"opacity\" begin=\".67s; y3.end+1s\" dur=\"1s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path></svg>",
  "rain": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"1381.3\" x2=\"1399.5\" y1=\"-1144.7\" y2=\"-1097.4\" gradientTransform=\"rotate(-9 8002.567 8233.063)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#0b65ed\"/><stop offset=\".5\" stop-color=\"#0a5ad4\"/><stop offset=\"1\" stop-color=\"#0950bc\"/></linearGradient><linearGradient xlink:href=\"#b\" id=\"c\" x1=\"1436.7\" x2=\"1454.9\" y1=\"-1137\" y2=\"-1089.7\" gradientTransform=\"rotate(-9 8009.537 8233.037)\"/><linearGradient xlink:href=\"#b\" id=\"d\" x1=\"1492.1\" x2=\"1510.3\" y1=\"-1129.3\" y2=\"-1082.1\" gradientTransform=\"rotate(-9 8016.566 8233.078)\"/><symbol id=\"e\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"f\" overflow=\"visible\" viewBox=\"0 0 129 57\"><path fill=\"url(#b)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M8.5 56.5a8 8 0 01-8-8v-40a8 8 0 0116 0v40a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x1\" additive=\"sum\" attributeName=\"transform\" begin=\"0s; x1.end+.33s\" dur=\".67s\" type=\"translate\" values=\"0 -60; 0 60\"/><animate id=\"y1\" attributeName=\"opacity\" begin=\"0s; y1.end+.33s\" dur=\".67s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#c)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M64.5 56.5a8 8 0 01-8-8v-40a8 8 0 0116 0v40a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x2\" additive=\"sum\" attributeName=\"transform\" begin=\".33s; x2.end+.33s\" dur=\".67s\" type=\"translate\" values=\"0 -60; 0 60\"/><animate id=\"y2\" attributeName=\"opacity\" begin=\".33s; y2.end+.33s\" dur=\".67s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#d)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M120.5 56.5a8 8 0 01-8-8v-40a8 8 0 0116 0v40a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x3\" additive=\"sum\" attributeName=\"transform\" begin=\"-.33s; x3.end+.33s\" dur=\".67s\" type=\"translate\" values=\"0 -60; 0 60\"/><animate id=\"y3\" attributeName=\"opacity\" begin=\"-.33s; y3.end+.33s\" dur=\".67s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path></symbol></defs><use xlink:href=\"#e\" width=\"350\" height=\"222\" transform=\"translate(81 145)\"/><use xlink:href=\"#f\" width=\"129\" height=\"57\" transform=\"translate(191.5 343.5)\"/></svg>",
  "extreme-rain": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"52.7\" x2=\"133.4\" y1=\"9.6\" y2=\"149.3\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#9ca3af\"/><stop offset=\".5\" stop-color=\"#9ca3af\"/><stop offset=\"1\" stop-color=\"#6b7280\"/></linearGradient><linearGradient id=\"b\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#6b7280\"/><stop offset=\".5\" stop-color=\"#6b7280\"/><stop offset=\"1\" stop-color=\"#4b5563\"/></linearGradient><linearGradient id=\"c\" x1=\"1381.3\" x2=\"1399.5\" y1=\"-1144.7\" y2=\"-1097.4\" gradientTransform=\"rotate(-9 8002.567 8233.063)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#0b65ed\"/><stop offset=\".5\" stop-color=\"#0a5ad4\"/><stop offset=\"1\" stop-color=\"#0950bc\"/></linearGradient><linearGradient xlink:href=\"#c\" id=\"d\" x1=\"1436.7\" x2=\"1454.9\" y1=\"-1137\" y2=\"-1089.7\" gradientTransform=\"rotate(-9 8009.537 8233.037)\"/><linearGradient xlink:href=\"#c\" id=\"e\" x1=\"1492.1\" x2=\"1510.3\" y1=\"-1129.3\" y2=\"-1082.1\" gradientTransform=\"rotate(-9 8016.566 8233.078)\"/><symbol id=\"g\" viewBox=\"0 0 200.3 126.1\"><path fill=\"url(#a)\" stroke=\"#848b98\" stroke-miterlimit=\"10\" d=\"M.5 93.2a32.4 32.4 0 0032.4 32.4h129.8v-.1l2.3.1a34.8 34.8 0 006.5-68.9 32.4 32.4 0 00-48.5-33 48.6 48.6 0 00-88.6 37.1h-1.5A32.4 32.4 0 00.5 93.1Z\"/></symbol><symbol id=\"h\" viewBox=\"0 0 350 222\"><path fill=\"url(#b)\" stroke=\"#5b6472\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"f\" overflow=\"visible\" viewBox=\"0 0 398 222\"><use xlink:href=\"#g\" width=\"200.3\" height=\"126.1\" transform=\"translate(198 27)\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"-9 0; 9 0; -9 0\"/></use><use xlink:href=\"#h\" width=\"350\" height=\"222\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"-18 0; 18 0; -18 0\"/></use></symbol><symbol id=\"i\" overflow=\"visible\" viewBox=\"0 0 129 57\"><path fill=\"url(#c)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M8.5 56.5a8 8 0 01-8-8v-40a8 8 0 0116 0v40a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x1\" additive=\"sum\" attributeName=\"transform\" begin=\"0s; x1.end+.33s\" dur=\".67s\" type=\"translate\" values=\"0 -60; 0 60\"/><animate id=\"y1\" attributeName=\"opacity\" begin=\"0s; y1.end+.33s\" dur=\".67s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#d)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M64.5 56.5a8 8 0 01-8-8v-40a8 8 0 0116 0v40a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x2\" additive=\"sum\" attributeName=\"transform\" begin=\".33s; x2.end+.33s\" dur=\".67s\" type=\"translate\" values=\"0 -60; 0 60\"/><animate id=\"y2\" attributeName=\"opacity\" begin=\".33s; y2.end+.33s\" dur=\".67s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#e)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M120.5 56.5a8 8 0 01-8-8v-40a8 8 0 0116 0v40a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x3\" additive=\"sum\" attributeName=\"transform\" begin=\"-.33s; x3.end+.33s\" dur=\".67s\" type=\"translate\" values=\"0 -60; 0 60\"/><animate id=\"y3\" attributeName=\"opacity\" begin=\"-.33s; y3.end+.33s\" dur=\".67s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path></symbol></defs><use xlink:href=\"#f\" width=\"398\" height=\"222\" transform=\"translate(68.84 145)\"/><use xlink:href=\"#i\" width=\"129\" height=\"57\" transform=\"translate(191.5 343.5)\"/></svg>",
  "snow": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"11.4\" x2=\"32.8\" y1=\"5.9\" y2=\"43.1\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#86c3db\"/><stop offset=\".5\" stop-color=\"#86c3db\"/><stop offset=\"1\" stop-color=\"#5eafcf\"/></linearGradient><linearGradient xlink:href=\"#b\" id=\"c\" x1=\"67.4\" x2=\"88.8\" y1=\"5.9\" y2=\"43.1\"/><linearGradient xlink:href=\"#b\" id=\"d\" x1=\"123.4\" x2=\"144.8\" y1=\"5.9\" y2=\"43.1\"/><symbol id=\"e\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"f\" overflow=\"visible\" viewBox=\"0 0 156.2 49\"><g><path fill=\"url(#b)\" stroke=\"#86c3db\" stroke-miterlimit=\"10\" d=\"m41.7 31-5.8-3.3a13.7 13.7 0 000-6.5l5.8-3.2a4 4 0 001.5-5.5 4 4 0 00-5.6-1.5l-5.8 3.3a13.6 13.6 0 00-2.6-2 13.8 13.8 0 00-3-1.3V4.5a4 4 0 00-8.1 0v6.6a14.3 14.3 0 00-5.7 3.2L6.6 11A4 4 0 001 12.5 4 4 0 002.5 18l5.8 3.3a13.7 13.7 0 000 6.5L2.5 31A4 4 0 001 36.5a4 4 0 003.5 2 4 4 0 002-.5l5.8-3.3a13.6 13.6 0 002.6 2 13.8 13.8 0 003 1.2v6.6a4 4 0 008.2 0v-6.6a14.2 14.2 0 005.6-3.2l6 3.3a4 4 0 002 .5 4 4 0 003.4-2 4 4 0 00-1.4-5.5ZM19 29.7a6 6 0 01-2.3-8.2 6.1 6.1 0 015.3-3 6.2 6.2 0 013 .8 6 6 0 012.2 8.2 6.1 6.1 0 01-8.2 2.2Z\" opacity=\"0\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 24 24; 360 24 24\"/><animate id=\"t1\" attributeName=\"opacity\" begin=\"0s; t1.end+1s\" dur=\"2s\" keyTimes=\"0; .17; .83; 1\" values=\"0; 1; 1; 0\"/></path><animateTransform id=\"s1\" additive=\"sum\" attributeName=\"transform\" begin=\"0s; s1.end+1s\" dur=\"2s\" type=\"translate\" values=\"0 -36; 0 92;\"/></g><g><path fill=\"url(#c)\" stroke=\"#86c3db\" stroke-miterlimit=\"10\" d=\"m97.7 31-5.8-3.3a13.7 13.7 0 000-6.5l5.8-3.2a4 4 0 001.5-5.5 4 4 0 00-5.6-1.5l-5.8 3.3a13.6 13.6 0 00-2.6-2 13.8 13.8 0 00-3-1.3V4.5a4 4 0 00-8.1 0v6.6a14.3 14.3 0 00-5.7 3.2L62.6 11a4 4 0 00-5.6 1.5 4 4 0 001.5 5.5l5.8 3.3a13.7 13.7 0 000 6.5L58.5 31a4 4 0 00-1.5 5.5 4 4 0 003.5 2 4 4 0 002-.5l5.8-3.3a13.6 13.6 0 002.7 2 13.8 13.8 0 003 1.2v6.6a4 4 0 008 0v-6.6a14.2 14.2 0 005.7-3.2l6 3.3a4 4 0 002 .5 4 4 0 003.4-2 4 4 0 00-1.4-5.5ZM75 29.7a6 6 0 01-2.3-8.2 6.1 6.1 0 015.3-3 6.2 6.2 0 013 .8 6 6 0 012.2 8.2 6.1 6.1 0 01-8.2 2.2Z\" opacity=\"0\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 80 24; 360 80 24\"/><animate id=\"t2\" attributeName=\"opacity\" begin=\"-.83s; t2.end+1s\" dur=\"2s\" keyTimes=\"0; .17; .83; 1\" values=\"0; 1; 1; 0\"/></path><animateTransform id=\"s2\" additive=\"sum\" attributeName=\"transform\" begin=\"-.83s; s2.end+1s\" dur=\"2s\" type=\"translate\" values=\"0 -36; 0 92;\"/></g><g><path fill=\"url(#d)\" stroke=\"#86c3db\" stroke-miterlimit=\"10\" d=\"m153.7 31-5.8-3.3a13.7 13.7 0 000-6.5l5.8-3.2a4 4 0 001.5-5.5 4 4 0 00-5.6-1.5l-5.8 3.3a13.6 13.6 0 00-2.6-2 13.8 13.8 0 00-3-1.3V4.5a4 4 0 00-8.1 0v6.6a14.3 14.3 0 00-5.7 3.2l-5.8-3.3a4 4 0 00-5.6 1.5 4 4 0 001.5 5.5l5.8 3.3a13.7 13.7 0 000 6.5l-5.8 3.2a4 4 0 00-1.5 5.5 4 4 0 003.5 2 4 4 0 002-.5l5.8-3.3a13.6 13.6 0 002.7 2 13.8 13.8 0 003 1.2v6.6a4 4 0 008 0v-6.6a14.2 14.2 0 005.7-3.2l5.8 3.3a4 4 0 002 .5 4 4 0 003.5-2 4 4 0 00-1.3-5.5ZM131 29.7a6 6 0 01-2.3-8.2 6.1 6.1 0 015.3-3 6.2 6.2 0 013 .8 6 6 0 012.2 8.2 6.1 6.1 0 01-8.2 2.2Z\" opacity=\"0\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 136 24; 360 136 24\"/><animate id=\"t3\" attributeName=\"opacity\" begin=\".83s; t3.end+1s\" dur=\"2s\" keyTimes=\"0; .17; .83; 1\" values=\"0; 1; 1; 0\"/></path><animateTransform id=\"s3\" additive=\"sum\" attributeName=\"transform\" begin=\".83s; s3.end+1s\" dur=\"2s\" type=\"translate\" values=\"0 -36; 0 92;\"/></g></symbol></defs><use xlink:href=\"#e\" width=\"350\" height=\"222\" transform=\"translate(81 145)\"/><use xlink:href=\"#f\" width=\"156.2\" height=\"49\" transform=\"translate(177.9 337.5)\"/></svg>",
  "extreme-snow": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"52.7\" x2=\"133.4\" y1=\"9.6\" y2=\"149.3\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#9ca3af\"/><stop offset=\".5\" stop-color=\"#9ca3af\"/><stop offset=\"1\" stop-color=\"#6b7280\"/></linearGradient><linearGradient id=\"b\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#6b7280\"/><stop offset=\".5\" stop-color=\"#6b7280\"/><stop offset=\"1\" stop-color=\"#4b5563\"/></linearGradient><linearGradient id=\"c\" x1=\"11.4\" x2=\"32.8\" y1=\"5.9\" y2=\"43.1\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#86c3db\"/><stop offset=\".5\" stop-color=\"#86c3db\"/><stop offset=\"1\" stop-color=\"#5eafcf\"/></linearGradient><linearGradient xlink:href=\"#c\" id=\"d\" x1=\"67.4\" x2=\"88.8\" y1=\"5.9\" y2=\"43.1\"/><linearGradient xlink:href=\"#c\" id=\"e\" x1=\"123.4\" x2=\"144.8\" y1=\"5.9\" y2=\"43.1\"/><symbol id=\"g\" viewBox=\"0 0 200.3 126.1\"><path fill=\"url(#a)\" stroke=\"#848b98\" stroke-miterlimit=\"10\" d=\"M.5 93.2a32.4 32.4 0 0032.4 32.4h129.8v-.1l2.3.1a34.8 34.8 0 006.5-68.9 32.4 32.4 0 00-48.5-33 48.6 48.6 0 00-88.6 37.1h-1.5A32.4 32.4 0 00.5 93.1Z\"/></symbol><symbol id=\"h\" viewBox=\"0 0 350 222\"><path fill=\"url(#b)\" stroke=\"#5b6472\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"f\" overflow=\"visible\" viewBox=\"0 0 398 222\"><use xlink:href=\"#g\" width=\"200.3\" height=\"126.1\" transform=\"translate(198 27)\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"-9 0; 9 0; -9 0\"/></use><use xlink:href=\"#h\" width=\"350\" height=\"222\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"translate\" values=\"-18 0; 18 0; -18 0\"/></use></symbol><symbol id=\"i\" overflow=\"visible\" viewBox=\"0 0 156.2 49\"><g><path fill=\"url(#c)\" stroke=\"#86c3db\" stroke-miterlimit=\"10\" d=\"m41.7 31-5.8-3.3a13.7 13.7 0 000-6.5l5.8-3.2a4 4 0 001.5-5.5 4 4 0 00-5.6-1.5l-5.8 3.3a13.6 13.6 0 00-2.6-2 13.8 13.8 0 00-3-1.3V4.5a4 4 0 00-8.1 0v6.6a14.3 14.3 0 00-5.7 3.2L6.6 11A4 4 0 001 12.5 4 4 0 002.5 18l5.8 3.3a13.7 13.7 0 000 6.5L2.5 31A4 4 0 001 36.5a4 4 0 003.5 2 4 4 0 002-.5l5.8-3.3a13.6 13.6 0 002.6 2 13.8 13.8 0 003 1.2v6.6a4 4 0 008.2 0v-6.6a14.2 14.2 0 005.6-3.2l6 3.3a4 4 0 002 .5 4 4 0 003.4-2 4 4 0 00-1.4-5.5ZM19 29.7a6 6 0 01-2.3-8.2 6.1 6.1 0 015.3-3 6.2 6.2 0 013 .8 6 6 0 012.2 8.2 6.1 6.1 0 01-8.2 2.2Z\" opacity=\"0\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 24 24; 360 24 24\"/><animate id=\"t1\" attributeName=\"opacity\" begin=\"0s; t1.end+1s\" dur=\"2s\" keyTimes=\"0; .17; .83; 1\" values=\"0; 1; 1; 0\"/></path><animateTransform id=\"s1\" additive=\"sum\" attributeName=\"transform\" begin=\"0s; s1.end+1s\" dur=\"2s\" type=\"translate\" values=\"0 -36; 0 92;\"/></g><g><path fill=\"url(#d)\" stroke=\"#86c3db\" stroke-miterlimit=\"10\" d=\"m97.7 31-5.8-3.3a13.7 13.7 0 000-6.5l5.8-3.2a4 4 0 001.5-5.5 4 4 0 00-5.6-1.5l-5.8 3.3a13.6 13.6 0 00-2.6-2 13.8 13.8 0 00-3-1.3V4.5a4 4 0 00-8.1 0v6.6a14.3 14.3 0 00-5.7 3.2L62.6 11a4 4 0 00-5.6 1.5 4 4 0 001.5 5.5l5.8 3.3a13.7 13.7 0 000 6.5L58.5 31a4 4 0 00-1.5 5.5 4 4 0 003.5 2 4 4 0 002-.5l5.8-3.3a13.6 13.6 0 002.7 2 13.8 13.8 0 003 1.2v6.6a4 4 0 008 0v-6.6a14.2 14.2 0 005.7-3.2l6 3.3a4 4 0 002 .5 4 4 0 003.4-2 4 4 0 00-1.4-5.5ZM75 29.7a6 6 0 01-2.3-8.2 6.1 6.1 0 015.3-3 6.2 6.2 0 013 .8 6 6 0 012.2 8.2 6.1 6.1 0 01-8.2 2.2Z\" opacity=\"0\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 80 24; 360 80 24\"/><animate id=\"t2\" attributeName=\"opacity\" begin=\"-.83s; t2.end+1s\" dur=\"2s\" keyTimes=\"0; .17; .83; 1\" values=\"0; 1; 1; 0\"/></path><animateTransform id=\"s2\" additive=\"sum\" attributeName=\"transform\" begin=\"-.83s; s2.end+1s\" dur=\"2s\" type=\"translate\" values=\"0 -36; 0 92;\"/></g><g><path fill=\"url(#e)\" stroke=\"#86c3db\" stroke-miterlimit=\"10\" d=\"m153.7 31-5.8-3.3a13.7 13.7 0 000-6.5l5.8-3.2a4 4 0 001.5-5.5 4 4 0 00-5.6-1.5l-5.8 3.3a13.6 13.6 0 00-2.6-2 13.8 13.8 0 00-3-1.3V4.5a4 4 0 00-8.1 0v6.6a14.3 14.3 0 00-5.7 3.2l-5.8-3.3a4 4 0 00-5.6 1.5 4 4 0 001.5 5.5l5.8 3.3a13.7 13.7 0 000 6.5l-5.8 3.2a4 4 0 00-1.5 5.5 4 4 0 003.5 2 4 4 0 002-.5l5.8-3.3a13.6 13.6 0 002.7 2 13.8 13.8 0 003 1.2v6.6a4 4 0 008 0v-6.6a14.2 14.2 0 005.7-3.2l5.8 3.3a4 4 0 002 .5 4 4 0 003.5-2 4 4 0 00-1.3-5.5ZM131 29.7a6 6 0 01-2.3-8.2 6.1 6.1 0 015.3-3 6.2 6.2 0 013 .8 6 6 0 012.2 8.2 6.1 6.1 0 01-8.2 2.2Z\" opacity=\"0\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 136 24; 360 136 24\"/><animate id=\"t3\" attributeName=\"opacity\" begin=\".83s; t3.end+1s\" dur=\"2s\" keyTimes=\"0; .17; .83; 1\" values=\"0; 1; 1; 0\"/></path><animateTransform id=\"s3\" additive=\"sum\" attributeName=\"transform\" begin=\".83s; s3.end+1s\" dur=\"2s\" type=\"translate\" values=\"0 -36; 0 92;\"/></g></symbol></defs><use xlink:href=\"#f\" width=\"398\" height=\"222\" transform=\"translate(68.84 145)\"/><use xlink:href=\"#i\" width=\"156.2\" height=\"49\" transform=\"translate(177.9 337.5)\"/></svg>",
  "sleet": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"1399.3\" x2=\"1408.7\" y1=\"-1137.3\" y2=\"-1112.7\" gradientTransform=\"rotate(-9 8016.182 8229.021)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#0b65ed\"/><stop offset=\".5\" stop-color=\"#0a5ad4\"/><stop offset=\"1\" stop-color=\"#0950bc\"/></linearGradient><linearGradient xlink:href=\"#b\" id=\"c\" x1=\"1454.6\" x2=\"1464\" y1=\"-1128.6\" y2=\"-1104\"/><linearGradient xlink:href=\"#b\" id=\"d\" x1=\"1509.9\" x2=\"1519.3\" y1=\"-1119.8\" y2=\"-1095.2\"/><linearGradient id=\"e\" x1=\"11.4\" x2=\"32.8\" y1=\"5.9\" y2=\"43.1\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#86c3db\"/><stop offset=\".5\" stop-color=\"#86c3db\"/><stop offset=\"1\" stop-color=\"#5eafcf\"/></linearGradient><linearGradient xlink:href=\"#e\" id=\"f\" x1=\"67.4\" x2=\"88.8\" y1=\"5.9\" y2=\"43.1\"/><linearGradient xlink:href=\"#e\" id=\"g\" x1=\"123.4\" x2=\"144.8\" y1=\"5.9\" y2=\"43.1\"/><symbol id=\"h\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"j\" overflow=\"visible\" viewBox=\"0 0 156.2 49\"><g><path fill=\"url(#e)\" stroke=\"#86c3db\" stroke-miterlimit=\"10\" d=\"m41.7 31-5.8-3.3a13.7 13.7 0 000-6.5l5.8-3.2a4 4 0 001.5-5.5 4 4 0 00-5.6-1.5l-5.8 3.3a13.6 13.6 0 00-2.6-2 13.8 13.8 0 00-3-1.3V4.5a4 4 0 00-8.1 0v6.6a14.3 14.3 0 00-5.7 3.2L6.6 11A4 4 0 001 12.5 4 4 0 002.5 18l5.8 3.3a13.7 13.7 0 000 6.5L2.5 31A4 4 0 001 36.5a4 4 0 003.5 2 4 4 0 002-.5l5.8-3.3a13.6 13.6 0 002.6 2 13.8 13.8 0 003 1.2v6.6a4 4 0 008.2 0v-6.6a14.2 14.2 0 005.6-3.2l6 3.3a4 4 0 002 .5 4 4 0 003.4-2 4 4 0 00-1.4-5.5ZM19 29.7a6 6 0 01-2.3-8.2 6.1 6.1 0 015.3-3 6.2 6.2 0 013 .8 6 6 0 012.2 8.2 6.1 6.1 0 01-8.2 2.2Z\" opacity=\"0\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 24 24; 360 24 24\"/><animate id=\"t1\" attributeName=\"opacity\" begin=\"0s; t1.end+1s\" dur=\"2s\" keyTimes=\"0; .17; .83; 1\" values=\"0; 1; 1; 0\"/></path><animateTransform id=\"s1\" additive=\"sum\" attributeName=\"transform\" begin=\"0s; s1.end+1s\" dur=\"2s\" type=\"translate\" values=\"0 -36; 0 92;\"/></g><g><path fill=\"url(#f)\" stroke=\"#86c3db\" stroke-miterlimit=\"10\" d=\"m97.7 31-5.8-3.3a13.7 13.7 0 000-6.5l5.8-3.2a4 4 0 001.5-5.5 4 4 0 00-5.6-1.5l-5.8 3.3a13.6 13.6 0 00-2.6-2 13.8 13.8 0 00-3-1.3V4.5a4 4 0 00-8.1 0v6.6a14.3 14.3 0 00-5.7 3.2L62.6 11a4 4 0 00-5.6 1.5 4 4 0 001.5 5.5l5.8 3.3a13.7 13.7 0 000 6.5L58.5 31a4 4 0 00-1.5 5.5 4 4 0 003.5 2 4 4 0 002-.5l5.8-3.3a13.6 13.6 0 002.7 2 13.8 13.8 0 003 1.2v6.6a4 4 0 008 0v-6.6a14.2 14.2 0 005.7-3.2l6 3.3a4 4 0 002 .5 4 4 0 003.4-2 4 4 0 00-1.4-5.5ZM75 29.7a6 6 0 01-2.3-8.2 6.1 6.1 0 015.3-3 6.2 6.2 0 013 .8 6 6 0 012.2 8.2 6.1 6.1 0 01-8.2 2.2Z\" opacity=\"0\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 80 24; 360 80 24\"/><animate id=\"t2\" attributeName=\"opacity\" begin=\"-.83s; t2.end+1s\" dur=\"2s\" keyTimes=\"0; .17; .83; 1\" values=\"0; 1; 1; 0\"/></path><animateTransform id=\"s2\" additive=\"sum\" attributeName=\"transform\" begin=\"-.83s; s2.end+1s\" dur=\"2s\" type=\"translate\" values=\"0 -36; 0 92;\"/></g><g><path fill=\"url(#g)\" stroke=\"#86c3db\" stroke-miterlimit=\"10\" d=\"m153.7 31-5.8-3.3a13.7 13.7 0 000-6.5l5.8-3.2a4 4 0 001.5-5.5 4 4 0 00-5.6-1.5l-5.8 3.3a13.6 13.6 0 00-2.6-2 13.8 13.8 0 00-3-1.3V4.5a4 4 0 00-8.1 0v6.6a14.3 14.3 0 00-5.7 3.2l-5.8-3.3a4 4 0 00-5.6 1.5 4 4 0 001.5 5.5l5.8 3.3a13.7 13.7 0 000 6.5l-5.8 3.2a4 4 0 00-1.5 5.5 4 4 0 003.5 2 4 4 0 002-.5l5.8-3.3a13.6 13.6 0 002.7 2 13.8 13.8 0 003 1.2v6.6a4 4 0 008 0v-6.6a14.2 14.2 0 005.7-3.2l5.8 3.3a4 4 0 002 .5 4 4 0 003.5-2 4 4 0 00-1.3-5.5ZM131 29.7a6 6 0 01-2.3-8.2 6.1 6.1 0 015.3-3 6.2 6.2 0 013 .8 6 6 0 012.2 8.2 6.1 6.1 0 01-8.2 2.2Z\" opacity=\"0\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"0 136 24; 360 136 24\"/><animate id=\"t3\" attributeName=\"opacity\" begin=\".83s; t3.end+1s\" dur=\"2s\" keyTimes=\"0; .17; .83; 1\" values=\"0; 1; 1; 0\"/></path><animateTransform id=\"s3\" additive=\"sum\" attributeName=\"transform\" begin=\".83s; s3.end+1s\" dur=\"2s\" type=\"translate\" values=\"0 -36; 0 92;\"/></g></symbol><symbol id=\"i\" overflow=\"visible\" viewBox=\"0 0 112 12\"><path fill=\"url(#b)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M8 12a4 4 0 01-4-4V4a4 4 0 018 0v4a4 4 0 01-4 4Z\" opacity=\"0\"><animateTransform id=\"x1\" additive=\"sum\" attributeName=\"transform\" begin=\"0s; x1.end+.5s\" dur=\"1s\" type=\"translate\" values=\"0 -12; 0 36\"/><animate id=\"y1\" attributeName=\"opacity\" begin=\"0s; y1.end+.5s\" dur=\"1s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#c)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M56 12a4 4 0 01-4-4V4a4 4 0 018 0v4a4 4 0 01-4 4Z\" opacity=\"0\"><animateTransform id=\"x2\" additive=\"sum\" attributeName=\"transform\" begin=\".67s; x2.end+.5s\" dur=\"1s\" type=\"translate\" values=\"0 -12; 0 36\"/><animate id=\"y2\" attributeName=\"opacity\" begin=\".67s; y2.end+.5s\" dur=\"1s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#d)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M104 12a4 4 0 01-4-4V4a4 4 0 018 0v4a4 4 0 01-4 4Z\" opacity=\"0\"><animateTransform id=\"x3\" additive=\"sum\" attributeName=\"transform\" begin=\".34s; x3.end+.5s\" dur=\"1s\" type=\"translate\" values=\"0 -12; 0 36\"/><animate id=\"y3\" attributeName=\"opacity\" begin=\".34s; y3.end+.5s\" dur=\"1s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path></symbol></defs><use xlink:href=\"#h\" width=\"350\" height=\"222\" transform=\"translate(81 145)\"/><use xlink:href=\"#j\" width=\"156.2\" height=\"49\" transform=\"translate(177.9 337.5)\"/><use xlink:href=\"#i\" width=\"112\" height=\"12\" transform=\"translate(200 373.5)\"/></svg>",
  "thunderstorms": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"8.7\" x2=\"80.9\" y1=\"17.1\" y2=\"142.1\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f7b23b\"/><stop offset=\".5\" stop-color=\"#f7b23b\"/><stop offset=\"1\" stop-color=\"#f59e0b\"/></linearGradient><symbol id=\"c\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"d\" viewBox=\"0 0 102.7 186.8\"><path fill=\"url(#b)\" stroke=\"#f6a823\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"m34.8 2-32 96h32l-16 80 80-112h-48l32-64h-48z\"><animate id=\"x1\" attributeName=\"opacity\" begin=\"0s; x1.end+.67s\" dur=\"1.33s\" keyTimes=\"0; .38; .5; .63; .75; .86; .94; 1\" values=\"1; 1; 0; 1; 0; 1; 0; 1\"/></path></symbol></defs><use xlink:href=\"#c\" width=\"350\" height=\"222\" transform=\"translate(81 145)\"/><use xlink:href=\"#d\" width=\"102.7\" height=\"186.7\" transform=\"translate(205.23 291)\"/></svg>",
  "thunderstorms-rain": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"8.7\" x2=\"80.9\" y1=\"17.1\" y2=\"142.1\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f7b23b\"/><stop offset=\".5\" stop-color=\"#f7b23b\"/><stop offset=\"1\" stop-color=\"#f59e0b\"/></linearGradient><linearGradient id=\"c\" x1=\"1381.3\" x2=\"1399.5\" y1=\"-1144.7\" y2=\"-1097.4\" gradientTransform=\"rotate(-9 8002.567 8233.063)\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#0b65ed\"/><stop offset=\".5\" stop-color=\"#0a5ad4\"/><stop offset=\"1\" stop-color=\"#0950bc\"/></linearGradient><linearGradient xlink:href=\"#c\" id=\"d\" x1=\"1436.7\" x2=\"1454.9\" y1=\"-1137\" y2=\"-1089.7\" gradientTransform=\"rotate(-9 8009.537 8233.037)\"/><linearGradient xlink:href=\"#c\" id=\"e\" x1=\"1492.1\" x2=\"1510.3\" y1=\"-1129.3\" y2=\"-1082.1\" gradientTransform=\"rotate(-9 8016.566 8233.078)\"/><symbol id=\"f\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"g\" overflow=\"visible\" viewBox=\"0 0 129 57\"><path fill=\"url(#c)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M8.5 56.5a8 8 0 01-8-8v-40a8 8 0 0116 0v40a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x1\" additive=\"sum\" attributeName=\"transform\" begin=\"0s; x1.end+.33s\" dur=\".67s\" type=\"translate\" values=\"0 -60; 0 60\"/><animate id=\"y1\" attributeName=\"opacity\" begin=\"0s; y1.end+.33s\" dur=\".67s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#d)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M64.5 56.5a8 8 0 01-8-8v-40a8 8 0 0116 0v40a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x2\" additive=\"sum\" attributeName=\"transform\" begin=\".33s; x2.end+.33s\" dur=\".67s\" type=\"translate\" values=\"0 -60; 0 60\"/><animate id=\"y2\" attributeName=\"opacity\" begin=\".33s; y2.end+.33s\" dur=\".67s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path><path fill=\"url(#e)\" stroke=\"#0a5ad4\" stroke-miterlimit=\"10\" d=\"M120.5 56.5a8 8 0 01-8-8v-40a8 8 0 0116 0v40a8 8 0 01-8 8Z\" opacity=\"0\"><animateTransform id=\"x3\" additive=\"sum\" attributeName=\"transform\" begin=\"-.33s; x3.end+.33s\" dur=\".67s\" type=\"translate\" values=\"0 -60; 0 60\"/><animate id=\"y3\" attributeName=\"opacity\" begin=\"-.33s; y3.end+.33s\" dur=\".67s\" keyTimes=\"0; .25; 1\" values=\"0; 1; 0\"/></path></symbol><symbol id=\"h\" viewBox=\"0 0 102.7 186.8\"><path fill=\"url(#b)\" stroke=\"#f6a823\" stroke-miterlimit=\"10\" stroke-width=\"4\" d=\"m34.8 2-32 96h32l-16 80 80-112h-48l32-64h-48z\"><animate id=\"x1\" attributeName=\"opacity\" begin=\"0s; x1.end+.67s\" dur=\"1.33s\" keyTimes=\"0; .38; .5; .63; .75; .86; .94; 1\" values=\"1; 1; 0; 1; 0; 1; 0; 1\"/></path></symbol></defs><use xlink:href=\"#f\" width=\"350\" height=\"222\" transform=\"translate(81 145)\"/><use xlink:href=\"#g\" width=\"129\" height=\"57\" transform=\"translate(191.5 343.5)\"/><use xlink:href=\"#h\" width=\"102.7\" height=\"186.7\" transform=\"translate(205.23 291)\"/></svg>",
  "clear-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><linearGradient id=\"a\" x1=\"54.3\" x2=\"187.2\" y1=\"29\" y2=\"259.1\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#86c3db\"/><stop offset=\".5\" stop-color=\"#86c3db\"/><stop offset=\"1\" stop-color=\"#5eafcf\"/></linearGradient><symbol id=\"b\" overflow=\"visible\" viewBox=\"0 0 270 270\"><path fill=\"url(#a)\" stroke=\"#72b9d5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"6\" d=\"M252.3 168.6A133.4 133.4 0 01118 36.2 130.5 130.5 0 01122.5 3 133 133 0 003 134.6C3 207.7 63 267 137.2 267c62.5 0 114.8-42.2 129.8-99.2a135.6 135.6 0 01-14.8.8Z\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"-15 135 135; 9 135 135; -15 135 135\"/></path></symbol></defs><use xlink:href=\"#b\" width=\"270\" height=\"270\" transform=\"translate(121 121)\"/></svg>",
  "partly-cloudy-night": "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 512 512\"><defs><symbol id=\"d\" viewBox=\"0 0 172 172\"><path fill=\"url(#b)\" stroke=\"#72b9d5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"4\" d=\"M160.6 107.4a84.8 84.8 0 01-85.4-84.3A83.3 83.3 0 0178 2 84.7 84.7 0 002 85.7 84.8 84.8 0 0087.4 170a85.2 85.2 0 0082.6-63.1 88 88 0 01-9.4.5Z\"><animateTransform additive=\"sum\" attributeName=\"transform\" dur=\"6s\" repeatCount=\"indefinite\" type=\"rotate\" values=\"-15 86 86; 9 86 86; -15 86 86\"/></path></symbol><symbol id=\"e\" viewBox=\"0 0 350 222\"><path fill=\"url(#a)\" stroke=\"#e6effc\" stroke-miterlimit=\"10\" stroke-width=\"6\" d=\"m291 107-2.5.1A83.9 83.9 0 00135.6 43 56 56 0 0051 91a56.6 56.6 0 00.8 9A60 60 0 0063 219l4-.2v.2h224a56 56 0 000-112Z\"/></symbol><symbol id=\"c\" viewBox=\"0 0 351 246\"><use xlink:href=\"#d\" width=\"172\" height=\"172\"/><use xlink:href=\"#e\" width=\"350\" height=\"222\" transform=\"translate(1 24)\"/></symbol><linearGradient id=\"a\" x1=\"99.5\" x2=\"232.6\" y1=\"30.7\" y2=\"261.4\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#f3f7fe\"/><stop offset=\".5\" stop-color=\"#f3f7fe\"/><stop offset=\"1\" stop-color=\"#deeafb\"/></linearGradient><linearGradient id=\"b\" x1=\"34.7\" x2=\"119.2\" y1=\"18.6\" y2=\"165\" gradientUnits=\"userSpaceOnUse\"><stop offset=\"0\" stop-color=\"#86c3db\"/><stop offset=\".5\" stop-color=\"#86c3db\"/><stop offset=\"1\" stop-color=\"#5eafcf\"/></linearGradient></defs><use xlink:href=\"#c\" width=\"351\" height=\"246\" transform=\"translate(80 121)\"/></svg>",
  "not-available": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\"><path fill=\"#374251\" d=\"M174.6 264.7v-62.3h27.7v107.2H174l-37.2-62v62H109V202.3h27.9Zm68.8 44.9h-27.1l44.6-107.3H288Zm159.6 0h-29.7l-6-18.3h-36.2l-6 18.3h-29.5l39.1-107.3h29.7ZM342.7 256l-4.8 14.6h22.8l-4.9-14.6-6.6-22.4Z\"/></svg>",
};

// Open-Meteo WMO weather codes → icon + label
const WEATHER_CODES = {
  0: { icon: "clear-day", night: "clear-night", label: "Clear" },
  1: { icon: "clear-day", night: "clear-night", label: "Mostly clear" },
  2: { icon: "partly-cloudy-day", night: "partly-cloudy-night", label: "Partly cloudy" },
  3: { icon: "overcast", label: "Overcast" },
  45: { icon: "fog", label: "Fog" },
  48: { icon: "fog", label: "Freezing fog" },
  51: { icon: "drizzle", label: "Light drizzle" },
  53: { icon: "drizzle", label: "Drizzle" },
  55: { icon: "extreme-drizzle", label: "Dense drizzle" },
  56: { icon: "drizzle", label: "Freezing drizzle" },
  57: { icon: "extreme-drizzle", label: "Freezing drizzle" },
  61: { icon: "rain", label: "Light rain" },
  63: { icon: "rain", label: "Rain" },
  65: { icon: "extreme-rain", label: "Heavy rain" },
  66: { icon: "sleet", label: "Freezing rain" },
  67: { icon: "sleet", label: "Freezing rain" },
  71: { icon: "snow", label: "Light snow" },
  73: { icon: "snow", label: "Snow" },
  75: { icon: "extreme-snow", label: "Heavy snow" },
  77: { icon: "snow", label: "Snow grains" },
  80: { icon: "rain", label: "Light showers" },
  81: { icon: "rain", label: "Showers" },
  82: { icon: "extreme-rain", label: "Violent showers" },
  85: { icon: "snow", label: "Snow showers" },
  86: { icon: "extreme-snow", label: "Snow showers" },
  95: { icon: "thunderstorms", label: "Thunderstorm" },
  96: { icon: "thunderstorms-rain", label: "Thunderstorm with hail" },
  99: { icon: "thunderstorms-rain", label: "Thunderstorm with hail" },
};
const RICH_CAPTURE_FIELDS = {
  reflection: [
    { key: 'context', label: 'Context', placeholder: 'What triggered this reflection…', rows: 3 },
    { key: 'takeaway', label: 'Takeaway', placeholder: 'The lesson or insight…', rows: 3 },
  ],
  'to-watch': [
    { key: 'source', label: 'Link / where', placeholder: 'URL or platform…', rows: 2 },
    { key: 'body', label: 'Notes', placeholder: 'Why it looks interesting…', rows: 3 },
  ],
  book: [
    { key: 'author', label: 'Author', placeholder: 'Author name…', rows: 2 },
    { key: 'status', label: 'Status', kind: 'select', options: ['to-read', 'reading', 'finished'] },
    { key: 'body', label: 'Notes', placeholder: 'Why you want it / thoughts…', rows: 3 },
  ],
  movie: [
    { key: 'source', label: 'Source / where', placeholder: 'URL, platform, or location…', rows: 2 },
    { key: 'status', label: 'Status', kind: 'select', options: ['to-watch', 'watching', 'finished'] },
    { key: 'body', label: 'Notes', placeholder: 'Why you want to watch it / thoughts…', rows: 3 },
  ],
};

// Phase 2 type registry — single source for routing/labels/sections.
// Daily showcase: only Task, Meeting, To Do, Reflection, Book, Movie created/ended that day.
const DAILY_SHOWCASE_SECTIONS = new Set(['## Tasks', '## Meetings', '## To Do', '## Reflections', '## Books', '## Movies']);
const TYPE_REGISTRY = {
  daily:      { slug: 'daily',      label: 'Daily',      kind: 'journal', folderKey: 'journalFolder',     defaultFolder: 'Journal',        dailySection: null,                statusEnum: [] },
  task:       { slug: 'task',       label: 'Task',       kind: 'task',    folderKey: 'tasksFolder',       defaultFolder: 'Tasks',          dailySection: '## Tasks',          statusEnum: ['open', 'done', 'cancelled'] },
  meeting:    { slug: 'meeting',    label: 'Meeting',    kind: 'meeting', folderKey: 'meetingsFolder',    defaultFolder: 'Meetings',       dailySection: '## Meetings',       statusEnum: ['scheduled', 'done', 'cancelled'] },
  briefing:   { slug: 'briefing',   label: 'Briefing',   kind: 'briefing',folderKey: 'dailyBriefingFolder',defaultFolder: 'Daily Briefings',dailySection: null,                statusEnum: [] },
  thought:    { slug: 'thought',    label: 'Thought',    kind: 'quick',   folderKey: 'inboxFolder',       defaultFolder: 'Inbox',          dailySection: null,                statusEnum: ['unread', 'read'] },
  idea:       { slug: 'idea',       label: 'Idea',       kind: 'quick',   folderKey: 'inboxFolder',       defaultFolder: 'Inbox',          dailySection: null,                statusEnum: ['unread', 'read'] },
  reflection: { slug: 'reflection', label: 'Reflection', kind: 'rich',    folderKey: 'reflectionsFolder', defaultFolder: 'Reflections',    dailySection: '## Reflections',    statusEnum: ['draft', 'finished'] },
  book:       { slug: 'book',       label: 'Book',       kind: 'rich',    folderKey: 'booksFolder',       defaultFolder: 'Books',          dailySection: '## Books',          statusEnum: ['to-read', 'reading', 'finished'] },
  movie:      { slug: 'movie',      label: 'Movie',      kind: 'rich',    folderKey: 'moviesFolder',      defaultFolder: 'Movies',         dailySection: '## Movies',         statusEnum: ['to-watch', 'watching', 'finished'] },
  article:    { slug: 'article',    label: 'Article',    kind: 'article', folderKey: 'articlesFolder',    defaultFolder: 'Articles',       dailySection: null,                statusEnum: ['captured', 'processed', 'summarized', 'archived'] },
  tool:       { slug: 'tool',       label: 'Tool',       kind: 'tool',    folderKey: 'toolsFolder',       defaultFolder: 'Tools',          dailySection: null,                statusEnum: ['draft', 'ready', 'used', 'archived'] },
  skill:      { slug: 'skill',      label: 'Skill',      kind: 'skill',   folderKey: 'skillsFolder',      defaultFolder: 'Skills',         dailySection: null,                statusEnum: ['draft', 'active', 'archived'] },
  memory:     { slug: 'memory',     label: 'Memory',     kind: 'memory',  folderKey: 'memoriesFolder',    defaultFolder: 'Memories',       dailySection: null,                statusEnum: ['recorded', 'verified', 'archived'] },
  prompt:     { slug: 'prompt',     label: 'Prompt',     kind: 'prompt',  folderKey: 'promptsFolder',     defaultFolder: 'Prompts',        dailySection: null,                statusEnum: ['draft', 'active', 'archived'] },
  project:    { slug: 'project',    label: 'Project',    kind: 'project', folderKey: 'projectsFolder',    defaultFolder: 'Projects',       dailySection: null,                statusEnum: ['planning', 'active', 'on-hold', 'completed', 'archived'] },
  table:      { slug: 'table',      label: 'Table',      kind: 'tool',    folderKey: 'tablesFolder',      defaultFolder: '',               dailySection: null,                statusEnum: ['active', 'archived'] },
  todo:       { slug: 'todo',       label: 'To Do',      kind: 'todo',    folderKey: 'todosFolder',       defaultFolder: 'To Do',          dailySection: '## To Do',          statusEnum: ['open', 'done'] },
  chat:       { slug: 'chat',       label: 'Chat',       kind: 'chat',    folderKey: 'chatFolder',       defaultFolder: 'Chat',           dailySection: null,                statusEnum: [] },
  'to-watch': { slug: 'to-watch',   label: 'To watch',   kind: 'rich',    folderKey: 'moviesFolder',      defaultFolder: 'Movies',         dailySection: '## Movies',         statusEnum: ['to-watch', 'watching', 'finished'], legacy: true },
};

function getTypeInfo(slug) {
  return TYPE_REGISTRY[slug] || { slug, label: slug, kind: 'quick', folderKey: 'inboxFolder', defaultFolder: 'Inbox', dailySection: null, statusEnum: ['unread', 'read'] };
}

/** Types the capture action may create (everything else has its own command). */
const CAPTURE_TYPE_SLUGS = ['thought', 'idea', 'reflection', 'to-watch', 'book', 'movie', 'article', 'tool', 'skill', 'memory', 'prompt', 'project'];

/**
 * Field specs for the update-* artifact commands.
 * fmKeys: frontmatter fields; sectionKeys: [param, heading, asTasks, aliases];
 * jsonKeys: frontmatter fields stored as JSON strings; mirrors: body sections that
 * repeat frontmatter values as "- Label: value" lines (kept in sync on update).
 */
const ARTIFACT_SPECS = {
  tool: {
    fmKeys: ['status', 'tool', 'device', 'agent', 'prompt', 'article', 'target_article'],
    sectionKeys: [['instructions', 'Instructions / Workflow', false], ['notes', 'Notes', false]],
    jsonKeys: ['agent', 'prompt', 'article', 'target_article'],
    mirrors: [
      { heading: 'Links', fields: { Agent: 'agent', Prompt: 'prompt', Article: 'article' } },
      { heading: 'Execution', fields: { Tool: 'tool', Device: 'device', Status: 'status', Agent: 'agent', 'Target article': 'target_article' } },
    ],
  },
  skill: {
    fmKeys: ['status', 'agent', 'prompt', 'tool', 'article'],
    sectionKeys: [['purpose', 'Purpose', false], ['prerequisites', 'Prerequisites', false], ['steps', 'Steps', false], ['tool_choices', 'Tool choices', false], ['expected_output', 'Expected output', false], ['validation', 'Validation', false]],
    jsonKeys: ['agent', 'prompt', 'tool', 'article'],
    mirrors: [
      { heading: 'Links', fields: { Agent: 'agent', Prompt: 'prompt', Tool: 'tool', Article: 'article' } },
      { heading: 'Agent', fields: { Agent: 'agent' } },
    ],
  },
  memory: {
    fmKeys: ['status', 'agent', 'when', 'where', 'skill', 'tool_used', 'article'],
    sectionKeys: [['outcome', 'Outcome', false]],
    jsonKeys: ['agent', 'when', 'where', 'skill', 'tool_used', 'article'],
    mirrors: [
      { heading: 'Links', aliases: ['Skill / Tool / Article'], fields: { Agent: 'agent', Article: 'article', 'Article/Result': 'article', Skill: 'skill', Tool: 'tool_used' } },
      { heading: 'When / Where', fields: { When: 'when', Where: 'where' } },
    ],
  },
  prompt: {
    fmKeys: ['status', 'agent', 'prompt_type', 'article', 'tool', 'memory', 'skill'],
    sectionKeys: [['purpose', 'Purpose', false], ['prompt', 'Prompt', false]],
    jsonKeys: ['agent', 'article', 'tool', 'memory', 'skill'],
    mirrors: [
      { heading: 'Links', fields: { Agent: 'agent', Article: 'article', Tool: 'tool', Memory: 'memory', Skill: 'skill' } },
      { heading: 'Metadata', fields: { 'Prompt type': 'prompt_type', Status: 'status', Agent: 'agent', Article: 'article', Tool: 'tool', Memory: 'memory' } },
    ],
  },
  project: {
    fmKeys: ['status', 'phase'],
    sectionKeys: [
      ['instructions', 'Instructions / goal', false, ['Instructions']],
      ['links', 'Linked Artifacts', false, ['Linked artifacts / notes', 'Linked artifacts']],
      ['notes', 'Notes', false],
      ['tasks', 'Tasks', false],
      ['table', 'Table', false],
    ],
    jsonKeys: [],
    mirrors: [],
  },
};

const DUE_EMOJI_RE = /[📅⏳🛫]\s*(\d{4}-\d{2}-\d{2})/u;
const TASK_LINE_RE = /^(\s*)(?:[-*]|\d+\.) \[([ xX-])\] ?(.*)$/;

function pad2(n) { return String(n).padStart(2, '0'); }

function ymd(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function isoWeek(d) {
  // ISO-8601 week number (weeks start Monday; week 1 contains the first Thursday)
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = date.getUTCDay() || 7; // Sun -> 7
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
}

function sanitizeName(s) {
  return String(s || '').replace(/[\\/:*?"<>|#^[\]]/g, '').replace(/\s+/g, ' ').trim();
}

function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'thought';
}

// Strip wiki links ([[a|b]] -> b, [[a]] -> a) and trailing task emoji metadata
// (dates, done/cancelled stamps). Keeps priorities and recurrence rules visible.
function cleanTaskText(raw) {
  let t = String(raw || '');
  t = t.replace(/\[\[[^\]]*\|([^\]]*)\]\]/g, '$1');
  t = t.replace(/\[\[([^\]]*)\]\]/g, '$1');
  const META = /(?:\s+[📅⏳🛫➕✅❌]\s*\d{4}-\d{2}-\d{2})+$/u;
  let prev;
  do { prev = t; t = t.replace(META, ''); } while (t !== prev);
  return t.replace(/\s+$/, '');
}

// Note-link values: canonical stored form is JSON array string. Backward-compat: accepts legacy JSON string, plain path, or delimited list.
function parseLinkValues(raw) {
  if (Array.isArray(raw)) return [...new Set(raw.map((x) => String(x || '').trim()).filter(Boolean))];
  const s = String(raw ?? '').trim();
  if (!s || /^(none|clear|remove|-)$/i.test(s)) return [];
  if (s.startsWith('[')) {
    try { const a = JSON.parse(s); return Array.isArray(a) ? [...new Set(a.map((x) => String(x || '').trim()).filter(Boolean))] : []; } catch {}
  }
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    try { const v = JSON.parse(s); const one = String(v || '').trim(); return one ? [one] : []; } catch { const one = s.slice(1, -1).trim(); return one ? [one] : []; }
  }
  return [...new Set(s.split(/\r?\n|\\n|,/).map((x) => x.trim()).filter(Boolean))];
}
function serializeLinkValues(arr) {
  return JSON.stringify(parseLinkValues(arr));
}
function formatLinkValues(raw) {
  return parseLinkValues(raw).map((p) => {
    const s = String(p || '').trim();
    if (!s) return '';
    if (/^\[\[.*\]\]$/.test(s) || /^\[[^\]]+\]\([^)]+\)$/.test(s)) return s;
    const base = s.split('/').pop()?.replace(/\.md$/i, '') || s;
    return `[[${base}]]`;
  }).filter(Boolean).join(', ');
}

function dueDateOf(lineText) {
  const m = DUE_EMOJI_RE.exec(String(lineText || ''));
  return m ? m[1] : null;
}

function scheduledDateOf(lineText) {
  const m = /⏳\s*(\d{4}-\d{2}-\d{2})/.exec(String(lineText || ''));
  return m ? m[1] : null;
}

function startDateOf(lineText) {
  const m = /🛫\s*(\d{4}-\d{2}-\d{2})/.exec(String(lineText || ''));
  return m ? m[1] : null;
}

const DONE_DATE_RE = /✅\s*\d{4}-\d{2}-\d{2}/;
const CANCELLED_DATE_RE = /❌\s*\d{4}-\d{2}-\d{2}/;

function priorityOf(text) {
  const t = String(text || '');
  if (t.includes('⏫')) return 'high';
  if (t.includes('🔼')) return 'medium';
  if (t.includes('🔽') || t.includes('⏬')) return 'low';
  return null;
}

function priorityRank(p) {
  if (p === 'high') return 0;
  if (p === 'medium') return 1;
  if (p === 'low') return 2;
  return 3;
}

/* ── task line parsing / rebuilding ─────────────────────────── */

const TASK_RECURRENCE_RE = /🔁\s*([^📅⏳🛫➕✅❌]+)/u;

/** Split a task body into editable parts (text, priority, dates, recurrence). */
function splitTaskBody(body) {
  const src = String(body || '');
  const date = (re) => {
    const m = re.exec(src);
    return m ? m[1] : '';
  };
  const recM = TASK_RECURRENCE_RE.exec(src);
  return {
    text: src
      .replace(/[🛫⏳📅➕✅❌]\s*\d{4}-\d{2}-\d{2}/gu, '')
      .replace(/🔁\s*[^📅⏳🛫➕✅❌]+/gu, '')
      .replace(/[⏫🔼🔽⏬]/gu, '')
      .replace(/\s+/g, ' ')
      .trim(),
    priority: priorityOf(src),
    recurrence: recM ? recM[1].replace(/[⏫🔼🔽⏬]/gu, '').replace(/\s+/g, ' ').trim() : '',
    start: date(/🛫\s*(\d{4}-\d{2}-\d{2})/),
    scheduled: date(/⏳\s*(\d{4}-\d{2}-\d{2})/),
    due: date(/📅\s*(\d{4}-\d{2}-\d{2})/),
    created: date(/➕\s*(\d{4}-\d{2}-\d{2})/),
    done: date(/✅\s*(\d{4}-\d{2}-\d{2})/),
    cancelled: date(/❌\s*(\d{4}-\d{2}-\d{2})/),
  };
}

/** Rebuild a Tasks-compatible checkbox line from parts. */
function buildTaskLine(indent, status, parts) {
  const bits = [];
  if (parts.text) bits.push(parts.text);
  if (parts.priority === 'high') bits.push('⏫');
  else if (parts.priority === 'medium') bits.push('🔼');
  else if (parts.priority === 'low') bits.push('🔽');
  if (parts.recurrence) bits.push(`🔁 ${parts.recurrence}`);
  if (parts.start) bits.push(`🛫 ${parts.start}`);
  if (parts.scheduled) bits.push(`⏳ ${parts.scheduled}`);
  if (parts.due) bits.push(`📅 ${parts.due}`);
  if (parts.created) bits.push(`➕ ${parts.created}`);
  if (parts.done) bits.push(`✅ ${parts.done}`);
  if (parts.cancelled) bits.push(`❌ ${parts.cancelled}`);
  return `${indent}- [${status}] ${bits.join(' ')}`.replace(/\s+$/, '');
}

/** Index of the first line after a YAML frontmatter block (0 when there is none). */
function frontmatterEnd(lines) {
  if (!lines.length || lines[0].trim() !== '---') return 0;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') return i + 1;
  }
  return 0;
}

/* ── recurrence (Tasks-compatible subset) ────────────────────── */

const WEEKDAY_NAMES = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
  thursday: 4, friday: 5, saturday: 6,
};

// Parse `🔁 <rule>` from a task body. Supports the common subset:
//   every day / week / month / year, every N days|weeks|months|years,
//   every weekday, every week on Sunday[, Monday…], every Sunday[, Monday…],
//   any rule with a trailing `when done`.
// Unsupported rules return null (completion simply adds no new occurrence).
function parseRecurrence(body) {
  const m = /🔁\s*([^📅⏳🛫➕✅❌]+)/u.exec(String(body || ''));
  if (!m) return null;
  let rule = m[1].trim();
  if (!rule) return null;
  let whenDone = false;
  rule = rule.replace(/,?\s*when\s+done\s*/i, () => { whenDone = true; return ' '; }).trim();
  if (!rule) return null;
  let mm;
  if ((mm = /^every\s+weekday$/i.exec(rule))) {
    return { rule, whenDone, kind: 'weekdays', weekdays: [1, 2, 3, 4, 5] };
  }
  if ((mm = /^every\s+(?:week\s+on\s+)?((?:sunday|monday|tuesday|wednesday|thursday|friday|saturday)(?:\s*,\s*(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday))*)$/i.exec(rule))) {
    return { rule, whenDone, kind: 'weekdays', weekdays: mm[1].split(/\s*,\s*/).map((s) => WEEKDAY_NAMES[s.toLowerCase()]) };
  }
  if ((mm = /^every\s+(?:(\d+)\s+)?(day|week|month|year)s?$/i.exec(rule))) {
    return { rule, whenDone, kind: 'interval', n: mm[1] ? parseInt(mm[1], 10) : 1, unit: mm[2].toLowerCase() };
  }
  return null;
}

function shiftDate(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return ymd(d);
}

function addMonthsClamp(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00`);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return ymd(d);
}

function computeNextRecurrence(rec, base) {
  if (rec.kind === 'interval') {
    if (rec.unit === 'day') return shiftDate(base, rec.n);
    if (rec.unit === 'week') return shiftDate(base, 7 * rec.n);
    if (rec.unit === 'month') return addMonthsClamp(base, rec.n);
    return addMonthsClamp(base, 12 * rec.n);
  }
  const b = new Date(`${base}T00:00:00`).getDay();
  for (let i = 1; i <= 7; i++) {
    if (rec.weekdays.includes((b + i) % 7)) return shiftDate(base, i);
  }
  return null;
}

function fromNow(ts) {
  const diff = Date.now() - ts;
  const min = 60 * 1000, hour = 60 * min, day = 24 * hour;
  if (diff < min) return 'just now';
  if (diff < hour) return `${Math.floor(diff / min)}m ago`;
  if (diff < day) return `${Math.floor(diff / hour)}h ago`;
  if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`;
  return new Date(ts).toISOString().slice(0, 10);
}

/* ════════════════════════════════════════════════════════════════
   ✦ Dashboard view
   ════════════════════════════════════════════════════════════════ */

class AgenticDashboardView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.settings = plugin.settings;
    this.calOffset = 0;      // months away from the current month
    this.captureMode = null; // null | '__task' | capture slug
    this.activeChip = null;  // slug when plain capture is active
    this._calendarNotes = new Set();
  }

  getViewType() { return VIEW_TYPE_AGENTIC_DASHBOARD; }
  getDisplayText() { return 'Agentic dashboard'; }
  getIcon() { return 'sparkles'; }

  async onOpen() {
    this.root = this.contentEl.createDiv({ cls: 'agentic-dashboard hd-root' });
    await this.renderAll();
    this.registerInterval(window.setInterval(() => this.tickClock(), 1000));
    this.tickClock();
  }

  onClose() {
    this.root = null;
  }

  /* ---------- data collection (replaces the Dataview queries) ---------- */

  async collectData() {
    const s = this.settings;
    const app = this.app;
    const now = new Date();
    const today = ymd(now);
    const dailyPath = `${s.journalFolder}/${today}.md`;

    const data = {
      today,
      dailyPath,
      dailyExists: !!app.vault.getAbstractFileByPath(dailyPath),
      todayTasks: [],   // open tasks from today's daily
      dueTasks: [],     // open, due <= today, from other files
      openCount: 0,
      doneCount: 0,
      noteCount: 0,
      modifiedCount: 0,
      meetings: [],     // meetings dated today
      meetingCount: 0,
      recent: [],
      inbox: [],
      inboxAll: [],     // every inbox note (for the at-a-glance reveal)
      inboxCount: 0,
      tasksAll: [],     // every open due task (for the at-a-glance reveal)
      doneList: [],     // done tasks (for the at-a-glance reveal)
      modified: [],     // files modified in the last 7 days (for the reveal)
      chatMessages: [],
      chatPath: '',
    };

    const inboxFolder = app.vault.getAbstractFileByPath(s.inboxFolder);
    const meetingsFolder = app.vault.getAbstractFileByPath(s.meetingsFolder);
    const todosFolder = app.vault.getAbstractFileByPath(s.todosFolder || 'To Do');
    const inboxIsFolder = inboxFolder instanceof TFolder;
    const meetingsIsFolder = meetingsFolder instanceof TFolder;
    const todosIsFolder = todosFolder instanceof TFolder;

    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const files = app.vault.getMarkdownFiles();
    data.noteCount = files.length;

    const inInbox = (f) => inboxIsFolder && f.path.startsWith(s.inboxFolder + '/');
    const inMeetings = (f) => meetingsIsFolder && f.path.startsWith(s.meetingsFolder + '/');
    const inTodos = (f) => todosIsFolder && f.path.startsWith((s.todosFolder || 'To Do').replace(/^\/+|\/+$/g, '') + '/');

    const inboxFiles = [];
    const recentFiles = [];

    for (const f of files) {
      if (f.stat.mtime >= weekAgo) { data.modifiedCount++; data.modified.push({ path: f.path, title: f.basename, mtime: f.stat.mtime }); }
      if (inInbox(f)) {
        const c = app.metadataCache.getFileCache(f);
        const t = String(c?.frontmatter?.type || c?.frontmatter?.tag || '').toLowerCase().trim();
        if (!t || t === 'thought' || t === 'idea') inboxFiles.push(f);
      }
      recentFiles.push(f);

      const cache = app.metadataCache.getFileCache(f);
      if (!inTodos(f) && cache && cache.listItems && cache.listItems.length) {
        let text;
        try { text = await app.vault.cachedRead(f); } catch (e) { continue; }
        const lines = text.split('\n');
        for (const li of cache.listItems) {
          if (!li.task) continue;
          const line = lines[li.position.start.line] || '';
          const m = TASK_LINE_RE.exec(line);
          if (!m) continue;
          const isCancelled = m[2] === '-';
          const isDone = m[2] === 'x' || m[2] === 'X';
          const raw = m[3];
          if (isCancelled) continue; // cancelled: neither open nor done
          if (isDone) { data.doneCount++; data.doneList.push({ path: f.path, base: f.basename, raw }); continue; }
          data.openCount++;

          const daily = f.path === dailyPath;
          const due = daily ? null : dueDateOf(line);
          data.tasksAll.push({
            path: f.path, line, raw, due, daily, done: false,
            base: f.basename,
          });

          if (daily) {
            data.todayTasks.push({
              path: f.path, line, raw, due: null, done: false,
              base: f.basename,
            });
          } else if (due && due <= today) {
            data.dueTasks.push({
              path: f.path, line, raw, due, done: false,
              base: f.basename,
            });
          }
        }
      }

      if (inMeetings(f) && cache && cache.frontmatter) {
        const fm = cache.frontmatter;
        const fmd = typeof fm.date === 'string' ? fm.date : null;
        if (fmd === today) {
          data.meetings.push({
            path: f.path,
            title: f.basename,
            time: typeof fm.time === 'string' ? fm.time : null,
          });
        }
      }
    }

    // dedupe by path+raw, sort: overdue first, then today's daily tasks, then rest
    const seen = new Set();
    const allTasks = [];
    for (const t of data.todayTasks.concat(data.dueTasks)) {
      const key = t.path + '::' + t.line;
      if (seen.has(key)) continue;
      seen.add(key);
      allTasks.push(t);
    }
    allTasks.sort((a, b) => {
      const da = a.due || '9999-99-99';
      const db = b.due || '9999-99-99';
      if (da !== db) return da < db ? -1 : 1;
      const pa = priorityRank(priorityOf(a.raw)) - priorityRank(priorityOf(b.raw));
      if (pa !== 0) return pa;
      return a.raw.localeCompare(b.raw);
    });
    data.tasks = allTasks.slice(0, Math.max(1, s.tasksCap));
    data.tasksCount = allTasks.length;
    data.todayTasks = null; // merged above
    data.dueTasks = null;

    // at-a-glance "open" reveal: every open task, dated/overdue first
    const rank = (t) => (t.due && t.due <= today) ? 0 : (t.daily ? 1 : 2);
    data.tasksAll.sort((a, b) => {
      const ra = rank(a), rb = rank(b);
      if (ra !== rb) return ra - rb;
      const da = a.due || '9999-99-99', db = b.due || '9999-99-99';
      if (da !== db) return da < db ? -1 : 1;
      const pa = priorityRank(priorityOf(a.raw)) - priorityRank(priorityOf(b.raw));
      if (pa !== 0) return pa;
      return a.raw.localeCompare(b.raw);
    });

    // meetings: sort by time
    data.meetings.sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
    if (meetingsIsFolder) {
      data.meetingCount = files.filter((f) => inMeetings(f) && f.stat.ctime).length;
    }

    // modified: newest first
    data.modified.sort((a, b) => b.mtime - a.mtime);

    // recent notes: 7 by mtime, skip today's daily duplicates of the same list
    recentFiles.sort((a, b) => b.stat.mtime - a.stat.mtime);
    data.recent = recentFiles.slice(0, 7).map((f) => ({
      path: f.path,
      title: f.basename,
      mtime: f.stat.mtime,
    }));

    // inbox: card shows 10 by ctime, reveal lists everything
    inboxFiles.sort((a, b) => b.stat.ctime - a.stat.ctime);
    data.inboxCount = inboxFiles.length;
    const fmOf = (f) => app.metadataCache.getFileCache(f)?.frontmatter || {};
    const tagOf = (f) => {
      const fm = fmOf(f);
      return typeof fm.tag === 'string' ? fm.tag : (typeof fm.type === 'string' ? fm.type : '');
    };
    const readOf = (f) => {
      const fm = fmOf(f);
      if (fm.read === true || fm.read === 'true') return true;
      if (fm.status === 'read') return true;
      return false;
    };
    data.inboxAll = inboxFiles.map((f) => ({ path: f.path, title: f.basename, ctime: f.stat.ctime, tag: tagOf(f), read: readOf(f) }));
    data.inbox = data.inboxAll.slice(0, 10);

    // calendar: which dates in journal folder have notes
    this._calendarNotes = new Set();
    const journal = app.vault.getAbstractFileByPath(s.journalFolder);
    if (journal instanceof TFolder) {
      for (const f of journal.children) {
        if (f instanceof TFile && /^\d{4}-\d{2}-\d{2}\.md$/.test(f.name)) {
          this._calendarNotes.add(f.name.replace(/\.md$/, ''));
        }
      }
    }

    try {
      const chat = await this.plugin.readTodayChatMessages(today);
      data.chatMessages = chat.messages || [];
      data.chatPath = chat.path || '';
    } catch (e) {
      console.error('[agentic-dashboard] chat read failed', e);
    }

    return data;
  }

  /* ---------- rendering ---------- */

  async renderAll() {
    const data = await this.collectData();
    if (!this.root || !this.root.isConnected) return;
    // preserve an in-progress capture draft across re-renders (refresh timer / vault changes)
    const draft = this.input ? this.input.value : '';
    const draftFocus = !!(draft && this.input && this.input.ownerDocument.activeElement === this.input);
    this.root.empty();
    this.renderHero(data);
    this.renderActions();
    this.renderCapture();
    if (draft && this.input) {
      this.input.value = draft;
      if (draftFocus) {
        this.focusInput();
        try { this.input.setSelectionRange(draft.length, draft.length); } catch (e) { /* ignore */ }
      }
    }
    this.renderGrid(data);
    this.renderFooter();
  }

  renderHero(data) {
    const s = this.settings;
    const hero = this.root.createDiv({ cls: 'hd-hero' });

    const videoFile = this.app.vault.getAbstractFileByPath(s.videoPath);
    if (videoFile instanceof TFile) {
      const video = hero.createEl('video', { cls: 'hd-hero-video' });
      video.src = this.resourcePath(s.videoPath);
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.setAttribute('playsinline', '');
    } else {
      const poster = Platform.isMobile ? s.posterPhonePath : s.posterPath;
      if (this.app.vault.getAbstractFileByPath(poster) instanceof TFile) {
        hero.style.backgroundImage = `url("${this.resourcePath(poster)}")`;
      }
    }

    hero.createDiv({ cls: 'hd-hero-shade' });

    const top = hero.createDiv({ cls: 'hd-hero-top' });
    top.createDiv({ cls: 'hd-brand', text: '✦ AGENTIC' });
    const right = top.createDiv({ cls: 'hd-hero-right' });
    if (this.settings.weatherEnabled) {
      const wEl = right.createDiv({ cls: 'hd-weather' });
      wEl.hide();
      this.plugin.fetchWeather().then((d) => {
        if (!wEl.isConnected) return;
        if (!d) { wEl.hide(); return; }
        wEl.empty();
        if (d.nodata) {
          wEl.createSpan({ cls: 'hd-weather-icon', text: '📴' });
          wEl.createSpan({ text: ` Offline · ${d.city || ''}`.trim() });
          wEl.setAttribute('title', 'No network — weather unavailable');
          wEl.addClass('hd-weather-offline');
        } else {
          const icon = WEATHER_ICONS[d.icon] || WEATHER_ICONS['not-available'];
          const iconEl = wEl.createSpan({ cls: 'hd-weather-icon' });
          iconEl.innerHTML = icon;
          const suffix = d.stale ? ' · cached' : '';
          wEl.createSpan({ cls: 'hd-weather-text', text: `${d.temp}${d.unit} · ${d.city}${suffix}` });
          const base = d.label || d.city || '';
          wEl.setAttribute('title', d.stale ? `${base} (offline — showing cached data)` : base);
          if (d.stale) wEl.addClass('hd-weather-stale');
        }
        wEl.show();
      });
    }
    right.createDiv({ cls: 'hd-clock', attr: { id: 'hdClock' }, text: '--:--:--' });

    const bottom = hero.createDiv({ cls: 'hd-hero-bottom' });
    const dateEl = bottom.createDiv({ cls: 'hd-date', attr: { id: 'hdDate' } });
    this.writeDateLine(dateEl, data.today);
  }

  writeDateLine(el, today) {
    const d = new Date(today + 'T00:00:00');
    const formatted = moment(d).format('dddd DD MMMM');
    el.empty();
    el.appendText('Today is ');
    el.createSpan({ cls: 'hd-em', text: `📅 ${formatted}` });
    el.appendText(`, in Week ${pad2(isoWeek(d))}`);
  }

  renderActions() {
    // Phase 2 Row 1 — Primary actions
    const wrap = this.root.createDiv({ cls: 'hd-actions hd-actions-primary' });
    const row = wrap.createDiv({ cls: 'hd-chips hd-row-primary' });
    const mk = (text, fn) => {
      const b = row.createEl('button', { cls: 'hd-btn', text });
      b.addEventListener('click', fn);
      return b;
    };
    mk('📅 Daily note', () => this.openDaily());
    mk('Meeting', () => this.plugin.openMeetingModal());
    mk('Tasks', () => this.plugin.openTaskModal());
    mk('✨ Briefing', () => this.plugin.openBriefingModal());
  }

  renderCapture() {
    const cap = this.root.createDiv({ cls: 'hd-capture' });
    const row = cap.createDiv({ cls: 'hd-inputrow' });
    this.input = row.createEl('input', {
      cls: 'hd-input',
      attr: { id: 'hdInput', type: 'text' },
    });
    this.refreshCaptureUI();

    this.input.addEventListener('keydown', (evt) => {
      if (evt.key === 'Enter') { evt.preventDefault(); this.submitCapture(); }
      else if (evt.key === 'Escape') { evt.preventDefault(); this.resetCapture(true); }
    });

    this.chipEls = new Map();

    // Row 2 — Quick captures
    const r2 = cap.createDiv({ cls: 'hd-chips hd-row-quick' });
    r2.createSpan({ cls: 'hd-row-label', text: 'Quick' });
    for (const t of QUICK_CAPTURE_TYPES) {
      const chip = r2.createEl('button', { cls: 'hd-chip', text: t.label });
      chip.addEventListener('click', () => {
        this.captureMode = null;
        this.activeChip = t.slug;
        this.refreshCaptureUI();
        this.focusInput();
      });
      this.chipEls.set(t.slug, chip);
    }
    const chatChip = r2.createEl('button', { cls: 'hd-chip', text: 'Chat 📨' });
    chatChip.addEventListener('click', () => this.plugin.openChatModal());
    this.chipEls.set('__chat', chatChip);

    // Row 3 — Rich text forms
    const r3 = cap.createDiv({ cls: 'hd-chips hd-row-rich' });
    r3.createSpan({ cls: 'hd-row-label', text: 'Rich forms' });
    for (const t of RICH_FORM_TYPES) {
      const chip = r3.createEl('button', { cls: 'hd-chip', text: t.label });
      chip.addEventListener('click', () => {
        this.plugin.openCaptureModal(t.slug);
      });
      this.chipEls.set(t.slug, chip);
    }

    // Row 4 — Internal tools
    const r4 = cap.createDiv({ cls: 'hd-chips hd-row-tools' });
    r4.createSpan({ cls: 'hd-row-label', text: 'Tools' });
    const todoChip = r4.createEl('button', { cls: 'hd-chip', text: 'Todo list ☑' });
    todoChip.addEventListener('click', () => this.plugin.openTodoModal());
    this.chipEls.set('__todo', todoChip);
    const tbl = r4.createEl('button', { cls: 'hd-chip', text: 'Table ▦' });
    tbl.addEventListener('click', () => this.plugin.openTableToolModal());
    this.chipEls.set('__table', tbl);
    const proj = r4.createEl('button', { cls: 'hd-chip', text: 'Project 📁' });
    proj.addEventListener('click', () => this.plugin.openProjectModal());
    this.chipEls.set('__project', proj);

    // Row 5 — Article / Tool / Skill / Memory
    const r5 = cap.createDiv({ cls: 'hd-chips hd-row-workflow' });
    r5.createSpan({ cls: 'hd-row-label', text: 'Workflow' });
    const art = r5.createEl('button', { cls: 'hd-chip', text: 'Article 📄' });
    art.addEventListener('click', () => this.plugin.openArticleModal());
    this.chipEls.set('__article', art);
    const tool = r5.createEl('button', { cls: 'hd-chip', text: 'Tool 🧰' });
    tool.addEventListener('click', () => this.plugin.openToolModal());
    this.chipEls.set('__tool', tool);
    const skill = r5.createEl('button', { cls: 'hd-chip', text: 'Skill ⚙️' });
    skill.addEventListener('click', () => this.plugin.openSkillModal());
    this.chipEls.set('__skill', skill);
    const memory = r5.createEl('button', { cls: 'hd-chip', text: 'Memory 🧠' });
    memory.addEventListener('click', () => this.plugin.openMemoryModal());
    this.chipEls.set('__memory', memory);
    const prompt = r5.createEl('button', { cls: 'hd-chip', text: 'Prompt 💬' });
    prompt.addEventListener('click', () => this.plugin.openPromptModal());
    this.chipEls.set('__prompt', prompt);
  }

  refreshCaptureUI() {
    if (!this.input) return;
    let placeholder = 'Capture a thought to Inbox… (Enter to save, Esc to clear)';
    if (this.activeChip) {
      const t = QUICK_CAPTURE_TYPES.find((x) => x.slug === this.activeChip);
      if (t) placeholder = `Capture ${t.label.replace(/\s\S+$/, '')} to Inbox… (Enter to save, Esc to clear)`;
    }
    this.input.placeholder = placeholder;

    if (this.chipEls) {
      for (const [slug, el] of this.chipEls) {
        el.toggleClass('is-active', this.activeChip === slug);
      }
    }
  }

  focusInput() {
    if (this.input) this.input.focus();
  }

  resetCapture(keepChip) {
    this.captureMode = null;
    if (!keepChip) this.activeChip = null;
    if (this.input) this.input.value = '';
    this.refreshCaptureUI();
  }

  async submitCapture() {
    const raw = (this.input ? this.input.value : '').trim();
    if (!raw) return;
    try {
      const type = this.activeChip
        ? (QUICK_CAPTURE_TYPES.find((x) => x.slug === this.activeChip) || { slug: 'thought' }).slug
        : 'thought';
      await this.plugin.captureToInbox(type, raw);
      new Notice('Saved to Inbox ✓');
      this.resetCapture(true);
      this.plugin.requestRefresh(450);
    } catch (e) {
      console.error('[agentic-dashboard] capture failed', e);
      new Notice('Agentic dashboard: could not save (see console)');
    }
  }

  renderGrid(data) {
    const grid = this.root.createDiv({ cls: 'hd-grid' });

    this.renderTasksCard(grid, data);
    this.renderCalendarCard(grid, data);
    this.renderStatsCard(grid, data);
    this.renderMeetingsCard(grid, data);
    this.renderChatCard(grid, data);
    this.renderRecentCard(grid, data);
    this.renderInboxCard(grid, data);
  }

  renderTasksCard(grid, data) {
    const card = grid.createDiv({ cls: 'hd-card' });
    const h = card.createEl('h3', { text: 'Tasks today' });
    h.createSpan({ cls: 'hd-count', text: `${data.tasksCount}` });

    const list = card.createDiv({ cls: 'hd-tasklist' });
    if (!data.tasks.length) {
      list.createDiv({ cls: 'hd-empty-ok', text: 'No open tasks ✓' });
      return;
    }

    for (const t of data.tasks) {
      const row = list.createDiv({ cls: 'hd-task' });
      const tick = row.createSpan({ cls: 'hd-tick', text: '✓' });
      const textEl = row.createSpan({ cls: 'hd-task-text', text: cleanTaskText(t.raw) });

      if (t.due && t.due < data.today) {
        const d = new Date(t.due + 'T00:00:00');
        row.createSpan({
          cls: 'hd-overdue',
          text: `overdue · ${pad2(d.getDate())} ${moment(d).format('MMM')}`,
        });
      } else if (t.due) {
        row.createSpan({ cls: 'hd-when', text: t.due.slice(5).replace('-', ' ') });
      }

      if (t.path !== data.dailyPath) {
        const src = row.createEl('a', { cls: 'hd-task-src', text: t.base });
        src.addEventListener('click', (evt) => {
          evt.preventDefault();
          evt.stopPropagation();
          this.openPath(t.path);
        });
      }

      const toggle = async () => {
        try {
          const ok = await this.plugin.toggleTaskLine(t.path, t.line);
          if (!ok) new Notice('Task line changed — dashboard refreshed');
          this.plugin.requestRefresh(250);
        } catch (e) {
          console.error('[agentic-dashboard] toggle failed', e);
          new Notice('Agentic dashboard: could not toggle task');
        }
      };
      row.addEventListener('click', toggle);
      tick.addEventListener('click', (evt) => { evt.stopPropagation(); toggle(); });
    }

    if (data.tasksCount > data.tasks.length) {
      list.createDiv({
        cls: 'hd-empty',
        text: `+ ${data.tasksCount - data.tasks.length} more due tasks not shown`,
      });
    }
  }

  renderCalendarCard(grid, data) {
    const card = grid.createDiv({ cls: 'hd-card' });
    const h = card.createEl('h3', { text: 'Calendar' });

    const head = card.createDiv({ cls: 'hd-cal-head' });
    const navWrap = head.createDiv();
    const prev = navWrap.createEl('button', { cls: 'hd-cal-nav', text: '‹' });
    const next = navWrap.createEl('button', { cls: 'hd-cal-nav', text: '›' });
    const todayBtn = navWrap.createEl('button', { cls: 'hd-cal-today', text: 'TODAY' });
    const title = head.createDiv({ cls: 'hd-cal-title' });

    const base = new Date();
    const viewDate = new Date(base.getFullYear(), base.getMonth() + this.calOffset, 1);
    title.textContent = moment(viewDate).format('MMMM YYYY');

    prev.addEventListener('click', () => { this.calOffset--; this.rerenderCalendar(); });
    next.addEventListener('click', () => { this.calOffset++; this.rerenderCalendar(); });
    todayBtn.addEventListener('click', () => { this.calOffset = 0; this.rerenderCalendar(); });

    const gridEl = card.createDiv({ cls: 'hd-cal-grid' });
    const dows = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    for (const dow of dows) gridEl.createDiv({ cls: 'hd-cal-dow', text: dow });

    // Monday-start 42-cell layout
    const first = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const firstDow = (first.getDay() + 6) % 7; // Mon=0
    const start = new Date(first);
    start.setDate(first.getDate() - firstDow);

    const todayStr = data.today;
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = ymd(d);
      const cell = gridEl.createDiv({
        cls: `hd-cal-day${d.getMonth() !== viewDate.getMonth() ? ' dim' : ''}${key < todayStr ? ' past' : ''}${key === todayStr ? ' today' : ''}${this._calendarNotes.has(key) ? ' has-note' : ''}`,
        text: String(d.getDate()),
      });
      cell.addEventListener('click', () => this.openDaily(key));
    }
  }

  rerenderCalendar() {
    if (!this.root || !this.root.isConnected) return;
    const cards = this.root.querySelectorAll('.hd-card');
    for (const card of cards) {
      const h3 = card.querySelector('h3');
      if (h3 && h3.textContent === 'Calendar') {
        // rebuild the whole grid to keep layout intact
        this.renderAll();
        return;
      }
    }
  }

  renderStatsCard(grid, data) {
    const card = grid.createDiv({ cls: 'hd-card' });
    card.createEl('h3', { text: 'At a glance' });
    const stats = card.createDiv({ cls: 'hd-stats' });
    const items = [
      {
        ico: '📝', num: `${data.noteCount}`, lbl: 'notes',
        reveal: () => this.revealFileExplorer(),
      },
      {
        ico: '☐', num: `${data.openCount}`, lbl: 'open',
        reveal: () => this.showListModal('Open tasks', data.tasksAll.map((t) => ({
          when: t.due ? t.due.slice(5).replace('-', ' ') : (t.daily ? 'today' : '—'),
          title: cleanTaskText(t.raw),
          path: t.path,
        }))),
      },
      {
        ico: '☑', num: `${data.doneCount}`, lbl: 'done',
        reveal: () => this.showListModal('Completed tasks', data.doneList.map((t) => ({
          when: t.base,
          title: cleanTaskText(t.raw),
          path: t.path,
        }))),
      },
      {
        ico: '📥', num: `${data.inboxCount}`, lbl: 'inbox',
        reveal: () => this.showListModal('Inbox', data.inboxAll.map((n) => ({
          when: n.tag ? `#${n.tag}` : '#',
          title: n.title,
          path: n.path,
        }))),
      },
      {
        ico: '🗓', num: `${data.meetings.length}`, lbl: 'meetings',
        reveal: () => this.showListModal('Meetings today', data.meetings.map((m) => ({
          when: m.time ? this.plugin.formatTimeDisplay(m.time) : '—',
          title: m.title,
          path: m.path,
        }))),
      },
      {
        ico: '⏱', num: `${data.modifiedCount}`, lbl: 'mod 7d',
        reveal: () => this.showListModal('Modified in the last 7 days', data.modified.map((r) => ({
          when: fromNow(r.mtime),
          title: r.title,
          path: r.path,
        }))),
      },
    ];
    for (const it of items) {
      const st = stats.createDiv({ cls: 'hd-stat click' });
      st.createSpan({ cls: 'hd-ico', text: it.ico });
      st.createDiv({ cls: 'hd-num', text: it.num });
      st.createDiv({ cls: 'hd-lbl', text: it.lbl });
      st.addEventListener('click', () => it.reveal());
    }
  }

  revealFileExplorer() {
    const leaf = this.app.workspace.getLeavesOfType('file-explorer')[0];
    if (leaf) this.app.workspace.revealLeaf(leaf);
    else new Notice('Agentic dashboard: file explorer not available');
  }

  showListModal(title, rows) {
    new HdListModal(this.app, title, rows).open();
  }

  renderChatCard(grid, data) {
    const card = grid.createDiv({ cls: 'hd-card hd-chat-card' });
    const h = card.createEl('h3', { text: 'Chat today' });
    h.createSpan({ cls: 'hd-count', text: `${(data.chatMessages || []).length}` });
    const list = card.createDiv({ cls: 'hd-list hd-chat-list' });
    const msgs = (data.chatMessages || []).slice(0, 12);
    if (!msgs.length) {
      list.createDiv({ cls: 'hd-empty', text: 'No chat messages today' });
    } else {
      for (const m of msgs) {
        const row = list.createDiv({ cls: 'hd-chat-msg' });
        const meta = row.createDiv({ cls: 'hd-chat-meta' });
        meta.createSpan({ cls: 'hd-chat-time', text: m.time || '' });
        meta.createSpan({ cls: 'hd-chat-route', text: ` ${m.from} → ${m.to}` });
        row.createDiv({ cls: 'hd-chat-text', text: m.message || '' });
      }
    }
    if (data.chatPath) {
      const open = card.createEl('a', { cls: 'hd-card-link', text: 'Open chat note' });
      open.addEventListener('click', (e) => { e.preventDefault(); this.openPath(data.chatPath); });
    }
  }

  renderMeetingsCard(grid, data) {
    const card = grid.createDiv({ cls: 'hd-card' });
    card.createEl('h3', { text: 'Meetings today' });
    const list = card.createDiv({ cls: 'hd-list' });
    if (!data.meetings.length) {
      list.createDiv({ cls: 'hd-empty-ok', text: 'No meetings today ✓' });
      return;
    }
    for (const m of data.meetings) {
      const item = list.createDiv({ cls: 'hd-item' });
      item.createSpan({ cls: 'hd-when', text: m.time ? this.plugin.formatTimeDisplay(m.time) : '—' });
      const open = item.createSpan({ cls: 'hd-open', text: m.title });
      open.addEventListener('click', () => this.openPath(m.path));
    }
  }

  renderRecentCard(grid, data) {
    const card = grid.createDiv({ cls: 'hd-card' });
    card.createEl('h3', { text: 'Recent notes' });
    const list = card.createDiv({ cls: 'hd-list' });
    if (!data.recent.length) {
      list.createDiv({ cls: 'hd-empty', text: 'No notes yet' });
      return;
    }
    for (const r of data.recent) {
      const item = list.createDiv({ cls: 'hd-item' });
      item.createSpan({ cls: 'hd-when', text: fromNow(r.mtime) });
      const open = item.createSpan({ cls: 'hd-open', text: r.title });
      open.addEventListener('click', () => this.openPath(r.path));
    }
  }

  renderInboxCard(grid, data) {
    const card = grid.createDiv({ cls: 'hd-card' });
    const h = card.createEl('h3', { text: 'Inbox' });
    h.createSpan({ cls: 'hd-count', text: `${data.inboxCount}` });
    const list = card.createDiv({ cls: 'hd-list' });
    if (!data.inbox.length) {
      list.createDiv({ cls: 'hd-empty-ok', text: 'Inbox zero ✓' });
      return;
    }
    for (const n of data.inbox) {
      const item = list.createDiv({ cls: 'hd-item' });
      const toggle = item.createSpan({ cls: 'hd-inbox-read', text: n.read ? '◉' : '○' });
      toggle.setAttr('title', n.read ? 'Mark unread' : 'Mark read');
      toggle.addEventListener('click', async (evt) => {
        evt.stopPropagation();
        try {
          await this.plugin.toggleInboxRead(n.path);
          this.plugin.requestRefresh(200);
        } catch (e) { console.error(e); new Notice('Could not toggle read state'); }
      });
      item.createSpan({ cls: 'hd-when', text: n.tag ? `#${n.tag}` : '#' });
      const open = item.createSpan({ cls: 'hd-open', text: n.title });
      if (n.read) open.addClass('is-read');
      open.addEventListener('click', () => this.openPath(n.path));
    }
  }

  renderFooter() {
    this.root.createDiv({
      cls: 'hd-foot',
      text: '✦ Agentic dashboard · quick capture, tasks & calendar',
    });
  }

  /* ---------- small utilities ---------- */

  resourcePath(vaultPath) {
    return this.app.vault.adapter.getResourcePath(vaultPath);
  }

  tickClock() {
    if (!this.root || !this.root.isConnected) return;
    const clockEl = this.root.querySelector('#hdClock');
    if (clockEl) {
      const n = new Date();
      const raw = `${pad2(n.getHours())}${pad2(n.getMinutes())}${pad2(n.getSeconds())}`;
      clockEl.textContent = this.plugin.formatTimeDisplay(raw, { seconds: true });
    }
    const dateEl = this.root.querySelector('#hdDate');
    if (dateEl) this.writeDateLine(dateEl, ymd(new Date()));
  }

  async openPath(vaultPath) {
    const f = this.app.vault.getAbstractFileByPath(vaultPath);
    if (f instanceof TFile) {
      await this.app.workspace.getLeaf('tab').openFile(f);
    }
  }

  async openDaily(dateStr) {
    const target = dateStr || ymd(new Date());
    await this.plugin.openOrCreateDaily(target);
  }
}

/* ════════════════════════════════════════════════════════════════
   ✦ At-a-glance reveal modal
   ════════════════════════════════════════════════════════════════ */

const HD_MODAL_LIST_CAP = 100;

class HdListModal extends Modal {
  constructor(app, title, rows) {
    super(app);
    this.modalTitle = title;
    this.rows = rows || [];
  }

  onOpen() {
    this.titleEl.setText(this.modalTitle);
    this.modalEl.addClass('hd-modal');
    const list = this.contentEl.createDiv({ cls: 'hd-list hd-modal-list' });
    if (!this.rows.length) {
      list.createDiv({ cls: 'hd-empty-ok', text: 'Nothing here ✓' });
      return;
    }
    let shown = 0;
    for (const r of this.rows) {
      if (shown >= HD_MODAL_LIST_CAP) {
        list.createDiv({ cls: 'hd-empty', text: `+ ${this.rows.length - shown} more` });
        break;
      }
      shown++;
      const item = list.createDiv({ cls: 'hd-item' });
      item.createSpan({ cls: 'hd-when', text: r.when || '' });
      const open = item.createSpan({ cls: 'hd-open', text: r.title });
      open.addEventListener('click', () => {
        this.close();
        this.openRow(r);
      });
    }
  }

  async openRow(r) {
    const f = this.app.vault.getAbstractFileByPath(r.path);
    if (f instanceof TFile) {
      await this.app.workspace.getLeaf('tab').openFile(f);
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

/* ════════════════════════════════════════════════════════════════
   ✦ New meeting form modal
   ════════════════════════════════════════════════════════════════ */

class HdMeetingModal extends Modal {
  constructor(app, plugin, opts) {
    super(app);
    this.plugin = plugin;
    this.opts = opts || {};
    this.editingPath = '';
  }

  onOpen() {
    this.titleEl.setText('Meeting');
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const modeRow = form.createDiv({ cls: 'hd-form-row' });
    modeRow.createEl('label', { text: 'Meeting mode' });
    const mode = modeRow.createEl('select', { cls: 'hd-input dropdown' });
    mode.createEl('option', { value: 'new', text: 'New meeting' });
    mode.createEl('option', { value: 'old', text: 'Old meeting' });

    const pickRow = form.createDiv({ cls: 'hd-form-row' });
    pickRow.style.display = 'none';
    pickRow.createEl('label', { text: 'Select existing meeting' });
    const pick = pickRow.createEl('select', { cls: 'hd-input dropdown' });

    const nameRow = form.createDiv({ cls: 'hd-form-row' });
    nameRow.createEl('label', { text: 'Meeting name' });
    const name = nameRow.createEl('input', {
      cls: 'hd-input',
      attr: { type: 'text', placeholder: 'Design review' },
    });

    const dtRow = form.createDiv({ cls: 'hd-form-row hd-form-inline' });
    const dwrap = dtRow.createDiv();
    dwrap.createEl('label', { text: 'Date' });
    const date = dwrap.createEl('input', {
      cls: 'hd-input',
      attr: { type: 'date', value: ymd(new Date()) },
    });
    const twrap = dtRow.createDiv();
    twrap.createEl('label', { text: 'Time' });
    const now = new Date();
    const time = twrap.createEl('input', {
      cls: 'hd-input',
      attr: { type: 'time', value: `${pad2(now.getHours())}:${pad2(now.getMinutes())}` },
    });

    const area = (label, placeholder, rows) => {
      const row = form.createDiv({ cls: 'hd-form-row' });
      row.createEl('label', { text: label });
      const input = row.createEl('textarea', {
        cls: 'hd-input hd-textarea',
        attr: { rows, placeholder },
      });
      return { row, input };
    };
    const agenda = area('Agenda', 'What we\u2019ll discuss (one point per line)\u2026', 3).input;
    const notesArea = area('Notes', 'Live notes during the meeting\u2026', 3);
    const decisionsArea = area('Decisions', 'What was decided\u2026', 2);
    const actionsArea = area('Action items', 'One task per line \u2014 saved as checkboxes\u2026', 2);
    const notes = notesArea.input, notesRow = notesArea.row;
    const decisions = decisionsArea.input, decisionsRow = decisionsArea.row;
    const actions = actionsArea.input, actionsRow = actionsArea.row;

    // To Do attach picker (inventory) - useful for new meeting planning
    const todoPick = this.plugin.createMultiNotePicker(form, {
      label: 'To Do (attach from inventory)',
      folderKey: 'todosFolder',
      defaultFolder: 'To Do',
      placeholder: 'Add existing To Do\u2026',
    });
    const todoHelp = todoPick.row.createDiv({ cls: 'setting-item-description' });
    todoHelp.setText('What we\u2019ll do during/for this meeting. Select existing To Do notes from To Do folder.');
    const todoNewBtn = todoPick.row.createEl('button', { text: 'New To Do', attr: { type: 'button' } });
    todoNewBtn.style.marginTop = '6px';
    todoNewBtn.addEventListener('click', () => this.plugin.openTodoModal({
      attachToPath: this.editingPath || '',
      onCreated: (file) => {
        if (file?.path) todoPick.setValues([...todoPick.getValues(), file.path]);
      },
    }));

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const save = btnRow.createEl('button', { cls: 'mod-cta', text: 'Create meeting' });
    cancel.addEventListener('click', () => this.close());

    const readSectionItems = (raw, heading) => {
      const lines = raw.split(/\r?\n/);
      const wanted = heading.toLowerCase();
      const levelOf = (l) => { const m = /^(#{1,6})\s+/.exec(l); return m ? m[1].length : 0; };
      const start = lines.findIndex((l) => levelOf(l) && l.replace(/^#+\s*/, '').trim().toLowerCase() === wanted);
      if (start === -1) return [];
      const level = levelOf(lines[start]);
      let end = lines.length;
      for (let i = start + 1; i < lines.length; i++) { const lv = levelOf(lines[i]); if (lv && lv <= level) { end = i; break; } }
      return lines.slice(start + 1, end).map((l) => l.trim()).filter(Boolean);
    };
    const stripAction = (l) => l.replace(/^- \[[ xX]\]\s*/, '').replace(/\s*[📅🛫⏳➕✅🔁⏫🔼🔽🔺⏬🆔⛔🏁].*$/u, '').trim();
    const stripBullet = (l) => l.replace(/^[-*]\s+/, '').trim();

    const clearForm = () => {
      this.editingPath = '';
      name.value = '';
      date.value = ymd(new Date());
      const n = new Date();
      time.value = `${pad2(n.getHours())}:${pad2(n.getMinutes())}`;
      agenda.value = ''; notes.value = ''; decisions.value = ''; actions.value = '';
      todoPick.clear();
      save.textContent = 'Create meeting';
      this.titleEl.setText('New meeting');
    };

    const loadMeeting = async (path) => {
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile)) return;
      const raw = await this.app.vault.read(f);
      this.editingPath = f.path;
      const fmDate = this.plugin.fmValue(raw, 'date') || ymd(new Date());
      const fmTime = this.plugin.fmValue(raw, 'time') || '0000';
      const heading = (raw.match(/^#\s+(.+)$/m) || [])[1] || f.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{4}\s+-\s+/, '');
      name.value = heading.trim();
      date.value = /^\d{4}-\d{2}-\d{2}$/.test(fmDate) ? fmDate : ymd(new Date());
      time.value = /^\d{4}$/.test(fmTime) ? `${fmTime.slice(0, 2)}:${fmTime.slice(2)}` : '00:00';
      agenda.value = readSectionItems(raw, 'Agenda').map(stripBullet).filter((x) => x && x !== '-').join('\n');
      notes.value = readSectionItems(raw, 'Notes').map(stripBullet).filter((x) => x && x !== '-').join('\n');
      decisions.value = readSectionItems(raw, 'Decisions').map(stripBullet).filter((x) => x && x !== '-').join('\n');
      actions.value = readSectionItems(raw, 'Action items').map(stripAction).filter(Boolean).join('\n');
      save.textContent = 'Update meeting';
      this.titleEl.setText('Edit meeting');
    };

    const refreshPicker = async (selectPath) => {
      pick.empty();
      pick.createEl('option', { value: '', text: 'Select a meeting…' });
      const folder = String(this.plugin.settings.meetingsFolder || 'Meetings').trim().replace(/^\/+|\/+$/g, '') || 'Meetings';
      const files = this.plugin.markdownFilesIn(folder)
        .sort((a, b) => b.stat.mtime - a.stat.mtime);
      for (const f of files) {
        const opt = pick.createEl('option', { value: f.path, text: f.basename });
        if (selectPath && f.path === selectPath) opt.selected = true;
      }
      if (!files.length) {
        const opt = pick.createEl('option', { value: '', text: 'No meetings found in folder' });
        opt.disabled = true;
      }
    };

    const syncMeetingModeUI = () => {
      const old = mode.value === 'old';
      pickRow.style.display = old ? '' : 'none';
      notesRow.style.display = old ? '' : 'none';
      decisionsRow.style.display = old ? '' : 'none';
      actionsRow.style.display = old ? '' : 'none';
      todoPick.row.style.display = '';
      todoHelp.setText(old
        ? 'Attach existing To Do inventory notes to this meeting.'
        : 'What we’ll do during/for this meeting. Select existing To Do notes from To Do folder.');
    };
    mode.addEventListener('change', async () => {
      const old = mode.value === 'old';
      syncMeetingModeUI();
      if (old) {
        await refreshPicker(this.editingPath);
        if (pick.value) await loadMeeting(pick.value);
        else { clearForm(); syncMeetingModeUI(); this.titleEl.setText('Old meeting'); save.textContent = 'Select a meeting'; }
      } else {
        clearForm();
        syncMeetingModeUI();
      }
    });

    pick.addEventListener('change', async () => {
      const p = pick.value;
      if (!p) { clearForm(); mode.value = 'old'; pickRow.style.display = ''; this.titleEl.setText('Old meeting'); save.textContent = 'Select a meeting'; return; }
      await loadMeeting(p);
    });

    save.addEventListener('click', async () => {
      const title = name.value.trim();
      if (!title) { name.focus(); return; }
      if (mode.value === 'old' && !this.editingPath) { new Notice('Select an existing meeting first'); return; }
      try {
        const attachedTodos = todoPick.getValues();
        if (mode.value === 'old' && this.editingPath) {
          await this.plugin.updateMeeting({
            path: this.editingPath,
            'new-title': title,
            date: date.value,
            time: time.value,
            agenda: agenda.value,
            notes: notes.value,
            decisions: decisions.value,
            actions: actions.value,
            mode: 'replace',
          });
          for (const tp of attachedTodos) {
            const tf = this.app.vault.getAbstractFileByPath(tp);
            if (tf instanceof TFile) await this.plugin.attachTodoToNote(tf, this.editingPath);
          }
          new Notice('Meeting updated ✓');
        } else {
          const file = await this.plugin.createMeeting(title, time.value, {
            date: date.value,
            agenda: agenda.value,
            notes: '',
            decisions: '',
            actions: '',
          });
          for (const tp of attachedTodos) {
            const tf = this.app.vault.getAbstractFileByPath(tp);
            if (tf instanceof TFile) await this.plugin.attachTodoToNote(tf, file.path);
          }
          new Notice('Meeting created ✓');
        }
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) {
        console.error('[agentic-dashboard] meeting save failed', e);
        new Notice('Agentic dashboard: could not save meeting');
      }
    });
    name.addEventListener('keydown', (evt) => {
      if (evt.key === 'Enter') { evt.preventDefault(); save.click(); }
    });

    const initialPath = this.opts.path || '';
    if (initialPath) {
      mode.value = 'old';
      syncMeetingModeUI();
      refreshPicker(initialPath).then(() => loadMeeting(initialPath)).catch((e) => {
        console.error('[agentic-dashboard] meeting load failed', e);
        new Notice('Agentic dashboard: could not load meeting');
      });
    } else {
      syncMeetingModeUI();
      name.focus();
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

/* ════════════════════════════════════════════════════════════════
   ✦ Rich task form modal
   ════════════════════════════════════════════════════════════════ */

class HdTaskModal extends Modal {
  constructor(app, plugin, opts) {
    super(app);
    this.plugin = plugin;
    this.opts = opts || {};
    this.editingTask = null; // { path, line, index }
  }

  onOpen() {
    this.titleEl.setText('Task');
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const modeRow = form.createDiv({ cls: 'hd-form-row' });
    modeRow.createEl('label', { text: 'Task mode' });
    const mode = modeRow.createEl('select', { cls: 'hd-input dropdown' });
    mode.createEl('option', { value: 'new', text: 'New task' });
    mode.createEl('option', { value: 'old', text: 'Old task' });

    const pickRow = form.createDiv({ cls: 'hd-form-row' });
    pickRow.style.display = 'none';
    pickRow.createEl('label', { text: 'Select existing task' });
    const pick = pickRow.createEl('select', { cls: 'hd-input dropdown' });

    const nameRow = form.createDiv({ cls: 'hd-form-row' });
    nameRow.createEl('label', { text: 'Task' });
    const name = nameRow.createEl('input', {
      cls: 'hd-input',
      attr: { type: 'text', placeholder: 'Dentist appointment' },
    });

    const dtRow = form.createDiv({ cls: 'hd-form-row hd-form-inline' });
    const dwrap = dtRow.createDiv();
    dwrap.createEl('label', { text: 'Date' });
    const date = dwrap.createEl('input', {
      cls: 'hd-input',
      attr: { type: 'date', value: ymd(new Date()) },
    });
    const pwrap = dtRow.createDiv();
    pwrap.createEl('label', { text: 'Priority' });
    const priority = pwrap.createEl('select', { cls: 'hd-input' });
    for (const [val, label] of [['', 'None'], ['high', 'High ⏫'], ['medium', 'Medium 🔼'], ['low', 'Low 🔽']]) {
      priority.createEl('option', { value: val, text: label });
    }

    const recRow = form.createDiv({ cls: 'hd-form-row' });
    recRow.createEl('label', { text: 'Repeat' });
    const repeatSel = recRow.createEl('select', { cls: 'hd-input dropdown' });
    [
      ['none', 'None'],
      ['every day', 'Every day'],
      ['every week', 'Every week'],
      ['every month', 'Every month'],
      ['every year', 'Every year'],
      ['every weekday', 'Every weekday'],
      ['interval', 'Custom interval...'],
      ['weekdays', 'Specific weekdays...'],
    ].forEach(([v, t]) => repeatSel.createEl('option', { value: v, text: t }));

    const recDetail = form.createDiv({ cls: 'hd-form-row' });
    recDetail.style.display = 'none';
    const intervalWrap = recDetail.createDiv({ cls: 'hd-inline-fields' });
    intervalWrap.style.display = 'none';
    intervalWrap.style.gap = '8px';
    intervalWrap.style.alignItems = 'center';
    const recN = intervalWrap.createEl('input', { cls: 'hd-input', attr: { type: 'number', min: '1', value: '1', style: 'width:90px' } });
    const recUnit = intervalWrap.createEl('select', { cls: 'hd-input dropdown' });
    [['days', 'days'], ['weeks', 'weeks'], ['months', 'months'], ['years', 'years']].forEach(([v, t]) => recUnit.createEl('option', { value: v, text: t }));

    const weekdaysWrap = recDetail.createDiv();
    weekdaysWrap.style.display = 'none';
    weekdaysWrap.style.display = 'flex';
    weekdaysWrap.style.flexWrap = 'wrap';
    weekdaysWrap.style.gap = '8px 12px';
    const weekdayChecks = [];
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].forEach((day) => {
      const lbl = weekdaysWrap.createEl('label', { cls: 'hd-check-label' });
      lbl.style.display = 'inline-flex';
      lbl.style.gap = '4px';
      lbl.style.alignItems = 'center';
      const cb = lbl.createEl('input', { attr: { type: 'checkbox' } });
      cb.dataset.day = day;
      lbl.createSpan({ text: day.slice(0, 3) });
      weekdayChecks.push(cb);
    });

    const whenDoneWrap = form.createDiv({ cls: 'hd-form-row' });
    whenDoneWrap.style.display = 'none';
    const whenDoneLbl = whenDoneWrap.createEl('label', { cls: 'hd-check-label' });
    whenDoneLbl.style.display = 'inline-flex';
    whenDoneLbl.style.gap = '8px';
    whenDoneLbl.style.alignItems = 'center';
    const whenDone = whenDoneLbl.createEl('input', { attr: { type: 'checkbox' } });
    whenDoneLbl.createSpan({ text: 'When done (next occurrence from completion date)' });

    const syncRepeatUI = () => {
      const v = repeatSel.value;
      const showInterval = v === 'interval';
      const showWeekdays = v === 'weekdays';
      const showAny = v !== 'none' && v !== '__custom_raw__';
      recDetail.style.display = (showInterval || showWeekdays) ? '' : 'none';
      intervalWrap.style.display = showInterval ? 'flex' : 'none';
      weekdaysWrap.style.display = showWeekdays ? 'flex' : 'none';
      whenDoneWrap.style.display = showAny ? '' : 'none';
    };
    repeatSel.addEventListener('change', syncRepeatUI);

    const getRepeatRule = () => {
      const v = repeatSel.value;
      if (v === 'none') return '';
      if (v === '__custom_raw__') {
        const opt = Array.from(repeatSel.options).find((o) => o.value === '__custom_raw__');
        return String((opt && opt.dataset.rawRule) || '').trim();
      }
      let rule = '';
      if (v === 'interval') {
        const n = Math.max(1, parseInt(recN.value, 10) || 1);
        const unit = recUnit.value || 'days';
        rule = n === 1 ? `every ${unit.replace(/s$/, '')}` : `every ${n} ${unit}`;
      } else if (v === 'weekdays') {
        const days = weekdayChecks.filter((cb) => cb.checked).map((cb) => cb.dataset.day);
        if (!days.length) return '';
        rule = `every week on ${days.join(', ')}`;
      } else {
        rule = v;
      }
      if (whenDone.checked) rule += ' when done';
      return rule;
    };

    const setRepeatRule = (ruleStr) => {
      const raw = String(ruleStr || '').trim();
      whenDone.checked = false;
      weekdayChecks.forEach((cb) => { cb.checked = false; });
      recN.value = '1';
      recUnit.value = 'days';
      repeatSel.value = 'none';
      if (!raw) { syncRepeatUI(); return; }
      const rec = parseRecurrence(`🔁 ${raw}`);
      if (!rec) {
        let opt = Array.from(repeatSel.options).find((o) => o.value === '__custom_raw__');
        if (!opt) { opt = repeatSel.createEl('option', { value: '__custom_raw__', text: 'Custom rule (preserved)' }); }
        opt.dataset.rawRule = raw;
        opt.text = `Custom: ${raw}`;
        repeatSel.value = '__custom_raw__';
        syncRepeatUI();
        return;
      }
      whenDone.checked = !!rec.whenDone;
      if (rec.kind === 'weekdays') {
        const days = rec.weekdays || [];
        const isWeekday = days.length === 5 && [1,2,3,4,5].every((d) => days.includes(d));
        const namedDays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        if (isWeekday) {
          repeatSel.value = 'every weekday';
        } else {
          repeatSel.value = 'weekdays';
          weekdayChecks.forEach((cb) => { cb.checked = days.includes(namedDays.indexOf(cb.dataset.day)); });
        }
      } else if (rec.kind === 'interval') {
        const n = rec.n || 1;
        const unit = rec.unit;
        if (n === 1 && ['day','week','month','year'].includes(unit)) {
          repeatSel.value = `every ${unit}`;
        } else {
          repeatSel.value = 'interval';
          recN.value = String(n);
          recUnit.value = `${unit}s`.replace(/ss$/, 's');
        }
      } else {
        repeatSel.value = 'none';
      }
      syncRepeatUI();
    };
    syncRepeatUI();

    // To Do attach picker (inventory)
    const todoPick = this.plugin.createMultiNotePicker(form, {
      label: 'To Do (attach from inventory)',
      folderKey: 'todosFolder',
      defaultFolder: 'To Do',
      placeholder: 'Add existing To Do…',
    });
    const todoHelp = todoPick.row.createDiv({ cls: 'setting-item-description' });
    todoHelp.setText('What we’ll do for this task. Select existing To Do notes from To Do folder.');
    const todoNewBtn = todoPick.row.createEl('button', { text: 'New To Do', attr: { type: 'button' } });
    todoNewBtn.style.marginTop = '6px';
    todoNewBtn.addEventListener('click', () => this.plugin.openTodoModal({
      attachToPath: this.editingTask?.path || '',
      onCreated: (file) => {
        if (file?.path) todoPick.setValues([...todoPick.getValues(), file.path]);
      },
    }));

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const save = btnRow.createEl('button', { cls: 'mod-cta', text: 'Create task' });
    cancel.addEventListener('click', () => this.close());

    const clearForm = () => {
      this.editingTask = null;
      name.value = '';
      date.value = ymd(new Date());
      priority.value = '';
      setRepeatRule('');
      todoPick.clear();
      save.textContent = 'Create task';
      this.titleEl.setText('New task');
    };

    const loadTask = (task) => {
      this.editingTask = { path: task.path, line: task.line, index: task.index };
      const parts = splitTaskBody(task.body || '');
      name.value = parts.text || cleanTaskText(task.line);
      date.value = parts.due || ymd(new Date());
      priority.value = parts.priority || '';
      setRepeatRule(parts.recurrence || '');
      save.textContent = 'Update task';
      this.titleEl.setText('Edit task');
    };

    const scanOpenTasks = async () => {
      const tasksFolder = String(this.plugin.settings.tasksFolder || 'Tasks').trim().replace(/^\/+|\/+$/g, '');
      const files = this.plugin.markdownFilesIn(tasksFolder);
      const tasks = [];
      for (const f of files) {
        let text;
        try { text = await this.app.vault.cachedRead(f); } catch (e) { continue; }
        const lines = text.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const m = TASK_LINE_RE.exec(lines[i]);
          if (!m || m[2] !== ' ') continue;
          const body = m[3];
          const due = dueDateOf(body) || '';
          const label = `${cleanTaskText(body)}${due ? ` 📅 ${due}` : ''} — ${f.basename}`;
          tasks.push({ path: f.path, index: i, line: lines[i], body, due, label });
        }
      }
      tasks.sort((a, b) => (a.due || '9999-99-99').localeCompare(b.due || '9999-99-99') || a.label.localeCompare(b.label));
      return tasks;
    };

    let taskCache = [];
    const refreshPicker = async (selectKey) => {
      pick.empty();
      pick.createEl('option', { value: '', text: 'Select a task…' });
      taskCache = await scanOpenTasks();
      for (let i = 0; i < taskCache.length; i++) {
        const t = taskCache[i];
        const key = `${t.path}::${t.index}`;
        const opt = pick.createEl('option', { value: String(i), text: t.label });
        if (selectKey && key === selectKey) opt.selected = true;
      }
      if (!taskCache.length) {
        const opt = pick.createEl('option', { value: '', text: 'No open tasks found' });
        opt.disabled = true;
      }
    };

    mode.addEventListener('change', async () => {
      const old = mode.value === 'old';
      pickRow.style.display = old ? '' : 'none';
      if (old) {
        await refreshPicker(this.editingTask ? `${this.editingTask.path}::${this.editingTask.index}` : '');
        if (pick.value !== '' && taskCache[Number(pick.value)]) loadTask(taskCache[Number(pick.value)]);
        else { clearForm(); this.titleEl.setText('Old task'); save.textContent = 'Select a task'; }
      } else {
        clearForm();
      }
    });

    pick.addEventListener('change', () => {
      const v = pick.value;
      if (v === '' || !taskCache[Number(v)]) { clearForm(); mode.value = 'old'; pickRow.style.display = ''; this.titleEl.setText('Old task'); save.textContent = 'Select a task'; return; }
      loadTask(taskCache[Number(v)]);
    });

    save.addEventListener('click', async () => {
      const text = name.value.trim();
      if (!text) { name.focus(); return; }
      if (mode.value === 'old' && !this.editingTask) { new Notice('Select an existing task first'); return; }
      if (repeatSel.value === 'weekdays' && !weekdayChecks.some((cb) => cb.checked)) { new Notice('Select at least one weekday'); return; }
      try {
        let targetPath = this.editingTask?.path || '';
        if (mode.value === 'old' && this.editingTask) {
          await this.plugin.updateTaskTarget({
            path: this.editingTask.path,
            line: this.editingTask.line,
            'new-text': text,
            due: date.value || 'none',
            priority: priority.value || 'none',
            recurrence: getRepeatRule() || 'none',
          });
          targetPath = this.editingTask.path;
          new Notice('Task updated ✓');
        } else {
          const file = await this.plugin.createTaskNote(text, date.value, {
            priority: priority.value,
            recurrence: getRepeatRule(),
          });
          targetPath = file?.path || '';
          new Notice('Task created ✓');
        }
        const attachedTodos = todoPick.getValues();
        if (targetPath && attachedTodos.length) {
          for (const p of attachedTodos) {
            const tf = this.app.vault.getAbstractFileByPath(p);
            if (tf instanceof TFile) await this.plugin.attachTodoToNote(tf, targetPath);
          }
        }
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) {
        console.error('[agentic-dashboard] task save failed', e);
        new Notice('Agentic dashboard: could not save task');
      }
    });
    name.addEventListener('keydown', (evt) => {
      if (evt.key === 'Enter') { evt.preventDefault(); save.click(); }
    });

    const initial = this.opts.task || null;
    if (initial && initial.path) {
      mode.value = 'old';
      pickRow.style.display = '';
      refreshPicker(`${initial.path}::${initial.index}`).then(() => {
        const key = `${initial.path}::${initial.index}`;
        const idx = taskCache.findIndex((t) => `${t.path}::${t.index}` === key);
        if (idx >= 0) { pick.value = String(idx); loadTask(taskCache[idx]); }
        else if (initial.line) loadTask({ path: initial.path, index: initial.index || 0, line: initial.line, body: (TASK_LINE_RE.exec(initial.line) || [])[3] || '' });
      }).catch((e) => { console.error('[agentic-dashboard] task load failed', e); new Notice('Agentic dashboard: could not load task'); });
    } else {
      name.focus();
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

/* ════════════════════════════════════════════════════════════════
   ✦ Rich capture form modal (reflection / to-watch / book)
   ════════════════════════════════════════════════════════════════ */

class HdCaptureModal extends Modal {
  constructor(app, plugin, slug, opts = {}) {
    super(app);
    this.plugin = plugin;
    this.slug = slug;
    this.opts = opts || {};
    this.editingPath = String(opts.path || '').trim();
  }

  onOpen() {
    const type = CAPTURE_TYPES.find((x) => x.slug === this.slug) || { label: 'Capture' };
    const info = getTypeInfo(this.slug);
    this.titleEl.setText(`New ${type.label}`);
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const modeRow = form.createDiv({ cls: 'hd-form-row' });
    modeRow.createEl('label', { text: 'Mode' });
    const mode = modeRow.createEl('select', { cls: 'hd-input dropdown' });
    mode.createEl('option', { value: 'new', text: `New ${type.label.toLowerCase()}` });
    mode.createEl('option', { value: 'edit', text: `Edit existing ${type.label.toLowerCase()}` });

    const pickRow = form.createDiv({ cls: 'hd-form-row' });
    pickRow.style.display = 'none';
    pickRow.createEl('label', { text: `Existing ${type.label.toLowerCase()}` });
    const pick = pickRow.createEl('select', { cls: 'hd-input dropdown' });

    const targetFolder = String(this.plugin.settings[info.folderKey] || info.defaultFolder || 'Inbox').trim().replace(/^\/+|\/+$/g, '') || info.defaultFolder || 'Inbox';

    const titleRow = form.createDiv({ cls: 'hd-form-row' });
    titleRow.createEl('label', { text: 'Title' });
    const title = titleRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: type.label } });

    const { subPick, refreshSubfolders } = this.plugin.buildSubfolderControls(form, targetFolder, { rootLabel: `(${targetFolder} root)` });

    const fields = RICH_CAPTURE_FIELDS[this.slug] || [];
    const controls = {};
    for (const f of fields) {
      const row = form.createDiv({ cls: 'hd-form-row' });
      row.createEl('label', { text: f.label });
      if (f.kind === 'select') {
        const sel = row.createEl('select', { cls: 'hd-input dropdown' });
        for (const opt of f.options) sel.createEl('option', { value: opt, text: opt });
        controls[f.key] = sel;
      } else if ((f.rows || 0) <= 1) {
        controls[f.key] = row.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: f.placeholder || '' } });
      } else {
        controls[f.key] = row.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: f.rows, placeholder: f.placeholder || '' } });
      }
    }

    // Vault file attachments (Book / Movie) — link only, any file type, no copying.
    const allowFiles = this.slug === 'book' || this.slug === 'movie';
    let attachUI = null;
    if (allowFiles) {
      const row = form.createDiv({ cls: 'hd-form-row' });
      row.createEl('label', { text: 'Files' });
      const wrap = row.createDiv({ cls: 'hd-attach' });
      const top = wrap.createDiv({ cls: 'hd-attach-top' });
      const chips = top.createDiv({ cls: 'hd-chip-list' });
      const add = top.createEl('button', { cls: 'hd-attach-add', text: '+', attr: { type: 'button', 'aria-label': 'Add a file from the vault' } });
      const panel = wrap.createDiv({ cls: 'hd-file-pick' });
      panel.hide();
      const search = panel.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'Search files…' } });
      const list = panel.createDiv({ cls: 'hd-file-list' });
      const linked = new Set();
      const folderName = () => String(this.plugin.settings.resourcesFolder || 'Attachments').trim().replace(/^\/+|\/+$/g, '');
      const renderChips = () => {
        chips.empty();
        if (!linked.size) { chips.createSpan({ cls: 'hd-muted', text: 'No files linked.' }); return; }
        for (const p of linked) {
          const chip = chips.createSpan({ cls: 'hd-chip' });
          chip.setAttribute('title', p);
          chip.createSpan({ text: p.split('/').pop() });
          const rm = chip.createEl('button', { cls: 'hd-chip-x', text: '×', attr: { type: 'button', 'aria-label': 'Remove' } });
          rm.addEventListener('click', (e) => { e.preventDefault(); linked.delete(p); renderChips(); });
        }
      };
      const renderList = (q = '') => {
        list.empty();
        const f = folderName();
        const files = this.plugin.filesInFolder(f).filter((x) => !q || x.path.toLowerCase().includes(q));
        if (!files.length) {
          list.createDiv({ cls: 'hd-file-empty', text: f ? `No files in ${f}` : 'Set a resources folder in settings' });
          return;
        }
        for (const file of files) {
          const rel = f && file.path.startsWith(f + '/') ? file.path.slice(f.length + 1) : file.path;
          const item = list.createDiv({ cls: 'hd-file-item' });
          item.createSpan({ cls: 'hd-file-name', text: file.basename });
          if (rel !== file.basename) item.createSpan({ cls: 'hd-file-dir', text: rel.split('/').slice(0, -1).join('/') });
          item.addEventListener('click', () => { linked.add(file.path); renderChips(); panel.hide(); search.value = ''; });
        }
      };
      add.addEventListener('click', (e) => {
        e.preventDefault();
        if (panel.isShown && panel.isShown()) { panel.hide(); return; }
        panel.show();
        search.value = '';
        renderList('');
        search.focus();
      });
      search.addEventListener('input', () => renderList(search.value.trim().toLowerCase()));
      attachUI = {
        clear: () => { linked.clear(); renderChips(); panel.hide(); },
        set: (links) => { linked.clear(); for (const l of links || []) linked.add(l); renderChips(); },
        get: () => [...linked],
      };
      renderChips();
    }
    const attachLinkText = () => (attachUI ? attachUI.get().map((p) => `[[${p}]]`) : []);

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const save = btnRow.createEl('button', { cls: 'mod-cta' });

    const setNewMode = () => {
      this.editingPath = '';
      this.titleEl.setText(`New ${type.label}`);
      save.textContent = `Save to ${targetFolder}`;
      title.value = '';
      refreshSubfolders('');
      for (const f of fields) {
        const el = controls[f.key]; if (!el) continue;
        if (f.kind === 'select') el.value = f.options[0] || '';
        else el.value = '';
      }
      if (attachUI) attachUI.clear();
    };
    const readSection = (raw, heading) => {
      const lines = String(raw || '').split(/\r?\n/);
      const wanted = heading.toLowerCase();
      let i = lines.findIndex((l) => /^#{1,6}\s+/.test(l) && l.replace(/^#+\s*/, '').trim().toLowerCase() === wanted);
      if (i === -1) return '';
      const level = (lines[i].match(/^(#+)/) || ['', '##'])[1].length;
      const out = [];
      for (i++; i < lines.length; i++) {
        const m = /^(#+)\s+/.exec(lines[i]);
        if (m && m[1].length <= level) break;
        out.push(lines[i]);
      }
      return out.join('\n').trim().replace(/^-\s*$/gm, '').trim();
    };
    const loadFile = async (path) => {
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile)) return;
      const raw = await this.app.vault.read(f);
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter || {};
      if (attachUI) attachUI.set(this.plugin.readAttachmentLinks(raw));
      const heading = (raw.split(/\r?\n/).find((l) => /^#\s+/.test(l)) || '').replace(/^#\s+/, '').trim();
      title.value = heading || f.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{6}\s+-\s+/, '');
      for (const field of fields) {
        const el = controls[field.key]; if (!el) continue;
        if (field.key === 'status') el.value = String(fm.status || field.options[0] || '');
        else if (field.key === 'author') el.value = String(fm.author || '');
        else if (field.key === 'source') el.value = String(fm.source || fm.source_url || fm.url || '') || readSection(raw, 'Source') || readSection(raw, 'Source / where');
        else if (field.key === 'context') el.value = readSection(raw, 'Context');
        else if (field.key === 'takeaway') el.value = readSection(raw, 'Takeaway');
        else if (field.key === 'body' || field.key === 'notes') el.value = readSection(raw, 'Notes') || readSection(raw, 'Summary');
        else el.value = String(fm[field.key] || '');
      }
      this.editingPath = f.path;
      const parent = (f.parent?.path || targetFolder).replace(/\\/g,'/');
      const rel = parent === targetFolder ? '' : (parent.startsWith(targetFolder + '/') ? parent.slice(targetFolder.length + 1) : '');
      refreshSubfolders(rel);
      this.titleEl.setText(`Edit ${type.label}`);
      save.textContent = `Update ${type.label}`;
    };
    const refreshPicker = async () => {
      pick.empty();
      pick.createEl('option', { value: '', text: `Select ${type.label.toLowerCase()}…` });
      const folder = targetFolder;
      const files = this.plugin.markdownFilesIn(folder)
        .filter((f) => {
          const fm = this.app.metadataCache.getFileCache(f)?.frontmatter || {};
          const t = slugify(String(fm.type || fm.tag || ''));
          return !t || t === slugify(this.slug) || (['movie','to-watch'].includes(t) && ['movie','to-watch'].includes(slugify(this.slug)));
        })
        .sort((a, b) => b.stat.mtime - a.stat.mtime);
      for (const f of files.slice(0, 300)) pick.createEl('option', { value: f.path, text: f.basename });
      if (this.editingPath) pick.value = this.editingPath;
    };

    mode.addEventListener('change', async () => {
      const edit = mode.value === 'edit';
      pickRow.style.display = edit ? '' : 'none';
      if (edit) { await refreshPicker(); if (pick.value) await loadFile(pick.value); else { this.titleEl.setText(`Edit ${type.label}`); save.textContent = `Update ${type.label}`; } }
      else setNewMode();
    });
    pick.addEventListener('change', async () => { if (pick.value) await loadFile(pick.value); });

    cancel.addEventListener('click', () => this.close());
    save.addEventListener('click', async () => {
      const value = title.value.trim();
      if (!value) { title.focus(); return; }
      try {
        const values = {};
        for (const f of fields) {
          const el = controls[f.key];
          values[f.key] = el ? String(el.value || '').trim() : '';
        }
        if (mode.value === 'edit') {
          if (!this.editingPath) { new Notice(`Select a ${type.label.toLowerCase()} to edit`); return; }
          let f = this.app.vault.getAbstractFileByPath(this.editingPath);
          if (!(f instanceof TFile)) throw new Error('File not found');
          const destFolder = subPick.value ? `${targetFolder}/${String(subPick.value).replace(/^\/+|\/+$/g,'')}` : targetFolder;
          if ((f.parent?.path || '') !== destFolder) {
            f = await this.plugin.moveNoteToFolder(f, destFolder);
            this.editingPath = f.path;
          }
          await this.plugin.updateCapture({ path: this.editingPath, text: value, ...values }, this.slug);
          if (allowFiles) await this.plugin.setNoteAttachments(this.editingPath, attachLinkText());
          new Notice(`${type.label} updated ✓`);
        } else {
          const file = await this.plugin.captureToInbox(this.slug, value, { ...values, subfolder: String(subPick.value || '').trim() });
          if (allowFiles) await this.plugin.setNoteAttachments(file, attachLinkText());
          new Notice(`Saved ✓`);
        }
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) {
        console.error('[agentic-dashboard] capture save failed', e);
        new Notice(`Agentic dashboard: could not save ${type.label.toLowerCase()}`);
      }
    });
    title.addEventListener('keydown', (evt) => { if (evt.key === 'Enter') { evt.preventDefault(); save.click(); } });

    if (this.editingPath) { mode.value = 'edit'; pickRow.style.display = ''; refreshPicker().then(() => loadFile(this.editingPath)).catch(console.error); }
    else setNewMode();
    title.focus();
  }

  onClose() { this.contentEl.empty(); }
}

/* ════════════════════════════════════════════════════════════════
   ✦ Article / Tools modal (Phase 2)
   ════════════════════════════════════════════════════════════════ */

class HdArticleModal extends Modal {
  constructor(app, plugin, existingPath = null) {
    super(app);
    this.plugin = plugin;
    this.editingPath = existingPath;
  }

  onOpen() {
    this.titleEl.setText(this.editingPath ? 'Edit Article' : 'Article (Output)');
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const folder = String(this.plugin.settings.articlesFolder || 'Articles').trim().replace(/^\/+|\/+$/g, '') || 'Articles';
    const editRow = form.createDiv({ cls: 'hd-form-row' });
    editRow.createEl('label', { text: 'Edit existing article' });
    const editPick = editRow.createEl('select', { cls: 'hd-input dropdown' });
    editPick.createEl('option', { value: '', text: 'Create new article' });
    this.plugin.markdownFilesIn(folder).sort((a, b) => b.stat.mtime - a.stat.mtime)
      .forEach((f) => editPick.createEl('option', { value: f.path, text: f.basename }));
    if (this.editingPath) editPick.value = this.editingPath;

    const titleRow = form.createDiv({ cls: 'hd-form-row' });

    const { subPick, refreshSubfolders } = this.plugin.buildSubfolderControls(form, folder, { rootLabel: `(${folder} root)` });
    titleRow.createEl('label', { text: 'Title' });
    const title = titleRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'Article title…' } });

    const srcTypeRow = form.createDiv({ cls: 'hd-form-row' });
    srcTypeRow.createEl('label', { text: 'Source type' });
    const sourceType = srcTypeRow.createEl('select', { cls: 'hd-input dropdown' });
    ['web', 'youtube', 'bilibili', 'pdf', 'book', 'other'].forEach((s) => sourceType.createEl('option', { value: s, text: s }));

    const srcRow = form.createDiv({ cls: 'hd-form-row' });
    srcRow.createEl('label', { text: 'Source URL / Path' });
    const source = srcRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'https://... or file path' } });

    const toolPick = this.plugin.createMultiNotePicker(form, { label: 'Tool notes (required, at least one)', folderKey: 'toolsFolder', defaultFolder: 'Tools', placeholder: 'Add tool note…', required: true });

    const deviceRow = form.createDiv({ cls: 'hd-form-row' });
    deviceRow.createEl('label', { text: 'Device (required)' });
    const device = deviceRow.createEl('select', { cls: 'hd-input dropdown' });
    device.createEl('option', { value: '', text: 'Select device (required)' });
    ['desktop', 'mobile', 'iphone', 'ipad', 'server', 'other'].forEach((d) => device.createEl('option', { value: d, text: d }));

    const contentRow = form.createDiv({ cls: 'hd-form-row' });
    contentRow.createEl('label', { text: 'Content / Transcript' });
    const content = contentRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 5, placeholder: 'Captured content/transcript…' } });

    const sumRow = form.createDiv({ cls: 'hd-form-row' });
    sumRow.createEl('label', { text: 'Agent Summary' });
    const summary = sumRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 3, placeholder: 'Key summary…' } });

    const tagsRow = form.createDiv({ cls: 'hd-form-row' });
    tagsRow.createEl('label', { text: 'Context tags (comma separated)' });
    const tags = tagsRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'ai, video, research' } });

    const hint = form.createDiv({ cls: 'hd-form-hint' });
    hint.setText('Article = canonical output. Use Tool for execution workflow; Skill for how-to; Memory for proven successful runs.');

    const fmGet = (fm, k) => { const m = String(fm || '').match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let v = m[1].trim(); if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) try { v = JSON.parse(v); } catch { v = v.slice(1, -1); } return String(v || '').trim(); };
    const sec = (raw, h) => { const m = String(raw || '').match(new RegExp('^## ' + h + '\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))', 'm')); return m ? m[1].trim() : ''; };
    const loadArticle = async (path) => {
      this.editingPath = path || null;
      this.titleEl.setText(this.editingPath ? 'Edit Article' : 'Article (Output)');
      save.textContent = this.editingPath ? 'Update Article' : 'Save Article';
      if (!path) { title.value = ''; sourceType.value = 'web'; source.value = ''; toolPick.clear(); device.value = ''; content.value = ''; summary.value = ''; tags.value = ''; refreshSubfolders(''); return; }
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile)) return;
      const parent = (f.parent?.path || folder).replace(/\\/g,'/');
      refreshSubfolders(parent === folder ? '' : (parent.startsWith(folder + '/') ? parent.slice(folder.length + 1) : ''));
      const raw = await this.app.vault.read(f);
      const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || ['', ''])[1];
      const rawFm = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); return m ? m[1].trim() : ''; };
      title.value = f.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{6}\s+-\s+/, '');
      sourceType.value = fmGet(fm, 'source_type') || 'web';
      source.value = fmGet(fm, 'source');
      toolPick.setValues(rawFm('tool'));
      device.value = fmGet(fm, 'device') || '';
      content.value = sec(raw, 'Content / Transcript');
      summary.value = fmGet(fm, 'summary') || sec(raw, 'Agent Summary').replace(/^- Summary:\s*/m, '').split('\n')[0].trim();
      const tagsM = fm.match(/^context_tags:\s*\[(.*)\]\s*$/m);
      tags.value = tagsM ? tagsM[1].split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean).join(', ') : '';
    };
    editPick.addEventListener('change', () => loadArticle(editPick.value));

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const save = btnRow.createEl('button', { cls: 'mod-cta', text: this.editingPath ? 'Update Article' : 'Save Article' });
    cancel.addEventListener('click', () => this.close());
    save.addEventListener('click', async () => {
      const v = title.value.trim();
      const toolVals = toolPick.getValues();
      const deviceVal = device.value.trim();
      if (!v) { title.focus(); return; }
      if (!toolVals.length) { new Notice('Tool is required (select at least one Tool note)'); return; }
      if (!deviceVal) { new Notice('Device is required'); device.focus(); return; }
      try {
        if (this.editingPath) {
          let f = this.app.vault.getAbstractFileByPath(this.editingPath);
          if (!(f instanceof TFile)) throw new Error('Article file not found');
          const destFolder = subPick.value ? `${folder}/${String(subPick.value).replace(/^\/+|\/+$/g,'')}` : folder;
          if ((f.parent?.path || '') !== destFolder) {
            f = await this.plugin.moveNoteToFolder(f, destFolder);
            this.editingPath = f.path;
          }
          const raw = await this.app.vault.read(f);
          const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || ['', ''])[1];
          const iso = new Date().toISOString();
          const get = (k) => fmGet(fm, k);
          const contextTags = tags.value.split(',').map((s) => s.trim()).filter(Boolean);
          const next = [
            '---', 'type: article', `status: ${get('status') || 'captured'}`, `tool: ${serializeLinkValues(toolVals)}`, `device: ${JSON.stringify(deviceVal)}`, `source_type: ${sourceType.value}`,
            `created: ${get('created') || iso}`, `updated: ${iso}`, `date: ${get('date') || ymd(new Date())}`, `time: ${get('time') || ''}`,
            `source: ${JSON.stringify(source.value.trim())}`, `transcript_source: ${JSON.stringify(get('transcript_source'))}`, `summary: ${JSON.stringify(summary.value.trim())}`,
            `context_tags: [${contextTags.map((t) => JSON.stringify(String(t))).join(', ')}]`, 'tags: [article]', '---', '',
            `# ${v}`, '', '## Source', `- Source type: ${sourceType.value}`, `- URL/Path: ${source.value.trim()}`, `- Tool: ${formatLinkValues(toolVals)}`, `- Device: ${deviceVal}`, '',
            '## Instructions / Workflow', sec(raw, 'Instructions / Workflow'), '',
            '## Content / Transcript', content.value.trim(), '',
            '## Agent Summary', `- Summary: ${summary.value.trim()}`, `- Context tags: ${contextTags.join(', ')}`, '- Key points:', '', sec(raw, 'Agent Summary').split('\n').filter((l) => /^-\s+/.test(l) && !/^- Summary:|^- Context tags:|^- Key points:/.test(l)).join('\n'), ''
          ].join('\n').replace(/\n{3,}/g, '\n\n');
          await this.app.vault.modify(f, next);
          new Notice('Article updated \u2713');
        } else {
          await this.plugin.captureToInbox('article', v, {
            source_type: sourceType.value, source: source.value.trim(), tool: toolVals, device: deviceVal, content: content.value.trim(), summary: summary.value.trim(),
            context_tags: tags.value.split(',').map((s) => s.trim()).filter(Boolean),
            subfolder: String(subPick.value || '').trim(),
          });
          new Notice('Article saved \u2713');
        }
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) {
        console.error('[agentic-dashboard] article save failed', e);
        new Notice(`Agentic dashboard: ${e.message || 'could not save article'}`);
      }
    });
    if (this.editingPath) loadArticle(this.editingPath).catch(console.error);
    title.focus();
  }

  onClose() { this.contentEl.empty(); }
}

class HdToolModal extends Modal {
  constructor(app, plugin, existingPath = null) {
    super(app);
    this.plugin = plugin;
    this.editingPath = existingPath;
  }

  onOpen() {
    this.titleEl.setText(this.editingPath ? 'Edit Tool' : 'Tool (Execution)');
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const editRow = form.createDiv({ cls: 'hd-form-row' });
    editRow.createEl('label', { text: 'Edit existing tool' });
    const editPick = editRow.createEl('select', { cls: 'hd-input dropdown' });
    editPick.createEl('option', { value: '', text: 'Create new tool' });
    const tFolder = String(this.plugin.settings.toolsFolder || 'Tools').trim();
    this.plugin.markdownFilesIn(tFolder).sort((a,b)=>b.stat.mtime-a.stat.mtime).forEach((f) => editPick.createEl('option', { value: f.path, text: f.basename }));
    if (this.editingPath) editPick.value = this.editingPath;

    const titleRow = form.createDiv({ cls: 'hd-form-row' });
    titleRow.createEl('label', { text: 'Tool run / name' });
    const title = titleRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'e.g. YouTube transcript via ytdlp' } });

    const { subPick, refreshSubfolders } = this.plugin.buildSubfolderControls(form, tFolder, { rootLabel: `(${tFolder} root)` });

    const toolRow = form.createDiv({ cls: 'hd-form-row' });
    toolRow.createEl('label', { text: 'Tool / workflow' });
    const tool = toolRow.createEl('select', { cls: 'hd-input dropdown' });
    ['obsidian-web-clipper', 'transcript', 'ytdlp', 'pdf-converter', 'knap', 'browser', 'terminal', 'mcp', 'a2a', 'cli', 'uri', 'manual', 'other'].forEach((t) => tool.createEl('option', { value: t, text: t }));

    const deviceRow = form.createDiv({ cls: 'hd-form-row' });
    deviceRow.createEl('label', { text: 'Device / environment' });
    const device = deviceRow.createEl('select', { cls: 'hd-input dropdown' });
    ['desktop', 'mobile', 'iphone', 'ipad', 'server', 'other'].forEach((d) => device.createEl('option', { value: d, text: d }));

    const agentRow = form.createDiv({ cls: 'hd-form-row' });
    agentRow.createEl('label', { text: 'Agent (required)' });
    const agent = agentRow.createEl('select', { cls: 'hd-input dropdown' });
    agent.createEl('option', { value: '', text: 'Select agent (required)' });
    this.plugin.getChatParticipants().forEach((name) => agent.createEl('option', { value: name, text: name }));

    const promptPick = this.plugin.createMultiNotePicker(form, { label: 'Prompt note links (optional)', folderKey: 'promptsFolder', defaultFolder: 'Prompts', placeholder: 'Add prompt note…' });

    const instRow = form.createDiv({ cls: 'hd-form-row' });
    instRow.createEl('label', { text: 'Instructions / Workflow' });
    const instructions = instRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 4, placeholder: 'Device/agent-dependent steps…' } });

    const notesRow = form.createDiv({ cls: 'hd-form-row' });
    notesRow.createEl('label', { text: 'Notes / Output' });
    const notes = notesRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 3, placeholder: 'Execution notes…' } });

    const hint = form.createDiv({ cls: 'hd-form-hint' });
    hint.setText('Tool = execution mechanism (env/device/agent dependent). Link to Article output; guide by Skill; record proven runs in Memory.');

    let existingArticle = '';
    const loadTool = async (path) => {
      this.editingPath = path || null;
      this.titleEl.setText(this.editingPath ? 'Edit Tool' : 'Tool (Execution)');
      save.setText(this.editingPath ? 'Update Tool' : 'Save Tool');
      if (!path) { title.value=''; agent.value=''; promptPick.clear(); existingArticle=''; instructions.value=''; notes.value=''; refreshSubfolders(''); return; }
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile)) return;
      const parent = (f.parent?.path || tFolder).replace(/\\/g,'/');
      refreshSubfolders(parent === tFolder ? '' : (parent.startsWith(tFolder + '/') ? parent.slice(tFolder.length + 1) : ''));
      const raw = await this.app.vault.read(f);
      const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
      const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let v=m[1].trim(); if ((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'"))) { try { v = JSON.parse(v); } catch { v = v.slice(1,-1); } } return String(v ?? '').trim(); };
      const rawFm = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); return m ? m[1].trim() : ''; };
      const sec = (h) => { const m = raw.match(new RegExp('^## ' + h + '\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))', 'm')); return m ? m[1].trim() : ''; };
      title.value = f.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{6}\s+-\s+/, '');
      const ensureOpt = (sel, val) => { const vv = String(val || '').trim(); if (!vv) return; if (![...sel.options].some((o) => o.value === vv)) sel.createEl('option', { value: vv, text: vv }); sel.value = vv; };
      tool.value = get('tool') || 'other'; device.value = get('device') || 'desktop'; agent.value = ''; ensureOpt(agent, get('agent'));
      promptPick.setValues(rawFm('prompt')); existingArticle = get('article') || get('target_article') || '';
      instructions.value = sec('Instructions / Workflow'); notes.value = sec('Notes');
    };
    editPick.addEventListener('change', () => loadTool(editPick.value));

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const save = btnRow.createEl('button', { cls: 'mod-cta', text: this.editingPath ? 'Update Tool' : 'Save Tool' });
    save.addEventListener('click', async () => {
      const v = title.value.trim();
      const agentVal = agent.value.trim();
      const promptVals = promptPick.getValues();
      const articleVal = String(existingArticle || '').trim();
      if (!v) { title.focus(); return; }
      if (!agentVal) { new Notice('Agent name is required'); agent.focus(); return; }
      try {
        if (this.editingPath) {
          let f = this.app.vault.getAbstractFileByPath(this.editingPath);
          if (!(f instanceof TFile)) throw new Error('Tool file not found');
          const destFolder = subPick.value ? `${tFolder}/${String(subPick.value).replace(/^\/+|\/+$/g,'')}` : tFolder;
          if ((f.parent?.path || '') !== destFolder) {
            f = await this.plugin.moveNoteToFolder(f, destFolder);
            this.editingPath = f.path;
          }
          const raw = await this.app.vault.read(f);
          const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
          const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let vv=m[1].trim(); if ((vv.startsWith('"')&&vv.endsWith('"'))||(vv.startsWith("'")&&vv.endsWith("'"))) { try { vv = JSON.parse(vv); } catch { vv = vv.slice(1,-1); } } return String(vv ?? '').trim(); };
          const iso = new Date().toISOString();
          const status = get('status') || 'draft';
          const next = [
            '---', 'type: tool', `status: ${status}`, `tool: ${tool.value}`, `device: ${device.value}`, `agent: ${JSON.stringify(agentVal)}`, `prompt: ${serializeLinkValues(promptVals)}`, `article: ${JSON.stringify(articleVal)}`, `target_article: ${JSON.stringify(articleVal)}`,
            `created: ${get('created') || iso}`, `updated: ${iso}`, `date: ${get('date') || ymd(new Date())}`, `time: ${get('time') || ''}`, 'tags: [tool]', '---', '',
            `# ${v}`, '', '## Links', `- Agent: ${agentVal}`, `- Prompt: ${formatLinkValues(promptVals)}`, `- Article: ${articleVal}`, '',
            '## Execution', `- Tool: ${tool.value}`, `- Device: ${device.value}`, `- Status: ${status}`, '',
            '## Instructions / Workflow', instructions.value.trim(), '', '## Notes', notes.value.trim(), ''
          ].join('\n');
          await this.app.vault.modify(f, next);
          new Notice('Tool updated \u2713');
        } else {
          await this.plugin.captureToInbox('tool', v, {
            tool: tool.value, device: device.value, agent: agentVal, prompt: promptVals, article: articleVal, target_article: articleVal, instructions: instructions.value.trim(), notes: notes.value.trim(), status: 'draft',
            subfolder: String(subPick.value || '').trim(),
          });
          new Notice('Tool saved \u2713');
        }
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) {
        console.error('[agentic-dashboard] tool save failed', e);
        new Notice(`Agentic dashboard: ${e.message || 'could not save tool'}`);
      }
    });
    if (this.editingPath) loadTool(this.editingPath);
    title.focus();
  }

  onClose() { this.contentEl.empty(); }
}

class HdSkillModal extends Modal {
  constructor(app, plugin, existingPath = null) {
    super(app);
    this.plugin = plugin;
    this.editingPath = existingPath;
  }

  onOpen() {
    this.titleEl.setText(this.editingPath ? 'Edit Skill' : 'Skill (Workflow)');
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const editRow = form.createDiv({ cls: 'hd-form-row' });
    editRow.createEl('label', { text: 'Edit existing skill' });
    const editPick = editRow.createEl('select', { cls: 'hd-input dropdown' });
    editPick.createEl('option', { value: '', text: 'Create new skill' });
    const sFolder = String(this.plugin.settings.skillsFolder || 'Skills').trim();
    this.plugin.markdownFilesIn(sFolder).sort((a,b)=>b.stat.mtime-a.stat.mtime).forEach((f) => editPick.createEl('option', { value: f.path, text: f.basename }));
    if (this.editingPath) editPick.value = this.editingPath;

    const titleRow = form.createDiv({ cls: 'hd-form-row' });
    titleRow.createEl('label', { text: 'Skill name' });
    const title = titleRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'e.g. YouTube transcript to article' } });

    const { subPick, refreshSubfolders } = this.plugin.buildSubfolderControls(form, sFolder, { rootLabel: `(${sFolder} root)` });

    const purposeRow = form.createDiv({ cls: 'hd-form-row' });
    purposeRow.createEl('label', { text: 'Purpose / When to use' });
    const purpose = purposeRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 2, placeholder: 'When to use this skill…' } });

    const prereqRow = form.createDiv({ cls: 'hd-form-row' });
    prereqRow.createEl('label', { text: 'Prerequisites' });
    const prerequisites = prereqRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 2, placeholder: 'Required tools/access/context…' } });

    const stepsRow = form.createDiv({ cls: 'hd-form-row' });
    stepsRow.createEl('label', { text: 'Steps' });
    const steps = stepsRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 4, placeholder: '1. ...\n2. ...' } });

    const toolsRow = form.createDiv({ cls: 'hd-form-row' });
    toolsRow.createEl('label', { text: 'Tool choices' });
    const toolChoices = toolsRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'mcp, browser, cli, ytdlp…' } });
    const toolPick = toolsRow.createEl('select', { cls: 'hd-input dropdown', attr: { style: 'margin-top:6px;' } });
    toolPick.createEl('option', { value: '', text: 'Select from Tools folder (optional)' });
    const toolsFolder = String(this.plugin.settings.toolsFolder || 'Tools').trim();
    this.plugin.markdownFilesIn(toolsFolder)
      .sort((a, b) => b.stat.mtime - a.stat.mtime)
      .slice(0, 100)
      .forEach((f) => toolPick.createEl('option', { value: f.path, text: f.basename }));
    toolPick.addEventListener('change', () => {
      const v = toolPick.value;
      if (!v) return;
      const cur = toolChoices.value.trim();
      const parts = cur ? cur.split(',').map((x) => x.trim()).filter(Boolean) : [];
      if (!parts.includes(v)) parts.push(v);
      toolChoices.value = parts.join(', ');
      toolPick.value = '';
    });

    const agentRow = form.createDiv({ cls: 'hd-form-row' });
    agentRow.createEl('label', { text: 'Agent (required)' });
    const agent = agentRow.createEl('select', { cls: 'hd-input dropdown' });
    agent.createEl('option', { value: '', text: 'Select agent (required)' });
    this.plugin.getChatParticipants().forEach((name) => agent.createEl('option', { value: name, text: name }));



    const promptPick = this.plugin.createMultiNotePicker(form, { label: 'Prompt note links (optional)', folderKey: 'promptsFolder', defaultFolder: 'Prompts', placeholder: 'Add prompt note…' });
    const toolLinkPick = this.plugin.createMultiNotePicker(form, { label: 'Tool note links (required when Article is set)', folderKey: 'toolsFolder', defaultFolder: 'Tools', placeholder: 'Add tool note…' });
    const articlePick = this.plugin.createMultiNotePicker(form, { label: 'Article note links (optional)', folderKey: 'articlesFolder', defaultFolder: 'Articles', placeholder: 'Add article note…' });



    const outRow = form.createDiv({ cls: 'hd-form-row' });

    outRow.createEl('label', { text: 'Expected output / Validation' });

    const expected = outRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 2, placeholder: 'Expected article/result + how to validate' } });



    const hint = form.createDiv({ cls: 'hd-form-hint' });

    hint.setText('Skill = repeatable how-to workflow. Link Prompt, Tool, Article notes from folder pickers + Agent name.');


    const loadSkill = async (path) => {
      this.editingPath = path || null;
      this.titleEl.setText(this.editingPath ? 'Edit Skill' : 'Skill (Workflow)');
      save.setText(this.editingPath ? 'Update Skill' : 'Save Skill');
      if (!path) { title.value=''; purpose.value=''; prerequisites.value=''; steps.value=''; toolChoices.value=''; agent.value=''; promptPick.clear(); toolLinkPick.clear(); articlePick.clear(); expected.value=''; refreshSubfolders(''); return; }
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile)) return;
      const parent = (f.parent?.path || sFolder).replace(/\\/g,'/');
      refreshSubfolders(parent === sFolder ? '' : (parent.startsWith(sFolder + '/') ? parent.slice(sFolder.length + 1) : ''));
      const raw = await this.app.vault.read(f);
      const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
      const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let v=m[1].trim(); if ((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'"))) { try { v = JSON.parse(v); } catch { v = v.slice(1,-1); } } return String(v ?? '').trim(); };
      const rawFm = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); return m ? m[1].trim() : ''; };
      const sec = (h) => { const m = raw.match(new RegExp('^## ' + h + '\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))', 'm')); return m ? m[1].trim() : ''; };
      title.value = f.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{6}\s+-\s+/, '');
      const ensureOpt = (sel, val) => { const vv = String(val || '').trim(); if (!vv) return; if (![...sel.options].some((o) => o.value === vv)) sel.createEl('option', { value: vv, text: vv }); sel.value = vv; };
      agent.value = ''; ensureOpt(agent, get('agent'));
      promptPick.setValues(rawFm('prompt'));
      toolLinkPick.setValues(rawFm('tool') || rawFm('tool_used'));
      articlePick.setValues(rawFm('article'));
      purpose.value = sec('Purpose');
      prerequisites.value = sec('Prerequisites');
      steps.value = sec('Steps');
      toolChoices.value = sec('Tool Choices');
      expected.value = sec('Expected Output');
    };
    editPick.addEventListener('change', () => loadSkill(editPick.value));

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const save = btnRow.createEl('button', { cls: 'mod-cta', text: this.editingPath ? 'Update Skill' : 'Save Skill' });
    cancel.addEventListener('click', () => this.close());
    save.addEventListener('click', async () => {
      const v = title.value.trim();
      const agentVal = agent.value.trim();
      const promptVals = promptPick.getValues();
      const toolVals = toolLinkPick.getValues();
      const articleVals = articlePick.getValues();
      if (!v) { title.focus(); return; }
      if (!agentVal) { new Notice('Agent name is required'); agent.focus(); return; }
      if (articleVals.length && !toolVals.length) { new Notice('Skill linked to Article requires a Tool'); return; }
      try {
        if (this.editingPath) {
          let f = this.app.vault.getAbstractFileByPath(this.editingPath);
          if (!(f instanceof TFile)) throw new Error('Skill file not found');
          const destFolder = subPick.value ? `${sFolder}/${String(subPick.value).replace(/^\/+|\/+$/g,'')}` : sFolder;
          if ((f.parent?.path || '') !== destFolder) {
            f = await this.plugin.moveNoteToFolder(f, destFolder);
            this.editingPath = f.path;
          }
          const raw = await this.app.vault.read(f);
          const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
          const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let vv=m[1].trim(); if ((vv.startsWith('"')&&vv.endsWith('"'))||(vv.startsWith("'")&&vv.endsWith("'"))) { try { vv = JSON.parse(vv); } catch { vv = vv.slice(1,-1); } } return String(vv ?? '').trim(); };
          const iso = new Date().toISOString();
          const next = [
            '---', 'type: skill', `status: ${get('status') || 'draft'}`, `agent: ${JSON.stringify(agentVal)}`, `prompt: ${serializeLinkValues(promptVals)}`, `tool: ${serializeLinkValues(toolVals)}`, `article: ${serializeLinkValues(articleVals)}`,
            `created: ${get('created') || iso}`, `updated: ${iso}`, `date: ${get('date') || ymd(new Date())}`, `time: ${get('time') || ''}`, 'tags: [skill]', '---', '',
            `# ${v}`, '', '## Links', `- Agent: ${agentVal}`, `- Prompt: ${formatLinkValues(promptVals)}`, `- Tool: ${formatLinkValues(toolVals)}`, `- Article: ${formatLinkValues(articleVals)}`, '',
            '## Purpose', purpose.value.trim(), '', '## Prerequisites', prerequisites.value.trim(), '',
            '## Steps', steps.value.trim(), '', '## Tool Choices', toolChoices.value.trim(), '', '## Expected Output', expected.value.trim(), '', '## Validation', ((raw.match(/^## Validation\s*\n([\s\S]*?)(?=^## |\Z)/m) || [,''])[1] || '').trim(), ''
          ].join('\n');
          await this.app.vault.modify(f, next);
          new Notice('Skill updated \u2713');
        } else {
          await this.plugin.captureToInbox('skill', v, {
            purpose: purpose.value.trim(), prerequisites: prerequisites.value.trim(), steps: steps.value.trim(), tool_choices: toolChoices.value.trim(),
            expected_output: expected.value.trim(), validation: '', agent: agentVal, prompt: promptVals, tool: toolVals, article: articleVals, status: 'draft',
            subfolder: String(subPick.value || '').trim(),
          });
          new Notice('Skill saved \u2713');
        }
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) {
        console.error('[agentic-dashboard] skill save failed', e);
        new Notice(`Agentic dashboard: ${e.message || 'could not save skill'}`);
      }
    });
    if (this.editingPath) loadSkill(this.editingPath).catch(console.error);
    title.focus();
  }

  onClose() { this.contentEl.empty(); }
}

class HdMemoryModal extends Modal {
  constructor(app, plugin, existingPath = null) {
    super(app);
    this.plugin = plugin;
    this.editingPath = existingPath;
  }

  onOpen() {
    this.titleEl.setText(this.editingPath ? 'Edit Memory' : 'Memory (Successful Work)');
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const editRow = form.createDiv({ cls: 'hd-form-row' });
    editRow.createEl('label', { text: 'Edit existing memory' });
    const editPick = editRow.createEl('select', { cls: 'hd-input dropdown' });
    editPick.createEl('option', { value: '', text: 'Create new memory' });
    const mFolder = String(this.plugin.settings.memoriesFolder || 'Memories').trim();
    this.plugin.markdownFilesIn(mFolder).sort((a,b)=>b.stat.mtime-a.stat.mtime).forEach((f) => editPick.createEl('option', { value: f.path, text: f.basename }));
    if (this.editingPath) editPick.value = this.editingPath;

    const titleRow = form.createDiv({ cls: 'hd-form-row' });
    titleRow.createEl('label', { text: 'Memory title' });
    const title = titleRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'e.g. Summarized YouTube video with transcript tool' } });

    const { subPick, refreshSubfolders } = this.plugin.buildSubfolderControls(form, mFolder, { rootLabel: `(${mFolder} root)` });

    const whenRow = form.createDiv({ cls: 'hd-form-row hd-form-inline' });
    const wWrap = whenRow.createDiv();
    wWrap.createEl('label', { text: 'When' });
    const when = wWrap.createEl('input', { cls: 'hd-input', attr: { type: 'date', value: ymd(new Date()) } });
    const whereWrap = whenRow.createDiv();
    whereWrap.createEl('label', { text: 'Environment (required)' });
    const where = whereWrap.createEl('select', { cls: 'hd-input dropdown' });
    where.createEl('option', { value: '', text: 'Select environment (required)' });
    this.plugin.getMemoryEnvironments().forEach((env) => where.createEl('option', { value: env, text: env }));

    const agentRow = form.createDiv({ cls: 'hd-form-row' });
    agentRow.createEl('label', { text: 'Agent (required)' });
    const agent = agentRow.createEl('select', { cls: 'hd-input dropdown' });
    agent.createEl('option', { value: '', text: 'Select agent (required)' });
    this.plugin.getChatParticipants().forEach((name) => agent.createEl('option', { value: name, text: name }));

    const articlePick = this.plugin.createMultiNotePicker(form, { label: 'Article notes (required, at least one)', folderKey: 'articlesFolder', defaultFolder: 'Articles', placeholder: 'Add article note…', required: true });
    const skillPick = this.plugin.createMultiNotePicker(form, { label: 'Skill notes (required, at least one)', folderKey: 'skillsFolder', defaultFolder: 'Skills', placeholder: 'Add skill note…', required: true });
    const toolPick = this.plugin.createMultiNotePicker(form, { label: 'Tool notes (required, at least one)', folderKey: 'toolsFolder', defaultFolder: 'Tools', placeholder: 'Add tool note…', required: true });

    const outcomeRow = form.createDiv({ cls: 'hd-form-row' });
    outcomeRow.createEl('label', { text: 'Outcome / What worked' });
    const outcome = outcomeRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 4, placeholder: 'What succeeded, key conditions, reusable takeaway' } });

    const hint = form.createDiv({ cls: 'hd-form-hint' });
    hint.setText('Memory = successful-works record (when/where/which skill/which tool/article). All traceability fields are required.');

    const loadMemory = async (path) => {
      this.editingPath = path || null;
      this.titleEl.setText(this.editingPath ? 'Edit Memory' : 'Memory (Successful Work)');
      save.setText(this.editingPath ? 'Update Memory' : 'Save Memory');
      if (!path) { title.value=''; when.value=ymd(new Date()); where.value=''; agent.value=''; articlePick.clear(); skillPick.clear(); toolPick.clear(); outcome.value=''; refreshSubfolders(''); return; }
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile)) return;
      const parent = (f.parent?.path || mFolder).replace(/\\/g,'/');
      refreshSubfolders(parent === mFolder ? '' : (parent.startsWith(mFolder + '/') ? parent.slice(mFolder.length + 1) : ''));
      const raw = await this.app.vault.read(f);
      const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
      const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let v=m[1].trim(); if ((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'"))) { try { v = JSON.parse(v); } catch { v = v.slice(1,-1); } } return String(v ?? '').trim(); };
      const rawFm = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); return m ? m[1].trim() : ''; };
      const sec = (h) => { const m = raw.match(new RegExp('^## ' + h + '\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))', 'm')); return m ? m[1].trim() : ''; };
      title.value = f.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{6}\s+-\s+/, '');
      const ensureOpt = (sel, val) => { const v = String(val || '').trim(); if (!v) return; if (![...sel.options].some((o) => o.value === v)) sel.createEl('option', { value: v, text: v }); sel.value = v; };
      when.value = get('when') || get('date') || ymd(new Date());
      ensureOpt(where, get('where'));
      ensureOpt(agent, get('agent'));
      articlePick.setValues(rawFm('article'));
      skillPick.setValues(rawFm('skill'));
      toolPick.setValues(rawFm('tool_used') || rawFm('tool'));
      outcome.value = sec('Outcome');
    };
    editPick.addEventListener('change', () => loadMemory(editPick.value));

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const save = btnRow.createEl('button', { cls: 'mod-cta', text: this.editingPath ? 'Update Memory' : 'Save Memory' });
    cancel.addEventListener('click', () => this.close());
    save.addEventListener('click', async () => {
      const v = title.value.trim();
      const agentVal = agent.value.trim();
      const whereVal = where.value.trim();
      const articleVals = articlePick.getValues();
      const skillVals = skillPick.getValues();
      const toolVals = toolPick.getValues();
      if (!v) { title.focus(); return; }
      if (!agentVal) { new Notice('Agent is required'); agent.focus(); return; }
      if (!whereVal) { new Notice('Environment is required'); where.focus(); return; }
      if (!toolVals.length) { new Notice('Tool is required (select at least one)'); return; }
      if (!skillVals.length) { new Notice('Skill is required (select at least one)'); return; }
      if (!articleVals.length) { new Notice('Article is required (select at least one)'); return; }
      try {
        if (this.editingPath) {
          let f = this.app.vault.getAbstractFileByPath(this.editingPath);
          if (!(f instanceof TFile)) throw new Error('Memory file not found');
          const destFolder = subPick.value ? `${mFolder}/${String(subPick.value).replace(/^\/+|\/+$/g,'')}` : mFolder;
          if ((f.parent?.path || '') !== destFolder) {
            f = await this.plugin.moveNoteToFolder(f, destFolder);
            this.editingPath = f.path;
          }
          const raw = await this.app.vault.read(f);
          const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
          const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let vv=m[1].trim(); if ((vv.startsWith('"')&&vv.endsWith('"'))||(vv.startsWith("'")&&vv.endsWith("'"))) { try { vv = JSON.parse(vv); } catch { vv = vv.slice(1,-1); } } return String(vv ?? '').trim(); };
          const iso = new Date().toISOString();
          const status = get('status') || 'recorded';
          const next = [
            '---', 'type: memory', `status: ${status}`, `agent: ${JSON.stringify(agentVal)}`, `when: ${JSON.stringify(when.value || ymd(new Date()))}`, `where: ${JSON.stringify(whereVal)}`,
            `skill: ${serializeLinkValues(skillVals)}`, `tool_used: ${serializeLinkValues(toolVals)}`, `article: ${serializeLinkValues(articleVals)}`,
            `created: ${get('created') || iso}`, `updated: ${iso}`, `date: ${get('date') || ymd(new Date())}`, `time: ${get('time') || ''}`, 'tags: [memory]', '---', '',
            `# ${v}`, '', '## Links', `- Agent: ${agentVal}`, `- Article: ${formatLinkValues(articleVals)}`, `- Skill: ${formatLinkValues(skillVals)}`, `- Tool: ${formatLinkValues(toolVals)}`, '',
            '## When / Where', `- When: ${when.value || ymd(new Date())}`, `- Where: ${whereVal}`, '',
            '## Outcome', outcome.value.trim(), ''
          ].join('\n');
          await this.app.vault.modify(f, next);
          new Notice('Memory updated \u2713');
        } else {
          await this.plugin.captureToInbox('memory', v, {
            when: when.value, where: whereVal, skill: skillVals, tool_used: toolVals, agent: agentVal, article: articleVals, outcome: outcome.value.trim(), status: 'recorded',
            subfolder: String(subPick.value || '').trim(),
          });
          new Notice('Memory saved \u2713');
        }
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) {
        console.error('[agentic-dashboard] memory save failed', e);
        new Notice(`Agentic dashboard: ${e.message || 'could not save memory'}`);
      }
    });
    if (this.editingPath) loadMemory(this.editingPath);
    title.focus();
  }

  onClose() { this.contentEl.empty(); }
}

// Backward-compatible alias
class HdArticleToolsModal extends HdArticleModal {}

class HdPromptModal extends Modal {
  constructor(app, plugin, existingPath = null) {
    super(app);
    this.plugin = plugin;
    this.editingPath = existingPath;
  }

  onOpen() {
    this.titleEl.setText(this.editingPath ? 'Edit Prompt' : 'Prompt');
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const editRow = form.createDiv({ cls: 'hd-form-row' });
    editRow.createEl('label', { text: 'Edit existing prompt' });
    const editPick = editRow.createEl('select', { cls: 'hd-input dropdown' });
    editPick.createEl('option', { value: '', text: 'Create new prompt' });
    const pFolder = String(this.plugin.settings.promptsFolder || 'Prompts').trim();
    const pFiles = this.plugin.markdownFilesIn(pFolder).sort((a,b)=>b.stat.mtime-a.stat.mtime);
    pFiles.forEach((f) => editPick.createEl('option', { value: f.path, text: f.basename }));
    if (this.editingPath) editPick.value = this.editingPath;

    const titleRow = form.createDiv({ cls: 'hd-form-row' });
    titleRow.createEl('label', { text: 'Prompt name' });
    const title = titleRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'e.g. Phase 2 debug guardrail' } });

    const { subPick, refreshSubfolders } = this.plugin.buildSubfolderControls(form, pFolder, { rootLabel: `(${pFolder} root)` });

    const typeRow = form.createDiv({ cls: 'hd-form-row' });
    typeRow.createEl('label', { text: 'Prompt type' });
    const promptType = typeRow.createEl('select', { cls: 'hd-input dropdown' });
    ['plan', 'build', 'debug', 'one-shot', 'guardrails', 'orchestration'].forEach((t) => promptType.createEl('option', { value: t, text: t }));

    const agentRow = form.createDiv({ cls: 'hd-form-row' });
    agentRow.createEl('label', { text: 'Agent (required)' });
    const agent = agentRow.createEl('select', { cls: 'hd-input dropdown' });
    agent.createEl('option', { value: '', text: 'Select agent (required)' });
    this.plugin.getChatParticipants().forEach((name) => agent.createEl('option', { value: name, text: name }));

    const articlePick = this.plugin.createMultiNotePicker(form, { label: 'Article note links', folderKey: 'articlesFolder', defaultFolder: 'Articles', placeholder: 'Add article note…' });
    const toolPick = this.plugin.createMultiNotePicker(form, { label: 'Tool note links', folderKey: 'toolsFolder', defaultFolder: 'Tools', placeholder: 'Add tool note…' });
    const memoryPick = this.plugin.createMultiNotePicker(form, { label: 'Memory note links', folderKey: 'memoriesFolder', defaultFolder: 'Memories', placeholder: 'Add memory note…' });
    const skillPick = this.plugin.createMultiNotePicker(form, { label: 'Skill note links', folderKey: 'skillsFolder', defaultFolder: 'Skills', placeholder: 'Add skill note…' });

    const purposeRow = form.createDiv({ cls: 'hd-form-row' });
    purposeRow.createEl('label', { text: 'Purpose / When to use' });
    const purpose = purposeRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 2, placeholder: 'When this prompt should be used…' } });

    const promptRow = form.createDiv({ cls: 'hd-form-row' });
    promptRow.createEl('label', { text: 'Prompt content' });
    const content = promptRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 8, placeholder: 'Write the reusable prompt…' } });

    const hint = form.createDiv({ cls: 'hd-form-hint' });
    hint.setText('Prompt = reusable agent instruction. Saved in dedicated Prompts folder. Agent name tag avoids repeating agent identity in prompt text.');

    const loadPrompt = async (path) => {
      this.editingPath = path || null;
      this.titleEl.setText(this.editingPath ? 'Edit Prompt' : 'Prompt');
      save.setText(this.editingPath ? 'Update Prompt' : 'Save Prompt');
      if (!path) { title.value=''; purpose.value=''; content.value=''; agent.value=''; promptType.value='plan'; articlePick.clear(); toolPick.clear(); memoryPick.clear(); skillPick.clear(); refreshSubfolders(''); return; }
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile)) return;
      const parent = (f.parent?.path || pFolder).replace(/\\/g,'/');
      refreshSubfolders(parent === pFolder ? '' : (parent.startsWith(pFolder + '/') ? parent.slice(pFolder.length + 1) : ''));
      const raw = await this.app.vault.read(f);
      const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
      const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let v=m[1].trim(); if ((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'"))) { try { v = JSON.parse(v); } catch { v = v.slice(1,-1); } } return String(v ?? '').trim(); };
      const getRaw = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); return m ? m[1].trim() : ''; };
      const sec = (h) => { const m = raw.match(new RegExp('^## ' + h + '\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))', 'm')); return m ? m[1].trim() : ''; };
      title.value = f.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{6}\s+-\s+/, '');
      const ensureOpt = (sel, val) => { const vv = String(val || '').trim(); if (!vv) return; if (![...sel.options].some((o) => o.value === vv)) sel.createEl('option', { value: vv, text: vv }); sel.value = vv; };
      promptType.value = get('prompt_type') || 'plan';
      agent.value = ''; ensureOpt(agent, get('agent'));
      articlePick.setValues(getRaw('article'));
      toolPick.setValues(getRaw('tool'));
      memoryPick.setValues(getRaw('memory'));
      skillPick.setValues(getRaw('skill'));
      purpose.value = sec('Purpose');
      content.value = sec('Prompt');
    };
    editPick.addEventListener('change', () => loadPrompt(editPick.value));

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const save = btnRow.createEl('button', { cls: 'mod-cta', text: this.editingPath ? 'Update Prompt' : 'Save Prompt' });
    cancel.addEventListener('click', () => this.close());
    save.addEventListener('click', async () => {
      const v = title.value.trim();
      const agentVal = agent.value.trim();
      const contentVal = content.value.trim();
      if (!v) { title.focus(); return; }
      if (!agentVal) { new Notice('Agent name is required'); agent.focus(); return; }
      if (!contentVal) { new Notice('Prompt content is required'); content.focus(); return; }
      const articleVals = articlePick.getValues();
      const toolVals = toolPick.getValues();
      const memoryVals = memoryPick.getValues();
      const skillVals = skillPick.getValues();
      try {
        if (this.editingPath) {
          let f = this.app.vault.getAbstractFileByPath(this.editingPath);
          if (!(f instanceof TFile)) throw new Error('Prompt file not found');
          const destFolder = subPick.value ? `${pFolder}/${String(subPick.value).replace(/^\/+|\/+$/g,'')}` : pFolder;
          if ((f.parent?.path || '') !== destFolder) {
            f = await this.plugin.moveNoteToFolder(f, destFolder);
            this.editingPath = f.path;
          }
          const raw = await this.app.vault.read(f);
          const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
          const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let val=m[1].trim(); if ((val.startsWith('"')&&val.endsWith('"'))||(val.startsWith("'")&&val.endsWith("'"))) { try { val = JSON.parse(val); } catch { val = val.slice(1,-1); } } return String(val ?? '').trim(); };
          const iso = new Date().toISOString();
          const next = [
            '---', 'type: prompt', `status: ${get('status') || 'draft'}`, `prompt_type: ${promptType.value}`, `agent: ${JSON.stringify(agentVal)}`,
            `article: ${serializeLinkValues(articleVals)}`, `tool: ${serializeLinkValues(toolVals)}`, `memory: ${serializeLinkValues(memoryVals)}`, `skill: ${serializeLinkValues(skillVals)}`,
            `created: ${get('created') || iso}`, `updated: ${iso}`, `date: ${get('date') || ymd(new Date())}`, `time: ${get('time') || ''}`, 'tags: [prompt]', '---', '',
            `# ${v}`, '', '## Links', `- Agent: ${agentVal}`, `- Article: ${formatLinkValues(articleVals)}`, `- Tool: ${formatLinkValues(toolVals)}`, `- Memory: ${formatLinkValues(memoryVals)}`, `- Skill: ${formatLinkValues(skillVals)}`, '',
            '## Metadata', `- Prompt type: ${promptType.value}`, `- Status: ${get('status') || 'draft'}`, '',
            '## Purpose', purpose.value.trim(), '', '## Prompt', contentVal, ''
          ].join('\n');
          await this.app.vault.modify(f, next);
          new Notice('Prompt updated \u2713');
        } else {
          await this.plugin.captureToInbox('prompt', v, {
            prompt_type: promptType.value, agent: agentVal, article: articleVals, tool: toolVals, memory: memoryVals, skill: skillVals,
            purpose: purpose.value.trim(), content: contentVal, status: 'draft',
            subfolder: String(subPick.value || '').trim(),
          });
          new Notice('Prompt saved \u2713');
        }
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) {
        console.error('[agentic-dashboard] prompt save failed', e);
        new Notice(`Agentic dashboard: ${e.message || 'could not save prompt'}`);
      }
    });
    if (this.editingPath) loadPrompt(this.editingPath).catch(console.error);
    title.focus();
  }

  onClose() { this.contentEl.empty(); }
}

class HdBriefingModal extends Modal {
  constructor(app, plugin, existingPath = null) { super(app); this.plugin = plugin; this.editingPath = existingPath; }
  onOpen() {
    this.titleEl.setText(this.editingPath ? 'Edit Briefing' : 'Briefing');
    this.modalEl.addClass('hd-modal');
    const root = this.contentEl.createDiv({ cls: 'hd-form' });
    const folder = String(this.plugin.settings.dailyBriefingFolder || 'Daily Briefings').trim().replace(/^\/+|\/+$/g, '') || 'Daily Briefings';
    const editRow = root.createDiv({ cls: 'hd-form-row' });
    editRow.createEl('label', { text: 'Edit existing briefing' });
    const editPick = editRow.createEl('select', { cls: 'hd-input dropdown' });
    editPick.createEl('option', { value: '', text: 'Create new briefing' });
    this.plugin.markdownFilesIn(folder).sort((a, b) => b.stat.mtime - a.stat.mtime)
      .forEach((f) => editPick.createEl('option', { value: f.path, text: f.basename }));
    if (this.editingPath) editPick.value = this.editingPath;

    const field = (label, type = 'text', placeholder = '', value = '') => {
      const row = root.createDiv({ cls: 'hd-form-row' });
      row.createEl('label', { text: label });
      const el = row.createEl(type === 'textarea' ? 'textarea' : 'input', { cls: 'hd-input' + (type === 'textarea' ? ' hd-textarea' : ''), attr: type === 'textarea' ? { rows: '3', placeholder } : { type, placeholder, value } });
      if (type === 'textarea') el.value = value;
      return el;
    };
    const selectRow = (label, opts, val) => {
      const row = root.createDiv({ cls: 'hd-form-row' });
      row.createEl('label', { text: label });
      const s = row.createEl('select', { cls: 'hd-input' });
      opts.forEach(([v, t]) => s.createEl('option', { text: t, attr: { value: v } }));
      s.value = val; return s;
    };
    const toggleRow = (label, checked = true) => {
      const row = root.createDiv({ cls: 'hd-form-row' });
      const wrap = row.createDiv({ cls: 'hd-inline-fields' });
      const cb = wrap.createEl('input', { attr: { type: 'checkbox' } }); cb.checked = checked;
      wrap.createEl('span', { text: label }); return cb;
    };
    const fmGet = (fm, k) => { const m = String(fm || '').match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); if (!m) return ''; let v = m[1].trim(); if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) try { v = JSON.parse(v); } catch { v = v.slice(1, -1); } return String(v || '').trim(); };
    const sec = (raw, h) => { const m = String(raw || '').match(new RegExp('^## ' + h + '\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))', 'm')); return m ? m[1].trim() : ''; };

    const cadence = selectRow('Briefing type', [['daily','Daily'],['morning','Morning'],['evening','Evening'],['night','Night'],['custom','Custom']], 'daily');
    const name = field('Briefing name', 'text', 'e.g. Morning standup, Weekly review...');
    const dtRow = root.createDiv({ cls: 'hd-form-row hd-form-inline' });
    const dwrap = dtRow.createDiv();
    dwrap.createEl('label', { text: 'Date' });
    const date = dwrap.createEl('input', { cls: 'hd-input', attr: { type: 'date', value: ymd(new Date()) } });
    const twrap = dtRow.createDiv();
    twrap.createEl('label', { text: 'Time' });
    const time = twrap.createEl('input', { cls: 'hd-input', attr: { type: 'time', value: '' } });

    const recRow = root.createDiv({ cls: 'hd-form-row' });
    recRow.createEl('label', { text: 'Repeat' });
    const repeatSel = recRow.createEl('select', { cls: 'hd-input dropdown' });
    [['none','None'],['every day','Every day'],['every week','Every week'],['every month','Every month'],['every year','Every year'],['every weekday','Every weekday'],['interval','Custom interval...'],['weekdays','Specific weekdays...']]
      .forEach(([v,t]) => repeatSel.createEl('option', { value: v, text: t }));
    const recDetail = root.createDiv({ cls: 'hd-form-row' });
    recDetail.style.display = 'none';
    const intervalWrap = recDetail.createDiv({ cls: 'hd-inline-fields' });
    intervalWrap.style.display = 'none'; intervalWrap.style.gap = '8px'; intervalWrap.style.alignItems = 'center';
    const recN = intervalWrap.createEl('input', { cls: 'hd-input', attr: { type: 'number', min: '1', value: '1', style: 'width:90px' } });
    const recUnit = intervalWrap.createEl('select', { cls: 'hd-input dropdown' });
    [['days','days'],['weeks','weeks'],['months','months'],['years','years']].forEach(([v,t]) => recUnit.createEl('option', { value: v, text: t }));
    const weekdaysWrap = recDetail.createDiv();
    weekdaysWrap.style.display = 'none'; weekdaysWrap.style.flexWrap = 'wrap'; weekdaysWrap.style.gap = '8px 12px';
    const weekdayChecks = [];
    ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].forEach((day) => {
      const lbl = weekdaysWrap.createEl('label', { cls: 'hd-check-label' }); lbl.style.display = 'inline-flex'; lbl.style.gap = '4px'; lbl.style.alignItems = 'center';
      const cb = lbl.createEl('input', { attr: { type: 'checkbox' } }); cb.dataset.day = day; lbl.createSpan({ text: day.slice(0,3) }); weekdayChecks.push(cb);
    });
    const syncRepeatUI = () => {
      const v = repeatSel.value;
      const showInterval = v === 'interval'; const showWeekdays = v === 'weekdays';
      recDetail.style.display = (showInterval || showWeekdays) ? '' : 'none';
      intervalWrap.style.display = showInterval ? 'flex' : 'none';
      weekdaysWrap.style.display = showWeekdays ? 'flex' : 'none';
    };
    repeatSel.addEventListener('change', syncRepeatUI);
    syncRepeatUI();
    const buildRepeat = () => {
      const v = repeatSel.value;
      if (v === 'none') return '';
      if (v === 'interval') { const n = Math.max(1, parseInt(recN.value || '1', 10) || 1); return `every ${n} ${recUnit.value}`; }
      if (v === 'weekdays') { const days = weekdayChecks.filter((cb) => cb.checked).map((cb) => cb.dataset.day); return days.length ? `every ${days.join(', ')}` : ''; }
      return v;
    };
    const applyRepeat = (raw) => {
      const r = String(raw || '').trim();
      if (!r) { repeatSel.value = 'none'; syncRepeatUI(); return; }
      const low = r.toLowerCase();
      if (low === 'every weekday') { repeatSel.value = 'every weekday'; syncRepeatUI(); return; }
      const dayMatch = low.match(/^every\s+((?:(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?:\s*,\s*)?)+)$/i);
      if (dayMatch) { repeatSel.value = 'weekdays'; const parts = dayMatch[1].split(',').map((x) => x.trim().toLowerCase()); weekdayChecks.forEach((cb) => { cb.checked = parts.includes(String(cb.dataset.day).toLowerCase()); }); syncRepeatUI(); return; }
      const iv = low.match(/^every\s+(\d+)\s+(day|days|week|weeks|month|months|year|years)$/i);
      if (iv) { repeatSel.value = 'interval'; recN.value = String(iv[1]); recUnit.value = iv[2].toLowerCase().replace(/s?$/, 's'); syncRepeatUI(); return; }
      const simple = { 'every day':'every day','every week':'every week','every month':'every month','every year':'every year' };
      if (simple[low]) { repeatSel.value = simple[low]; syncRepeatUI(); return; }
      // fallback: show as custom interval text not losslessly represented
      let opt = Array.from(repeatSel.options).find((o) => o.value === '__custom_raw__');
      if (!opt) { opt = repeatSel.createEl('option', { value: '__custom_raw__', text: 'Custom rule (preserved)' }); opt.dataset.raw = r; }
      opt.dataset.raw = r; repeatSel.value = '__custom_raw__'; syncRepeatUI();
    };

    const agentRow = root.createDiv({ cls: 'hd-form-row' });
    agentRow.createEl('label', { text: 'Agent' });
    const agent = agentRow.createEl('select', { cls: 'hd-input dropdown' });
    agent.createEl('option', { value: '', text: 'Select agent (optional)' });
    this.plugin.getChatParticipants().forEach((n) => agent.createEl('option', { value: n, text: n }));
    const where = field('Where / channel', 'text', 'Dashboard, Telegram, note...');
    const how = field('How to brief', 'text', 'Short bullets, detailed, voice...');
    root.createEl('div', { cls: 'hd-form-row' }).createEl('label', { text: 'Include sections (new briefing / regenerate)' });
    const incSummary = toggleRow('Summary', true);
    const incProject = toggleRow('Project status', true);
    const incReflection = toggleRow('Reflection', true);
    const incNews = toggleRow('Special news for user', false);
    const specialNews = field('Special news / notes', 'textarea', 'Anything important for the user');
    const customReminder = field('Custom reminder', 'textarea', 'Specific task/job/reminder to include');
    const focus = field('Focus / extra instructions', 'textarea', 'What should this briefing focus on?');

    const btnRow = root.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    cancel.addEventListener('click', () => this.close());
    const save = btnRow.createEl('button', { cls: 'mod-cta', text: this.editingPath ? 'Update briefing' : 'Create briefing' });
    const loadBriefing = async (path) => {
      this.editingPath = path || null;
      this.titleEl.setText(this.editingPath ? 'Edit Briefing' : 'Briefing');
      save.textContent = this.editingPath ? 'Update briefing' : 'Create briefing';
      if (!path) { name.value=''; date.value=ymd(new Date()); time.value=''; repeatSel.value='none'; syncRepeatUI(); return; }
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile)) return;
      const raw = await this.app.vault.read(f);
      const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || ['', ''])[1];
      const ensureOpt = (sel, val) => { const vv = String(val || '').trim(); if (!vv) return; if (![...sel.options].some((o) => o.value === vv)) sel.createEl('option', { value: vv, text: vv }); sel.value = vv; };
      cadence.value = fmGet(fm, 'cadence') || 'daily';
      name.value = fmGet(fm, 'briefing_name') || fmGet(fm, 'name') || f.basename || '';
      date.value = fmGet(fm, 'date') || ymd(new Date());
      time.value = fmGet(fm, 'time') || '';
      applyRepeat(fmGet(fm, 'repeat'));
      agent.value = ''; ensureOpt(agent, fmGet(fm, 'agent'));
      where.value = fmGet(fm, 'where');
      how.value = fmGet(fm, 'how');
      specialNews.value = sec(raw, 'Special news for user');
      customReminder.value = sec(raw, 'Custom reminder');
      focus.value = sec(raw, 'Focus');
      incSummary.checked = /(^|\n)## Summary\s*(\n|$)/m.test(raw);
      incProject.checked = /(^|\n)## Project status\s*(\n|$)/m.test(raw);
      incReflection.checked = /(^|\n)## Reflection\s*(\n|$)/m.test(raw);
      incNews.checked = /(^|\n)## Special news for user\s*(\n|$)/m.test(raw);
    };
    editPick.addEventListener('change', () => loadBriefing(editPick.value));
    if (this.editingPath) loadBriefing(this.editingPath).catch(console.error);

    save.addEventListener('click', async () => {
      try {
        const nameVal = String(name.value || '').trim();
        const dateVal = String(date.value || '').trim() || ymd(new Date());
        const timeVal = String(time.value || '').trim();
        const repeatVal = (repeatSel.value === '__custom_raw__' ? (repeatSel.options[repeatSel.selectedIndex]?.dataset?.raw || '') : buildRepeat()) || '';
        if (repeatSel.value === 'weekdays' && !weekdayChecks.some((cb) => cb.checked)) { new Notice('Select at least one weekday'); return; }
        if (this.editingPath) {
          const f = this.app.vault.getAbstractFileByPath(this.editingPath);
          if (!(f instanceof TFile)) throw new Error('Briefing file not found');
          const raw = await this.app.vault.read(f);
          const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || ['', ''])[1];
          const iso = new Date().toISOString();
          const label = String(cadence.value || 'daily').trim().toLowerCase(); const Label = label.charAt(0).toUpperCase() + label.slice(1);
          const finalName = nameVal || fmGet(fm, 'briefing_name') || fmGet(fm, 'name') || f.basename;
          const setFm = (src, k, v) => {
            const re = new RegExp('^' + k + ':\\s*.*$', 'm');
            return re.test(src) ? src.replace(re, `${k}: ${v}`) : src.replace(/^---\n/, `---\n${k}: ${v}\n`);
          };
          const setSec = (src, h, body) => {
            const re = new RegExp('(^## ' + h + '\\s*\\n)([\\s\\S]*?)(?=^## |(?![\\s\\S]))', 'm');
            if (re.test(src)) return src.replace(re, `$1${body}\n\n`);
            return src.replace(/\s*$/, '\n\n## ' + h + '\n' + body + '\n');
          };
          let next = raw;
          next = setFm(next, 'cadence', label);
          next = setFm(next, 'briefing_name', JSON.stringify(finalName));
          next = setFm(next, 'date', dateVal);
          next = setFm(next, 'time', JSON.stringify(timeVal));
          next = setFm(next, 'repeat', JSON.stringify(repeatVal));
          next = setFm(next, 'agent', JSON.stringify(agent.value.trim()));
          next = setFm(next, 'where', JSON.stringify(where.value.trim()));
          next = setFm(next, 'how', JSON.stringify(how.value.trim()));
          next = setFm(next, 'updated', iso);
          next = next.replace(/^# .+$/m, `# ${finalName}`);
          next = setSec(next, 'Briefing setup', `- Name: ${finalName}\n- Cadence: ${Label}\n- Date: ${dateVal}\n- Time: ${timeVal}\n- Repeat: ${repeatVal}\n- Agent: ${agent.value.trim()}\n- How to brief: ${how.value.trim()}\n- Where: ${where.value.trim()}`);
          if (incNews.checked) next = setSec(next, 'Special news for user', String(specialNews.value || '').trim() || '- ');
          else next = next.replace(/^## Special news for user\s*\n[\s\S]*?(?=^## |\Z)/m, '');
          if (String(customReminder.value || '').trim()) next = setSec(next, 'Custom reminder', String(customReminder.value).trim());
          else next = next.replace(/^## Custom reminder\s*\n[\s\S]*?(?=^## |\Z)/m, '');
          if (String(focus.value || '').trim()) next = setSec(next, 'Focus', String(focus.value).trim());
          else next = next.replace(/^## Focus\s*\n[\s\S]*?(?=^## |\Z)/m, '');
          next = next.replace(/\n{3,}/g, '\n\n').replace(/\s*$/, '\n');
          await this.app.vault.modify(f, next);
          new Notice('Briefing updated ?');
          this.plugin.refreshViews(400);
        } else {
          await this.plugin.createBriefingNote({
            name: nameVal,
            cadence: cadence.value,
            date: dateVal,
            time: timeVal,
            repeat: repeatVal,
            agent: agent.value.trim(), where: where.value.trim(), how: how.value.trim(),
            includeSummary: incSummary.checked, includeProjectStatus: incProject.checked, includeReflection: incReflection.checked, includeSpecialNews: incNews.checked,
            specialNews: specialNews.value.trim(), customReminder: customReminder.value.trim(), focus: focus.value.trim(),
          });
        }
        this.close();
      } catch (e) { console.error(e); new Notice('Could not save briefing'); }
    });
  }
  onClose() { this.contentEl.empty(); }
}

class HdChatModal extends Modal {
  constructor(app, plugin, opts = {}) {
    super(app);
    this.plugin = plugin;
    this.opts = opts || {};
  }

  onOpen() {
    this.titleEl.setText('Chat');
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const info = form.createDiv({ cls: 'hd-form-row' });
    info.createEl('div', { text: 'Append-only chat. New messages only; no edit. Messages are saved to today\'s chat note.', cls: 'setting-item-description' });

    const regRow = form.createDiv({ cls: 'hd-form-row' });
    regRow.createEl('label', { text: 'Register name' });
    const regWrap = regRow.createDiv({ cls: 'hd-inputrow' });
    const regInput = regWrap.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'e.g. username, opencode, hermes, developer' } });
    const regBtn = regWrap.createEl('button', { text: 'Add' });

    const fromRow = form.createDiv({ cls: 'hd-form-row' });
    fromRow.createEl('label', { text: 'From' });
    const fromSel = fromRow.createEl('select', { cls: 'hd-input dropdown' });

    const toRow = form.createDiv({ cls: 'hd-form-row' });
    toRow.createEl('label', { text: 'To (select one, multiple, or all)' });
    const toList = toRow.createDiv({ cls: 'hd-chip-list' });
    const toAllWrap = toRow.createDiv({ cls: 'hd-inline-row' });
    const toAllCb = toAllWrap.createEl('input', { attr: { type: 'checkbox', id: 'hd-chat-toall' } });
    toAllWrap.createEl('label', { text: 'To all (everyone except sender)', attr: { for: 'hd-chat-toall' } });
    const selectedTo = new Set();

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const send = btnRow.createEl('button', { cls: 'mod-cta', text: 'Send' });

    const footer = form.createDiv({ cls: 'hd-form-footer' });
    const msgRow = footer.createDiv({ cls: 'hd-form-row' });
    msgRow.createEl('label', { text: 'Message' });
    const msg = msgRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 4, placeholder: 'Plain message...' } });

    const renderToList = () => {
      const participants = this.plugin.getChatParticipants();
      const from = String(fromSel.value || '').trim().toLowerCase();
      // prune removed
      [...selectedTo].forEach((p) => { if (!participants.some(x => x.toLowerCase() === p.toLowerCase())) selectedTo.delete(p); });
      toList.empty();
      participants.forEach((p) => {
        const row = toList.createDiv({ cls: 'hd-inline-row' });
        const cb = row.createEl('input', { attr: { type: 'checkbox' } });
        cb.checked = selectedTo.has(p) || [...selectedTo].some(x => x.toLowerCase() === p.toLowerCase());
        cb.disabled = toAllCb.checked || (from && p.toLowerCase() === from);
        row.createEl('span', { text: p + (from && p.toLowerCase() === from ? ' (sender)' : '') });
        cb.addEventListener('change', () => {
          if (cb.checked) selectedTo.add(p); else { for (const x of [...selectedTo]) if (x.toLowerCase() === p.toLowerCase()) selectedTo.delete(x); }
        });
      });
      if (!participants.length) toList.createSpan({ cls: 'hd-muted', text: 'No participants registered yet.' });
    };

    const fillSelects = () => {
      const participants = this.plugin.getChatParticipants();
      const prevFrom = fromSel.value;
      fromSel.empty();
      fromSel.createEl('option', { value: '', text: 'Select sender?' });
      for (const p of participants) fromSel.createEl('option', { value: p, text: p });
      if (prevFrom && [...fromSel.options].some(o => o.value === prevFrom)) fromSel.value = prevFrom;
      renderToList();
    };
    fillSelects();
    fromSel.addEventListener('change', () => renderToList());
    toAllCb.addEventListener('change', () => { if (toAllCb.checked) selectedTo.clear(); renderToList(); });

    regBtn.addEventListener('click', async () => {
      const name = String(regInput.value || '').trim();
      if (!name) return;
      await this.plugin.addChatParticipant(name);
      regInput.value = '';
      fillSelects();
      if (!fromSel.value) fromSel.value = this.plugin.getChatParticipants().find(x => x.toLowerCase() === name.toLowerCase()) || '';
      renderToList();
      new Notice(`Registered ${name}`);
    });
    regInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); regBtn.click(); } });

    cancel.addEventListener('click', () => this.close());
    send.addEventListener('click', async () => {
      const from = String(fromSel.value || '').trim();
      const to = toAllCb.checked ? 'To all' : [...selectedTo];
      const message = String(msg.value || '').trim();
      if (!from) { new Notice('Select From'); fromSel.focus(); return; }
      if (to !== 'To all' && (!Array.isArray(to) || !to.length)) { new Notice('Select at least one recipient (or To all)'); return; }
      if (!message) { new Notice('Message required'); msg.focus(); return; }
      send.disabled = true;
      try {
        await this.plugin.sendChatMessage({ from, to, message });
        new Notice('Chat message sent ✓');
        this.close();
      } catch (e) {
        console.error('[agentic-dashboard] chat send failed', e);
        new Notice('Agentic dashboard: could not send chat message');
        send.disabled = false;
      }
    });

    msg.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send.click(); }
    });
  }

  onClose() { this.contentEl.empty(); }
}

class HdProjectModal extends Modal {
  constructor(app, plugin, existingPath = null) {
    super(app); this.plugin = plugin; this.editingPath = existingPath;
  }

  onOpen() {
    this.titleEl.setText(this.editingPath ? 'Edit Project' : 'Project');
    this.modalEl.addClass('hd-modal');
    const form = this.contentEl.createDiv({ cls: 'hd-form' });

    const projFolder = String(this.plugin.settings.projectsFolder || 'Projects').trim().replace(/^\/+|\/+$/g, '') || 'Projects';
    const editRow = form.createDiv({ cls: 'hd-form-row' });
    editRow.createEl('label', { text: 'Edit existing project' });
    const editPick = editRow.createEl('select', { cls: 'hd-input dropdown' });
    editPick.createEl('option', { value: '', text: 'Create new project' });
    this.plugin.markdownFilesIn(projFolder).sort((a,b)=>b.stat.mtime-a.stat.mtime)
      .forEach((f) => editPick.createEl('option', { value: f.path, text: f.basename }));
    if (this.editingPath) editPick.value = this.editingPath;

    const subRow = form.createDiv({ cls: 'hd-form-row' });
    subRow.createEl('label', { text: 'Folder / subfolder (optional)' });
    const subPick = subRow.createEl('select', { cls: 'hd-input dropdown' });
    const refreshSubfolders = (keep) => {
      const current = keep ?? subPick.value;
      subPick.innerHTML = '';
      subPick.createEl('option', { value: '', text: '(Projects root)' });
      this.plugin.listSubfolders(projFolder).forEach((p) => {
        const rel = p.slice(projFolder.length).replace(/^\/+/, '');
        subPick.createEl('option', { value: rel, text: rel });
      });
      if ([...subPick.options].some((o) => o.value === current)) subPick.value = current;
    };
    refreshSubfolders('');

    const newSubRow = form.createDiv({ cls: 'hd-form-row' });
    newSubRow.createEl('label', { text: 'Create subfolder (infinite depth)' });
    const newSubInline = newSubRow.createDiv({ cls: 'hd-inline-row' });
    const newSubName = newSubInline.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'Name or path (e.g. Client/2026/Phase2)' } });
    const newSubBtn = newSubInline.createEl('button', { text: 'Create', attr: { type: 'button' } });
    newSubBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const n = String(newSubName.value || '').trim();
      if (!n) { new Notice('Enter a subfolder name or path'); return; }
      try {
        const base = subPick.value ? `${projFolder}/${subPick.value}` : projFolder;
        const created = await this.plugin.createSubfolder(base, n);
        const rel = created.slice(projFolder.length).replace(/^\/+/, '');
        newSubName.value = '';
        refreshSubfolders(rel);
        new Notice(`Subfolder ready: ${created}`);
      } catch (err) {
        console.error('[agentic-dashboard] create project subfolder failed', err);
        new Notice(`Agentic dashboard: ${err.message || 'could not create subfolder'}`);
      }
    });

    const nameRow = form.createDiv({ cls: 'hd-form-row' });
    nameRow.createEl('label', { text: 'Project name' });
    const name = nameRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'Project name' } });

    const meta = form.createDiv({ cls: 'hd-form-row hd-form-inline' });
    const sWrap = meta.createDiv();
    sWrap.createEl('label', { text: 'Status' });
    const status = sWrap.createEl('select', { cls: 'hd-input dropdown' });
    ['planning','active','on-hold','completed','archived'].forEach((s) => status.createEl('option', { value: s, text: s }));
    status.value = 'planning';
    const pWrap = meta.createDiv();
    pWrap.createEl('label', { text: 'Phase' });
    const phase = pWrap.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'e.g. Phase 2' } });

    const instRow = form.createDiv({ cls: 'hd-form-row' });
    instRow.createEl('label', { text: 'Instructions / goal' });
    const instructions = instRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 3, placeholder: 'Project goal, constraints, instructions…' } });

    // Linked artifacts picker
    const linkTypes = [
      ['meeting','Meetings','meetingsFolder','Meetings'], ['task','Tasks','tasksFolder','Tasks'], ['thought','Thoughts','inboxFolder','Inbox'], ['idea','Ideas','inboxFolder','Inbox'],
      ['book','Books','booksFolder','Books'], ['movie','Movies','moviesFolder','Movies'], ['reflection','Reflections','reflectionsFolder','Reflections'],
      ['todo','To Do','todosFolder','To Do'], ['article','Articles','articlesFolder','Articles'], ['tool','Tools','toolsFolder','Tools'],
      ['skill','Skills','skillsFolder','Skills'], ['memory','Memories','memoriesFolder','Memories'], ['prompt','Prompts','promptsFolder','Prompts'],
    ];
    const linksRow = form.createDiv({ cls: 'hd-form-row' });
    linksRow.createEl('label', { text: 'Link artifacts / notes' });
    const linkControls = linksRow.createDiv({ cls: 'hd-form-inline' });
    const typeSel = linkControls.createEl('select', { cls: 'hd-input dropdown' });
    linkTypes.forEach(([k,l]) => typeSel.createEl('option', { value: k, text: l }));
    const noteSel = linkControls.createEl('select', { cls: 'hd-input dropdown' });
    const addLink = linkControls.createEl('button', { text: 'Add link' });
    const linksArea = linksRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 5, placeholder: '- [[path|Name]] or custom text…' } });
    const refreshNotes = () => {
      const k = typeSel.value;
      const def = linkTypes.find((x)=>x[0]===k) || linkTypes[0];
      const folder = String(this.plugin.settings[def[2]] || def[3] || '').trim();
      noteSel.innerHTML = '';
      noteSel.createEl('option', { value: '', text: 'Select note' });
      if (folder) this.plugin.markdownFilesIn(folder).sort((a,b)=>b.stat.mtime-a.stat.mtime).slice(0,150)
        .forEach((f) => noteSel.createEl('option', { value: f.path, text: f.basename }));
    };
    typeSel.addEventListener('change', refreshNotes); refreshNotes();
    addLink.addEventListener('click', (e) => { e.preventDefault(); const p = noteSel.value; if (!p) return; const f = this.app.vault.getAbstractFileByPath(p); const base = f?.basename || p; const line = `- [[${p}|${base}]]`; const cur = linksArea.value.trim(); linksArea.value = cur ? cur + '\n' + line : line; noteSel.value = ''; });

    const customRow = form.createDiv({ cls: 'hd-form-row' });
    customRow.createEl('label', { text: 'Notes / custom content' });
    const custom = customRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 4, placeholder: 'Freeform notes, links, context…' } });

    const taskRow = form.createDiv({ cls: 'hd-form-row' });
    taskRow.createEl('label', { text: 'Tasks / to-do checklist' });
    const tasks = taskRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 4, placeholder: '- [ ] Task one\n- [ ] Task two' } });

    const tableRow = form.createDiv({ cls: 'hd-form-row' });
    tableRow.createEl('label', { text: 'Table (markdown)' });
    const table = tableRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: 4, placeholder: '| Col A | Col B |\n| --- | --- |\n| ... | ... |' } });

    const hint = form.createDiv({ cls: 'hd-form-hint' });
    hint.setText('Project = hub note in Projects folder. Link meetings/tasks/artifacts, or write custom notes, tasks, and tables.');

    const loadProject = async (path) => {
      this.editingPath = path || null; this.titleEl.setText(this.editingPath ? 'Edit Project' : 'Project'); save.setText(this.editingPath ? 'Update Project' : 'Save Project');
      if (!path) {
        name.value=''; status.value='planning'; phase.value=''; instructions.value=''; linksArea.value=''; custom.value=''; tasks.value=''; table.value='';
        refreshSubfolders('');
        return;
      }
      const f = this.app.vault.getAbstractFileByPath(path); if (!(f instanceof TFile)) return;
      const raw = await this.app.vault.read(f);
      const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
      const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$','m')); if(!m) return ''; let v=m[1].trim(); if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'"))) v=v.slice(1,-1); return v; };
      const sec = (h) => { const m = raw.match(new RegExp('^## ' + h + '\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))','m')); return m?m[1].trim():''; };
      name.value = get('project_name') || f.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{6}\s+-\s+/, '');
      status.value = get('status') || 'planning'; phase.value = get('phase') || '';
      instructions.value = sec('Instructions / goal'); linksArea.value = sec('Linked Artifacts'); custom.value = sec('Notes'); tasks.value = sec('Tasks'); table.value = sec('Table');
      const parent = f.parent?.path || projFolder;
      const rel = parent === projFolder ? '' : parent.startsWith(projFolder + '/') ? parent.slice(projFolder.length + 1) : '';
      refreshSubfolders(rel);
    };
    editPick.addEventListener('change', () => loadProject(editPick.value));

    const btnRow = form.createDiv({ cls: 'hd-form-btns' });
    const cancel = btnRow.createEl('button', { text: 'Cancel' });
    const save = btnRow.createEl('button', { cls: 'mod-cta', text: this.editingPath ? 'Update Project' : 'Save Project' });
    cancel.addEventListener('click', () => this.close());
    save.addEventListener('click', async () => {
      const v = name.value.trim(); if (!v) { name.focus(); return; }
      try {
        const iso = new Date().toISOString(); const dateStr = ymd(new Date());
        const build = (created, timeStr, oldStatus) => [
          '---','type: project',`project_name: ${JSON.stringify(v)}`,`status: ${status.value || oldStatus || 'planning'}`,`phase: ${JSON.stringify(phase.value.trim())}`,
          `created: ${created || iso}`,`updated: ${iso}`,`date: ${dateStr}`,`time: ${timeStr || ''}`,'tags: [project]','---','',
          `# ${v}`,'','## Instructions / goal',instructions.value.trim(),'','## Linked Artifacts',linksArea.value.trim(),'','## Notes',custom.value.trim(),'','## Tasks',tasks.value.trim(),'','## Table',table.value.trim(),''
        ].join('\n');
        if (this.editingPath) {
          let f = this.app.vault.getAbstractFileByPath(this.editingPath); if (!(f instanceof TFile)) throw new Error('Project file not found');
          const targetFolder = subPick.value ? `${projFolder}/${String(subPick.value).replace(/^\/+|\/+$/g,'')}` : projFolder;
          if ((f.parent?.path || '') !== targetFolder) {
            f = await this.plugin.moveNoteToFolder(f, targetFolder);
            this.editingPath = f.path;
          }
          const raw = await this.app.vault.read(f); const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || [,''])[1];
          const get = (k) => { const m = fm.match(new RegExp('^' + k + ':\\s*(.*)$','m')); if(!m) return ''; let v=m[1].trim(); if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'"))) v=v.slice(1,-1); return v; };
          await this.app.vault.modify(f, build(get('created'), get('time'), get('status')));
          new Notice('Project updated ✓');
        } else {
          await this.plugin.captureToInbox('project', v, { status: status.value, phase: phase.value.trim(), instructions: instructions.value.trim(), links: linksArea.value.trim(), notes: custom.value.trim(), tasks: tasks.value.trim(), table: table.value.trim(), subfolder: String(subPick.value || '').trim() });
          new Notice('Project saved ✓');
        }
        this.close(); this.plugin.refreshViews(400);
      } catch (e) { console.error('[agentic-dashboard] project save failed', e); new Notice('Agentic dashboard: could not save project'); }
    });
    if (this.editingPath) loadProject(this.editingPath);
    name.focus();
  }

  onClose() { this.contentEl.empty(); }
}

/* ════════════════════════════════════════════════════════════════
   ✦ Todo list modal (internal tool, dedicated To Do folder)
   ════════════════════════════════════════════════════════════════ */

class HdTodoModal extends Modal {
  constructor(app, plugin, opts = {}) {
    super(app); this.plugin = plugin; this.opts = opts || {};
    this.todoData = null; // { items:[], path:null, prefix:'', suffix:'' }
  }

  async attachTodoToNote(todoFile, attachToPath) {
    return this.plugin.attachTodoToNote(todoFile, attachToPath);
  }
  onOpen() {
    this.titleEl.setText('Todo list');
    this.modalEl.addClass('hd-modal');
    const root = this.contentEl.createDiv({ cls: 'hd-form' });
    const topBtns = root.createDiv({ cls: 'hd-form-btns' });
    const closeBtn = topBtns.createEl('button', { text: 'Close' });
    closeBtn.addEventListener('click', () => this.close());
    const attachToPath = String(this.opts.attachToPath || '').trim().replace(/\\/g, '/');
    const attachFile = attachToPath ? this.app.vault.getAbstractFileByPath(attachToPath) : null;
    const attachLabel = attachFile instanceof TFile ? attachFile.basename : '';

    root.createEl('h4', { text: 'Create To Do note (inventory)' });
    if (attachLabel) {
      const ctx = root.createDiv({ cls: 'hd-form-row' });
      ctx.createEl('div', { text: `Will attach to: ${attachLabel}`, cls: 'setting-item-description' });
    }
    const nameRow = root.createDiv({ cls: 'hd-form-row' });
    nameRow.createEl('label', { text: 'To Do name (optional)' });
    const name = nameRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'To Do list' } });
    const itemsRow = root.createDiv({ cls: 'hd-form-row' });
    itemsRow.createEl('label', { text: 'Items (one per line)' });
    const itemsIn = itemsRow.createEl('textarea', { cls: 'hd-input hd-textarea', attr: { rows: '5', placeholder: 'Buy milk\nCall dentist' } });
    const createBtn = root.createEl('button', { cls: 'mod-cta', text: attachLabel ? `Create To Do and attach to ${attachLabel}` : 'Create To Do note' });
    createBtn.addEventListener('click', async () => {
      try {
        const n = sanitizeName(name.value.trim());
        const items = String(itemsIn.value || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
        if (!items.length) return new Notice('Add at least one to-do item');
        const folder = await this.plugin.ensureVaultFolder(this.plugin.settings.todosFolder || 'To Do', 'To Do');
        const base = sanitizeName(n || items[0].slice(0, 60) || 'To Do list');
        let p = `${folder}/${base}.md`;
        let i = 1;
        while (this.app.vault.getAbstractFileByPath(p)) p = `${folder}/${base} ${++i}.md`;
        const nowD = new Date();
        const now = nowD.toISOString();
        const dateStr = ymd(nowD);
        const timeStr = `${pad2(nowD.getHours())}${pad2(nowD.getMinutes())}${pad2(nowD.getSeconds())}`;
        const body = `---\ntype: todo\nstatus: open\ncreated: ${now}\nupdated: ${now}\ndate: ${dateStr}\ntime: ${timeStr}\ntags: [todo]\n---\n\n# ${base}\n\n${items.map((it) => `- [ ] ${it}`).join('\n')}\n`;
        const file = await this.app.vault.create(p, body);
        if (this.plugin.settings.linkNotes) {
          await this.plugin.linkIntoDaily(ymd(new Date()), '## To Do', `- ${this.plugin.linkFor(base, file.path)}`);
        }
        if (attachToPath) await this.attachTodoToNote(file, attachToPath);
        if (typeof this.opts.onCreated === 'function') await this.opts.onCreated(file);
        await this.app.workspace.getLeaf(false).openFile(file);
        new Notice(attachLabel ? `To Do created and attached to ${attachLabel} ✓` : 'To Do note created ✓');
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) { console.error(e); new Notice('Could not create To Do'); }
    });

    root.createEl('hr');
    root.createEl('h4', { text: 'Attach existing To Do (inventory)' });
    const attachRow = root.createDiv({ cls: 'hd-form-row' });
    attachRow.createEl('label', { text: 'Existing To Do note' });
    const attachPick = attachRow.createEl('select', { cls: 'hd-input dropdown' });
    attachPick.createEl('option', { value: '', text: 'Select a To Do note…' });
    const tf = String(this.plugin.settings.todosFolder || 'To Do').trim().replace(/^\/+|\/+$/g, '');
    this.plugin.markdownFilesIn(tf)
      .sort((a, b) => b.stat.mtime - a.stat.mtime)
      .slice(0, 200)
      .forEach((f) => attachPick.createEl('option', { value: f.path, text: f.path }));
    const attachTargetRow = root.createDiv({ cls: 'hd-form-row' });
    attachTargetRow.createEl('label', { text: 'Attach to note path (meeting/task/note)' });
    const attachTarget = attachTargetRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'Meetings/Note.md or Tasks/Note.md', value: attachToPath } });
    const attachBtn = root.createEl('button', { text: 'Attach existing To Do' });
    attachBtn.addEventListener('click', async () => {
      try {
        const p = String(attachPick.value || '').trim();
        const target = String(attachTarget.value || '').trim().replace(/\\/g, '/');
        if (!p) return new Notice('Select a To Do note');
        if (!target) return new Notice('Enter target note path');
        const f = this.app.vault.getAbstractFileByPath(p);
        if (!(f instanceof TFile)) return new Notice('To Do note not found');
        await this.attachTodoToNote(f, target);
        new Notice('To Do attached ✓');
        this.close();
        this.plugin.refreshViews(400);
      } catch (e) { console.error(e); new Notice('Could not attach To Do'); }
    });

    root.createEl('hr');
    root.createEl('h4', { text: 'Edit existing to-do list' });
    const pathRow = root.createDiv({ cls: 'hd-form-row' });
    pathRow.createEl('label', { text: 'To Do note path' });
    const pathIn = pathRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'To Do/My list.md' } });
    const loadBtn = root.createEl('button', { text: 'Load to-do list' });
    this.editorWrap = root.createDiv({ cls: 'hd-table-editor' });

    loadBtn.addEventListener('click', async () => {
      const p = String(pathIn.value || '').trim().replace(/\\/g, '/');
      if (!p) return new Notice('Enter To Do note path');
      const f = this.app.vault.getAbstractFileByPath(p);
      if (!(f instanceof TFile)) return new Notice('To Do note not found');
      const content = await this.app.vault.read(f);
      const parsed = this.parseTodoList(content);
      if (!parsed) return new Notice('No checklist found in note');
      this.todoData = { ...parsed, path: p };
      this.renderEditor();
    });

    const active = this.app.workspace.getActiveFile();
    if (active && active.extension === 'md') {
      const tf = String(this.plugin.settings.todosFolder || 'To Do').trim().replace(/^\/+|\/+$/g, '');
      if (tf && active.path.startsWith(tf + '/')) pathIn.value = active.path;
    }
  }

  parseTodoList(content) {
    const lines = content.split(/\r?\n/);
    const items = [];
    let first = -1, last = -1;
    for (let i = 0; i < lines.length; i++) {
      if (/^\s*-\s*\[[ xX]\]/.test(lines[i])) { if (first < 0) first = i; last = i; items.push(lines[i]); }
      else if (first >= 0 && lines[i].trim() === '') { last = i; }
      else if (first >= 0) break;
    }
    if (!items.length) return null;
    return { items, prefix: lines.slice(0, first).join('\n'), suffix: lines.slice(last + 1).join('\n') };
  }

  renderEditor() {
    this.editorWrap.empty();
    if (!this.todoData) return;
    const d = this.todoData;
    const controls = this.editorWrap.createDiv({ cls: 'hd-table-controls' });
    const addRow = controls.createEl('button', { text: '+ Item' });
    const save = controls.createEl('button', { cls: 'mod-cta', text: 'Save to-do list' });
    const list = this.editorWrap.createDiv();
    d.items.forEach((line, idx) => {
      const row = list.createDiv({ cls: 'hd-inline-fields' });
      row.style.marginBottom = '6px';
      const cb = row.createEl('input', { attr: { type: 'checkbox' } });
      cb.checked = /^\s*-\s*\[[xX]\]/.test(line);
      const inp = row.createEl('input', { cls: 'hd-input', attr: { type: 'text', value: line.replace(/^\s*-\s*\[[ xX]\]\s*/, '') } });
      inp.style.flex = '1';
      const del = row.createEl('button', { text: '−' });
      cb.addEventListener('change', () => { d.items[idx] = `- [${cb.checked ? 'x' : ' '}] ${inp.value}`; });
      inp.addEventListener('input', () => { d.items[idx] = `- [${cb.checked ? 'x' : ' '}] ${inp.value}`; });
      del.addEventListener('click', () => { d.items.splice(idx, 1); this.renderEditor(); });
    });
    addRow.addEventListener('click', () => { d.items.push('- [ ] '); this.renderEditor(); });
    save.addEventListener('click', async () => {
      try {
        const f = this.app.vault.getAbstractFileByPath(d.path);
        if (!(f instanceof TFile)) return new Notice('To Do note not found');
        let next = (d.prefix ? d.prefix + '\n' : '') + d.items.join('\n') + (d.suffix ? '\n' + d.suffix : '');
        const allDone = d.items.length > 0 && d.items.every((l) => /^\s*-\s*\[[xX]\]/.test(l));
        const nextStatus = allDone ? 'done' : 'open';
        if (/^updated:\s*/m.test(next)) next = next.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
        else if (/^created:\s*/m.test(next)) next = next.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
        if (/^status:\s*\w+/m.test(next)) next = next.replace(/^status:\s*\w+/m, `status: ${nextStatus}`);
        else if (/^type:\s*todo/m.test(next)) next = next.replace(/^(type:\s*todo.*)$/m, `$1\nstatus: ${nextStatus}`);
        if (nextStatus === 'done') {
          if (/^finished_date:\s*/m.test(next)) next = next.replace(/^finished_date:\s*.*$/m, `finished_date: ${ymd(new Date())}`);
          else if (/^updated:\s*/m.test(next)) next = next.replace(/^(updated:\s*.*)$/m, `$1\nfinished_date: ${ymd(new Date())}`);
        } else {
          next = next.replace(/^finished_date:\s*.*\n?/m, '');
        }
        await this.app.vault.modify(f, next);
        if (allDone && this.plugin.settings.linkNotes) {
          await this.plugin.linkIntoDaily(ymd(new Date()), '## To Do', `- ✓ ${this.plugin.linkFor(f.basename, f.path)}`);
        }
        new Notice('To-do list saved ✓');
      } catch (e) { console.error(e); new Notice('Could not save to-do list'); }
    });
  }

  onClose() { this.contentEl.empty(); }
}

/* ════════════════════════════════════════════════════════════════
   ✦ Table tool modal (Phase 2 simple tool)
   ════════════════════════════════════════════════════════════════ */

class HdTableToolModal extends Modal {
  constructor(app, plugin) {
    super(app); this.plugin = plugin;
    this.tableData = null; // { headers:[], rows:[[]], path:null, prefix:'', suffix:'' }
  }

  onOpen() {
    this.titleEl.setText('Table tool');
    this.modalEl.addClass('hd-modal');
    const root = this.contentEl.createDiv({ cls: 'hd-form' });
    const topBtns = root.createDiv({ cls: 'hd-form-btns' });
    const closeBtn = topBtns.createEl('button', { text: 'Close' });
    closeBtn.addEventListener('click', () => this.close());

    // ── Add table to target note ──
    root.createEl('h4', { text: 'Add table to note' });
    const targetRow = root.createDiv({ cls: 'hd-form-row' });
    targetRow.createEl('label', { text: 'Target note path' });
    const target = targetRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'Project/Note.md (blank = active note)' } });
    const nameRow = root.createDiv({ cls: 'hd-form-row' });
    nameRow.createEl('label', { text: 'Table heading (optional)' });
    const name = nameRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'Table' } });
    const dims = root.createDiv({ cls: 'hd-form-row' });
    dims.createEl('label', { text: 'Size (rows x columns)' });
    const dimWrap = dims.createDiv({ cls: 'hd-inline-fields' });
    const rowsIn = dimWrap.createEl('input', { cls: 'hd-input', attr: { type: 'number', min: '1', value: '3', style: 'width:80px' } });
    dimWrap.createSpan({ text: ' x ' });
    const colsIn = dimWrap.createEl('input', { cls: 'hd-input', attr: { type: 'number', min: '1', value: '3', style: 'width:80px' } });
    const createBtn = root.createEl('button', { cls: 'mod-cta', text: 'Add table to note' });
    createBtn.addEventListener('click', async () => {
      const n = sanitizeName(name.value.trim());
      const r = Math.max(1, parseInt(rowsIn.value, 10) || 3);
      const c = Math.max(1, parseInt(colsIn.value, 10) || 3);
      try {
        const rawTarget = String(target.value || '').trim().replace(/\\/g, '/');
        let file = rawTarget ? this.app.vault.getAbstractFileByPath(rawTarget) : this.app.workspace.getActiveFile();
        if (!(file instanceof TFile) || file.extension !== 'md') return new Notice('Target markdown note not found');
        const headers = Array.from({ length: c }, (_, i) => `Col ${i + 1}`);
        const sep = Array.from({ length: c }, () => '---');
        const body = Array.from({ length: r }, () => `| ${Array.from({ length: c }, () => '').join(' | ')} |`);
        const table = [`| ${headers.join(' | ')} |`, `| ${sep.join(' | ')} |`, ...body].join('\n');
        const block = `${n ? `\n## ${n}\n\n` : '\n'}${table}\n`;
        await this.app.vault.process(file, (content) => {
          let out = content.replace(/\s*$/, '') + '\n' + block;
          if (/^updated:\s*/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
          else if (/^created:\s*/m.test(out)) out = out.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
          return out;
        });
        await this.app.workspace.getLeaf(false).openFile(file);
        new Notice('Table added to note ✓');
        this.close();
      } catch (e) { console.error(e); new Notice('Could not add table'); }
    });

    root.createEl('hr');
    // ── Edit existing ──
    root.createEl('h4', { text: 'Edit existing table' });
    const pathRow = root.createDiv({ cls: 'hd-form-row' });
    pathRow.createEl('label', { text: 'Table note path' });
    const pathIn = pathRow.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'Project/Notes/My table.md' } });
    const loadBtn = root.createEl('button', { text: 'Load table' });
    this.editorWrap = root.createDiv({ cls: 'hd-table-editor' });

    loadBtn.addEventListener('click', async () => {
      const p = String(pathIn.value || '').trim().replace(/\\/g, '/');
      if (!p) return new Notice('Enter table note path');
      const f = this.app.vault.getAbstractFileByPath(p);
      if (!(f instanceof TFile)) return new Notice('Table note not found');
      const content = await this.app.vault.read(f);
      const parsed = this.parseFirstTable(content);
      if (!parsed) return new Notice('No markdown table found in note');
      this.tableData = { ...parsed, path: p };
      this.renderEditor();
    });

    // convenience: preload active file if it's a table
    const active = this.app.workspace.getActiveFile();
    if (active && active.extension === 'md') {
      const cache = this.app.metadataCache.getFileCache(active);
      const tf = String(this.plugin.settings.tablesFolder || '').trim().replace(/^\/+|\/+$/g, '');
      if (cache?.frontmatter?.type === 'table' || (tf && active.path.startsWith(tf + '/'))) {
        pathIn.value = active.path;
      }
    }
    name.focus();
  }

  parseFirstTable(content) {
    const lines = content.split(/\r?\n/);
    let start = -1;
    for (let i = 0; i < lines.length - 1; i++) {
      if (/^\s*\|/.test(lines[i]) && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) { start = i; break; }
    }
    if (start < 0) return null;
    let end = start;
    while (end < lines.length && /^\s*\|/.test(lines[end])) end++;
    const tableLines = lines.slice(start, end);
    const parseRow = (ln) => ln.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
    const headers = parseRow(tableLines[0]);
    const rows = tableLines.slice(2).map(parseRow).map(r => {
      while (r.length < headers.length) r.push('');
      return r.slice(0, headers.length);
    });
    return { headers, rows, prefix: lines.slice(0, start).join('\n'), suffix: lines.slice(end).join('\n') };
  }

  buildTableMd() {
    const { headers, rows } = this.tableData;
    const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
    const head = `| ${headers.map(esc).join(' | ')} |`;
    const sep = `| ${headers.map(() => '---').join(' | ')} |`;
    const body = rows.map(r => `| ${headers.map((_, i) => esc(r[i] ?? '')).join(' | ')} |`);
    return [head, sep, ...body].join('\n');
  }

  renderEditor() {
    this.editorWrap.empty();
    if (!this.tableData) return;
    const d = this.tableData;
    const controls = this.editorWrap.createDiv({ cls: 'hd-table-controls' });
    const addRow = controls.createEl('button', { text: '+ Row' });
    const addCol = controls.createEl('button', { text: '+ Col' });
    const delRow = controls.createEl('button', { text: '− Row' });
    const delCol = controls.createEl('button', { text: '− Col' });
    const save = controls.createEl('button', { cls: 'mod-cta', text: 'Save table' });

    const wrap = this.editorWrap.createDiv({ cls: 'hd-table-grid-wrap' });
    wrap.style.overflowX = 'auto';
    const tbl = wrap.createEl('table', { cls: 'hd-table-grid' });
    const thead = tbl.createEl('thead').createEl('tr');
    d.headers.forEach((h, ci) => {
      const th = thead.createEl('th');
      const inp = th.createEl('input', { cls: 'hd-input', attr: { type: 'text', value: h } });
      inp.addEventListener('input', () => { d.headers[ci] = inp.value; });
    });
    const tbody = tbl.createEl('tbody');
    d.rows.forEach((row, ri) => {
      const tr = tbody.createEl('tr');
      d.headers.forEach((_, ci) => {
        const td = tr.createEl('td');
        const inp = td.createEl('input', { cls: 'hd-input', attr: { type: 'text', value: row[ci] ?? '' } });
        inp.addEventListener('input', () => { d.rows[ri][ci] = inp.value; });
      });
    });

    addRow.addEventListener('click', () => { d.rows.push(Array(d.headers.length).fill('')); this.renderEditor(); });
    addCol.addEventListener('click', () => { const n = `Col ${d.headers.length + 1}`; d.headers.push(n); d.rows.forEach(r => r.push('')); this.renderEditor(); });
    delRow.addEventListener('click', () => { if (d.rows.length > 1) { d.rows.pop(); this.renderEditor(); } });
    delCol.addEventListener('click', () => { if (d.headers.length > 1) { d.headers.pop(); d.rows.forEach(r => r.pop()); this.renderEditor(); } });
    save.addEventListener('click', async () => {
      try {
        const f = this.app.vault.getAbstractFileByPath(d.path);
        if (!(f instanceof TFile)) return new Notice('Table note not found');
        let next = (d.prefix ? d.prefix + '\n' : '') + this.buildTableMd() + (d.suffix ? '\n' + d.suffix : '');
        // update frontmatter updated timestamp
        if (/^updated:\s*/m.test(next)) next = next.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
        else if (/^created:\s*/m.test(next)) next = next.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
        await this.app.vault.modify(f, next);
        new Notice('Table saved ✓');
      } catch (e) { console.error(e); new Notice('Could not save table'); }
    });
  }

  onClose() { this.contentEl.empty(); }
}

/* ════════════════════════════════════════════════════════════════
   ✦ Settings tab
   ════════════════════════════════════════════════════════════════ */

class AgenticDashboardSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  getSettingDefinitions() {
    const D = DEFAULT_SETTINGS;
    return [
      {
        name: 'Open dashboard at startup',
        desc: 'Automatically open the dashboard when the app starts.',
        control: { type: 'toggle', key: 'openOnStartup', defaultValue: D.openOnStartup },
      },
      {
        name: 'Link notes together',
        desc: 'Connect daily notes, meetings and captures with links (follows your Files and links format preference). Linking a capture or meeting also creates that daily note if missing.',
        control: { type: 'toggle', key: 'linkNotes', defaultValue: D.linkNotes },
      },
      {
        type: 'group',
        heading: 'Folders',
        items: [
          { name: 'Journal folder', desc: 'Daily notes (YYYY-MM-DD.md).', control: { type: 'folder', key: 'journalFolder', defaultValue: D.journalFolder } },
          { name: 'Meetings folder', desc: 'Meeting notes.', control: { type: 'folder', key: 'meetingsFolder', defaultValue: D.meetingsFolder } },
          { name: 'Tasks folder', desc: 'Task notes.', control: { type: 'folder', key: 'tasksFolder', defaultValue: D.tasksFolder } },
          { name: 'Briefing folder', desc: 'Briefing notes (daily/morning/evening/night).', control: { type: 'folder', key: 'dailyBriefingFolder', defaultValue: D.dailyBriefingFolder } },
          { name: 'Inbox folder', desc: 'Quick captures: Thought and Idea notes.', control: { type: 'folder', key: 'inboxFolder', defaultValue: D.inboxFolder } },
          { name: 'To Do folder', desc: 'To Do list notes (internal tool).', control: { type: 'folder', key: 'todosFolder', defaultValue: D.todosFolder } },
          { name: 'Books folder', desc: 'Book rich-form notes.', control: { type: 'folder', key: 'booksFolder', defaultValue: D.booksFolder } },
          { name: 'Movies folder', desc: 'Movie rich-form notes.', control: { type: 'folder', key: 'moviesFolder', defaultValue: D.moviesFolder } },
          { name: 'Resources folder', desc: 'Files offered by the + picker in Book and Movie forms.', control: { type: 'folder', key: 'resourcesFolder', defaultValue: D.resourcesFolder } },
          { name: 'Reflections folder', desc: 'Reflection rich-form notes.', control: { type: 'folder', key: 'reflectionsFolder', defaultValue: D.reflectionsFolder } },
          { name: 'Articles folder', desc: 'Article notes.', control: { type: 'folder', key: 'articlesFolder', defaultValue: D.articlesFolder } },
          { name: 'Tools folder', desc: 'Tool notes.', control: { type: 'folder', key: 'toolsFolder', defaultValue: D.toolsFolder } },
          { name: 'Skills folder', desc: 'Skill notes.', control: { type: 'folder', key: 'skillsFolder', defaultValue: D.skillsFolder } },
          { name: 'Memories folder', desc: 'Memory notes.', control: { type: 'folder', key: 'memoriesFolder', defaultValue: D.memoriesFolder } },
          { name: 'Prompts folder', desc: 'Prompt notes (plan/build/debug/one-shot/guardrails/orchestration).', control: { type: 'folder', key: 'promptsFolder', defaultValue: D.promptsFolder } },
          { name: 'Projects folder', desc: 'Project hub notes linking tasks, meetings, artifacts, and notes.', control: { type: 'folder', key: 'projectsFolder', defaultValue: D.projectsFolder } },
          { name: 'Chat folder', desc: 'Daily chat notes (one note per day).', control: { type: 'folder', key: 'chatFolder', defaultValue: D.chatFolder } },
          { name: 'Dashboard note', desc: 'Name of your dashboard note — new daily notes link to it. Leave empty for no link.', control: { type: 'text', key: 'dashboardNote', defaultValue: D.dashboardNote } },
        ],
      },
      {
        type: 'group',
        heading: 'Media',
        items: [
          { name: 'Hero video path', desc: 'Vault-relative video for the hero banner (leave empty for gradient).', control: { type: 'file', key: 'videoPath', defaultValue: D.videoPath } },
          { name: 'Poster image (desktop)', desc: 'Vault-relative fallback image shown when there is no video.', control: { type: 'file', key: 'posterPath', defaultValue: D.posterPath } },
          { name: 'Poster image (mobile)', desc: 'Vault-relative fallback image for phones.', control: { type: 'file', key: 'posterPhonePath', defaultValue: D.posterPhonePath } },
        ],
      },
      {
        name: 'Max tasks shown',
        desc: 'Cap for the tasks today card.',
        control: { type: 'number', key: 'tasksCap', defaultValue: D.tasksCap, min: 1, max: 100 },
      },
      {
        name: 'Auto refresh (seconds)',
        desc: 'How often dashboard data refreshes (0 disables).',
        control: { type: 'number', key: 'refreshSeconds', defaultValue: D.refreshSeconds, min: 0, max: 3600 },
      },
      {
        name: 'Show weather',
        desc: 'Show live temperature beside the clock in the hero (Open-Meteo, no API key).',
        control: { type: 'toggle', key: 'weatherEnabled', defaultValue: D.weatherEnabled },
      },
      {
        name: 'Weather city',
        desc: 'City name to fetch weather for (e.g. Dhaka).',
        control: { type: 'text', key: 'weatherCity', defaultValue: D.weatherCity },
      },
      {
        name: 'Weather units',
        desc: 'Temperature unit for the weather chip.',
        control: { type: 'dropdown', key: 'weatherUnits', defaultValue: D.weatherUnits, options: {
          metric: 'Celsius (°C)',
          imperial: 'Fahrenheit (°F)',
        }},
      },
      {
        name: 'Clock format',
        desc: 'Display times in 12-hour or 24-hour format on the dashboard.',
        control: { type: 'dropdown', key: 'timeFormat', defaultValue: D.timeFormat, options: {
          '24h': '24-hour (14:30)',
          '12h': '12-hour (2:30 PM)',
        }},
      },
    ];
  }

  getControlValue(key) {
    return this.plugin.settings[key];
  }

  async setControlValue(key, value) {
    if (key === 'tasksCap' || key === 'refreshSeconds') {
      const n = parseInt(value, 10);
      if (isNaN(n) || n < 0) return;
      this.plugin.settings[key] = n;
    } else if (typeof value === 'string') {
      this.plugin.settings[key] = value.trim();
    } else {
      this.plugin.settings[key] = value;
    }
    await this.plugin.saveSettings();
    if (key === 'weatherEnabled' || key === 'weatherCity' || key === 'weatherUnits') {
      this.plugin.weather.data = null;
      this.plugin.refreshViews(400);
    }
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();

    const heading = (name, desc) => {
      const s = new Setting(containerEl).setName(name);
      if (desc) s.setDesc(desc);
      s.setHeading();
    };

    heading('Behavior');
    new Setting(containerEl)
      .setName('Open dashboard at startup')
      .setDesc('Automatically open the dashboard when Obsidian starts.')
      .addToggle((t) => t.setValue(this.plugin.settings.openOnStartup)
        .onChange(async (v) => { this.plugin.settings.openOnStartup = v; await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Link notes together')
      .setDesc('Connect daily notes, meetings and captures with links. Missing folders/daily notes are created automatically when needed.')
      .addToggle((t) => t.setValue(this.plugin.settings.linkNotes)
        .onChange(async (v) => { this.plugin.settings.linkNotes = v; await this.plugin.saveSettings(); }));

    heading('Folders', 'Vault folders used by Agentic Dashboard. Missing folders are created automatically when a note is saved.');
    new Setting(containerEl)
      .setName('Journal folder')
      .setDesc('Daily notes (YYYY-MM-DD.md).')
      .addText((t) => t.setValue(this.plugin.settings.journalFolder)
        .onChange(async (v) => { this.plugin.settings.journalFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Meetings folder')
      .setDesc('Meeting notes.')
      .addText((t) => t.setValue(this.plugin.settings.meetingsFolder)
        .onChange(async (v) => { this.plugin.settings.meetingsFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Tasks folder')
      .setDesc('Task notes.')
      .addText((t) => t.setValue(this.plugin.settings.tasksFolder || 'Tasks')
        .onChange(async (v) => { this.plugin.settings.tasksFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Briefing folder')
      .setDesc('Briefing notes (daily/morning/evening/night).')
      .addText((t) => t.setValue(this.plugin.settings.dailyBriefingFolder || 'Daily Briefings')
        .onChange(async (v) => { this.plugin.settings.dailyBriefingFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Inbox folder')
      .setDesc('Quick captures: Thought and Idea notes.')
      .addText((t) => t.setValue(this.plugin.settings.inboxFolder)
        .onChange(async (v) => { this.plugin.settings.inboxFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('To Do folder')
      .setDesc('To Do list notes (internal tool).')
      .addText((t) => t.setValue(this.plugin.settings.todosFolder || 'To Do')
        .onChange(async (v) => { this.plugin.settings.todosFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Books folder')
      .setDesc('Book rich-form notes.')
      .addText((t) => t.setValue(this.plugin.settings.booksFolder)
        .onChange(async (v) => { this.plugin.settings.booksFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Movies folder')
      .setDesc('Movie rich-form notes.')
      .addText((t) => t.setValue(this.plugin.settings.moviesFolder)
        .onChange(async (v) => { this.plugin.settings.moviesFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Reflections folder')
      .setDesc('Reflection rich-form notes.')
      .addText((t) => t.setValue(this.plugin.settings.reflectionsFolder)
        .onChange(async (v) => { this.plugin.settings.reflectionsFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Articles folder')
      .setDesc('Article notes.')
      .addText((t) => t.setValue(this.plugin.settings.articlesFolder)
        .onChange(async (v) => { this.plugin.settings.articlesFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Tools folder')
      .setDesc('Tool notes.')
      .addText((t) => t.setValue(this.plugin.settings.toolsFolder || 'Tools')
        .onChange(async (v) => { this.plugin.settings.toolsFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Skills folder')
      .setDesc('Skill notes.')
      .addText((t) => t.setValue(this.plugin.settings.skillsFolder || 'Skills')
        .onChange(async (v) => { this.plugin.settings.skillsFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Memories folder')
      .setDesc('Memory notes.')
      .addText((t) => t.setValue(this.plugin.settings.memoriesFolder || 'Memories')
        .onChange(async (v) => { this.plugin.settings.memoriesFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Prompts folder')
      .setDesc('Prompt notes (plan, build, debug, one-shot, guardrails, orchestration).')
      .addText((t) => t.setValue(this.plugin.settings.promptsFolder || 'Prompts')
        .onChange(async (v) => { this.plugin.settings.promptsFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Projects folder')
      .setDesc('Project hub notes. Projects can link meetings, tasks, thoughts, ideas, books, movies, reflections, todos, tables, articles, tools, skills, memories, and prompts.')
      .addText((t) => t.setValue(this.plugin.settings.projectsFolder || 'Projects')
        .onChange(async (v) => { this.plugin.settings.projectsFolder = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Chat folder')
      .setDesc('Daily chat notes (one note per day).')
      .addText((t) => t.setValue(this.plugin.settings.chatFolder || 'Chat')
        .onChange(async (v) => { this.plugin.settings.chatFolder = v.trim(); await this.plugin.saveSettings(); }));

    heading('Chat');
    new Setting(containerEl)
      .setName('Chat participants')
      .setDesc('Registered names for chat From/To (one per line or comma-separated). Examples: username, opencode, hermes, claude, developer. Only registered names are selectable in chat.')
      .addTextArea((t) => {
        t.setValue((this.plugin.settings.chatParticipants || []).join('\n'));
        t.inputEl.rows = 4;
        t.inputEl.cols = 30;
        t.onChange(async (v) => {
          this.plugin.settings.chatParticipants = v.split(/[\n,]/).map(x => x.trim()).filter(Boolean);
          await this.plugin.saveSettings();
        });
      });

    new Setting(containerEl)
      .setName('Memory environments')
      .setDesc('Environment options for Memory modal/CLI (one per line or comma-separated). Default: desktop, mobile, server.')
      .addTextArea((t) => {
        t.setValue((this.plugin.settings.memoryEnvironments || ['desktop', 'mobile', 'server']).join('\n'));
        t.inputEl.rows = 3;
        t.inputEl.cols = 30;
        t.onChange(async (v) => {
          this.plugin.settings.memoryEnvironments = v.split(/[\n,]/).map(x => x.trim()).filter(Boolean);
          await this.plugin.saveSettings();
        });
      });

    heading('Dashboard');
    new Setting(containerEl)
      .setName('Dashboard note')
      .setDesc('Name of your dashboard note — new daily notes link to it. Leave empty for no link.')
      .addText((t) => t.setValue(this.plugin.settings.dashboardNote)
        .onChange(async (v) => { this.plugin.settings.dashboardNote = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Max tasks shown')
      .setDesc('Cap for the Tasks today card.')
      .addText((t) => t.setValue(String(this.plugin.settings.tasksCap))
        .onChange(async (v) => {
          const n = parseInt(v, 10);
          if (!isNaN(n) && n > 0) { this.plugin.settings.tasksCap = n; await this.plugin.saveSettings(); }
        }));

    new Setting(containerEl)
      .setName('Auto refresh (seconds)')
      .setDesc('How often dashboard data refreshes (0 disables).')
      .addText((t) => t.setValue(String(this.plugin.settings.refreshSeconds))
        .onChange(async (v) => {
          const n = parseInt(v, 10);
          if (!isNaN(n) && n >= 0) { this.plugin.settings.refreshSeconds = n; await this.plugin.saveSettings(); }
        }));

    heading('Media');
    new Setting(containerEl)
      .setName('Hero video path')
      .setDesc('Vault-relative video for the hero banner (leave empty for gradient).')
      .addText((t) => t.setValue(this.plugin.settings.videoPath)
        .onChange(async (v) => { this.plugin.settings.videoPath = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Poster image (desktop)')
      .setDesc('Vault-relative fallback image shown when there is no video.')
      .addText((t) => t.setValue(this.plugin.settings.posterPath)
        .onChange(async (v) => { this.plugin.settings.posterPath = v.trim(); await this.plugin.saveSettings(); }));

    new Setting(containerEl)
      .setName('Poster image (mobile)')
      .setDesc('Vault-relative fallback image for phones.')
      .addText((t) => t.setValue(this.plugin.settings.posterPhonePath)
        .onChange(async (v) => { this.plugin.settings.posterPhonePath = v.trim(); await this.plugin.saveSettings(); }));

    heading('Weather');
    new Setting(containerEl)
      .setName('Clock format')
      .setDesc('Display times in 12-hour or 24-hour format on the dashboard.')
      .addDropdown((d) => d
        .addOption('24h', '24-hour (14:30)')
        .addOption('12h', '12-hour (2:30 PM)')
        .setValue(this.plugin.settings.timeFormat || '24h')
        .onChange(async (v) => {
          this.plugin.settings.timeFormat = v;
          await this.plugin.saveSettings();
          this.plugin.refreshViews(400);
        }));

    new Setting(containerEl)
      .setName('Show weather')
      .setDesc('Show live temperature beside the clock in the hero (Open-Meteo, no API key).')
      .addToggle((t) => t.setValue(this.plugin.settings.weatherEnabled)
        .onChange(async (v) => {
          this.plugin.settings.weatherEnabled = v;
          this.plugin.weather.data = null;
          await this.plugin.saveSettings();
          this.plugin.refreshViews(400);
        }));

    new Setting(containerEl)
      .setName('Weather city')
      .setDesc('City name to fetch weather for (e.g. Dhaka).')
      .addText((t) => t.setValue(this.plugin.settings.weatherCity)
        .onChange(async (v) => {
          this.plugin.settings.weatherCity = v.trim();
          this.plugin.weather.data = null;
          await this.plugin.saveSettings();
          this.plugin.refreshViews(400);
        }));

    new Setting(containerEl)
      .setName('Weather units')
      .setDesc('Temperature unit for the weather chip.')
      .addDropdown((d) => d
        .addOption('metric', 'Celsius (°C)')
        .addOption('imperial', 'Fahrenheit (°F)')
        .setValue(this.plugin.settings.weatherUnits)
        .onChange(async (v) => {
          this.plugin.settings.weatherUnits = v;
          this.plugin.weather.data = null;
          await this.plugin.saveSettings();
          this.plugin.refreshViews(400);
        }));
  }
}

/* ════════════════════════════════════════════════════════════════
   ✦ Plugin
   ════════════════════════════════════════════════════════════════ */

class AgenticDashboardPlugin extends Plugin {
  async onload() {
    await this.loadSettings();
    this.weather = { geo: null, data: null, lastFetch: 0, fetching: false };

    this.registerView(VIEW_TYPE_AGENTIC_DASHBOARD, (leaf) => new AgenticDashboardView(leaf, this));

    this.addRibbonIcon('sparkles', 'Open dashboard', () => this.activateView());
    this.addCommand({
      id: 'open-dashboard',
      name: 'Open dashboard',
      callback: () => this.activateView(),
    });

    this.addSettingTab(new AgenticDashboardSettingTab(this.app, this));
    this.setupMobileKeyboardViewport();

    // agent / automation entry point: obsidian://agentic-dashboard?...
    this.registerObsidianProtocolHandler(
      'agentic-dashboard',
      (params) => this.handleAgentAction(params),
    );

    // official Obsidian CLI commands (Obsidian 1.12.2+): obsidian agentic-dashboard[:action] ...
    if (typeof this.registerCliHandler === 'function') {
      this.registerAgentCliCommands();
    }

    // open the dashboard on startup (native replacement for the Homepage plugin)
    this.app.workspace.onLayoutReady(() => {
      if (this.settings.openOnStartup) this.activateView();
    });

    // live refresh on vault changes (debounced)
    let timer = null;
    const queueRefresh = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => { timer = null; this.refreshViews(); }, 800);
    };
    this.registerEvent(this.app.vault.on('create', queueRefresh));
    this.registerEvent(this.app.vault.on('delete', queueRefresh));
    this.registerEvent(this.app.vault.on('modify', (f) => { queueRefresh(); if (f instanceof TFile) this.syncFinishedShowcaseOnModify(f).catch((e) => console.error('[agentic-dashboard] finished showcase sync failed', e)); }));
    this.registerEvent(this.app.vault.on('rename', queueRefresh));
    this.registerEvent(this.app.metadataCache.on('resolved', queueRefresh));

    if (this.settings.refreshSeconds > 0) {
      this.registerInterval(window.setInterval(
        () => this.refreshViews(),
        this.settings.refreshSeconds * 1000,
      ));
    }
  }

  onunload() {
    // views are detached by Obsidian; nothing else to release
  }

  setupMobileKeyboardViewport() {
    if (!Platform.isMobile) return;
    const vv = window.visualViewport;
    if (!vv) return;

    const scrollFocusedIntoView = (delay = 80) => {
      window.setTimeout(() => {
        const el = document.activeElement;
        if (!(el instanceof HTMLElement)) return;
        if (!el.matches('input:not([type="checkbox"]):not([type="radio"]), textarea, select')) return;
        if (!el.closest('.hd-modal')) return;
        try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {}
      }, delay);
    };

    const apply = () => {
      const keyboard = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      document.body.style.setProperty('--hd-visible-height', `${vv.height}px`);
      document.body.style.setProperty('--hd-visible-top', `${vv.offsetTop}px`);
      document.body.style.setProperty('--hd-keyboard-inset', `${keyboard}px`);
      if (keyboard > 0) scrollFocusedIntoView(60);
    };

    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
    window.addEventListener('resize', apply);
    window.addEventListener('orientationchange', apply);
    apply();
    window.setTimeout(apply, 150);

    this.register(() => {
      vv.removeEventListener('resize', apply);
      vv.removeEventListener('scroll', apply);
      window.removeEventListener('resize', apply);
      window.removeEventListener('orientationchange', apply);
      document.body.style.removeProperty('--hd-visible-height');
      document.body.style.removeProperty('--hd-visible-top');
      document.body.style.removeProperty('--hd-keyboard-inset');
    });

    const onFocusIn = (e) => {
      const el = e.target;
      if (!(el instanceof HTMLElement)) return;
      if (!el.matches('input:not([type="checkbox"]):not([type="radio"]), textarea, select')) return;
      if (!el.closest('.hd-modal')) return;
      window.setTimeout(() => {
        if (document.activeElement === el) {
          try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) {}
        }
      }, 300);
    };
    document.addEventListener('focusin', onFocusIn);
    this.register(() => document.removeEventListener('focusin', onFocusIn));
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  /* ---------- weather (Open-Meteo, no API key) ---------- */

  async resolveCity(city) {
    const q = String(city || '').trim();
    if (this.weather.geo && this.weather.geo.q === q) return this.weather.geo;
    const res = await requestUrl({
      url: `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`,
      headers: { accept: 'application/json' },
    });
    const g = res.json && res.json.results && res.json.results[0];
    if (!g) return null;
    this.weather.geo = { q, lat: g.latitude, lon: g.longitude, name: g.name };
    return this.weather.geo;
  }

  async fetchWeather() {
    const s = this.settings;
    if (!s.weatherEnabled || !String(s.weatherCity || '').trim()) return null;
    if (this.weather.fetching) return this.weather.data;
    const now = Date.now();
    const rs = Number(s.refreshSeconds);
    const interval = rs > 0 ? rs * 1000 : 0;
    if (interval > 0 && this.weather.data && this.weather.data.q === String(s.weatherCity).trim() && now - this.weather.lastFetch < interval) return this.weather.data;
    this.weather.fetching = true;
    try {
      const geo = await this.resolveCity(s.weatherCity.trim());
      if (!geo) {
        this.weather.lastFetch = now;
        this.weather.data = null;
        return null;
      }
      const unit = s.weatherUnits === 'imperial' ? 'fahrenheit' : 'celsius';
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${geo.lat}&longitude=${geo.lon}&current=temperature_2m,weather_code,is_day&temperature_unit=${unit}&timezone=auto`;
      const res = await requestUrl({ url, headers: { accept: 'application/json' } });
      const cur = res.json && res.json.current;
      if (!cur || typeof cur.temperature_2m !== 'number') {
        this.weather.lastFetch = now;
        return this.weather.data;
      }
      const w = WEATHER_CODES[cur.weather_code] || { icon: 'not-available', label: '' };
      const isNight = Number(cur.is_day) === 0;
      this.weather.data = {
        temp: Math.round(cur.temperature_2m),
        unit: s.weatherUnits === 'imperial' ? '°F' : '°C',
        q: String(s.weatherCity).trim(),
        city: geo.name,
        icon: isNight && w.night ? w.night : w.icon,
        label: w.label,
        stale: false,
      };
      this.weather.lastFetch = now;
      return this.weather.data;
    } catch (e) {
      console.error('[agentic-dashboard] weather fetch failed', e);
      if (this.weather.data) {
        this.weather.data = { ...this.weather.data, stale: true };
        return this.weather.data;
      }
      return { offline: true, nodata: true, city: String(s.weatherCity).trim() };
    } finally {
      this.weather.fetching = false;
    }
  }

  async activateView() {
    const { workspace } = this.app;
    const existing = workspace.getLeavesOfType(VIEW_TYPE_AGENTIC_DASHBOARD)[0];
    if (existing) {
      workspace.revealLeaf(existing);
      return;
    }
    let leaf = null;
    // the workspace can briefly have no tab group (fresh reload, dashboard closed as the last tab);
    // getLeaf throws in that window, so retry until the layout is ready
    for (let attempt = 0; attempt < 5 && !leaf; attempt++) {
      try {
        leaf = workspace.getLeaf(attempt === 0 ? 'tab' : true);
      } catch (e) {
        await new Promise((resolve) => window.setTimeout(resolve, 150));
      }
    }
    if (!leaf) throw new Error('Unable to create a dashboard tab');
    await leaf.setViewState({ type: VIEW_TYPE_AGENTIC_DASHBOARD, active: true });
    workspace.revealLeaf(leaf);
  }

  refreshViews(delay) {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_AGENTIC_DASHBOARD)) {
      const view = leaf.view;
      if (view instanceof AgenticDashboardView) {
        window.setTimeout(() => { if (view && view.root && view.root.isConnected) view.renderAll(); }, delay || 0);
      }
    }
  }

  requestRefresh(delay) {
    this.refreshViews(delay);
  }

  /* ---------- agent & automation actions (obsidian:// protocol) ---------- */

  normalizeDate(v) {
    const s = String(v || '').trim();
    if (!s) return ymd(new Date());
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      const d = new Date(`${s}T00:00:00`);
      if (!Number.isNaN(d.getTime()) && ymd(d) === s) return s;
    }
    throw Object.assign(new Error(`Invalid date "${s}" — use YYYY-MM-DD`), { code: 'invalid_parameter' });
  }

  normalizeTime(v, now) {
    const t = String(v || '').trim();
    const ampm = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])$/.exec(t);
    if (ampm) {
      let h = Number(ampm[1]);
      const m = Number(ampm[2]);
      const ap = ampm[4].toUpperCase();
      if (h === 12) h = 0;
      if (ap === 'PM') h += 12;
      if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return `${pad2(h)}${pad2(m)}`;
    }
    const hm = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(t);
    if (hm) {
      const h = Number(hm[1]), m = Number(hm[2]);
      if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return `${pad2(h)}${pad2(m)}`;
    }
    if (/^\d{4}$/.test(t)) return t;
    if (/^\d{6}$/.test(t)) return t.slice(0, 4);
    return `${pad2(now.getHours())}${pad2(now.getMinutes())}`;
  }

  parseTimeParts(raw) {
    const t = String(raw || '').trim();
    let m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(t);
    if (m) return { h: Number(m[1]), min: Number(m[2]), sec: Number(m[3] || 0) };
    m = /^(\d{2})(\d{2})(\d{2})?$/.exec(t);
    if (m) return { h: Number(m[1]), min: Number(m[2]), sec: Number(m[3] || 0) };
    return null;
  }

  formatTimeDisplay(raw, opts = {}) {
    const p = this.parseTimeParts(raw);
    if (!p || p.h > 23 || p.min > 59 || p.sec > 59) return String(raw || '').trim();
    const showSeconds = !!opts.seconds;
    const use12 = String(this.settings?.timeFormat || '24h') === '12h';
    if (use12) {
      const suffix = p.h >= 12 ? 'PM' : 'AM';
      const h12 = p.h % 12 || 12;
      const base = `${h12}:${pad2(p.min)}`;
      return showSeconds ? `${base}:${pad2(p.sec)} ${suffix}` : `${base} ${suffix}`;
    }
    const base = `${pad2(p.h)}:${pad2(p.min)}`;
    return showSeconds ? `${base}:${pad2(p.sec)}` : base;
  }

  agentHelp(action, usage) {
    new Notice(`Agentic dashboard · "${action}" needs: ${usage}`);
  }

  registerAgentCliCommands() {
    const flag = (description, value, required) => ({ description, value, required });
    const reg = (command, description, flags, run) => {
      try {
        this.registerCliHandler(command, description, flags, (data) => {
          const flagsIn = (data && data.flags) || data || {};
          try {
            const r = run(flagsIn, data);
            if (r && typeof r.then === 'function') return r.catch((err) => {
              console.error('[agentic-dashboard] cli failed:', command, err);
              return `error: ${err.message}`;
            });
            return r;
          } catch (err) {
            console.error('[agentic-dashboard] cli failed:', command, err);
            return `error: ${err.message}`;
          }
        });
      } catch (err) {
        console.warn('[agentic-dashboard] cli registration unavailable:', command, err.message);
      }
    };

    reg('agentic-dashboard', 'Open the Agentic dashboard', null, async () => {
      await this.activateView();
      return 'Agentic dashboard opened';
    });

    const CLI_HELP_MAP = [
      'Agentic Dashboard CLI (button tree)',
      'help/map: agentic-dashboard:help | agentic-dashboard:map',
      'daily: daily:open [date=]  (open/render only - no edit command)',
      'meeting: meeting:create title= [date= time= agenda= notes= decisions= actions=] | meeting:update path|query ...',
      'tasks: task:create text= [date= priority= recurrence=] | task:update path|query|text ... | task:toggle path|text|line',
      'briefing: briefing:create [name= date= time= repeat= cadence= agent= where= how= ...] | briefing:update path|query [name= date= time= repeat= ...]',
      'thought: thought:create text= | thought:toggle-read path|query',
      'idea: idea:create text= | idea:toggle-read path|query',
      'chat: chat:participant:add|remove name= | chat:participant:list | chat:send from= to= message= [date=] | chat:read [date=]',
      'book: book:create text= [author= status= body= files= folder=|subfolder=] | book:update path|query [files= ...]',
      'movie: movie:create text= [source= status= body= files= folder=|subfolder=] | movie:update path|query [files= ...]',
      'reflection: reflection:create text= [context= takeaway= folder=|subfolder=] | reflection:update path|query ...',
      'todo: todo:create title= [items=] | todo:attach path|query to= | todo:update path|query ...',
      'table: table:add path= [name= rows= cols=] | table:update path= [headers= rows= name=]',
      'project: project:create title= [status= phase= folder= instructions= linked_artifacts= notes= tasks= table=] | project:update path|query ...',
      'article: article:create text= tool= device= [source= source_type= summary= transcript= context_tags= instructions= folder=|subfolder=] | article:update path|query ...',
      'tool: tool:create text= [tool= device= agent= prompt= article= instructions= notes= folder=|subfolder=] | tool:update path|query ...',
      'skill: skill:create text= agent= [purpose= content= tool= article= prompt= folder=|subfolder=] | skill:update path|query ...',
      'memory: memory:create text= agent= where= tool= skill= article= [when= notes= folder=|subfolder=] | memory:update path|query ...',
      'prompt: prompt:create text= agent= content= [prompt_type= purpose= article= tool= memory= skill= folder=|subfolder=] | prompt:update path|query ...',
    ].join('\n');
    reg('agentic-dashboard:help', 'Show Agentic Dashboard CLI button tree', null, async () => CLI_HELP_MAP);
    reg('agentic-dashboard:map', 'Show Agentic Dashboard CLI button tree (alias)', null, async () => CLI_HELP_MAP);


    // Canonical create commands (frozen CLI map) — thin typed wrappers over captureToInbox.
    const makeCaptureCreate = (cmdId, type, desc, extraFlags = {}) => reg(cmdId, desc, {
      text: flag('Title/text', '<text>', true),
      folder: flag('Subfolder under the configured folder (optional)', '<path>'),
      subfolder: flag('Alias of folder', '<path>'),
      ...extraFlags,
    }, async (f) => {
      const text = String(f.text || f.title || '').trim();
      if (!text) return 'error: text=<text> is required';
      const file = await this.captureToInbox(type, text, f);
      this.refreshViews(400);
      return `Created (${type}): ${file.path}`;
    });
    makeCaptureCreate('agentic-dashboard:project:create', 'project', 'Create a project note (canonical)', { status: flag('Project status', '<status>'), phase: flag('Phase', '<text>'), folder: flag('Project subfolder', '<text>'), instructions: flag('Instructions/goal', '<text>'), linked_artifacts: flag('Linked artifacts/notes lines (\\n separated)', '<text>'), notes: flag('Notes', '<text>'), tasks: flag('Tasks lines', '<text>'), table: flag('Table lines', '<text>') });

    // Canonical aliases for remaining command groups (frozen map)
    reg('agentic-dashboard:meeting:create', 'Create a meeting note (canonical)', {
      title: flag('Meeting title', '<title>', true),
      date: flag('Meeting date (YYYY-MM-DD, default today)', '<date>'),
      time: flag('Start time (HH:mm or HHmm)', '<time>'),
      agenda: flag('Agenda points, one per line (\\n separated)', '<text>'),
      notes: flag('Notes, one bullet per line (\\n separated)', '<text>'),
      decisions: flag('Decisions, one bullet per line (\\n separated)', '<text>'),
      actions: flag('Action items, one task per line (\\n separated)', '<text>'),
    }, async (f) => { const title = String(f.title || '').trim(); if (!title) return 'error: title=<meeting title> is required'; await this.createMeeting(title, f.time, { date: f.date, agenda: f.agenda, notes: f.notes, decisions: f.decisions, actions: f.actions }); this.refreshViews(400); return `Meeting created: ${title}`; });

    reg('agentic-dashboard:task:toggle', 'Toggle a task line in any note (canonical)', { text: flag('Text contained in the task', '<text>'), line: flag('Exact task line', '<line>'), path: flag('Vault path of the note', '<path>'), date: flag('Daily note date (YYYY-MM-DD)', '<date>'), index: flag('0-based match index when several tasks match', '<n>') }, async (f) => { if (!String(f.text || '').trim() && !String(f.line || '').trim()) return 'error: text=<task text> or line=<exact task line> is required'; const hit = await this.toggleTaskTarget(f); this.refreshViews(300); return `Task toggled (${hit.file.path}:${hit.index + 1}): ${cleanTaskText(hit.line)}`; });
    reg('agentic-dashboard:task:update', 'Change a task (canonical)', { text: flag('Text contained in the task', '<text>'), line: flag('Exact task line', '<line>'), path: flag('Vault path of the note', '<path>'), date: flag('Daily note date (YYYY-MM-DD)', '<date>'), index: flag('0-based match index', '<n>'), 'new-text': flag('Replacement task text', '<text>'), status: flag('open | done | cancelled', '<status>'), due: flag('Due date (YYYY-MM-DD, or none)', '<date>'), scheduled: flag('Scheduled date (YYYY-MM-DD, or none)', '<date>'), start: flag('Start date (YYYY-MM-DD, or none)', '<date>'), priority: flag('high | medium | low | none', '<priority>'), recurrence: flag('Recurrence rule (or none)', '<rule>'), append: flag('Text to append', '<text>') }, async (f) => { if (!String(f.text || '').trim() && !String(f.line || '').trim() && !f.path && !f.date) return 'error: pass text=<task text> plus the change (new-text=, status=, due=, priority=…)'; const hit = await this.updateTaskTarget(f); this.refreshViews(300); return `Task updated (${hit.file.path}:${hit.index + 1}): ${cleanTaskText(hit.line)}`; });
    reg('agentic-dashboard:todo:update', 'Edit a To Do note (canonical)', { path: flag('Vault path of the note', '<path>'), query: flag('Note name/text to match', '<query>'), 'new-title': flag('Rename note/title', '<title>'), status: flag('open | done', '<status>'), items: flag('Checklist items, one per line (\\n separated)', '<text>'), mode: flag('replace (default) or append checklist items', '<mode>') }, async (f) => { if (!f.path && !f.query) return 'error: path=<vault path> or query=<todo> is required'; const file = await this.updateTodo(f); this.refreshViews(300); return `Updated todo: ${file.path}`; });
    reg('agentic-dashboard:meeting:update', 'Edit a meeting note (canonical)', { query: flag('Meeting name or text to match', '<query>'), path: flag('Vault path of the meeting note', '<path>'), 'new-title': flag('New meeting title', '<title>'), date: flag('New date (YYYY-MM-DD)', '<date>'), time: flag('New start time (HH:mm or HHmm)', '<time>'), agenda: flag('Agenda points, one per line (\\n separated)', '<text>'), notes: flag('Notes, one bullet per line (\\n separated)', '<text>'), decisions: flag('Decisions, one bullet per line (\\n separated)', '<text>'), actions: flag('Action items, one task per line (\\n separated)', '<text>'), mode: flag('replace (default) or append section content', '<mode>') }, async (f) => { if (!f.query && !f.path) return 'error: query=<meeting> or path=<vault path> is required'; const file = await this.updateMeeting(f); this.refreshViews(300); return `Meeting updated: ${file.path}`; });
    reg('agentic-dashboard:project:update', 'Edit a project note (canonical)', { path: flag('Vault path of the note', '<path>'), query: flag('Note name/text to match', '<query>'), 'new-title': flag('Rename note/title', '<title>'), status: flag('Status', '<status>'), mode: flag('replace (default) or append sections', '<mode>'), phase: flag('phase', '<phase>'), instructions: flag('instructions lines (\\n separated)', '<text>'), links: flag('Linked artifacts lines (\\n separated)', '<text>'), linked_artifacts: flag('Alias of links', '<text>'), notes: flag('Notes lines (\\n separated)', '<text>'), tasks: flag('Tasks lines (\\n separated)', '<text>'), table: flag('Table lines (\\n separated)', '<text>') }, async (f) => { if (!f.path && !f.query) return 'error: path=<vault path> or query=<project> is required'; const file = await this.updateArtifactNote(f, 'project', ARTIFACT_SPECS.project); this.refreshViews(300); return `Updated project: ${file.path}`; });

    reg('agentic-dashboard:chat:send', "Send a chat message to today's chat note (append-only) (canonical)", {
      from: flag('Sender name (must be registered in chatbox)', '<name>', true),
      to: flag('Recipient name or "To all"', '<name>', true),
      message: flag('Plain message text', '<text>', true),
      date: flag('Target date (YYYY-MM-DD, default today)', '<date>'),
    }, async (f) => {
      const from = String(f.from || '').trim();
      const to = String(f.to || '').trim();
      const message = String(f.message || '').trim();
      if (!from) return 'error: from=<name> is required';
      if (!to) return 'error: to=<name> is required';
      if (!message) return 'error: message=<text> is required';
      const dateStr = this.normalizeDate(f.date);
      const res = await this.sendChatMessage({ from, to, message, dateStr });
      return `Chat message sent: ${res.file.path}`;
    });
    reg('agentic-dashboard:chat:participant:add', 'Add a chatbox participant (canonical)', { name: flag('Participant name to add', '<name>', true) }, async (f) => { const name = String(f.name || '').trim(); if (!name) return 'error: name=<participant> is required'; const list = await this.addChatParticipant(name); return `Chat participants: ${list.join(', ')}`; });
    reg('agentic-dashboard:chat:participant:remove', 'Remove a chatbox participant (canonical)', { name: flag('Participant name to remove', '<name>', true) }, async (f) => { const name = String(f.name || '').trim(); if (!name) return 'error: name=<participant> is required'; const list = await this.removeChatParticipant(name); return `Chat participants: ${list.join(', ')}`; });
    reg('agentic-dashboard:chat:participant:list', 'List chatbox participants (canonical)', null, async () => { const list = this.getChatParticipants(); return `Chat participants: ${list.join(', ')}`; });
    reg('agentic-dashboard:chat:read', 'Read the chat note for a date', { date: flag('Date (YYYY-MM-DD, default today)', '<date>') }, async (f) => { const res = await this.readNoteAction({ date: this.normalizeDate(f.date), type: 'chat' }); return JSON.stringify(res); });



    const parseBool = (v, d = true) => { const s = String(v ?? '').trim().toLowerCase(); if (!s) return d; return !['false', '0', 'no', 'off'].includes(s); };

    const todoFlags = {
      title: flag('To Do note title', '<title>', true),
      items: flag('Checklist items, one per line (\\n separated)', '<text>'),
      path: flag('Target note path to append to (optional)', '<path>'),
    };
    const runTodoCli = async (f) => {
      const title = String(f.title || '').trim();
      if (!title) return 'error: title=<title> is required';
      const items = String(f.items || '').split(/\\n/).map((x) => x.trim()).filter(Boolean);
      const targetPath = String(f.path || '').trim().replace(/\\/g, '/');
      if (targetPath) {
        const file = this.app.vault.getAbstractFileByPath(targetPath);
        if (!(file instanceof TFile)) return `error: target note not found: ${targetPath}`;
        const block = `\n## ${sanitizeName(title)}\n\n${(items.length ? items : ['']).map((it) => `- [ ] ${it}`).join('\n')}\n`;
        await this.app.vault.process(file, (content) => {
          let out = content.replace(/\s*$/, '') + '\n' + block;
          if (/^updated:\s*/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
          else if (/^created:\s*/m.test(out)) out = out.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
          return out;
        });
        this.refreshViews(400);
        return `To Do list added to ${file.path}`;
      }
      const folder = await this.ensureVaultFolder(this.settings.todosFolder || 'To Do', 'To Do');
      const base = sanitizeName(title) || 'To Do list';
      let p = `${folder}/${base}.md`;
      let i = 1;
      while (this.app.vault.getAbstractFileByPath(p)) p = `${folder}/${base} ${++i}.md`;
      const nowD = new Date();
      const now = nowD.toISOString();
      const dateStr = ymd(nowD);
      const timeStr = `${pad2(nowD.getHours())}${pad2(nowD.getMinutes())}${pad2(nowD.getSeconds())}`;
      const body = `---\ntype: todo\nstatus: open\ncreated: ${now}\nupdated: ${now}\ndate: ${dateStr}\ntime: ${timeStr}\ntags: [todo]\n---\n\n# ${base}\n\n${(items.length ? items : ['Item']).map((it) => `- [ ] ${it}`).join('\n')}\n`;
      const file = await this.app.vault.create(p, body);
      if (this.settings.linkNotes) await this.linkIntoDaily(ymd(new Date()), '## To Do', `- ${this.linkFor(base, file.path)}`);
      this.refreshViews(400);
      return `To Do note created: ${file.path}`;
    };

    const tableFlags = {
      path: flag('Target note path', '<path>', true),
      name: flag('Table heading (optional)', '<text>'),
      rows: flag('Number of rows (default 3)', '<n>'),
      cols: flag('Number of columns (default 3)', '<n>'),
    };
    const runTableCli = async (f) => {
      const rawTarget = String(f.path || '').trim().replace(/\\/g, '/');
      if (!rawTarget) return 'error: path=<target note path> is required';
      const file = this.app.vault.getAbstractFileByPath(rawTarget);
      if (!(file instanceof TFile) || file.extension !== 'md') return `error: target markdown note not found: ${rawTarget}`;
      const n = sanitizeName(String(f.name || '').trim());
      const r = Math.max(1, parseInt(f.rows, 10) || 3);
      const c = Math.max(1, parseInt(f.cols, 10) || 3);
      const headers = Array.from({ length: c }, (_, i) => `Col ${i + 1}`);
      const sep = Array.from({ length: c }, () => '---');
      const bodyRows = Array.from({ length: r }, () => `| ${Array.from({ length: c }, () => '').join(' | ')} |`);
      const table = [`| ${headers.join(' | ')} |`, `| ${sep.join(' | ')} |`, ...bodyRows].join('\n');
      const block = `${n ? `\n## ${n}\n\n` : '\n'}${table}\n`;
      await this.app.vault.process(file, (content) => {
        let out = content.replace(/\s*$/, '') + '\n' + block;
        if (/^updated:\s*/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
        else if (/^created:\s*/m.test(out)) out = out.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
        return out;
      });
      await this.app.workspace.getLeaf(false).openFile(file);
      this.refreshViews(400);
      return `Table added to ${file.path}`;
    };

    const briefingFlags = {
      name: flag('Briefing name (default <Cadence> Briefing)', '<text>'),
      cadence: flag('daily | morning | evening | night | custom', '<cadence>'),
      date: flag('Briefing date (YYYY-MM-DD, default today)', '<date>'),
      time: flag('Briefing time (HH:mm)', '<time>'),
      repeat: flag('Repeat rule (none/every day/every week/...)', '<rule>'),
      agent: flag('Agent name', '<text>'),
      where: flag('Where/how delivered', '<text>'),
      how: flag('Briefing style', '<text>'),
      summary: flag('Include summary (true/false, default true)', '<bool>'),
      project_status: flag('Include project status (true/false, default true)', '<bool>'),
      reflection: flag('Include reflection (true/false, default true)', '<bool>'),
      special_news: flag('Special news for user', '<text>'),
      custom_reminder: flag('Custom reminder', '<text>'),
      focus: flag('Focus / extra instructions', '<text>'),
    };
    const runBriefingCli = async (f) => {
      const file = await this.createBriefingNote({
        name: String(f.name || '').trim(),
        cadence: String(f.cadence || 'daily').trim().toLowerCase(),
        date: String(f.date || '').trim(),
        time: String(f.time || '').trim(),
        repeat: String(f.repeat || '').trim(),
        agent: String(f.agent || '').trim(),
        where: String(f.where || '').trim(),
        how: String(f.how || '').trim(),
        includeSummary: parseBool(f.summary, true),
        includeProjectStatus: parseBool(f.project_status, true),
        includeReflection: parseBool(f.reflection, true),
        includeSpecialNews: !!String(f.special_news || '').trim() || parseBool(f.special_news, false),
        specialNews: String(f.special_news || '').trim(),
        customReminder: String(f.custom_reminder || '').trim(),
        focus: String(f.focus || '').trim(),
      });
      return `Briefing ready: ${file.path}`;
    };

    const taskFlags = {
      text: flag('Task text', '<text>', true),
      date: flag('Due date (YYYY-MM-DD, default today)', '<date>'),
      priority: flag('high | medium | low', '<priority>'),
      recurrence: flag("Recurrence rule, e.g. 'every week'", '<rule>'),
    };
    const runTaskCli = async (f) => {
      const text = String(f.text || '').trim();
      if (!text) return 'error: text=<task text> is required';
      const file = await this.createTaskNote(text, f.date, {
        priority: String(f.priority || '').trim().toLowerCase(),
        recurrence: String(f.recurrence || '').trim(),
      });
      this.refreshViews(400);
      return `Task note created: ${file.path}`;
    };

    // Canonical create commands without a dedicated button (frozen CLI map).
    reg('agentic-dashboard:briefing:create', 'Create a briefing note (daily/morning/evening/night) in Briefings folder', briefingFlags, runBriefingCli);
    reg('agentic-dashboard:task:create', 'Create a task note in Tasks folder (schema: Tasks -> tasks folder)', taskFlags, runTaskCli);
    reg('agentic-dashboard:todo:create', 'Create a To Do list note in To Do folder (internal tool, path-or-note workflow)', todoFlags, runTodoCli);
    reg('agentic-dashboard:table:add', 'Add a markdown table to a target note (Table has no dedicated folder)', tableFlags, runTableCli);
    reg('agentic-dashboard:daily:open', 'Create (if missing) and open a daily note', {
      date: flag('Target date (YYYY-MM-DD, default today)', '<date>'),
    }, async (f) => {
      const dateStr = this.normalizeDate(f.date);
      await this.openOrCreateDaily(dateStr);
      return `Daily note ready: ${dateStr}`;
    });




    const captureFlags = () => ({
      query: flag('Capture text to match', '<query>'),
      path: flag('Vault path of the capture note', '<path>'),
      text: flag('New main line (also renames the note)', '<text>'),
      date: flag('New date (YYYY-MM-DD)', '<date>'),
      time: flag('New time (HH:mm or HHmmss)', '<time>'),
      source: flag('To watch: link or platform (none to clear)', '<text>'),
      author: flag('Book: author (none to clear)', '<text>'),
      status: flag('Book: want-to-read | reading | finished (none to clear)', '<text>'),
      context: flag('Reflection: context lines (\\n separated)', '<text>'),
      takeaway: flag('Reflection: takeaway lines (\\n separated)', '<text>'),
      body: flag('Notes lines (\\n separated)', '<text>'),
      files: flag('Book/Movie: vault file links, comma/newline separated (none to clear)', '<path>'),
      mode: flag('replace (default) or append section content', '<mode>'),
    });


    const artifactReg = (name, type, desc) => {
      const spec = ARTIFACT_SPECS[type];
      const extra = {};
      if (type === 'project') {
        extra['linked_artifacts'] = flag('Linked artifacts/notes lines (\\n separated) (alias of links)', '<text>');
        extra['linked-artifacts'] = flag('Alias of linked_artifacts', '<text>');
      }
      reg(`agentic-dashboard:${name}`, desc, {
        path: flag('Vault path of the note', '<path>'),
        query: flag('Note name/text to match', '<query>'),
        'new-title': flag('Rename note/title', '<title>'),
        status: flag('Status', '<status>'),
        mode: flag('replace (default) or append sections', '<mode>'),
        ...Object.fromEntries(spec.fmKeys.filter(k => k !== 'status').map(k => [k, flag(`${k}`, `<${k}>`)])),
        ...Object.fromEntries(spec.sectionKeys.map(([k]) => [k, flag(`${k} lines (\\n separated)`, '<text>')])),
        ...extra,
      }, async (f) => {
        if (!f.path && !f.query) return `error: path=<vault path> or query=<${type}> is required`;
        const file = await this.updateArtifactNote(f, type, spec);
        this.refreshViews(300);
        return `Updated ${type}: ${file.path}`;
      });
    };

    // ------------------------------------------------------------
    // Canonical per-button CLI tree (2026-12-10).
    // Each button gets its own namespace and create/update verbs.
    // Legacy command IDs are removed; only canonical per-button IDs are registered.
    // ------------------------------------------------------------

    // Capture-backed buttons: thought, idea, book, movie, reflection, article.
    makeCaptureCreate('agentic-dashboard:thought:create', 'thought', 'Create a Thought note in the Inbox');
    makeCaptureCreate('agentic-dashboard:idea:create', 'idea', 'Create an Idea note in the Inbox');
    makeCaptureCreate('agentic-dashboard:book:create', 'book', 'Create a Book note', { author: flag('Author', '<text>'), status: flag('Book status', '<text>'), body: flag('Notes', '<text>'), files: flag('Vault file links, comma/newline separated', '<path>') });
    makeCaptureCreate('agentic-dashboard:movie:create', 'movie', 'Create a Movie note', { source: flag('Source/link', '<text>'), status: flag('Status', '<text>'), body: flag('Notes', '<text>'), files: flag('Vault file links, comma/newline separated', '<path>') });
    makeCaptureCreate('agentic-dashboard:reflection:create', 'reflection', 'Create a Reflection note', { context: flag('Context (\\n separated)', '<text>'), takeaway: flag('Takeaway (\\n separated)', '<text>') });
    makeCaptureCreate('agentic-dashboard:article:create', 'article', 'Create an Article note', { tool: flag('Tool note link (required)', '<path>'), device: flag('Device (required)', '<text>'), source: flag('Source', '<text>'), source_type: flag('Source type', '<text>'), summary: flag('Summary', '<text>'), transcript: flag('Transcript', '<text>'), context_tags: flag('Context tags', '<text>'), instructions: flag('Instructions', '<text>') });
    makeCaptureCreate('agentic-dashboard:tool:create', 'tool', 'Create a Tool note', { tool: flag('Tool name', '<text>'), device: flag('Device', '<text>'), agent: flag('Agent', '<text>'), prompt: flag('Prompt link', '<path>'), article: flag('Article link', '<path>'), instructions: flag('Instructions', '<text>'), notes: flag('Notes', '<text>') });
    makeCaptureCreate('agentic-dashboard:skill:create', 'skill', 'Create a Skill note', { agent: flag('Agent (required)', '<text>'), purpose: flag('Purpose', '<text>'), content: flag('Steps/content', '<text>'), tool: flag('Tool link', '<path>'), article: flag('Article link', '<path>'), prompt: flag('Prompt link', '<path>') });
    makeCaptureCreate('agentic-dashboard:memory:create', 'memory', 'Create a Memory note', { agent: flag('Agent (required)', '<text>'), where: flag('Where (required)', '<text>'), tool: flag('Tool link (required)', '<path>'), skill: flag('Skill link (required)', '<path>'), article: flag('Article link (required)', '<path>'), when: flag('When (YYYY-MM-DD)', '<date>'), notes: flag('Outcome/notes', '<text>') });
    makeCaptureCreate('agentic-dashboard:prompt:create', 'prompt', 'Create a Prompt note', { agent: flag('Agent', '<text>'), prompt_type: flag('Prompt type', '<text>'), purpose: flag('Purpose', '<text>'), content: flag('Prompt content (required)', '<text>'), article: flag('Article link', '<path>'), tool: flag('Tool link', '<path>'), memory: flag('Memory link', '<path>'), skill: flag('Skill link', '<path>') });

    // Capture-backed update buttons.
    const registerCaptureUpdate = (id, type, desc) => reg(id, desc, captureFlags(), async (f) => {
      if (!f.query && !f.path) return `error: query=<${type}> or path=<vault path> is required`;
      const file = await this.updateCapture(f, type);
      this.refreshViews(300);
      return `Updated ${type}: ${file.path}`;
    });
    registerCaptureUpdate('agentic-dashboard:book:update', 'book', 'Edit a Book note');
    registerCaptureUpdate('agentic-dashboard:movie:update', 'movie', 'Edit a Movie note');
    registerCaptureUpdate('agentic-dashboard:reflection:update', 'reflection', 'Edit a Reflection note');
    reg('agentic-dashboard:article:update', 'Edit an Article note', {
      path: flag('Vault path of the article note', '<path>'),
      query: flag('Article name/text to match', '<query>'),
      'new-title': flag('Rename title (H1)', '<title>'),
      text: flag('New title (alias of new-title)', '<title>'),
      status: flag('Status', '<status>'),
      date: flag('Date (YYYY-MM-DD)', '<date>'),
      time: flag('Time (HH:mm)', '<time>'),
      tool: flag('Tool note link(s), comma/newline separated (required)', '<path>'),
      device: flag('Device (required)', '<desktop|mobile|iphone|ipad|server|other>'),
      source_type: flag('Source type', '<web|youtube|bilibili|pdf|book|other>'),
      source: flag('Source URL / path', '<text>'),
      summary: flag('Agent summary', '<text>'),
      transcript: flag('Content / Transcript', '<text>'),
      content: flag('Alias of transcript', '<text>'),
      context_tags: flag('Context tags, comma separated', '<text>'),
      instructions: flag('Instructions / Workflow', '<text>'),
    }, async (f) => {
      if (!f.path && !f.query) return 'error: path=<vault path> or query=<article> is required';
      const file = await this.updateArticleNote(f);
      this.refreshViews(300);
      return `Updated article: ${file.path}`;
    });

    // Artifact update buttons (Tool, Skill, Memory, Prompt).
    artifactReg('tool:update', 'tool', 'Edit a Tool note');
    artifactReg('skill:update', 'skill', 'Edit a Skill note');
    artifactReg('memory:update', 'memory', 'Edit a Memory note');
    artifactReg('prompt:update', 'prompt', 'Edit a Prompt note');

    // Thought/Idea read-state buttons.
    const inboxReadFlags = {
      path: flag('Vault path of the Inbox note', '<path>'),
      query: flag('Inbox note name/text to match', '<query>'),
    };
    const runInboxToggle = async (f) => {
      if (!f.path && !f.query) return 'error: path=<vault path> or query=<note> is required';
      const folder = String(this.settings.inboxFolder || 'Inbox').trim().replace(/^\/+|\/+$/g, '') || 'Inbox';
      const file = await this.findEntityNote(f, folder, '');
      await this.toggleInboxRead(file.path);
      this.refreshViews(250);
      return `Inbox note toggled: ${file.path}`;
    };
    reg('agentic-dashboard:thought:toggle-read', 'Toggle a Thought read/unread', inboxReadFlags, runInboxToggle);
    reg('agentic-dashboard:idea:toggle-read', 'Toggle an Idea read/unread', inboxReadFlags, runInboxToggle);

    // Briefing update.
    reg('agentic-dashboard:briefing:update', 'Edit a briefing note', {
      path: flag('Vault path of the briefing note', '<path>'),
      query: flag('Briefing name/text to match', '<query>'),
      ...briefingFlags,
    }, async (f) => {
      if (!f.path && !f.query) return 'error: path=<vault path> or query=<briefing> is required';
      const file = await this.updateBriefingNote(f);
      this.refreshViews(300);
      return `Briefing updated: ${file.path}`;
    });

    // To Do attach (existing checklist note -> another note).
    reg('agentic-dashboard:todo:attach', 'Attach an existing To Do note to a meeting, task, or note', {
      path: flag('Vault path of the To Do note', '<path>'),
      query: flag('To Do note name/text to match', '<query>'),
      to: flag('Target note path to attach under ## To Do', '<path>', true),
    }, async (f) => {
      if (!f.path && !f.query) return 'error: path=<vault path> or query=<todo> is required';
      const folder = String(this.settings.todosFolder || 'To Do').trim().replace(/^\/+|\/+$/g, '') || 'To Do';
      const todoFile = await this.findEntityNote(f, folder, 'todo');
      await this.attachTodoToNote(todoFile, String(f.to || '').trim());
      this.refreshViews(300);
      return `To Do attached: ${todoFile.path} -> ${f.to}`;
    });

    // Table update (replace the first table in a target note).
    reg('agentic-dashboard:table:update', 'Replace the first markdown table in a note', {
      path: flag('Vault path of the note', '<path>', true),
      name: flag('Optional table heading', '<text>'),
      headers: flag('Header cells, comma or | separated', '<text>'),
      rows: flag('Body rows, one row per line with | separators', '<text>'),
    }, async (f) => {
      const file = await this.updateTableNote(f);
      this.refreshViews(300);
      return `Table updated: ${file.path}`;
    });
  }

  /** Normalize an incoming URI action to the canonical map (strict mode rejects old IDs). */
  canonicalAction(raw, strict = false) {
    const key = String(raw || '')
      .toLowerCase()
      .trim()
      .replace(/^obsidian[:\/]*/, '')
      .replace(/[_\s]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    // Canonical URI actions only (frozen map). Old IDs and human-language aliases are not accepted.
    const aliases = {
      'daily:open': 'new-daily',
      'meeting:create': 'meeting',
      'meeting:update': 'update-meeting',
      'task:create': 'task',
      'task:update': 'update-task',
      'task:toggle': 'toggle-task',
      'briefing:create': 'daily-briefing',
      'briefing:update': 'update-briefing',
      'thought:create': 'capture',
      'thought:toggle-read': 'inbox-toggle-read',
      'idea:create': 'capture',
      'idea:toggle-read': 'inbox-toggle-read',
      'chat:participant:add': 'chat-add-participant',
      'chat:participant:remove': 'chat-remove-participant',
      'chat:participant:list': 'chat-list-participants',
      'chat:send': 'chat',
      'chat:read': 'read-note',
      'book:create': 'capture',
      'book:update': 'update-book',
      'movie:create': 'capture',
      'movie:update': 'update-movie',
      'reflection:create': 'capture',
      'reflection:update': 'update-reflection',
      'todo:create': 'todo',
      'todo:attach': 'todo-attach',
      'todo:update': 'update-todo',
      'table:add': 'table-add',
      'table:update': 'table-update',
      'project:create': 'capture',
      'project:update': 'update-project',
      'article:create': 'capture',
      'article:update': 'update-article',
      'tool:create': 'capture',
      'tool:update': 'update-tool',
      'skill:create': 'capture',
      'skill:update': 'update-skill',
      'memory:create': 'capture',
      'memory:update': 'update-memory',
      'prompt:create': 'capture',
      'prompt:update': 'update-prompt',
      'help': 'help',
      'map': 'help',
    };
    const resolved = aliases[key];
    if (resolved) return resolved;
    if (strict && key !== 'open-dashboard') return '__unknown__';
    return key;
  }

  /** Case-insensitive param lookup; action/internal identifiers should not depend on caller casing. */
  getParam(params, name) {
    if (!params || !name) return undefined;
    if (params[name] !== undefined) return params[name];
    const want = String(name).toLowerCase();
    for (const k of Object.keys(params)) {
      if (k.toLowerCase() === want) return params[k];
    }
    return undefined;
  }

  /** First non-empty value among alternative parameter names. */
  pickParam(params, names) {
    for (const n of names) {
      const v = this.getParam(params, n);
      if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
    }
    return '';
  }

  /** Obsidian overwrites `action` with the protocol handler id, so the requested
   *  action has to come from `op` — or be inferred from the parameters supplied. */
  intendedAction(params) {
    const host = String(this.getParam(params, 'action') || '').toLowerCase().trim();
    const named = host && host !== 'agentic-dashboard' ? host : '';
    const alt = this.pickParam(params, ['op', 'do', 'command', 'intent', 'mode']);
    if (named) return named;
    if (alt) return alt;
    const has = (k) => { const v = this.getParam(params, k); return v !== undefined && v !== null && String(v).trim() !== ''; };
    const anyOf = (keys) => keys.some(has);
    if (has('new-title') || has('newtitle')) return 'update-meeting';
    if (has('path')) return 'open-note';
    if (has('query') || has('q')) return 'find-note';
    if (anyOf(['agenda', 'decisions', 'actions', 'time', 'start', 'starttime', 'at', 'title', 'subject'])) return 'meeting';
    if (has('type')) {
      const t = String(this.getParam(params, 'type') || '').toLowerCase().trim();
      if (t === 'todo') return 'todo';
      if (t === 'meeting') return 'meeting';
      if (t === 'task') return 'task';
      if (t === 'table') return 'table-add';
      if (t === 'daily') return 'new-daily';
      if (t === 'briefing') return 'daily-briefing';
      if (!['', 'thought', 'idea', 'reflection', 'book', 'movie', 'to-watch', 'article', 'tool', 'skill', 'memory', 'prompt', 'project'].includes(t)) {
        // unknown type - let capture handle/validate it
      }
      return 'capture';
    }
    if (anyOf(['new-text', 'newtext', 'status', 'line'])) return 'update-task';
    if (anyOf(['priority', 'recurrence'])) return 'add-task';
    if (has('date') && !anyOf(['text', 'task', 'todo', 'body', 'content'])) return 'new-daily';
    if (anyOf(['text', 'task', 'todo', 'body', 'content'])) return 'add-task';
    return 'open-dashboard';
  }

  async handleAgentAction(params) {
    const rawAction = this.intendedAction(params);
    const explicitAction = this.pickParam(params, ['op', 'do', 'command', 'intent', 'mode']);
    const action = this.canonicalAction(rawAction, Boolean(explicitAction));
    const text = this.pickParam(params, ['text', 'task', 'todo', 'body', 'content']);
    const title = this.pickParam(params, ['title', 'name', 'subject']) || text;
    const callbacks = this.callbackUrls(params);
    const open = async (file) => {
      await this.app.workspace.getLeaf('tab').openFile(file);
      new Notice(`Opened ${file.basename} ✓`);
      return file;
    };
    const need = (usage) => {
      this.agentHelp(action, usage);
      throw Object.assign(new Error(`${action} needs ${usage}`), { code: 'missing_parameter', silent: true });
    };
    try {
      let result = {};
      switch (action) {
        case 'open-dashboard':
          await this.activateView();
          new Notice('Agentic dashboard opened ✓');
          result = { name: 'dashboard' };
          break;
        case 'help': {
          const help = [
            'Agentic Dashboard CLI/URI map (button tree)',
            'daily:open',
            'meeting:create|meeting:update',
            'task:create|task:update|task:toggle',
            'briefing:create|briefing:update',
            'thought:create|thought:toggle-read',
            'idea:create|idea:toggle-read',
            'chat:participant:add|remove|list|chat:send|chat:read',
            'book:create|book:update',
            'movie:create|movie:update',
            'reflection:create|reflection:update',
            'todo:create|todo:attach|todo:update',
            'table:add|table:update',
            'project:create|project:update',
            'article:create|article:update',
            'tool:create|tool:update',
            'skill:create|skill:update',
            'memory:create|memory:update',
            'prompt:create|prompt:update',
          ].join('\n');
          result = { help };
          break;
        }
        case 'add-task': {
          if (!text) need('text=Buy milk (&date=YYYY-MM-DD &priority=high &recurrence=every week optional)');
          const dateStr = this.normalizeDate(this.pickParam(params, ['date', 'day', 'when']));
          const file = await this.addTaskToDaily(text, dateStr, {
            priority: this.getParam(params, 'priority'),
            recurrence: this.getParam(params, 'recurrence'),
          });
          new Notice(`Task added to ${dateStr} ✓`);
          this.refreshViews(400);
          result = this.fileResult(file, { date: dateStr, task: sanitizeName(text) });
          break;
        }
        case 'capture': {
          if (!text) need('text=Idea about X (&type=thought|idea|reflection|to-watch|book|article)');
          const inferredType = ({
            'thought:create': 'thought', 'idea:create': 'idea',
            'book:create': 'book', 'movie:create': 'movie', 'reflection:create': 'reflection',
            'article:create': 'article', 'tool:create': 'tool', 'skill:create': 'skill', 'memory:create': 'memory', 'prompt:create': 'prompt',
            'project:create': 'project',
          })[String(rawAction || '').toLowerCase().trim()] || '';
          const type = inferredType || String(this.pickParam(params, ['type']) || 'thought').trim() || 'thought';
          const file = await this.captureToInbox(type, text, { ...params, type });
          new Notice('Saved to inbox ✓');
          this.refreshViews(400);
          result = this.fileResult(file, { type: slugify(type) });
          break;
        }

        case 'chat': {
          const from = this.pickParam(params, ['from', 'sender']);
          const to = this.pickParam(params, ['to', 'recipient']);
          const message = this.pickParam(params, ['message', 'msg', 'text']);
          if (!from) need('from=username (&to=opencode|To%20all &message=... &date=YYYY-MM-DD optional)');
          if (!to) need('to=opencode|To%20all (&from=... &message=...)');
          if (!message) need('message=Plain%20text (&from=... &to=...)');
          const dateStr = this.normalizeDate(this.pickParam(params, ['date', 'day', 'when']));
          const res = await this.sendChatMessage({ from, to, message, dateStr });
          new Notice('Chat message sent');
          result = this.fileResult(res.file, { from, to, date: res.date });
          break;
        }
        case 'chat-add-participant': {
          const name = this.pickParam(params, ['name', 'participant', 'user']);
          if (!name) need('name=<participant>');
          const list = await this.addChatParticipant(name);
          new Notice(`Chat participant added: ${name}`);
          result = { participants: list, count: list.length };
          break;
        }
        case 'chat-remove-participant': {
          const name = this.pickParam(params, ['name', 'participant', 'user']);
          if (!name) need('name=<participant>');
          const list = await this.removeChatParticipant(name);
          new Notice(`Chat participant removed: ${name}`);
          result = { participants: list, count: list.length };
          break;
        }
        case 'chat-list-participants': {
          const list = this.getChatParticipants();
          result = { participants: list, count: list.length };
          break;
        }
        case 'meeting': {
          if (!title) need('title=Design review (&date=YYYY-MM-DD &time=HH:mm &agenda=… optional)');
          const file = await this.createMeeting(title, this.pickParam(params, ['time', 'start', 'starttime', 'at']), {
            date: this.pickParam(params, ['date', 'day', 'when']),
            agenda: this.getParam(params, 'agenda'),
            notes: this.getParam(params, 'notes'),
            decisions: this.getParam(params, 'decisions'),
            actions: this.getParam(params, 'actions'),
          });
          new Notice('Meeting created ✓');
          this.refreshViews(400);
          result = this.fileResult(file, { title: sanitizeName(title) });
          break;
        }
        case 'new-daily': {
          const dateStr = this.normalizeDate(this.pickParam(params, ['date', 'day', 'when']));
          const file = await this.openOrCreateDaily(dateStr);
          new Notice(`Daily note ready: ${dateStr} ✓`);
          result = this.fileResult(file, { date: dateStr });
          break;
        }
        case 'open-note': {
          const p = this.pickParam(params, ['path', 'file', 'note']);
          if (!p) need('path=Journal/2026-11-13.md');
          const f = this.app.vault.getAbstractFileByPath(p);
          if (f instanceof TFile && f.extension === 'md') {
            result = this.fileResult(await open(f));
            break;
          }
          const found = this.findAndOpenNote(p);
          if (!found) throw Object.assign(new Error(`No note matches "${p}"`), { code: 'note_not_found' });
          result = this.fileResult(found);
          break;
        }
        case 'find-note': {
          const q = this.pickParam(params, ['query', 'q', 'search']);
          if (!q) need('query=dashboard');
          const found = this.findAndOpenNote(q);
          if (!found) throw Object.assign(new Error(`No note matches "${q}"`), { code: 'note_not_found' });
          result = this.fileResult(found);
          break;
        }
        case 'read-note': {
          const hasPath = !!this.pickParam(params, ['path', 'file', 'note']);
          const hasQuery = !!this.pickParam(params, ['query', 'q', 'search']);
          const hasDate = !!this.pickParam(params, ['date', 'day', 'when']);
          if (!hasPath && !hasQuery && !hasDate) need('path=<vault path> or query=<text> or date=YYYY-MM-DD&type=chat|daily');
          const p2 = { ...params };
          if (String(rawAction || '').toLowerCase().trim() === 'chat:read' && !this.pickParam(p2, ['type', 'kind', 'folder'])) p2.type = 'chat';
          result = await this.readNoteAction(p2);
          break;
        }
        case 'toggle-task': {
          if (!text && !this.pickParam(params, ['line', 'path', 'date'])) {
            need('text=<task text> (&path=… or &date=YYYY-MM-DD optional)');
          }
          const hit = await this.toggleTaskTarget(params);
          new Notice('Task toggled ✓');
          this.refreshViews(300);
          result = this.fileResult(hit.file, { task: cleanTaskText(hit.line), line: hit.index + 1 });
          break;
        }
        case 'update-task': {
          if (!this.pickParam(params, ['path', 'date']) && !text && !this.pickParam(params, ['line'])) {
            need('text=<task text> plus one of new-text=, status=, due=, priority=…');
          }
          const hit = await this.updateTaskTarget(params);
          new Notice('Task updated ✓');
          this.refreshViews(300);
          result = this.fileResult(hit.file, { task: cleanTaskText(hit.line), line: hit.index + 1 });
          break;
        }
        case 'update-meeting': {
          if (!this.pickParam(params, ['path', 'file', 'note', 'query', 'q', 'match', 'search', 'title', 'name', 'subject'])) {
            need('query=<meeting name> (&new-title=, date=, agenda=… optional)');
          }
          const file = await this.updateMeeting(params);
          new Notice('Meeting updated ✓');
          this.refreshViews(300);
          result = this.fileResult(file);
          break;
        }
        case 'inbox-toggle-read': {
          if (!this.pickParam(params, ['path', 'file', 'note', 'query', 'q', 'match', 'search', 'title', 'name', 'subject'])) {
            need('path=<inbox note path> or query=<note name>');
          }
          const folder = String(this.settings.inboxFolder || 'Inbox').trim().replace(/^\/+|\/+$/g, '') || 'Inbox';
          const file = await this.findEntityNote(params, folder, '');
          const before = (this.app.metadataCache.getFileCache(file)?.frontmatter?.read === true) ? 'read' : 'unread';
          await this.toggleInboxRead(file.path);
          this.refreshViews(250);
          const after = before === 'read' ? 'unread' : 'read';
          result = this.fileResult(file, { read: after === 'read' });
          break;
        }
        case 'update-tool':
        case 'update-skill':
        case 'update-memory':
        case 'update-prompt':
        case 'update-project': {
          if (!this.pickParam(params, ['path', 'file', 'note', 'query', 'q', 'match', 'search', 'title', 'name', 'subject'])) {
            need('query=<note> or path=<vault path> (&status=, new-title=, ... optional)');
          }
          const type = action.replace(/^update-/, '');
          const file = await this.updateArtifactNote(params, type, ARTIFACT_SPECS[type] || { fmKeys: ['status'], sectionKeys: [] });
          new Notice(`${type.charAt(0).toUpperCase() + type.slice(1)} updated ✓`);
          this.refreshViews(300);
          result = this.fileResult(file, { type });
          break;
        }
        case 'update-todo': {
          if (!this.pickParam(params, ['path', 'file', 'note', 'query', 'q', 'match', 'search', 'title', 'name', 'subject'])) {
            need('query=<todo> or path=<vault path> (&status=, new-title=, items=, mode=append|replace optional)');
          }
          const file = await this.updateTodo(params);
          new Notice('To Do updated ✓');
          this.refreshViews(300);
          result = this.fileResult(file, { type: 'todo' });
          break;
        }
        case 'update-article': {
          if (!this.pickParam(params, ['path', 'file', 'note', 'query', 'q', 'match', 'search', 'title', 'name', 'subject'])) {
            need('query=<article> or path=<vault path> (&title=, tool=, device=, summary=… optional)');
          }
          const file = await this.updateArticleNote(params);
          new Notice('Article updated ✓');
          this.refreshViews(300);
          result = this.fileResult(file, { type: 'article' });
          break;
        }
        case 'update-capture':
        case 'update-reflection':
        case 'update-to-watch':
        case 'update-book':
        case 'update-movie': {
          if (!this.pickParam(params, ['path', 'file', 'note', 'query', 'q', 'match', 'search', 'title', 'name', 'subject'])) {
            need('query=<capture text> (&text=, body=, status=… optional)');
          }
          const type = action === 'update-capture'
            ? this.pickParam(params, ['type', 'tag'])
            : action.replace(/^update-/, '');
          const file = await this.updateCapture(params, type);
          new Notice('Capture updated ✓');
          this.refreshViews(300);
          result = this.fileResult(file, { type: type || 'capture' });
          break;
        }
        case 'daily-briefing': {
          const bool = (v, d = true) => { const s = String(v ?? '').trim().toLowerCase(); if (!s) return d; return !['false', '0', 'no', 'off'].includes(s); };
          const file = await this.createBriefingNote({
            name: this.pickParam(params, ['name', 'title']),
            cadence: String(this.pickParam(params, ['cadence', 'type']) || 'daily').trim().toLowerCase(),
            date: this.pickParam(params, ['date', 'day']),
            time: this.pickParam(params, ['time', 'at']),
            repeat: this.pickParam(params, ['repeat', 'recurrence']),
            agent: this.pickParam(params, ['agent']),
            where: this.pickParam(params, ['where']),
            how: this.pickParam(params, ['how', 'style']),
            includeSummary: bool(this.getParam(params, 'summary'), true),
            includeProjectStatus: bool(this.getParam(params, 'project_status'), true),
            includeReflection: bool(this.getParam(params, 'reflection'), true),
            includeSpecialNews: !!this.pickParam(params, ['special_news', 'special-news']) || bool(this.getParam(params, 'special_news'), false),
            specialNews: this.pickParam(params, ['special_news', 'special-news']),
            customReminder: this.pickParam(params, ['custom_reminder', 'custom-reminder', 'reminder']),
            focus: this.pickParam(params, ['focus']),
          });
          this.refreshViews(400);
          result = this.fileResult(file, { cadence: String(this.pickParam(params, ['cadence', 'type']) || 'daily').trim().toLowerCase() });
          break;
        }
        case 'task': {
          if (!text) need('text=<task> (&date=YYYY-MM-DD &priority=high|medium|low &recurrence=... optional)');
          const file = await this.createTaskNote(text, this.pickParam(params, ['date', 'day', 'due', 'when']), {
            priority: String(this.pickParam(params, ['priority']) || '').trim().toLowerCase(),
            recurrence: String(this.pickParam(params, ['recurrence', 'repeat']) || '').trim(),
          });
          new Notice('Task note created ✓');
          this.refreshViews(400);
          result = this.fileResult(file, { task: sanitizeName(text) });
          break;
        }
        case 'todo': {
          const todoTitle = this.pickParam(params, ['title', 'name']) || text;
          if (!todoTitle) need('title=<todo title> (&items=line1\\nline2 &path=<target note> optional)');
          const items = String(this.pickParam(params, ['items']) || '').split(/\\n/).map((x) => x.trim()).filter(Boolean);
          const targetPath = String(this.pickParam(params, ['path', 'file', 'target']) || '').trim().replace(/\\/g, '/');
          if (targetPath) {
            const file = this.app.vault.getAbstractFileByPath(targetPath);
            if (!(file instanceof TFile)) throw Object.assign(new Error(`target note not found: ${targetPath}`), { code: 'note_not_found' });
            const block = `\n## ${sanitizeName(todoTitle)}\n\n${(items.length ? items : ['']).map((it) => `- [ ] ${it}`).join('\n')}\n`;
            await this.app.vault.process(file, (content) => {
              let out = content.replace(/\s*$/, '') + '\n' + block;
              if (/^updated:\s*/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
              else if (/^created:\s*/m.test(out)) out = out.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
              return out;
            });
            this.refreshViews(400);
            result = this.fileResult(file, { appended: 'todo' });
            break;
          }
          const folder = await this.ensureVaultFolder(this.settings.todosFolder || 'To Do', 'To Do');
          const base = sanitizeName(todoTitle) || 'To Do list';
          let p = `${folder}/${base}.md`;
          let i = 1;
          while (this.app.vault.getAbstractFileByPath(p)) p = `${folder}/${base} ${++i}.md`;
          const nowD = new Date();
          const now = nowD.toISOString();
          const dateStr = ymd(nowD);
          const timeStr = `${pad2(nowD.getHours())}${pad2(nowD.getMinutes())}${pad2(nowD.getSeconds())}`;
          const body = `---\ntype: todo\nstatus: open\ncreated: ${now}\nupdated: ${now}\ndate: ${dateStr}\ntime: ${timeStr}\ntags: [todo]\n---\n\n# ${base}\n\n${(items.length ? items : ['Item']).map((it) => `- [ ] ${it}`).join('\n')}\n`;
          const file = await this.app.vault.create(p, body);
          if (this.settings.linkNotes) await this.linkIntoDaily(ymd(new Date()), '## To Do', `- ${this.linkFor(base, file.path)}`);
          this.refreshViews(400);
          result = this.fileResult(file, { type: 'todo' });
          break;
        }
        case 'table-add': {
          const rawTarget = String(this.pickParam(params, ['path', 'file', 'target']) || '').trim().replace(/\\/g, '/');
          if (!rawTarget) need('path=<target note> (&name=... &rows=3 &cols=3 optional)');
          const file = this.app.vault.getAbstractFileByPath(rawTarget);
          if (!(file instanceof TFile) || file.extension !== 'md') throw Object.assign(new Error(`target markdown note not found: ${rawTarget}`), { code: 'note_not_found' });
          const n = sanitizeName(String(this.pickParam(params, ['name', 'title']) || '').trim());
          const r = Math.max(1, parseInt(this.pickParam(params, ['rows', 'r']) || '3', 10) || 3);
          const c = Math.max(1, parseInt(this.pickParam(params, ['cols', 'c', 'columns']) || '3', 10) || 3);
          const headers = Array.from({ length: c }, (_, i) => `Col ${i + 1}`);
          const sep = Array.from({ length: c }, () => '---');
          const bodyRows = Array.from({ length: r }, () => `| ${Array.from({ length: c }, () => '').join(' | ')} |`);
          const table = [`| ${headers.join(' | ')} |`, `| ${sep.join(' | ')} |`, ...bodyRows].join('\n');
          const block = `${n ? `\n## ${n}\n\n` : '\n'}${table}\n`;
          await this.app.vault.process(file, (content) => {
            let out = content.replace(/\s*$/, '') + '\n' + block;
            if (/^updated:\s*/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
            else if (/^created:\s*/m.test(out)) out = out.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
            return out;
          });
          await this.app.workspace.getLeaf(false).openFile(file);
          this.refreshViews(400);
          result = this.fileResult(file, { appended: 'table' });
          break;
        }
        case 'update-briefing': {
          if (!this.pickParam(params, ['path', 'file', 'note', 'query', 'q', 'match', 'search', 'title', 'name', 'subject'])) {
            need('query=<briefing> or path=<vault path> (&name=, date=, time=, repeat=… optional)');
          }
          const file = await this.updateBriefingNote(params);
          new Notice('Briefing updated ✓');
          this.refreshViews(300);
          result = this.fileResult(file, { type: 'briefing' });
          break;
        }
        case 'todo-attach': {
          const target = this.pickParam(params, ['to', 'target', 'attach-to', 'attach_to']);
          if (!target) need('path=<todo path> &to=<target note path>');
          const folder = String(this.settings.todosFolder || 'To Do').trim().replace(/^\/+|\/+$/g, '') || 'To Do';
          const todoFile = await this.findEntityNote(params, folder, '');
          await this.attachTodoToNote(todoFile, target);
          this.refreshViews(300);
          result = this.fileResult(todoFile, { attachedTo: target });
          break;
        }
        case 'table-update': {
          if (!this.pickParam(params, ['path', 'file', 'note'])) need('path=<target note> (&name=, headers=, rows= optional)');
          const file = await this.updateTableNote(params);
          new Notice('Table updated ✓');
          this.refreshViews(300);
          result = this.fileResult(file, { type: 'table' });
          break;
        }
        default:
          throw Object.assign(
            new Error(`Unknown action "${rawAction}". Use: help|map, daily:open, meeting:create|meeting:update, task:create|task:update|task:toggle, briefing:create|briefing:update, thought:create|thought:toggle-read, idea:create|idea:toggle-read, chat:send|chat:participant:add|remove|list|chat:read, book:create|book:update, movie:create|movie:update, reflection:create|reflection:update, todo:create|todo:attach|todo:update, table:add|table:update, project:create|project:update, article:create|article:update, tool:create|tool:update, skill:create|skill:update, memory:create|memory:update, prompt:create|prompt:update`),
            { code: 'unknown_action' },
          );
      }
      await this.finishCallback(callbacks.success, { action, ...result });
      return result;
    } catch (err) {
      const known = err && ['unknown_action', 'note_not_found', 'missing_parameter', 'invalid_parameter', 'task_not_found', 'ambiguous_match', 'ambiguous_target', 'match_not_found', 'no_change', 'type_mismatch'].includes(err.code);
      const message = known ? err.message : `action failed: ${err && err.message ? err.message : err}`;
      if (!(err && err.silent)) {
        console.error('[agentic-dashboard] action failed:', action, err);
        new Notice(`Agentic dashboard · ${message}`);
      }
      await this.finishCallback(callbacks.error, {
        action,
        errorCode: (err && err.code) || 'action_failed',
        errorMessage: message,
      });
      return { error: message, errorCode: (err && err.code) || 'action_failed' };
    }
  }

  /* ---------- x-callback-url support (Shortcuts / on-device agents) ---------- */

  /** x-success / x-error targets passed on the URI; empty when not used. */
  callbackUrls(params) {
    const read = (names) => {
      for (const n of names) {
        const v = this.getParam(params, n);
        if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
      }
      return '';
    };
    return {
      success: read(['x-success', 'xsuccess', 'x_success']),
      error: read(['x-error', 'xerror', 'x_error']),
    };
  }

  buildCallbackUrl(base, fields) {
    if (!base) return '';
    const asText = (v) => {
      if (v === undefined || v === null) return '';
      if (typeof v === 'object') {
        try { return JSON.stringify(v); } catch (e) { return String(v); }
      }
      return String(v);
    };
    const query = Object.keys(fields || {})
      .filter((k) => asText(fields[k]) !== '')
      .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(asText(fields[k]))}`)
      .join('&');
    if (!query) return base;
    return base.includes('?') ? `${base}&${query}` : `${base}?${query}`;
  }

  /** Open the callback URL back to the caller, appending result fields. */
  async finishCallback(base, fields) {
    const target = this.buildCallbackUrl(base, fields);
    if (!target) return;
    // let the write/notice settle before handing control back to Shortcuts or the agent
    await new Promise((resolve) => window.setTimeout(resolve, 150));
    try {
      window.open(target);
    } catch (e) {
      console.error('[agentic-dashboard] x-callback failed:', target, e);
    }
  }

  /** name/path/file/url fields describing a created or opened note. */
  fileResult(file, extra) {
    const base = { ...(extra || {}) };
    if (file && file.path) {
      base.name = file.basename;
      base.file = file.path;
      base.path = file.path;
      base.url = this.obsidianOpenUrl(file.path);
    }
    return base;
  }

  obsidianOpenUrl(vaultPath) {
    let vault = '';
    try { vault = this.app.vault.getName(); } catch (e) { vault = ''; }
    return `obsidian://open?vault=${encodeURIComponent(vault)}&file=${encodeURIComponent(vaultPath)}`;
  }

  findNoteByQuery(query) {
    const q = String(query || '').toLowerCase().replace(/\.md$/, '').trim();
    if (!q) return null;
    const files = this.app.vault.getMarkdownFiles();
    const scored = [];
    for (const f of files) {
      const base = f.basename.toLowerCase();
      let score = -1;
      if (base === q) score = 3;
      else if (base.startsWith(q)) score = 2;
      else if (base.includes(q)) score = 1;
      else if (f.path.toLowerCase().includes(q)) score = 0;
      if (score >= 0) scored.push({ f, score });
    }
    if (!scored.length) return null;
    const bestScore = Math.max(...scored.map((s) => s.score));
    const ties = scored
      .filter((s) => s.score === bestScore)
      .sort((a, b) => a.f.basename.length - b.f.basename.length || a.f.path.localeCompare(b.f.path));
    return ties[0].f;
  }

  findAndOpenNote(query) {
    const win = this.findNoteByQuery(query);
    if (!win) return null;
    this.app.workspace.getLeaf('tab').openFile(win);
    new Notice(`Opened ${win.basename} ✓`);
    return win;
  }

  async readNoteAction(params = {}) {
    const p = params || {};
    const path = this.pickParam(p, ['path', 'file', 'note']);
    const query = this.pickParam(p, ['query', 'q', 'search']);
    const dateRaw = this.pickParam(p, ['date', 'day', 'when']);
    const typeRaw = String(this.pickParam(p, ['type', 'kind', 'folder']) || '').trim().toLowerCase();
    const date = dateRaw ? this.normalizeDate(dateRaw) : '';

    let targetPath = '';
    let resolvedType = '';
    if (path) {
      targetPath = String(path).trim().replace(/\\/g, '/');
    } else if (date) {
      const isChat = ['chat', 'chats', 'chatbox'].includes(typeRaw) || typeRaw === this.getChatFolder().toLowerCase();
      const isDaily = ['daily', 'journal', 'dailies'].includes(typeRaw) || typeRaw === String(this.settings.journalFolder || 'Journal').trim().toLowerCase();
      if (!isChat && !isDaily) {
        throw Object.assign(new Error('date requires type=chat or type=daily/journal (or path/query) to avoid chat/daily ambiguity'), { code: 'ambiguous_target' });
      }
      if (isChat) { targetPath = this.chatFilePathFor(date); resolvedType = 'chat'; }
      else { targetPath = this.dailyPathFor(date); resolvedType = 'daily'; }
    } else if (query) {
      const f = this.findNoteByQuery(query);
      if (!f) throw Object.assign(new Error(`No note matches "${query}"`), { code: 'note_not_found' });
      targetPath = f.path;
    } else {
      throw Object.assign(new Error('path=<vault path> or query=<text> or date=YYYY-MM-DD&type=chat|daily is required'), { code: 'missing_param' });
    }

    const abs = this.app.vault.getAbstractFileByPath(targetPath);
    if (!(abs instanceof TFile) || abs.extension !== 'md') {
      throw Object.assign(new Error(`Note not found: ${targetPath}`), { code: 'note_not_found' });
    }
    const content = await this.app.vault.read(abs);
    const fmType = String(this.fmValue(content, 'type') || this.fmValue(content, 'tag') || '').trim().toLowerCase();
    const isChatNote = resolvedType === 'chat' || fmType === 'chat' || abs.path.toLowerCase().startsWith(this.getChatFolder().toLowerCase() + '/');
    const result = {
      name: abs.basename,
      path: abs.path,
      url: this.obsidianOpenUrl(abs.path),
      exists: true,
      type: resolvedType || fmType || undefined,
      date: date || (/^\d{4}-\d{2}-\d{2}$/.test(abs.basename) ? abs.basename : undefined),
      content,
    };
    if (isChatNote) {
      const lines = content.split(/\r?\n/);
      const idx = lines.findIndex((l) => /^## Messages\s*$/.test(l.trim()));
      const messages = [];
      if (idx !== -1) {
        for (let i = idx + 1; i < lines.length; i++) {
          const l = lines[i];
          if (/^##\s+/.test(l)) break;
          const m = l.match(/^- (\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?|\d{2}:\d{2}) \| \*\*(.+?) (?:\u2192|→|\?|->) (.+?)\*\*: (.*)$/);
          if (m) messages.push({ time: m[1], from: m[2], to: m[3], message: m[4], raw: l });
        }
      }
      result.messages = messages;
      result.type = 'chat';
    }
    return result;
  }

  /* ---------- note helpers (daily / task / meeting / capture) ---------- */

  dailyPathFor(dateStr) {
    const folder = String(this.settings.journalFolder || '').trim().replace(/^\/+|\/+$/g, '') || 'Journal';
    return `${folder}/${dateStr}.md`;
  }

  dailyTemplateFor(dateStr) {
    const now = new Date().toISOString();
    return [
      '---',
      'type: daily',
      `date: ${dateStr}`,
      `created: ${now}`,
      `updated: ${now}`,
      '---',
      '',
      `# ${dateStr}`,
      '',
      '## Tasks',
      '',
      '## Meetings',
      '',
      '## To Do',
      '',
      '## Reflections',
      '',
      '## Books',
      '',
      '## Movies',
      '',
    ].join('\n');
  }

  async openOrCreateDaily(dateStr) {
    const folder = await this.ensureVaultFolder(this.settings.journalFolder, 'Journal');
    const path = `${folder}/${dateStr}.md`;
    let f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof TFile)) {
      f = await this.app.vault.create(path, this.dailyTemplateFor(dateStr));
    }
    await this.app.workspace.getLeaf('tab').openFile(f);
    return f;
  }

  async addTaskToDaily(text, dateOpt, opts) {
    const o = opts || {};
    const dateStr = this.normalizeDate(dateOpt);
    const f = await this.ensureDailyNote(dateStr);
    let prio = '';
    if (o.priority === 'high') prio = ' ⏫';
    else if (o.priority === 'medium') prio = ' 🔼';
    else if (o.priority === 'low') prio = ' 🔽';
    const rule = String(o.recurrence || '').trim().replace(/\s+/g, ' ');
    const rec = rule ? ` 🔁 ${rule}` : '';
    const line = `- [ ] ${sanitizeName(text)}${prio}${rec} ➕ ${ymd(new Date())} 📅 ${dateStr}`;
    await this.app.vault.process(f, (content) => {
      const bump = (s) => {
        if (/^updated:\s*/m.test(s)) return s.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
        if (/^created:\s*/m.test(s)) return s.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
        return s;
      };
      const lines = content.split('\n');
      const heading = '## Tasks';
      let hIdx = lines.findIndex((l) => l.trim() === heading);
      if (hIdx === -1) {
        const legacy = lines.findIndex((l) => /^###\s+✅\s*Tasks\s*$/.test(l.trim()));
        hIdx = legacy;
      }
      if (hIdx === -1) {
        const out = content.replace(/\s*$/, '');
        return bump(`${out}\n\n${heading}\n\n${line}\n`);
      }
      let sectionEnd = lines.length;
      for (let i = hIdx + 1; i < lines.length; i++) {
        if (/^##\s+/.test(lines[i]) || /^###\s+/.test(lines[i])) { sectionEnd = i; break; }
      }
      let insertAt = sectionEnd;
      while (insertAt > hIdx + 1 && lines[insertAt - 1].trim() === '') insertAt--;
      for (let i = hIdx + 1; i < sectionEnd; i++) {
        if (lines[i].trim() === line.trim()) return content;
      }
      lines.splice(insertAt, 0, line);
      return bump(lines.join('\n'));
    });
    return f;
  }

  async createTaskNote(text, dateOpt, opts) {
    const o = opts || {};
    const dateStr = this.normalizeDate(dateOpt);
    const folder = await this.ensureVaultFolder(this.settings.tasksFolder || 'Tasks', 'Tasks');
    const base = sanitizeName(text) || 'Task';
    let path = `${folder}/${base}.md`;
    let i = 1;
    while (this.app.vault.getAbstractFileByPath(path)) path = `${folder}/${base} ${++i}.md`;
    const now = new Date().toISOString();
    const prio = String(o.priority || '').trim();
    const rule = String(o.recurrence || '').trim().replace(/\s+/g, ' ');
    const body = [
      '---',
      'type: task',
      'status: open',
      `date: ${dateStr}`,
      prio ? `priority: ${prio}` : 'priority: none',
      rule ? `recurrence: "${rule.replace(/"/g, '\\"')}"` : 'recurrence: ""',
      `created: ${now}`,
      `updated: ${now}`,
      'tags: [task]',
      '---',
      '',
      `# ${base}`,
      '',
      '## Task',
      `- [ ] ${sanitizeName(text)}${prio === 'high' ? ' ⏫' : prio === 'medium' ? ' 🔼' : prio === 'low' ? ' 🔽' : ''}${rule ? ` 🔁 ${rule}` : ''} 📅 ${dateStr}`,
      '',
    ].join('\n');
    const file = await this.app.vault.create(path, body);
    if (this.settings.linkNotes) {
      await this.linkIntoDaily(dateStr, '## Tasks', `- ${this.linkFor(base, path)}`);
    }
    return file;
  }

  /** Flip one task line inside a lines array (in place).
   *  Returns { changed, index, nextTask } where nextTask is a recurrence
   *  follow-up to create in the journal daily note for its next due day. */
  flipTaskLines(lines, idx, today) {
    const m = TASK_LINE_RE.exec(lines[idx] || '');
    if (!m) return { changed: false, index: idx, nextTask: null, done: false };
    const indent = m[1];
    const status = m[2];
    const body = m[3];

    if (status === ' ') {
      // open -> done (keep completion stamp as log)
      let doneLine = `${indent}${lines[idx].replace('[ ]', '[x]')}`;
      if (!DONE_DATE_RE.test(doneLine)) doneLine += ` ✅ ${today}`;
      lines[idx] = doneLine;
      let nextTask = null;

      // recurring task: create next occurrence in journal daily note for next day
      const rec = parseRecurrence(body);
      if (rec) {
        const ref = dueDateOf(body) || scheduledDateOf(body) || startDateOf(body) || today;
        const next = computeNextRecurrence(rec, rec.whenDone ? today : ref);
        if (next) {
          const delta = Math.round((new Date(`${next}T00:00:00`) - new Date(`${ref}T00:00:00`)) / 86400000);
          let nb = body;
          if (startDateOf(nb)) nb = nb.replace(/🛫\s*\d{4}-\d{2}-\d{2}/, `🛫 ${shiftDate(startDateOf(nb), delta)}`);
          if (scheduledDateOf(nb)) nb = nb.replace(/⏳\s*\d{4}-\d{2}-\d{2}/, `⏳ ${shiftDate(scheduledDateOf(nb), delta)}`);
          if (/📅\s*\d{4}-\d{2}-\d{2}/.test(nb)) nb = nb.replace(/📅\s*\d{4}-\d{2}-\d{2}/, `📅 ${next}`);
          else nb += ` 📅 ${next}`;
          nb = nb.replace(/\s*✅\s*\d{4}-\d{2}-\d{2}/g, '').replace(/\s*❌\s*\d{4}-\d{2}-\d{2}/g, '').trim();
          nextTask = { date: next, line: `${indent}- [ ] ${nb}` };
        }
      }
      return { changed: true, index: idx, nextTask, done: true };
    }

    // done/cancelled -> open: drop the completion/cancellation stamp
    const reopened = lines[idx]
      .replace(/\[[xX]\]/, '[ ]')
      .replace(/\[-\]/, '[ ]')
      .replace(/\s*✅\s*\d{4}-\d{2}-\d{2}/, '')
      .replace(/\s*❌\s*\d{4}-\d{2}-\d{2}/, '');
    if (reopened === lines[idx]) return { changed: false, index: idx, nextTask: null, done: false };
    lines[idx] = reopened;
    return { changed: true, index: idx, nextTask: null, done: false };
  }

  async toggleTaskLine(path, rawLine) {
    const f = this.app.vault.getAbstractFileByPath(path);
    if (!(f instanceof TFile)) return false;
    const today = ymd(new Date());
    const tasksFolder = String(this.settings.tasksFolder || 'Tasks').trim().replace(/^\/+|\/+$/g, '');
    const isTaskNote = !!(tasksFolder && f.path.startsWith(tasksFolder + '/'));
    let changed = false;
    let nextTask = null;
    let doneNow = false;
    let doneText = '';
    await this.app.vault.process(f, (text) => {
      const lines = text.split('\n');
      let idx = lines.indexOf(rawLine);
      if (idx === -1) {
        const target = rawLine.trim();
        idx = lines.findIndex((l) => l.trim() === target);
      }
      if (idx === -1) return text;
      const res = this.flipTaskLines(lines, idx, today);
      changed = res.changed;
      nextTask = res.nextTask || null;
      doneNow = !!res.done;
      if (doneNow) doneText = cleanTaskText((TASK_LINE_RE.exec(lines[idx] || '') || [])[3] || rawLine);
      if (!changed) return text;
      // Recurring task note: advance the same canonical note to next occurrence.
      if (doneNow && nextTask && isTaskNote) {
        lines[idx] = nextTask.line;
      }
      let out = lines.join('\n');
      const m2 = TASK_LINE_RE.exec(lines[idx] || '');
      if (m2 && /^status:\s*/m.test(out)) {
        const fmStatus = m2[2] === 'x' ? 'done' : m2[2] === '-' ? 'cancelled' : 'open';
        out = out.replace(/^status:\s*.*$/m, `status: ${fmStatus}`);
      }
      if (doneNow && nextTask && isTaskNote && /^date:\s*/m.test(out)) {
        out = out.replace(/^date:\s*.*$/m, `date: ${nextTask.date}`);
      }
      const stamp = new Date().toISOString();
      if (/^updated:\s*/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${stamp}`);
      else if (/^created:\s*/m.test(out)) out = out.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${stamp}`);
      return out;
    });
    if (changed && nextTask) {
      if (isTaskNote) {
        // Link same task note to next due day (idempotent); do not create a duplicate daily task line.
        if (this.settings.linkNotes) await this.linkIntoDaily(nextTask.date, '## Tasks', `- ${this.linkFor(f.basename, f.path)}`);
      } else {
        const nf = await this.ensureDailyNote(nextTask.date);
        await this.app.vault.process(nf, (content) => {
          const lines = content.split('\n');
          const heading = '## Tasks';
          let hIdx = lines.findIndex((l) => l.trim() === heading);
          if (hIdx === -1) hIdx = lines.findIndex((l) => /^###\s+✅\s*Tasks\s*$/.test(l.trim()));
          if (hIdx === -1) return `${content.replace(/\s*$/, '')}\n\n${heading}\n\n${nextTask.line}\n`;
          let sectionEnd = lines.length;
          for (let i = hIdx + 1; i < lines.length; i++) {
            if (/^##\s+/.test(lines[i]) || /^###\s+/.test(lines[i])) { sectionEnd = i; break; }
          }
          for (let i = hIdx + 1; i < sectionEnd; i++) {
            if (lines[i].trim() === nextTask.line.trim()) return content;
          }
          let insertAt = sectionEnd;
          while (insertAt > hIdx + 1 && lines[insertAt - 1].trim() === '') insertAt--;
          lines.splice(insertAt, 0, nextTask.line);
          let out = lines.join('\n');
          if (/^updated:\s*/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
          else if (/^created:\s*/m.test(out)) out = out.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
          return out;
        });
      }
    }
    if (changed && doneNow && this.settings.linkNotes) {
      const label = doneText || f.basename;
      await this.linkIntoDaily(today, '## Tasks', `- ✅ ${this.linkFor(label, f.path)}`);
    }
    if (changed) new Notice('Task updated ✓');
    return changed;
  }

  /** Resolve one task line from path/date plus a text, raw-line or index selector. */
  async findTaskTarget(params) {
    const p = params || {};
    const rawLine = this.pickParam(p, ['line', 'rawline', 'raw']);
    const needle = this.pickParam(p, ['text', 'task', 'todo', 'match', 'query', 'q']);
    const idxRaw = this.pickParam(p, ['index', 'i']);

    let files;
    const path = this.pickParam(p, ['path', 'file', 'note']);
    if (path) {
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile) || f.extension !== 'md') {
        throw Object.assign(new Error(`No note at "${path}"`), { code: 'note_not_found' });
      }
      files = [f];
    } else {
      const dateOpt = this.pickParam(p, ['date', 'day', 'when']);
      files = dateOpt
        ? [await this.ensureDailyNote(this.normalizeDate(dateOpt))]
        : this.app.vault.getMarkdownFiles();
    }

    const hits = [];
    for (const f of files) {
      let text;
      try { text = await this.app.vault.cachedRead(f); } catch (e) { continue; }
      const lines = text.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const m = TASK_LINE_RE.exec(lines[i]);
        if (!m) continue;
        if (rawLine && lines[i].trim() !== rawLine.trim()) continue;
        if (needle && !m[3].toLowerCase().includes(needle.toLowerCase())) continue;
        hits.push({ file: f, index: i, line: lines[i] });
      }
    }
    if (!hits.length) {
      const where = path ? ` in ${path}` : '';
      throw Object.assign(
        new Error(`No task matches${needle ? ` "${needle}"` : ''}${where}`),
        { code: 'task_not_found' },
      );
    }
    if (hits.length > 1 && !idxRaw) {
      const sample = hits.slice(0, 5).map((h) => `${h.file.path}:${h.index + 1}`).join(', ');
      throw Object.assign(
        new Error(`Task match is ambiguous (${hits.length} hits): ${sample} — pass path=, date= or index=`),
        { code: 'ambiguous_match' },
      );
    }
    const wanted = Math.max(0, parseInt(idxRaw, 10) || 0);
    return hits[Math.min(wanted, hits.length - 1)];
  }

  /** Normalise a date-ish action parameter: null = untouched, '' = clear. */
  taskDateParam(v) {
    if (v === undefined || v === null) return null;
    const s = String(v).trim();
    if (!s) return null;
    if (/^(none|clear|remove|off|-)$/i.test(s)) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : ymd(d);
  }

  async toggleTaskTarget(params) {
    const hit = await this.findTaskTarget(params);
    const changed = await this.toggleTaskLine(hit.file.path, hit.line);
    if (!changed) {
      throw Object.assign(new Error('Task line changed before it could be toggled — retry'), { code: 'no_change' });
    }
    let newLine = hit.line;
    try {
      const text = await this.app.vault.cachedRead(hit.file);
      const lines = text.split('\n');
      const idx = (lines[hit.index] && TASK_LINE_RE.test(lines[hit.index])) ? hit.index : -1;
      if (idx !== -1) newLine = lines[idx];
      else {
        const clean = (l) => cleanTaskText((TASK_LINE_RE.exec(l) || [])[3] || l);
        const found = lines.findIndex((l) => TASK_LINE_RE.test(l) && clean(l) === clean(hit.line));
        if (found !== -1) newLine = lines[found];
      }
    } catch (_) {}
    return { file: hit.file, index: hit.index, line: newLine };
  }

  async updateTaskTarget(params) {
    const p = params || {};
    const hit = await this.findTaskTarget(p);
    const today = ymd(new Date());
    const has = (k) => p[k] !== undefined && p[k] !== null && String(p[k]).trim() !== '';
    const statusRaw = String(p.status || '').trim().toLowerCase();
    let changed = false;
    let newLine = hit.line;

    await this.app.vault.process(hit.file, (text) => {
      const lines = text.split('\n');
      const idx = (lines[hit.index] && lines[hit.index].trim() === hit.line.trim())
        ? hit.index
        : lines.findIndex((l) => l.trim() === hit.line.trim());
      if (idx === -1) return text;
      const m = TASK_LINE_RE.exec(lines[idx]);
      if (!m) return text;
      const parts = splitTaskBody(m[3]);
      let status = m[2];

      const newText = this.pickParam(p, ['new-text', 'newtext', 'rename']);
      if (newText) parts.text = newText.replace(/\s+/g, ' ').trim();
      if (has('append')) parts.text = `${parts.text} ${String(p.append).trim()}`.trim();

      if (has('priority')) {
        const prio = String(p.priority).trim().toLowerCase();
        parts.priority = (prio === 'high' || prio === 'medium' || prio === 'low') ? prio : null;
      }
      if (has('recurrence')) {
        const rule = String(p.recurrence).trim();
        parts.recurrence = /^(none|clear|remove|off|-)$/i.test(rule) ? '' : rule.replace(/\s+/g, ' ');
      }
      for (const key of ['due', 'scheduled', 'start', 'created']) {
        const v = this.taskDateParam(p[key]);
        if (v !== null) parts[key] = v;
      }

      if (statusRaw) {
        if (/^(done|complete|completed|x|check|checked)$/.test(statusRaw)) {
          status = 'x';
          if (!parts.done) parts.done = today;
          parts.cancelled = '';
        } else if (/^(cancel|cancelled|canceled|-)$/.test(statusRaw)) {
          status = '-';
          if (!parts.cancelled) parts.cancelled = today;
          parts.done = '';
        } else if (/^(open|todo|undone|uncheck|reopen)$/.test(statusRaw)) {
          status = ' ';
          parts.done = '';
          parts.cancelled = '';
        }
      }

      newLine = buildTaskLine(m[1], status, parts);
      if (newLine === lines[idx]) return text;
      lines[idx] = newLine;
      changed = true;
      let out = lines.join('\n');
      const fmStatus = status === 'x' ? 'done' : status === '-' ? 'cancelled' : 'open';
      if (/^status:\s*/m.test(out)) out = out.replace(/^status:\s*.*$/m, `status: ${fmStatus}`);
      if (parts.due && /^date:\s*/m.test(out)) out = out.replace(/^date:\s*.*$/m, `date: ${parts.due}`);
      if (has('priority') && /^priority:\s*/m.test(out)) out = out.replace(/^priority:\s*.*$/m, `priority: ${parts.priority || 'none'}`);
      if (has('recurrence') && /^recurrence:\s*/m.test(out)) {
        const r = String(parts.recurrence || '').replace(/"/g, '\\"');
        out = out.replace(/^recurrence:\s*.*$/m, `recurrence: "${r}"`);
      }
      const stamp = new Date().toISOString();
      if (/^updated:\s*/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${stamp}`);
      else if (/^created:\s*/m.test(out)) out = out.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${stamp}`);
      return out;
    });

    if (!changed) {
      throw Object.assign(
        new Error('Nothing to update — pass new-text, status, due, scheduled, start, priority or recurrence'),
        { code: 'no_change' },
      );
    }
    if (this.settings.linkNotes && has('due')) {
      const tFolder = String(this.settings.tasksFolder || 'Tasks').trim().replace(/^\/+|\/+$/g, '');
      const inTasks = tFolder && (hit.file.path === tFolder || hit.file.path.startsWith(tFolder + '/'));
      const parts2 = splitTaskBody(((TASK_LINE_RE.exec(newLine) || [])[3]) || '');
      const newDue = /^\d{4}-\d{2}-\d{2}$/.test(parts2.due || '') ? parts2.due : '';
      if (inTasks && newDue) {
        await this.linkIntoDaily(newDue, '## Tasks', `- ${this.linkFor(hit.file.basename, hit.file.path)}`);
      }
    }
    return { file: hit.file, index: hit.index, line: newLine };
  }

  /** Multi-note picker (folder-scoped by settings). Returns {getValues,setValues,clear}. */
  createMultiNotePicker(container, { label, folderKey, defaultFolder = '', placeholder = 'Add note…', required = false, initial = [] } = {}) {
    const row = container.createDiv({ cls: 'hd-form-row' });
    row.createEl('label', { text: label });
    const wrap = row.createDiv({ cls: 'hd-multi-pick' });
    const selected = new Set();
    const chips = wrap.createDiv({ cls: 'hd-chip-list' });
    const addRow = wrap.createDiv({ cls: 'hd-inline-row' });
    const sel = addRow.createEl('select', { cls: 'hd-input dropdown' });
    const addBtn = addRow.createEl('button', { text: 'Add', attr: { type: 'button' } });
    const folderPath = () => String(this.settings[folderKey] || defaultFolder || '').trim();
    const refresh = () => {
      sel.empty();
      sel.createEl('option', { value: '', text: placeholder });
      const folder = folderPath();
      const files = folder ? this.markdownFilesIn(folder).sort((a, b) => b.stat.mtime - a.stat.mtime).slice(0, 200) : [];
      files.forEach((f) => { if (!selected.has(f.path)) sel.createEl('option', { value: f.path, text: f.basename }); });
    };
    const render = () => {
      chips.empty();
      if (!selected.size) { chips.createSpan({ cls: 'hd-muted', text: 'No notes linked.' }); refresh(); return; }
      [...selected].forEach((p) => {
        const chip = chips.createSpan({ cls: 'hd-chip' });
        chip.createSpan({ text: p.split('/').pop().replace(/\.md$/i, '') || p });
        const rm = chip.createEl('button', { cls: 'hd-chip-x', text: '×', attr: { type: 'button', 'aria-label': 'Remove' } });
        rm.addEventListener('click', (e) => { e.preventDefault(); selected.delete(p); render(); });
      });
      refresh();
    };
    const addSelected = () => { const v = sel.value; if (!v || selected.has(v)) return; selected.add(v); render(); };
    addBtn.addEventListener('click', (e) => { e.preventDefault(); addSelected(); });
    sel.addEventListener('change', () => addSelected());
    const api = {
      getValues: () => [...selected],
      setValues: (vals) => { selected.clear(); parseLinkValues(vals).forEach((v) => selected.add(v)); render(); },
      clear: () => { selected.clear(); render(); },
      refresh,
      required: !!required,
      row,
    };
    api.setValues(initial);
    return api;
  }

  /** Resolve one entity note: exact path=, or the only folder match for query= (optionally tag-filtered). */
  /** Markdown files in a folder (or all, when folder is empty/omitted). Scoped to avoid full-vault enumeration where possible. */
  markdownFilesIn(folder) {
    const f = String(folder || '').trim().replace(/^\/+|\/+$/g, '');
    if (!f) return [];
    const root = this.app.vault.getAbstractFileByPath(f);
    if (!(root instanceof TFolder)) return [];
    const out = [];
    const walk = (dir) => { for (const c of dir.children || []) { if (c instanceof TFolder) walk(c); else if (c instanceof TFile && c.extension === 'md') out.push(c); } };
    walk(root);
    return out;
  }

  /** All files (any extension) under a vault folder, recursive, newest first. */
  filesInFolder(folder, cap = 500) {
    const f = String(folder || '').trim().replace(/^\/+|\/+$/g, '');
    if (!f) return [];
    const root = this.app.vault.getAbstractFileByPath(f);
    if (!(root instanceof TFolder)) return [];
    const out = [];
    const walk = (dir) => {
      if (out.length >= cap) return;
      for (const c of dir.children || []) {
        if (out.length >= cap) return;
        if (c instanceof TFolder) walk(c);
        else if (c instanceof TFile) out.push(c);
      }
    };
    walk(root);
    return out.sort((a, b) => b.stat.mtime - a.stat.mtime).slice(0, cap);
  }

  /** `[[target]]` paths listed under a `## Attachments` section. */
  readAttachmentLinks(raw) {
    const out = [];
    let inSec = false;
    for (const line of String(raw || '').split(/\r?\n/)) {
      const h = /^(#{1,6})\s+(.*)$/.exec(line);
      if (h) { inSec = h[1].length === 2 && h[2].trim().toLowerCase() === 'attachments'; continue; }
      if (!inSec) continue;
      const m = /\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/.exec(line);
      if (m) out.push(m[1].trim());
    }
    return out;
  }

  /** Replace `## Attachments` with the given `[[links]]`; remove the section when the list is empty. */
  async setNoteAttachments(fileOrPath, links) {
    const file = typeof fileOrPath === 'string' ? this.app.vault.getAbstractFileByPath(fileOrPath) : fileOrPath;
    if (!(file instanceof TFile)) return;
    const wanted = (links || []).map((s) => String(s || '').trim()).filter(Boolean);
    await this.app.vault.process(file, (raw) => {
      const lines = String(raw).split(/\r?\n/);
      let start = -1;
      let level = 2;
      let end = lines.length;
      for (let i = 0; i < lines.length; i++) {
        const m = /^(#{1,6})\s+(.*)$/.exec(lines[i]);
        if (m && m[2].trim().toLowerCase() === 'attachments') { start = i; level = m[1].length; break; }
      }
      if (start === -1) {
        if (!wanted.length) return raw;
        const base = String(raw).replace(/\s+$/, '');
        return `${base}\n\n## Attachments\n${wanted.join('\n')}\n`;
      }
      for (let i = start + 1; i < lines.length; i++) {
        const m = /^(#{1,6})\s+/.exec(lines[i]);
        if (m && m[1].length <= level) { end = i; break; }
      }
      if (!wanted.length) {
        const merged = [...lines.slice(0, start), ...lines.slice(end)];
        return merged.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
      }
      const before = lines.slice(0, start + 1);
      const after = lines.slice(end);
      return [...before, ...wanted, '', ...after].join('\n').replace(/\n{3,}/g, '\n\n');
    });
  }

  async findEntityNote(params, folder, tag) {
    const p = params || {};
    const path = this.pickParam(p, ['path', 'file', 'note']);
    if (path) {
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile) || f.extension !== 'md') {
        throw Object.assign(new Error(`No note at "${path}"`), { code: 'note_not_found' });
      }
      return f;
    }
    const q = this.pickParam(p, ['query', 'q', 'match', 'search', 'title', 'name', 'subject']).toLowerCase();
    const wanted = tag ? slugify(tag) : '';
    const compatibleTag = (a, b) => a === b || (['movie', 'to-watch'].includes(a) && ['movie', 'to-watch'].includes(b));
    const files = this.markdownFilesIn(folder);
    let pool = files;
    if (wanted) {
      const matched = [];
      for (const f of files) {
        const c = this.app.metadataCache.getFileCache(f);
        const fm = (c && c.frontmatter) || {};
        let t = slugify(String(fm.tag || fm.type || ''));
        if (!t) {
          try { const raw = await this.app.vault.cachedRead(f); t = slugify(this.fmValue(raw, 'type') || this.fmValue(raw, 'tag') || this.fmValue(raw, 'tags')); } catch (e) {}
        }
        if (compatibleTag(t, wanted)) matched.push(f);
      }
      pool = matched;
    }
    let hits = q ? pool.filter((f) => f.basename.toLowerCase().includes(q)) : pool;
    if (!hits.length && q) {
      for (const f of pool) {
        const raw = await this.app.vault.cachedRead(f);
        if (raw.toLowerCase().includes(q)) hits.push(f);
      }
    }
    if (!hits.length) {
      throw Object.assign(
        new Error(`No ${tag || 'note'} matches${q ? ` "${q}"` : ''}`),
        { code: 'note_not_found' },
      );
    }
    if (hits.length > 1) {
      hits.sort((a, b) => b.stat.mtime - a.stat.mtime);
      const label = tag ? (tag.endsWith('s') ? tag : `${tag}s`) : 'notes';
      throw Object.assign(
        new Error(`${hits.length} ${label} match — pass path= or a longer query= (e.g. ${hits.slice(0, 3).map((f) => f.path).join(' | ')})`),
        { code: 'ambiguous_match' },
      );
    }
    return hits[0];
  }

  /** Read one YAML frontmatter value. */
  fmValue(raw, key) {
    const m = new RegExp(`^${key}\\s*:\\s*(.*)$`, 'm').exec(raw);
    return m ? m[1].trim() : '';
  }

  /** Set or insert one YAML frontmatter key (creates a block when missing). */
  setFrontmatter(raw, key, value) {
    const cr = raw.includes('\r\n') ? '\r' : '';
    const lines = raw.split('\n');
    const end = frontmatterEnd(lines);
    const line = `${key}: ${value}${cr}`;
    if (!end) return `---${cr}\n${line}\n---${cr}\n${raw}`;
    const re = new RegExp(`^${key}\\s*:`);
    for (let i = 1; i < end - 1; i++) {
      if (re.test(lines[i])) {
        lines[i] = line;
        return lines.join('\n');
      }
    }
    lines.splice(end - 1, 0, line);
    return lines.join('\n');
  }

  /** Remove one YAML frontmatter key. */
  removeFrontmatterKey(raw, key) {
    const lines = raw.split('\n');
    const end = frontmatterEnd(lines);
    if (!end) return raw;
    const re = new RegExp(`^${key}\\s*:`);
    for (let i = 1; i < end - 1; i++) {
      if (re.test(lines[i])) {
        lines.splice(i, 1);
        return lines.join('\n');
      }
    }
    return raw;
  }

  /**
   * Keep a "- Label: value" body line in sync with frontmatter.
   * Tries each heading (first one present wins); never inserts new lines, so
   * notes whose template has no mirror section are left untouched.
   * Returns null when no heading or no matching line exists.
   */
  setSectionField(raw, headings, label, value) {
    const eol = raw.includes('\r\n') ? '\r\n' : '\n';
    const lines = String(raw).split(/\r?\n/);
    const wanted = (Array.isArray(headings) ? headings : [headings]).map((h) => String(h).toLowerCase());
    let start = -1;
    let level = 2;
    for (const h of wanted) {
      const i = lines.findIndex((l) => /^#{1,6}\s+/.test(l) && l.replace(/^#+\s*/, '').trim().toLowerCase() === h);
      if (i !== -1) {
        start = i;
        level = (/^(#{1,6})\s+/.exec(lines[i]) || [])[1]?.length || 2;
        break;
      }
    }
    if (start === -1) return null;
    let end = lines.length;
    for (let i = start + 1; i < lines.length; i++) {
      const m = /^(#{1,6})\s+/.exec(lines[i]);
      if (m && m[1].length <= level) { end = i; break; }
    }
    const escaped = String(label).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`^(\\s*-\\s*${escaped}\\s*:\\s*).*$`, 'i');
    for (let i = start + 1; i < end; i++) {
      const m = re.exec(lines[i]);
      if (m) { lines[i] = `${m[1]}${value}`; return lines.join(eol); }
    }
    // Legacy "## Agent\nHermes" sections: a single plain line, no bullet.
    const bodyIdx = [];
    for (let i = start + 1; i < end; i++) if (lines[i].trim() !== '') bodyIdx.push(i);
    if (bodyIdx.length === 1) {
      const only = lines[bodyIdx[0]].trim();
      if (!/^[-*#]/.test(only)) { lines[bodyIdx[0]] = value; return lines.join(eol); }
    }
    return null;
  }

  /** Append to, or replace, the body of a `## Heading` section. Returns null when the heading is missing. */
  replaceSectionBody(raw, heading, contentLines, mode) {
    const eol = raw.includes('\r\n') ? '\r\n' : '\n';
    const lines = raw.split(/\r?\n/);
    const levelOf = (l) => {
      const m = /^(#{1,6})\s+/.exec(l);
      return m ? m[1].length : 0;
    };
    const wanted = heading.toLowerCase();
    const start = lines.findIndex((l) => levelOf(l) && l.replace(/^#+\s*/, '').trim().toLowerCase() === wanted);
    if (start === -1) return null;
    const level = levelOf(lines[start]);
    let end = lines.length;
    for (let i = start + 1; i < lines.length; i++) {
      const lv = levelOf(lines[i]);
      if (lv && lv <= level) { end = i; break; }
    }
    let bodyEnd = end;
    while (bodyEnd > start + 1 && lines[bodyEnd - 1].trim() === '') bodyEnd--;
    const existing = lines.slice(start + 1, bodyEnd).filter((l) => l.trim() !== '');
    const next = mode === 'replace' ? contentLines : [...existing, ...contentLines];
    lines.splice(start + 1, bodyEnd - (start + 1), '', ...next, '');
    for (let i = lines.length - 1; i > 0; i--) {
      if (lines[i].trim() === '' && lines[i - 1].trim() === '') lines.splice(i, 1);
    }
    return lines.join(eol);
  }

  /** Add a `## Heading` section at the end of the body. */
  appendSection(raw, heading, contentLines) {
    const eol = raw.includes('\r\n') ? '\r\n' : '\n';
    return `${raw.replace(/\s+$/, '')}${eol}${eol}## ${heading}${eol}${eol}${contentLines.join(eol)}${eol}`;
  }

  /** Rename within a folder, keeping the file's links intact. */
  async renameEntityFile(file, folder, base) {
    let path = `${folder}/${base}.md`;
    for (let n = 2; path !== file.path && this.app.vault.getAbstractFileByPath(path); n++) {
      path = `${folder}/${base} (${n}).md`;
    }
    if (path === file.path) return file;
    await this.app.fileManager.renameFile(file, path);
    return this.app.vault.getAbstractFileByPath(path) || file;
  }

  /** Edit a meeting note in its own format: date, time, title, agenda/notes/decisions/actions. */
  async updateMeeting(params) {
    const p = params || {};
    const folder = await this.ensureVaultFolder(this.settings.meetingsFolder, 'Meetings');
    const file = await this.findEntityNote(p, folder, 'meeting');
    const mode = /^(append|merge|add)$/i.test(String(p.mode || '')) ? 'append' : 'replace';
    const items = (v) => String(v || '').split(/\r?\n|\\n/).map((x) => x.trim()).filter(Boolean);
    const dateStr = this.pickParam(p, ['date', 'day', 'when'])
      ? this.normalizeDate(this.pickParam(p, ['date', 'day', 'when'])) : '';
    const timeRaw = this.pickParam(p, ['time', 'start', 'starttime', 'at']);
    const timeStr = timeRaw ? this.normalizeTime(timeRaw, new Date()) : '';
    const title = sanitizeName(this.pickParam(p, ['new-title', 'newtitle', 'rename']));
    let raw = await this.app.vault.read(file);
    let changed = false;

    if (dateStr) {
      raw = this.setFrontmatter(raw, 'date', dateStr);
      raw = raw.replace(/^Day:\s*.*$/m, `Day: ${this.linkFor(dateStr, this.dailyPathFor(dateStr))}`);
      changed = true;
    }
    if (timeStr) { raw = this.setFrontmatter(raw, 'time', timeStr); changed = true; }
    if (title) {
      raw = raw.replace(/^#\s+.*$/m, `# ${title}`);
      changed = true;
    }
    for (const [key, heading] of [['agenda', 'Agenda'], ['notes', 'Notes'], ['decisions', 'Decisions']]) {
      if (p[key] === undefined || p[key] === null) continue;
      const v = String(p[key]).trim();
      const lines = items(v).map((x) => `- ${x}`);
      const out = this.replaceSectionBody(raw, heading, lines, mode);
      raw = out === null ? this.appendSection(raw, heading, lines) : out;
      changed = true;
    }
    const actKey = ['actions', 'action-items', 'actionitems', 'todo'].find((k) => p[k] !== undefined && p[k] !== null);
    if (actKey) {
      const act = String(p[actKey]).trim();
      const day = dateStr || this.fmValue(raw, 'date') || ymd(new Date());
      const out = this.replaceSectionBody(raw, 'Action items', items(act).map((x) => `- [ ] ${x} 📅 ${day}`), mode);
      if (out === null) {
        throw Object.assign(new Error(`Heading "## Action items" not found in ${file.path}`), { code: 'match_not_found' });
      }
      raw = out;
      changed = true;
    }
    if (!changed) {
      throw Object.assign(
        new Error('Nothing to update — pass date=, time=, agenda=, notes=, decisions=, actions= or new-title='),
        { code: 'no_change' },
      );
    }
    raw = this.setFrontmatter(raw, 'updated', new Date().toISOString());
    if (!this.fmValue(raw, 'created')) raw = this.setFrontmatter(raw, 'created', new Date().toISOString());
    await this.app.vault.modify(file, raw);
    const name = title || sanitizeName(file.basename.replace(/^\d{4}-\d{2}-\d{2} \d{4} - /, '')) || 'Meeting';
    const out = await this.renameEntityFile(file, folder, name);
    if (this.settings.linkNotes) {
      const fDate = this.fmValue(raw, 'date') || ymd(new Date());
      const fTime = String(this.fmValue(raw, 'time') || '0000').replace(':', '');
      await this.linkIntoDaily(fDate, '## Meetings', `- ${this.formatTimeDisplay(fTime)} ${this.linkFor(out.basename, out.path)}`);
    }
    return out;
  }

  /** Edit an inbox capture in its own format (thought, idea, reflection, to-watch, book, article). */
  async updateCapture(params, type) {
    const p = params || {};
    const wantedHint = slugify(type || this.pickParam(p, ['type', 'tag']) || '');
    const hintFolder = wantedHint ? await this.ensureVaultFolder(this.folderForType(wantedHint), (getTypeInfo(wantedHint) || {}).defaultFolder || 'Inbox') : '';
    const folder = hintFolder || '';
    const file = await this.findEntityNote(p, folder, type || '');
    const mode = /^(append|merge|add)$/i.test(String(p.mode || '')) ? 'append' : 'replace';
    const items = (v) => String(v || '').split(/\r?\n|\\n/).map((x) => x.trim()).filter(Boolean);
    const wantType = slugify(type || this.pickParam(p, ['type', 'tag']) || '');
    let raw = await this.app.vault.read(file);
    const rawType = this.fmValue(raw, 'type') || this.fmValue(raw, 'tag') || this.fmValue(raw, 'tags');
    const currentTag = rawType ? slugify(rawType) : '';
    const compatibleTag = (a, b) => a === b || (['movie', 'to-watch'].includes(a) && ['movie', 'to-watch'].includes(b));
    if (type && currentTag && !compatibleTag(currentTag, slugify(type))) {
      throw Object.assign(
        new Error(`${file.path} is tagged "${currentTag}", not "${slugify(type)}"`),
        { code: 'type_mismatch' },
      );
    }
    const resolvedType = wantType || currentTag;
    if (QUICK_CAPTURE_TYPES.some((q) => q.slug === resolvedType)) {
      throw Object.assign(
        new Error('Quick captures (thought/idea) are read/unread only. Use agentic-dashboard:thought:toggle-read or agentic-dashboard:idea:toggle-read (path/query).'),
        { code: 'invalid_type' },
      );
    }
    const nonCapture = new Set(['todo', 'task', 'meeting', 'briefing', 'daily', 'table']);
    if (resolvedType && nonCapture.has(resolvedType)) {
      throw Object.assign(
        new Error(`the generic capture path does not support type "${resolvedType}". Use the dedicated ${resolvedType}:update command.`),
        { code: 'invalid_type' },
      );
    }
    let changed = false;
    const hasFooter = /^— captured from Agentic dashboard\s*$/m.test(raw);
    if (hasFooter) {
      raw = raw.replace(/^— captured from Agentic dashboard\s*$/m, '').replace(/\s+$/, '\n');
    }

    const text = this.pickParam(p, ['text', 'content', 'line']);
    if (text) {
      const eol = raw.includes('\r\n') ? '\r\n' : '\n';
      const lines = raw.split(/\r?\n/);
      const start = frontmatterEnd(lines);
      let at = -1;
      let headingAt = -1;
      for (let i = start; i < lines.length; i++) {
        const l = lines[i].trim();
        if (!l) continue;
        if (l.startsWith('##') || l.startsWith('— captured')) break;
        if (l.startsWith('#')) { if (headingAt === -1) headingAt = i; continue; }
        at = i;
        break;
      }
      const next = sanitizeName(text);
      if (at !== -1) {
        lines[at] = next;
      } else if (headingAt !== -1) {
        lines[headingAt] = `# ${next}`;
      } else {
        throw Object.assign(new Error(`No body line to update in ${file.path}`), { code: 'match_not_found' });
      }
      raw = lines.join(eol);
      changed = true;
    }
    const dateRaw = this.pickParam(p, ['date', 'day', 'when']);
    const dateStr = dateRaw ? this.normalizeDate(dateRaw) : '';
    if (dateStr) { raw = this.setFrontmatter(raw, 'date', dateStr); changed = true; }
    const timeRaw = this.pickParam(p, ['time']);
    const timeStr = timeRaw ? (/^\d{4,6}$/.test(timeRaw) ? timeRaw : this.normalizeTime(timeRaw, new Date())) : '';
    if (timeStr) { raw = this.setFrontmatter(raw, 'time', timeStr); changed = true; }
    if (wantType && currentTag !== wantType) {
      raw = this.setFrontmatter(raw, 'type', wantType);
      raw = this.setFrontmatter(raw, 'tag', wantType);
      raw = this.setFrontmatter(raw, 'tags', `[${wantType}]`);
      changed = true;
    }
    for (const key of ['source', 'author', 'status']) {
      const v = this.pickParam(p, [key]);
      if (!v) continue;
      if (/^(none|clear|remove|-)$/i.test(v)) {
        raw = this.removeFrontmatterKey(raw, key);
      } else {
        raw = this.setFrontmatter(raw, key, v);
        if (key === 'status') {
          raw = raw.replace(/^(- Status:\s*).*$/m, `$1${v}`);
          const slug = wantType || currentTag || slugify(this.fmValue(raw, 'type') || this.fmValue(raw, 'tag') || '');
          const showcase = new Set(['reflection', 'book', 'movie', 'to-watch']);
          if (showcase.has(slug)) {
            if (String(v).trim().toLowerCase() === 'finished') raw = this.setFrontmatter(raw, 'finished_date', ymd(new Date()));
            else raw = this.removeFrontmatterKey(raw, 'finished_date');
          }
        }
      }
      changed = true;
    }
    if (changed) raw = this.setFrontmatter(raw, 'updated', new Date().toISOString());
    for (const [key, heading] of [['context', 'Context'], ['takeaway', 'Takeaway'], ['body', 'Notes'], ['notes', 'Notes']]) {
      const v = this.pickParam(p, [key]);
      if (!v) continue;
      const out = this.replaceSectionBody(raw, heading, items(v), mode);
      raw = out === null ? this.appendSection(raw, heading, items(v)) : out;
      changed = true;
    }
    const attachmentRaw = this.pickParam(p, ['files', 'attachments', 'file', 'attachment']);
    let attachmentLinks = null;
    if (attachmentRaw) {
      const attachType = String(resolvedType || wantType || currentTag || '').trim().toLowerCase();
      if (!['book', 'movie', 'to-watch'].includes(attachType)) {
        throw Object.assign(new Error('files= attachments are supported for book/movie notes only'), { code: 'invalid_parameter' });
      }
      attachmentLinks = /^(none|clear|remove|-)$/i.test(attachmentRaw)
        ? []
        : [...new Set(attachmentRaw.split(/\r?\n|\\n|,/).map((x) => x.trim()).filter(Boolean).map((x) => {
            const m = /^\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]$/.exec(x);
            return m ? m[1].trim() : x;
          }).filter(Boolean))].map((p2) => `[[${p2}]]`);
      if (!changed) raw = this.setFrontmatter(raw, 'updated', new Date().toISOString());
      changed = true;
    }
    if (!changed) {
      throw Object.assign(
        new Error('Nothing to update - pass text=, type=, date=, time=, source=, author=, status=, context=, takeaway=, body= or files='),
        { code: 'no_change' },
      );
    }
    if (hasFooter) raw = raw.replace(/\s+$/, '') + '\n\n— captured from Agentic dashboard\n';
    await this.app.vault.modify(file, raw);
    const heading = (raw.split(/\r?\n/).find((l, i, arr) => i > frontmatterEnd(arr) && /^#\s+/.test(l.trim())) || '').replace(/^#\s+/, '').trim();
    const name = sanitizeName(text || heading || file.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{6}\s+-\s+/, '')).slice(0, 60) || wantType || 'capture';
    const base = name;
    const finalSlugForFolder = slugify(wantType || currentTag || this.fmValue(raw, 'type') || this.fmValue(raw, 'tag') || '');
    const canonicalFolder = finalSlugForFolder ? await this.ensureVaultFolder(this.folderForType(finalSlugForFolder), (getTypeInfo(finalSlugForFolder) || {}).defaultFolder || 'Inbox') : (file.parent?.path || folder);
    const parentPath = (file.parent?.path || '').replace(/\\/g, '/');
    const inCanonicalTree = !!canonicalFolder && (parentPath === canonicalFolder || parentPath.startsWith(canonicalFolder + '/'));
    const destFolder = inCanonicalTree ? parentPath : (canonicalFolder || parentPath || folder);
    const out = await this.renameEntityFile(file, destFolder, base);
    if (attachmentLinks !== null) await this.setNoteAttachments(out, attachmentLinks);
    const finalSlug = slugify(wantType || currentTag || this.fmValue(raw, 'type') || this.fmValue(raw, 'tag') || '');
    const finalStatus = String(this.fmValue(raw, 'status') || '').trim().toLowerCase();
    const endedShowcase = new Set(['reflection', 'book', 'movie', 'to-watch']);
    const endedStates = new Set(['finished']);
    if (this.settings.linkNotes && endedShowcase.has(finalSlug) && endedStates.has(finalStatus)) {
      const finishedDate = String(this.fmValue(raw, 'finished_date') || '').slice(0, 10);
      const updated = String(this.fmValue(raw, 'updated') || '');
      const updatedDay = /^\d{4}-\d{2}-\d{2}/.test(updated) ? updated.slice(0, 10) : ymd(new Date(out.stat.mtime));
      const endedDay = /^\d{4}-\d{2}-\d{2}$/.test(finishedDate) ? finishedDate : updatedDay;
      if (/^\d{4}-\d{2}-\d{2}$/.test(endedDay)) {
        await this.linkIntoDaily(endedDay, this.dailySectionForType(finalSlug === 'to-watch' ? 'movie' : finalSlug), `- ${this.linkFor(name, out.path)}`);
      }
    }
    return out;
  }

  openMeetingModal(opts) {
    new HdMeetingModal(this.app, this, opts).open();
  }

  openTaskModal(opts) {
    new HdTaskModal(this.app, this, opts).open();
  }

  openCaptureModal(slug, opts = {}) {
    new HdCaptureModal(this.app, this, slug, opts).open();
  }

  openArticleModal(existingPath = null) {
    new HdArticleModal(this.app, this, existingPath).open();
  }

  openToolModal(existingPath = null) {
    new HdToolModal(this.app, this, existingPath).open();
  }

  openSkillModal(existingPath = null) {
    new HdSkillModal(this.app, this, existingPath).open();
  }

  openMemoryModal(existingPath = null) {
    new HdMemoryModal(this.app, this, existingPath).open();
  }

  openPromptModal(existingPath = null) {
    new HdPromptModal(this.app, this, existingPath).open();
  }

  // Backward-compatible alias
  openArticleToolsModal() {
    this.openArticleModal();
  }

  openTableToolModal() {
    new HdTableToolModal(this.app, this).open();
  }

  openProjectModal(existingPath = null) {
    new HdProjectModal(this.app, this, existingPath).open();
  }

  openTodoModal(opts = {}) {
    new HdTodoModal(this.app, this, opts).open();
  }

  openChatModal(opts = {}) {
    new HdChatModal(this.app, this, opts).open();
  }

  /** Generic artifact update for tool/skill/memory/prompt/project notes. */
  async updateArtifactNote(params, type, spec = {}) {
    const p = params || {};
    const info = getTypeInfo(type);
    const folder = await this.ensureVaultFolder(this.settings[info.folderKey] || info.defaultFolder, info.defaultFolder);
    const file = await this.findEntityNote(p, folder, type);
    const mode = /^(append|merge|add)$/i.test(String(p.mode || '')) ? 'append' : 'replace';
    const items = (v) => String(v || '').split(/\r?\n|\\n/).map((x) => x.trim()).filter(Boolean);
    let raw = await this.app.vault.read(file);
    let changed = false;

    const title = sanitizeName(this.pickParam(p, ['new-title', 'newtitle', 'rename', 'title-new']));
    if (title) {
      raw = raw.replace(/^#\s+.*$/m, `# ${title}`);
      changed = true;
    }

    const linkKeys = new Set((spec.jsonKeys || []).filter((k) => !['agent','when','where'].includes(k)));
    for (const key of (spec.fmKeys || [])) {
      if (p[key] === undefined || p[key] === null) continue;
      const v = String(p[key]).trim();
      if (!v) continue;
      if (/^(none|clear|remove|-)$/i.test(v)) { raw = this.removeFrontmatterKey(raw, key); changed = true; continue; }
      let val;
      if (linkKeys.has(key)) val = serializeLinkValues(v);
      else if ((spec.jsonKeys || []).includes(key)) val = JSON.stringify(v);
      else val = v;
      raw = this.setFrontmatter(raw, key, val);
      changed = true;
    }

    const pickSectionParam = (key) => {
      const candidates = [key];
      if (key === 'links') candidates.push('linked_artifacts', 'linked-artifacts', 'linked_artifact', 'linked-artifact', 'artifacts');
      if (key === 'instructions') candidates.push('goal', 'instruction');
      for (const c of candidates) {
        const v = this.pickParam(p, [c]);
        if (v !== '') return v;
        // allow explicit empty/clear via raw key presence
        if (p[c] !== undefined && p[c] !== null && String(p[c]).trim() === '') return '';
      }
      return undefined;
    };
    for (const [key, heading, asTasks, aliases] of (spec.sectionKeys || [])) {
      const rawVal = pickSectionParam(key);
      if (rawVal === undefined) continue;
      const v = String(rawVal).trim();
      const clearing = /^(none|clear|remove|-)$/i.test(v);
      const lines = clearing ? [] : (v ? (asTasks ? items(v).map((x) => `- [ ] ${x}`) : items(v).map((x) => `- ${x}`)) : []);
      const headings = [heading, ...((Array.isArray(aliases) ? aliases : []).filter(Boolean))];
      let out = null;
      for (const h of headings) { out = this.replaceSectionBody(raw, h, lines, clearing ? 'replace' : mode); if (out !== null) { raw = out; changed = true; break; } }
      if (out === null) { raw = this.appendSection(raw, heading, lines); changed = true; }
    }
    for (const mirror of (spec.mirrors || [])) {
      for (const [label, key] of Object.entries(mirror.fields || {})) {
        if (p[key] === undefined || p[key] === null) continue;
        const v = String(p[key]).trim();
        if (!v || /^(none|clear|remove|-)$/i.test(v)) continue;
        const display = linkKeys.has(key) ? formatLinkValues(v) : v;
        const next = this.setSectionField(raw, [mirror.heading, ...(mirror.aliases || [])], label, display);
        if (next !== null && next !== raw) { raw = next; changed = true; }
      }
    }

    if (type === 'skill') {
      for (const k of ['purpose', 'prerequisites']) {
        const next = this.removeFrontmatterKey(raw, k);
        if (next !== raw) { raw = next; changed = true; }
      }
    }

    if (p.text !== undefined && p.text !== null) {
      const text = String(p.text).trim();
      if (text) {
        // Replace first body paragraph/line after heading
        const eol = raw.includes('\r\n') ? '\r\n' : '\n';
        const lines = raw.split(/\r?\n/);
        const start = frontmatterEnd(lines);
        let at = -1; let headingAt = -1;
        for (let i = start; i < lines.length; i++) {
          const l = lines[i].trim();
          if (!l) continue;
          if (l.startsWith('##') || l.startsWith('— captured')) break;
          if (l.startsWith('#')) { if (headingAt === -1) headingAt = i; continue; }
          at = i; break;
        }
        if (at !== -1) lines[at] = sanitizeName(text);
        else if (headingAt !== -1) { lines[headingAt] = `# ${sanitizeName(text)}`; }
        if (at !== -1 || headingAt !== -1) { raw = lines.join(eol); changed = true; }
      }
    }

    if (!changed) {
      throw Object.assign(new Error(`Nothing to update — pass ${[...(spec.fmKeys||[]), ...(spec.sectionKeys||[]).map(s=>s[0]), 'new-title'].join(', ')}`), { code: 'no_change' });
    }
    raw = this.setFrontmatter(raw, 'updated', new Date().toISOString());
    if (!this.fmValue(raw, 'created')) raw = this.setFrontmatter(raw, 'created', new Date().toISOString());
    await this.app.vault.modify(file, raw);
    const newTitle = title || sanitizeName(file.basename);
    const parentPath = (file.parent?.path || '').replace(/\\/g, '/');
    const inCanonicalTree = !!folder && (parentPath === folder || parentPath.startsWith(folder + '/'));
    const destFolder = inCanonicalTree ? parentPath : folder;
    const out = await this.renameEntityFile(file, destFolder, newTitle);
    return out;
  }

  async updateTodo(params) {
    const p = params || {};
    const folder = await this.ensureVaultFolder(this.settings.todosFolder || 'To Do', 'To Do');
    const file = await this.findEntityNote(p, folder, 'todo');
    const mode = /^(append|merge|add)$/i.test(String(p.mode || '')) ? 'append' : 'replace';
    const parseItems = (v) => String(v || '').split(/\r?\n|\\n/).map((x) => x.trim()).filter(Boolean);
    let raw = await this.app.vault.read(file);
    let changed = false;

    const title = sanitizeName(this.pickParam(p, ['new-title', 'newtitle', 'rename', 'title-new']));
    if (title) {
      raw = raw.replace(/^#\s+.*$/m, `# ${title}`);
      changed = true;
    }

    const statusRaw = this.pickParam(p, ['status']);
    if (statusRaw) {
      const st = /^(done|closed|complete|completed)$/i.test(statusRaw) ? 'done' : /^(open|reopen|todo)$/i.test(statusRaw) ? 'open' : '';
      if (st) {
        raw = this.setFrontmatter(raw, 'status', st);
        if (st === 'done') {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(String(this.fmValue(raw, 'finished_date') || '').slice(0, 10))) {
            raw = this.setFrontmatter(raw, 'finished_date', ymd(new Date()));
          }
        } else {
          raw = this.removeFrontmatterKey(raw, 'finished_date');
        }
        changed = true;
      }
    }

    if (p.items !== undefined && p.items !== null) {
      const items = parseItems(p.items);
      const lines = items.map((it) => /^[-*]\s+\[[ xX]\]\s+/.test(it) ? it : `- [ ] ${it}`);
      const eol = raw.includes('\r\n') ? '\r\n' : '\n';
      const parts = raw.split(/\r?\n/);
      const start = frontmatterEnd(parts);
      const checklistIdx = [];
      for (let i = start; i < parts.length; i++) {
        if (/^\s*[-*]\s+\[[ xX]\]\s+/.test(parts[i])) checklistIdx.push(i);
      }
      if (mode === 'replace') {
        if (checklistIdx.length) {
          const first = checklistIdx[0];
          const last = checklistIdx[checklistIdx.length - 1];
          parts.splice(first, last - first + 1, ...lines);
        } else {
          let insertAt = parts.length;
          for (let i = start; i < parts.length; i++) { if (/^#\s+/.test(parts[i].trim())) { insertAt = i + 1; while (parts[insertAt] === '') insertAt++; break; } }
          parts.splice(insertAt, 0, ...(insertAt > start && parts[insertAt - 1] !== '' ? [''] : []), ...lines);
        }
        raw = parts.join(eol);
      } else {
        const block = (checklistIdx.length ? '' : eol) + lines.join(eol);
        raw = raw.replace(/\s*$/, '') + eol + block + eol;
      }
      changed = true;
    }

    if (!changed) {
      throw Object.assign(new Error('Nothing to update — pass status, new-title, items, mode'), { code: 'no_change' });
    }
    raw = this.setFrontmatter(raw, 'updated', new Date().toISOString());
    if (!this.fmValue(raw, 'created')) raw = this.setFrontmatter(raw, 'created', new Date().toISOString());
    await this.app.vault.modify(file, raw);
    const newTitle = title || sanitizeName(file.basename);
    return await this.renameEntityFile(file, folder, newTitle);
  }

  openBriefingModal(existingPath = null) { new HdBriefingModal(this.app, this, existingPath).open(); }

  async createBriefingNote(opts = {}) {
    const now = new Date();
    const dateStr = String(opts.date || '').trim() || ymd(now);
    const timeStr = String(opts.time || '').trim();
    const repeat = String(opts.repeat || '').trim();
    const cadence = String(opts.cadence || 'daily').trim().toLowerCase();
    const label = cadence.charAt(0).toUpperCase() + cadence.slice(1);
    const name = String(opts.name || '').trim() || `${label} Briefing`;
    const folder = await this.ensureVaultFolder(this.settings.dailyBriefingFolder || 'Daily Briefings', 'Daily Briefings');
    const base = sanitizeName(name).slice(0, 120) || `${label} Briefing`;
    let path = `${folder}/${base}.md`;
    let i = 1;
    while (this.app.vault.getAbstractFileByPath(path)) path = `${folder}/${base} ${++i}.md`;

    const view = this.app.workspace.getLeavesOfType(VIEW_TYPE_AGENTIC_DASHBOARD)[0]?.view;
    const data = view?.collectData ? await view.collectData() : null;
    const tasks = data?.tasks || data?.tasksAll || [...(data?.todayTasks || []), ...(data?.dueTasks || [])];
    const meetings = data?.meetings || [];
    const unread = (data?.inbox || []).filter((i) => !i.read);
    const reflections = (this.markdownFilesIn(this.settings.reflectionsFolder || 'Reflections')).sort((a,b)=>b.stat.mtime-a.stat.mtime).slice(0,3);
    const projects = (this.markdownFilesIn(this.settings.projectsFolder || 'Projects')).sort((a,b)=>b.stat.mtime-a.stat.mtime).slice(0,5);

    const lines = [
      '---',
      'type: briefing',
      `cadence: ${cadence}`,
      `date: ${dateStr}`,
      `time: ${JSON.stringify(timeStr)}`,
      `repeat: ${JSON.stringify(repeat)}`,
      `agent: ${JSON.stringify(String(opts.agent || '').trim())}`,
      `where: ${JSON.stringify(String(opts.where || '').trim())}`,
      `how: ${JSON.stringify(String(opts.how || '').trim())}`,
      `created: ${now.toISOString()}`,
      `updated: ${now.toISOString()}`,
      'tags: [briefing]',
      '---',
      '',
      `# ${name}`,
      '',
      '## Briefing setup',
      `- Name: ${name}`,
      `- Cadence: ${label}`,
      `- Date: ${dateStr}`,
      `- Time: ${timeStr}`,
      `- Repeat: ${repeat}`,
      `- Agent: ${String(opts.agent || '').trim()}`,
      `- How to brief: ${String(opts.how || '').trim()}`,
      `- Where: ${String(opts.where || '').trim()}`,
      '',
    ];
    if (opts.includeSummary !== false) {
      lines.push('## Summary', `- Open tasks: ${tasks.length}`, `- Meetings today: ${meetings.length}`, `- Unread inbox: ${unread.length}`, '');
    }
    if (opts.includeProjectStatus !== false) {
      lines.push('## Project status', ...(projects.length ? projects.map((p) => `- ${this.linkFor(p.basename, p.path)}`) : ['- No projects found']), '');
    }
    if (opts.includeReflection !== false) {
      lines.push('## Reflection', ...(reflections.length ? reflections.map((r) => `- ${this.linkFor(r.basename, r.path)}`) : ['- No recent reflections']), '');
    }
    if (opts.includeSpecialNews) {
      lines.push('## Special news for user', String(opts.specialNews || '').trim() || '- ', '');
    }
    if (String(opts.customReminder || '').trim()) {
      lines.push('## Custom reminder', String(opts.customReminder).trim(), '');
    }
    if (String(opts.focus || '').trim()) {
      lines.push('## Focus', String(opts.focus).trim(), '');
    }
    lines.push('## Tasks today', ...(tasks.length ? tasks.slice(0, 10).map((t) => `- [ ] ${cleanTaskText(t.raw || t.text || '')}`) : ['- No open tasks']), '');
    lines.push('## Meetings today', ...(meetings.length ? meetings.map((m) => `- ${m.time ? m.time + ' ' : ''}${m.name || m.title || m.basename || ''}`) : ['- No meetings']), '');

    const file = await this.app.vault.create(path, lines.join('\n'));
    await this.app.workspace.getLeaf(false).openFile(file);
    new Notice('Briefing created ?');
    this.refreshViews(400);
    return file;
  }

  /** Update one briefing note from CLI/URI flags. */
  async updateBriefingNote(f = {}) {
    const folder = await this.ensureVaultFolder(this.settings.dailyBriefingFolder || 'Daily Briefings', 'Daily Briefings');
    const file = await this.findEntityNote(f, folder, 'briefing');
    const raw = await this.app.vault.read(file);
    const unq = (v) => String(v || '').trim().replace(/^"(.*)"$/s, '$1').replace(/^'(.*)'$/s, '$1');
    const get = (k) => unq(this.fmValue(raw, k));
    const pick = (key, fallback = '') => (f[key] !== undefined && String(f[key]).trim() !== '' ? String(f[key]).trim() : fallback);
    const name = (pick('name', '') || String(f['new-title'] || '').trim() || get('briefing_name') || get('name') || file.basename).trim();
    const cadence = pick('cadence', get('cadence') || 'daily').toLowerCase();
    const label = cadence.charAt(0).toUpperCase() + cadence.slice(1);
    const dateVal = pick('date', get('date') || ymd(new Date()));
    const timeVal = pick('time', get('time'));
    const repeatVal = pick('repeat', get('repeat'));
    const agent = pick('agent', get('agent'));
    const where = pick('where', get('where'));
    const how = pick('how', get('how'));
    const bool = (v, d = true) => { const s = String(v ?? '').trim().toLowerCase(); if (!s) return d; return !['false', '0', 'no', 'off'].includes(s); };
    const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const setFm = (src, k, v) => {
      const re = new RegExp(`^${esc(k)}:\\s*.*$`, 'm');
      return re.test(src) ? src.replace(re, `${k}: ${v}`) : src.replace(/^---\r?\n/, `---\n${k}: ${v}\n`);
    };
    const setSec = (src, heading, body) => {
      const re = new RegExp(`(^## ${esc(heading)}\\s*\\r?\\n)([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm');
      if (re.test(src)) return src.replace(re, `$1${body}\n\n`);
      return src.replace(/\s*$/, `\n\n## ${heading}\n${body}\n`);
    };
    const removeSec = (src, heading) => src.replace(new RegExp(`^## ${esc(heading)}\\s*\\r?\\n[\\s\\S]*?(?=^## |(?![\\s\\S]))`, 'm'), '');
    let next = raw;
    next = setFm(next, 'cadence', label.toLowerCase());
    next = setFm(next, 'briefing_name', JSON.stringify(name));
    next = setFm(next, 'date', dateVal);
    next = setFm(next, 'time', JSON.stringify(timeVal));
    next = setFm(next, 'repeat', JSON.stringify(repeatVal));
    next = setFm(next, 'agent', JSON.stringify(agent));
    next = setFm(next, 'where', JSON.stringify(where));
    next = setFm(next, 'how', JSON.stringify(how));
    next = setFm(next, 'updated', new Date().toISOString());
    next = next.replace(/^# .+$/m, `# ${name}`);
    next = setSec(next, 'Briefing setup', `- Name: ${name}\n- Cadence: ${label}\n- Date: ${dateVal}\n- Time: ${timeVal}\n- Repeat: ${repeatVal}\n- Agent: ${agent}\n- How to brief: ${how}\n- Where: ${where}`);
    if (f.summary !== undefined && !bool(f.summary, true)) next = removeSec(next, 'Summary');
    if (f.project_status !== undefined && !bool(f.project_status, true)) next = removeSec(next, 'Project status');
    if (f.reflection !== undefined && !bool(f.reflection, true)) next = removeSec(next, 'Reflection');
    if (f.special_news !== undefined) {
      const value = String(f.special_news || '').trim();
      next = value ? setSec(next, 'Special news for user', value) : removeSec(next, 'Special news for user');
    }
    if (f.custom_reminder !== undefined) {
      const value = String(f.custom_reminder || '').trim();
      next = value ? setSec(next, 'Custom reminder', value) : removeSec(next, 'Custom reminder');
    }
    if (f.focus !== undefined) {
      const value = String(f.focus || '').trim();
      next = value ? setSec(next, 'Focus', value) : removeSec(next, 'Focus');
    }
    next = next.replace(/\n{3,}/g, '\n\n').replace(/\s*$/, '\n');
    await this.app.vault.modify(file, next);
    new Notice('Briefing updated');
    this.refreshViews(300);
    return file;
  }

  /** Update one Article note (canonical output) from CLI/URI flags. */
  async updateArticleNote(f = {}) {
    const folder = await this.ensureVaultFolder(this.settings.articlesFolder || 'Articles', 'Articles');
    const file = await this.findEntityNote(f, folder, 'article');
    const raw = await this.app.vault.read(file);
    const fm = (raw.match(/^---\n([\s\S]*?)\n---/) || ['', ''])[1];
    const fmGet = (k) => {
      const m = String(fm || '').match(new RegExp('^' + k + ':\\s*(.*)$', 'm'));
      if (!m) return '';
      let v = m[1].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        try { v = JSON.parse(v); } catch { v = v.slice(1, -1); }
      }
      return String(v || '').trim();
    };
    const sec = (h) => {
      const m = raw.match(new RegExp('^## ' + h + '\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))', 'm'));
      return m ? m[1].trim() : '';
    };
    const pick = (key, fallback = '') => (f[key] !== undefined && String(f[key]).trim() !== '' ? String(f[key]).trim() : fallback);
    const title = pick('new-title', pick('text', file.basename.replace(/^\d{4}-\d{2}-\d{2}\s+\d{6}\s+-\s+/, ''))).trim();
    const toolRaw = f.tool !== undefined ? f.tool : fmGet('tool');
    const toolVals = parseLinkValues(toolRaw);
    const device = pick('device', fmGet('device'));
    if (!toolVals.length) throw Object.assign(new Error('Tool is required (pass tool=<Tool note path>)'), { code: 'missing_parameter' });
    if (!device) throw Object.assign(new Error('Device is required (pass device=<desktop|mobile|iphone|ipad|server|other>)'), { code: 'missing_parameter' });
    const iso = new Date().toISOString();
    const status = pick('status', fmGet('status') || 'captured');
    const sourceType = pick('source_type', fmGet('source_type') || 'web');
    const source = pick('source', fmGet('source'));
    const summary = pick('summary', fmGet('summary'));
    const transcript = pick('transcript', pick('content', sec('Content / Transcript')));
    const instructions = pick('instructions', sec('Instructions / Workflow'));
    const tagsRaw = f.context_tags !== undefined ? f.context_tags : fmGet('context_tags');
    const contextTags = String(tagsRaw || '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
    const date = pick('date', fmGet('date') || ymd(new Date()));
    const time = pick('time', fmGet('time'));
    const created = fmGet('created') || iso;
    const transcriptSource = fmGet('transcript_source');
    const next = [
      '---', 'type: article', `status: ${status}`, `tool: ${serializeLinkValues(toolVals)}`, `device: ${JSON.stringify(device)}`, `source_type: ${sourceType}`,
      `created: ${created}`, `updated: ${iso}`, `date: ${date}`, `time: ${time}`,
      `source: ${JSON.stringify(source)}`, `transcript_source: ${JSON.stringify(transcriptSource)}`, `summary: ${JSON.stringify(summary)}`,
      `context_tags: [${contextTags.map((t) => JSON.stringify(String(t))).join(', ')}]`, 'tags: [article]', '---', '',
      `# ${title}`, '', '## Source', `- Source type: ${sourceType}`, `- URL/Path: ${source}`, `- Tool: ${formatLinkValues(toolVals)}`, `- Device: ${device}`, '',
      '## Instructions / Workflow', instructions, '',
      '## Content / Transcript', transcript, '',
      '## Agent Summary', `- Summary: ${summary}`, `- Context tags: ${contextTags.join(', ')}`, '- Key points:',
      sec('Agent Summary').split('\n').filter((l) => /^-\s+/.test(l) && !/^- Summary:|^- Context tags:|^- Key points:/.test(l)).join('\n'), '',
    ].join('\n').replace(/\n{3,}/g, '\n\n');
    await this.app.vault.modify(file, next);
    new Notice('Article updated');
    this.refreshViews(300);
    return file;
  }

  /** Replace the first markdown table in a note from CLI/URI flags. */
  async updateTableNote(f = {}) {
    const path = String(f.path || '').trim().replace(/\\/g, '/');
    if (!path) throw Object.assign(new Error('path=<vault path> is required'), { code: 'missing_parameter' });
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile) || file.extension !== 'md') {
      throw Object.assign(new Error(`target markdown note not found: ${path}`), { code: 'note_not_found' });
    }
    const raw = await this.app.vault.read(file);
    const lines = raw.split(/\r?\n/);
    const isRow = (line) => /^\s*\|.*\|\s*$/.test(line);
    const isSep = (line) => /^\s*\|?\s*:?-{3,}/.test(line);
    let start = -1;
    for (let i = 0; i + 1 < lines.length; i++) {
      if (isRow(lines[i]) && isSep(lines[i + 1])) { start = i; break; }
    }
    if (start < 0) throw Object.assign(new Error(`no markdown table found in: ${path}`), { code: 'match_not_found' });
    let end = start;
    while (end < lines.length && isRow(lines[end])) end++;
    const cells = (line) => String(line).trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((v) => v.trim());
    const splitList = (value) => {
      const s = String(value || '').trim();
      if (!s) return [];
      return (s.includes('|') ? s.split('|') : s.split(',')).map((v) => v.trim()).filter((v, i, a) => v !== '' || (i > 0 && i < a.length - 1));
    };
    let headers = cells(lines[start]);
    if (f.headers !== undefined && String(f.headers).trim()) headers = splitList(f.headers);
    let rows = lines.slice(start + 2, end).map(cells).filter((row) => row.some((v) => v !== ''));
    if (f.rows !== undefined && String(f.rows).trim()) {
      rows = String(f.rows).split(/\r?\n/).map((line) => cells(line)).filter((row) => row.some((v) => v !== ''));
    }
    const width = Math.max(1, headers.length);
    const pad = (row) => Array.from({ length: width }, (_, i) => row[i] || '');
    headers = pad(headers);
    rows = rows.map(pad);
    const table = [
      `| ${headers.join(' | ')} |`,
      `| ${Array.from({ length: width }, () => '---').join(' | ')} |`,
      ...rows.map((row) => `| ${row.join(' | ')} |`),
    ].join('\n');
    const before = lines.slice(0, start);
    const tableName = String(f.name || '').trim();
    if (tableName) {
      let h = before.length - 1;
      while (h >= 0 && !before[h].trim()) h--;
      if (h >= 0 && /^#{1,6}\s+/.test(before[h])) before[h] = `## ${tableName}`;
      else {
        if (before.length && before[before.length - 1].trim()) before.push('');
        before.push(`## ${tableName}`, '');
      }
    }
    let next = [...before, table, ...lines.slice(end)].join('\n');
    next = this.setFrontmatter(next, 'updated', new Date().toISOString());
    await this.app.vault.modify(file, next);
    new Notice('Table updated');
    this.refreshViews(300);
    return file;
  }

  async openDailyBriefing() {
    // Backward-compatible alias: open briefing modal (configured briefing).
    this.openBriefingModal();
  }

  /* ---------- note linking (optional) ---------- */

  usesMarkdownLinks() {
    try { return !!this.app.vault.getConfig('useMarkdownLinks'); } catch (e) { return false; }
  }

  linkFor(title, vaultPath) {
    // Use the file basename (which includes timestamp) so Obsidian can resolve wiki links
    // This ensures links reference notes by date (basename) not by full folder path
    const basename = vaultPath.split('/').pop()?.replace(/\.md$/, '') || title;
    if (this.usesMarkdownLinks()) return `[${title}](${basename})`;
    return `[[${basename}]]`;
  }

  /** Resolve a settings folder defensively (empty/missing/badly-cased folders break writes on iOS). */
  async ensureVaultFolder(raw, fallback) {
    const path = String(raw || '').trim().replace(/^\/+|\/+$/g, '') || fallback;
    const existing = await this.findVaultFolder(path);
    if (existing) return existing;
    let acc = '';
    for (const part of path.split('/').filter(Boolean)) {
      acc = acc ? `${acc}/${part}` : part;
      const found = await this.findVaultFolder(acc);
      if (found) { acc = found; continue; }
      await this.app.vault.createFolder(acc);
    }
    return acc;
  }

  /** Exact match first, then a case-insensitive one (iOS/macOS filesystems ignore case). */
  async findVaultFolder(path) {
    const direct = this.app.vault.getAbstractFileByPath(path);
    if (direct instanceof TFolder) return direct.path;
    const want = String(path).toLowerCase();
    const stack = [...(this.app.vault.getRoot()?.children || [])];
    while (stack.length) {
      const cur = stack.pop();
      if (!(cur instanceof TFolder)) continue;
      if (String(cur.path).toLowerCase() === want) return cur.path;
      stack.push(...(cur.children || []));
    }
    return '';
  }

  /** List all subfolders under a vault folder (recursive, infinite depth). */
  listSubfolders(folderPath) {
    const base = String(folderPath || '').trim().replace(/^\/+|\/+$/g, '');
    if (!base) return [];
    const root = this.app.vault.getAbstractFileByPath(base);
    if (!(root instanceof TFolder)) return [];
    const out = [];
    const walk = (dir) => {
      for (const c of (dir.children || [])) {
        if (!(c instanceof TFolder)) continue;
        out.push(c.path);
        walk(c);
      }
    };
    walk(root);
    return out.sort((a, b) => a.localeCompare(b));
  }

  /** Create a subfolder under a configured base folder (supports nested paths like A/B/C). Returns folder path. */
  async createSubfolder(baseFolder, name) {
    const base = String(baseFolder || '').trim().replace(/^\/+|\/+$/g, '');
    const raw = String(name || '').trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
    if (!base) throw new Error('Base folder is required');
    if (!raw) throw new Error('Subfolder name is required');
    const parts = raw.split('/').map((p) => sanitizeName(p)).filter(Boolean);
    if (!parts.length) throw new Error('Subfolder name is required');
    const path = `${base}/${parts.join('/')}`;
    const existing = await this.findVaultFolder(path);
    if (existing) return existing;
    await this.ensureVaultFolder(path, path);
    return path;
  }

  /** Move a note file to a target folder (keeps filename). Returns moved TFile. */
  async moveNoteToFolder(file, targetFolder) {
    if (!(file instanceof TFile)) throw new Error('File not found');
    const destFolder = String(targetFolder || '').trim().replace(/^\/+|\/+$/g, '');
    if (!destFolder) throw new Error('Target folder is required');
    await this.ensureVaultFolder(destFolder, destFolder);
    const nextPath = `${destFolder}/${file.name}`;
    if (file.path === nextPath) return file;
    const existing = this.app.vault.getAbstractFileByPath(nextPath);
    if (existing && existing.path !== file.path) throw new Error(`A file already exists at ${nextPath}`);
    const oldPath = file.path;
    if (this.app.fileManager?.renameFile) await this.app.fileManager.renameFile(file, nextPath);
    else await this.app.vault.rename(file, nextPath);
    const moved = this.app.vault.getAbstractFileByPath(nextPath);
    if (!(moved instanceof TFile)) throw new Error(`Move failed: ${oldPath} -> ${nextPath}`);
    return moved;
  }

  /** Build a subfolder picker + create controls for a modal. */
  buildSubfolderControls(form, baseFolder, opts = {}) {
    const rootLabel = opts.rootLabel || '(root folder)';
    const label = opts.label || 'Folder / subfolder (optional)';
    const subRow = form.createDiv({ cls: 'hd-form-row' });
    subRow.createEl('label', { text: label });
    const subPick = subRow.createEl('select', { cls: 'hd-input dropdown' });
    const refreshSubfolders = (keep) => {
      const current = keep ?? subPick.value;
      subPick.innerHTML = '';
      subPick.createEl('option', { value: '', text: rootLabel });
      this.listSubfolders(baseFolder).forEach((p) => {
        const rel = p.slice(String(baseFolder).replace(/^\/+|\/+$/g, '').length).replace(/^\/+/, '');
        subPick.createEl('option', { value: rel, text: rel });
      });
      if ([...subPick.options].some((o) => o.value === current)) subPick.value = current;
    };
    refreshSubfolders('');

    const newSubRow = form.createDiv({ cls: 'hd-form-row' });
    newSubRow.createEl('label', { text: 'Create subfolder (infinite depth)' });
    const newSubInline = newSubRow.createDiv({ cls: 'hd-inline-row' });
    const newSubName = newSubInline.createEl('input', { cls: 'hd-input', attr: { type: 'text', placeholder: 'Name or path (e.g. A/B/C)' } });
    const newSubBtn = newSubInline.createEl('button', { text: 'Create', attr: { type: 'button' } });
    newSubBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const n = String(newSubName.value || '').trim();
      if (!n) { new Notice('Enter a subfolder name or path'); return; }
      try {
        const base = subPick.value ? `${String(baseFolder).replace(/^\/+|\/+$/g, '')}/${subPick.value}` : String(baseFolder).replace(/^\/+|\/+$/g, '');
        const created = await this.createSubfolder(base, n);
        const rel = created.slice(String(baseFolder).replace(/^\/+|\/+$/g, '').length).replace(/^\/+/, '');
        newSubName.value = '';
        refreshSubfolders(rel);
        new Notice(`Subfolder ready: ${created}`);
      } catch (err) {
        console.error('[agentic-dashboard] create subfolder failed', err);
        new Notice(`Agentic dashboard: ${err.message || 'could not create subfolder'}`);
      }
    });
    return { subPick, newSubName, newSubBtn, refreshSubfolders, baseFolder: String(baseFolder).replace(/^\/+|\/+$/g, '') };
  }

  async ensureDailyNote(dateStr) {
    const folder = await this.ensureVaultFolder(this.settings.journalFolder, 'Journal');
    const path = `${folder}/${dateStr}.md`;
    let f = this.app.vault.getAbstractFileByPath(path);
    if (f instanceof TFile) return f;
    return this.app.vault.create(path, this.dailyTemplateFor(dateStr));
  }

  dailyLogKey(line) {
    const m = String(line || '').match(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/);
    if (m) return `link:${m[1].trim()}`;
    const id = String(line || '').match(/<!--\s*id:([^>]+?)\s*-->/);
    if (id) return `id:${id[1].trim()}`;
    return '';
  }

  upsertSectionLine(content, heading, line, opts) {
    const key = (opts && opts.key) || this.dailyLogKey(line);
    const lines = content.split('\n');
    const findSection = (name) => {
      const idx = lines.findIndex((l) => l.trim() === name);
      if (idx === -1) return null;
      let end = lines.length;
      for (let i = idx + 1; i < lines.length; i++) {
        if (/^##\s+/.test(lines[i])) { end = i; break; }
      }
      return { idx, end };
    };
    const replaceIn = (sec) => {
      if (!key || !sec) return false;
      for (let i = sec.idx + 1; i < sec.end; i++) {
        const k = this.dailyLogKey(lines[i]);
        if (k && k === key) {
          if (lines[i] !== line) lines[i] = line;
          return true;
        }
      }
      return false;
    };

    const canonical = findSection(heading);
    // Legacy read tolerance: avoid duplicating quick captures already logged in ## Captures.
    if (heading === '## Quick Captures') {
      const legacy = findSection('## Captures');
      if (!canonical && legacy) {
        if (replaceIn(legacy)) return lines.join('\n');
      } else if (canonical && legacy && replaceIn(legacy)) {
        return lines.join('\n');
      }
    }

    if (canonical) {
      if (replaceIn(canonical)) return lines.join('\n');
      let insertAt = canonical.idx + 1;
      while (insertAt < canonical.end && lines[insertAt].trim() === '') insertAt++;
      lines.splice(insertAt, 0, line);
      return lines.join('\n');
    }

    const out = content.replace(/\s*$/, '');
    return `${out}\n\n${heading}\n\n${line}\n`;
  }

  async attachTodoToNote(todoFile, attachToPath) {
    const targetPath = String(attachToPath || '').trim().replace(/\\/g, '/');
    if (!targetPath || !(todoFile instanceof TFile)) return;
    const target = this.app.vault.getAbstractFileByPath(targetPath);
    if (!(target instanceof TFile) || target.extension !== 'md') return;
    const link = `- ${this.linkFor(todoFile.basename, todoFile.path)}`;
    await this.app.vault.process(target, (content) => {
      if (content.includes(`[[${todoFile.basename}]]`) || content.includes(`[[${todoFile.path}]]`)) return content;
      let out = content;
      if (/^## To Do\s*$/m.test(content)) {
        const lines = content.split(/\r?\n/);
        const idx = lines.findIndex((l) => /^## To Do\s*$/.test(l));
        let insertAt = lines.length;
        for (let i = idx + 1; i < lines.length; i++) { if (/^##\s+/.test(lines[i])) { insertAt = i; break; } }
        lines.splice(insertAt, 0, link);
        out = lines.join('\n');
      } else {
        out = content.replace(/\s*$/, '') + `\n\n## To Do\n${link}\n`;
      }
      if (/^updated:\s*/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
      else if (/^created:\s*/m.test(out)) out = out.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
      return out;
    });
  }

  async linkIntoDaily(dateStr, heading, entry) {
    if (!this.settings.linkNotes) return;
    if (!DAILY_SHOWCASE_SECTIONS.has(String(heading || '').trim())) return;
    try {
      const daily = await this.ensureDailyNote(dateStr);
      await this.app.vault.process(daily, (text) => {
        const next = this.upsertSectionLine(text, heading, entry);
        if (next === text) return text;
        if (/^updated:\s*/m.test(next)) return next.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
        if (/^created:\s*/m.test(next)) return next.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
        if (/^date:\s*/m.test(next)) return next.replace(/^(date:\s*.*)$/m, `$1\nupdated: ${new Date().toISOString()}`);
        return next;
      });
    } catch (e) {
      console.error('[agentic-dashboard] linking daily note failed', e);
    }
  }

  // --- Chat (v1.9.6, standalone, append-only) ---
  getChatFolder() {
    return String(this.settings.chatFolder || 'Chat').trim().replace(/^\/+|\/+$/g, '') || 'Chat';
  }

  getChatParticipants() {
    const raw = Array.isArray(this.settings.chatParticipants) ? this.settings.chatParticipants : [];
    const out = [];
    const seen = new Set();
    for (const x of raw) {
      const name = String(x || '').trim();
      if (!name) continue;
      const k = name.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(name);
    }
    return out;
  }

  async addChatParticipant(name) {
    const n = String(name || '').trim();
    if (!n) return this.getChatParticipants();
    const list = this.getChatParticipants();
    if (!list.some((x) => x.toLowerCase() === n.toLowerCase())) {
      list.push(n);
      this.settings.chatParticipants = list;
      await this.saveSettings();
    }
    return this.getChatParticipants();
  }

  async removeChatParticipant(name) {
    const n = String(name || '').trim().toLowerCase();
    if (!n) return this.getChatParticipants();
    const list = this.getChatParticipants().filter((x) => x.toLowerCase() !== n);
    if (list.length !== this.getChatParticipants().length) {
      this.settings.chatParticipants = list;
      await this.saveSettings();
    }
    return this.getChatParticipants();
  }

  getMemoryEnvironments() {
    const raw = Array.isArray(this.settings.memoryEnvironments) ? this.settings.memoryEnvironments : [];
    const out = [];
    const seen = new Set();
    for (const x of raw) {
      const name = String(x || '').trim();
      if (!name) continue;
      const k = name.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(name);
    }
    return out.length ? out : ['desktop', 'mobile', 'server'];
  }

  chatFilePathFor(dateStr) {
    return `${this.getChatFolder()}/${dateStr}.md`;
  }

  chatTemplateFor(dateStr) {
    return `---\ntype: chat\ndate: ${dateStr}\ncreated: ${new Date().toISOString()}\nupdated: ${new Date().toISOString()}\n---\n\n# Chat ${dateStr}\n\n## Messages\n`;
  }

  async ensureChatNote(dateStr) {
    const folder = await this.ensureVaultFolder(this.getChatFolder(), 'Chat');
    const path = `${folder}/${dateStr}.md`;
    let f = this.app.vault.getAbstractFileByPath(path);
    if (f instanceof TFile) return f;
    return this.app.vault.create(path, this.chatTemplateFor(dateStr));
  }

  formatChatTime(now = new Date()) {
    const hhmm = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    return this.formatTimeDisplay(hhmm);
  }

  normalizeChatTarget(to, from) {
    const raw = Array.isArray(to) ? to : String(to || '').split(/\r?\n|,/);
    const items = raw.map((x) => String(x || '').trim()).filter(Boolean);
    if (!items.length) return [];
    if (items.some((t) => /^(to all|all|\*)$/i.test(t))) return ['To all'];
    const out = [];
    const seen = new Set();
    for (const t of items) {
      const k = t.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(t);
    }
    return out;
  }

  async sendChatMessage({ from, to, message, dateStr } = {}) {
    const fromName = String(from || '').trim();
    const toTargets = this.normalizeChatTarget(to, fromName);
    const msg = String(message || '').replace(/\r?\n/g, ' ').trim();
    if (!fromName || !toTargets.length || !msg) {
      throw new Error('From, To, and message are required');
    }
    const registry = this.getChatParticipants();
    const matchName = (name) => registry.find((x) => x.toLowerCase() === String(name).toLowerCase());
    const fromCanon = matchName(fromName);
    if (!fromCanon) {
      throw Object.assign(
        new Error(`Unknown chat participant "${fromName}". Register it first: agentic-dashboard:chat:participant:add name=${fromName}`),
        { code: 'invalid_parameter' },
      );
    }
    let toCanon = 'To all';
    if (!(toTargets.length === 1 && toTargets[0] === 'To all')) {
      const resolved = [];
      for (const t of toTargets) {
        const hit = matchName(t);
        if (!hit) {
          throw Object.assign(
            new Error(`Unknown chat participant "${t}". Register it first or use to="To all"`),
            { code: 'invalid_parameter' },
          );
        }
        if (hit.toLowerCase() === fromCanon.toLowerCase()) continue;
        if (!resolved.some((x) => x.toLowerCase() === hit.toLowerCase())) resolved.push(hit);
      }
      if (!resolved.length) throw new Error('Select at least one recipient other than sender (or use To all)');
      toCanon = resolved.join(', ');
    }
    const day = String(dateStr || ymd(new Date())).slice(0, 10);
    const file = await this.ensureChatNote(day);
    const now = new Date();
    const entry = `- ${this.formatChatTime(now)} | **${fromCanon} -> ${toCanon}**: ${msg}`;
    await this.app.vault.process(file, (content) => {
      let out = String(content || '');
      if (!/^## Messages\s*$/m.test(out)) out = out.replace(/\s*$/, '') + '\n\n## Messages\n';
      const lines = out.split(/\r?\n/);
      const idx = lines.findIndex((l) => /^## Messages\s*$/.test(l.trim()));
      if (idx === -1) return out.replace(/\s*$/, '') + `\n\n## Messages\n${entry}\n`;
      let insertAt = idx + 1;
      while (insertAt < lines.length && lines[insertAt].trim() === '') insertAt++;
      lines.splice(insertAt, 0, entry);
      let next = lines.join('\n');
      const iso = now.toISOString();
      if (/^updated:\s*/m.test(next)) next = next.replace(/^updated:\s*.*$/m, `updated: ${iso}`);
      else if (/^created:\s*/m.test(next)) next = next.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${iso}`);
      return next;
    });
    this.refreshViews(300);
    return { file, entry, date: day };
  }

  async readTodayChatMessages(dateStr) {
    const day = String(dateStr || ymd(new Date())).slice(0, 10);
    const folder = this.getChatFolder();
    const path = `${folder}/${day}.md`;
    let file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) {
      // case-insensitive fallback
      const want = path.toLowerCase();
      file = this.markdownFilesIn(folder).find((f) => f.path.toLowerCase() === want) || null;
    }
    if (!(file instanceof TFile)) return { path, exists: false, messages: [] };
    let raw = '';
    try { raw = await this.app.vault.cachedRead(file); } catch { return { path: file.path, exists: true, messages: [] }; }
    const lines = raw.split(/\r?\n/);
    const idx = lines.findIndex((l) => /^## Messages\s*$/.test(l.trim()));
    const messages = [];
    if (idx !== -1) {
      for (let i = idx + 1; i < lines.length; i++) {
        const l = lines[i];
        if (/^##\s+/.test(l)) break;
        const m = l.match(/^- (\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?|\d{2}:\d{2}) \| \*\*(.+?) (?:\u2192|→|\?|->) (.+?)\*\*: (.*)$/);
        if (m) messages.push({ time: m[1], from: m[2], to: m[3], message: m[4], raw: l });
      }
    }
    return { path: file.path, exists: true, messages };
  }

  async syncFinishedShowcaseOnModify(file) {
    if (!this.settings.linkNotes || !(file instanceof TFile) || file.extension !== 'md') return;
    const p = String(file.path || '');
    const folderOf = (k, d) => String(this.settings[k] || d).trim().replace(/^\/+|\/+$/g, '');
    const isShowcase =
      p.startsWith(folderOf('reflectionsFolder', 'Reflections') + '/') ||
      p.startsWith(folderOf('booksFolder', 'Books') + '/') ||
      p.startsWith(folderOf('moviesFolder', 'Movies') + '/') ||
      p.startsWith(folderOf('todosFolder', 'To Do') + '/');
    if (!isShowcase) return;
    const cache = this.app.metadataCache.getFileCache(file);
    const fm = cache?.frontmatter || {};
    const type = slugify(String(fm.type || fm.tag || ''));
    const status = String(fm.status || '').trim().toLowerCase();
    const isFinished = (type === 'todo') ? status === 'done' : (new Set(['reflection', 'book', 'movie', 'to-watch']).has(type) && status === 'finished');
    if (!isFinished) return;
    const today = ymd(new Date());
    const finishedDate = String(fm.finished_date || fm.ended_date || fm.finishedDate || '').slice(0, 10);
    const updated = String(fm.updated || '');
    const updatedDay = /^\d{4}-\d{2}-\d{2}/.test(updated) ? updated.slice(0, 10) : ymd(new Date(file.stat.mtime));
    const endedDay = /^\d{4}-\d{2}-\d{2}$/.test(finishedDate) ? finishedDate : updatedDay;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(endedDay)) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(finishedDate)) {
      const stamp = new Date().toISOString();
      await this.app.vault.process(file, (text) => {
        if (/^finished_date:\s*\d{4}-\d{2}-\d{2}/m.test(text)) return text;
        let next = text;
        if (/^updated:\s*/m.test(next)) next = next.replace(/^updated:\s*.*$/m, `updated: ${stamp}`);
        else if (/^created:\s*/m.test(next)) next = next.replace(/^(created:\s*.*)$/m, `$1\nupdated: ${stamp}`);
        if (/^finished_date:\s*/m.test(next)) next = next.replace(/^finished_date:\s*.*$/m, `finished_date: ${endedDay}`);
        else if (/^updated:\s*/m.test(next)) next = next.replace(/^(updated:\s*.*)$/m, `$1\nfinished_date: ${endedDay}`);
        else if (/^created:\s*/m.test(next)) next = next.replace(/^(created:\s*.*)$/m, `$1\nfinished_date: ${endedDay}`);
        return next;
      });
    }
    const heading = this.dailySectionForType(type === 'to-watch' ? 'movie' : type);
    const entry = type === 'todo' ? `- ✓ ${this.linkFor(file.basename, file.path)}` : `- ${this.linkFor(file.basename, file.path)}`;
    await this.linkIntoDaily(endedDay, heading, entry);
  }

  async createMeeting(title, timeOpt, opts) {
    const o = opts || {};
    const now = new Date();
    const iso = now.toISOString();
    const dateStr = this.normalizeDate(o.date);
    const timeStr = this.normalizeTime(timeOpt, now);
    const name = sanitizeName(title) || 'Meeting';
    const folder = await this.ensureVaultFolder(this.settings.meetingsFolder, 'Meetings');
    let path = `${folder}/${name}.md`;
    for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) {
      path = `${folder}/${name} (${n}).md`;
    }
    const listBlock = (v) => {
      const lines = String(v || '').split(/\r?\n|\\n/).map((x) => x.trim()).filter(Boolean);
      return lines.length ? lines.map((x) => `- ${x}`).join('\n') : '- ';
    };
    const actionsBlock = () => {
      const lines = String(o.actions || '').split(/\r?\n|\\n/).map((x) => x.trim()).filter(Boolean);
      return lines.length ? lines.map((x) => `- [ ] ${x} 📅 ${dateStr}`).join('\n') : '';
    };
    const content = [
      '---',
      'type: meeting',
      'status: scheduled',
      `date: ${dateStr}`,
      `time: ${timeStr}`,
      `created: ${iso}`,
      `updated: ${iso}`,
      'tags: [meeting]',
      '---',
      '',
      `# ${name}`,
      '',
      ...(this.settings.linkNotes ? [`Day: ${this.linkFor(dateStr, this.dailyPathFor(dateStr))}`, ''] : []),
      '## Agenda',
      '',
      listBlock(o.agenda),
      '',
      '## Notes',
      '',
      listBlock(o.notes),
      '',
      '## Decisions',
      '',
      listBlock(o.decisions),
      '',
      '## Action items',
      '',
      actionsBlock(),
      '',
    ].join('\n');
    const file = await this.app.vault.create(path, content);
    if (this.settings.linkNotes) {
      await this.linkIntoDaily(
        dateStr,
        '## Meetings',
        `- ${this.formatTimeDisplay(timeStr)} ${this.linkFor(name, path)}`,
      );
    }
    return file;
  }

  folderForType(slug) {
    const info = getTypeInfo(slug);
    const configured = this.settings[info.folderKey];
    return String(configured || info.defaultFolder || 'Inbox').trim().replace(/^\/+|\/+$/g, '') || info.defaultFolder || 'Inbox';
  }

  dailySectionForType(slug) {
    return getTypeInfo(slug).dailySection || null;
  }

  async captureToInbox(type, text, opts) {
    const o = opts || {};
    const info = getTypeInfo(type);
    if (info.slug === 'todo' || type === 'todo') {
      throw new Error('To Do is created from Dashboard Todo list / agentic-dashboard:todo (To Do folder inventory). Meeting/Task can attach existing To Do notes from that folder.');
    }
    if (info.slug === 'table' || type === 'table') {
      throw new Error('Table is a target-note tool; use table:add to append a table to a note.');
    }
    if (info.slug === 'chat' || type === 'chat') {
      throw new Error('Chat is append-only; use agentic-dashboard:chat (from/to/message) or the dashboard Chat modal.');
    }
    const rawType = String(type || 'thought').trim().toLowerCase();
    if (!CAPTURE_TYPE_SLUGS.includes(rawType)) {
      throw Object.assign(
        new Error(`Unknown capture type "${type}". Use: ${CAPTURE_TYPE_SLUGS.join(', ')}`),
        { code: 'invalid_parameter' },
      );
    }
    const now = new Date();
    const dateStr = ymd(now);
    const timeStr = `${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
    const iso = now.toISOString();
    const name = sanitizeName(text).slice(0, 80) || type;
    let folderBase = this.folderForType(type);
    const folderOpt = String(o.folder || o.project_folder || o.subfolder || '').trim().replace(/^\/+|\/+$/g, '');
    if (folderOpt) {
      const root = String(folderBase || info.defaultFolder || '').trim().replace(/^\/+|\/+$/g, '');
      folderBase = folderOpt.startsWith(root + '/') || folderOpt === root ? folderOpt : `${root}/${folderOpt}`;
    }
    const folder = await this.ensureVaultFolder(folderBase, info.defaultFolder);
    let path = `${folder}/${name}.md`;
    for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) path = `${folder}/${name} (${n}).md`;
    const paras = (v) => String(v || '').split(/\r?\n|\\n/).map((x) => x.trim()).filter(Boolean);
    const agent = String(o.agent || o.agent_name || '').trim();
    const reqLink = (val, label) => { const v = String(val || '').trim(); if (!v) throw new Error(`${label} is required (note link from settings folder)`); return v; };
    // Note-link fields are folder-specific note-selecting options (optional, not free-text).
    if (info.slug === 'prompt') { if (!String(o.content || o.prompt || '').trim()) throw new Error('Prompt content is required'); }

    let frontmatter = [];
    let body = [];
    let dailyHeading = this.dailySectionForType(type);
    let dailyLabel = name;

    if (info.kind === 'quick') {
      frontmatter = [
        '---',
        `type: ${info.slug}`,
        'status: unread',
        'read: false',
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        `tags: [${info.slug}]`,
        '---',
        '',
      ];
      body = [`# ${name}`, '', sanitizeName(text), ''];
    } else if (info.slug === 'reflection' || type === 'reflection') {
      const ctx = paras(o.context);
      const tk = paras(o.takeaway);
      frontmatter = [
        '---',
        'type: reflection',
        'status: draft',
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        'tags: [reflection]',
        '---',
        '',
      ];
      body = [
        `# ${name}`,
        '',
        '## Context',
        ...(ctx.length ? [ctx.join('\n')] : ['']),
        '',
        '## Takeaway',
        ...(tk.length ? [tk.join('\n')] : ['']),
        '',
        '## Notes',
        '',
      ];
    } else if (info.slug === 'book' || type === 'book') {
      const author = String(o.author || '').trim();
      const status = String(o.status || 'to-read').trim();
      const notes = paras(o.body);
      frontmatter = [
        '---',
        'type: book',
        `status: ${status}`,
        `author: ${JSON.stringify(author)}`,
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        'tags: [book]',
        '---',
        '',
      ];
      body = [
        `# ${name}`,
        '',
        '## Metadata',
        `- Author: ${author}`,
        `- Status: ${status}`,
        '',
        '## Notes',
        ...(notes.length ? [notes.join('\n')] : ['']),
        '',
        '## Summary',
        '',
      ];
    } else if (info.slug === 'movie' || type === 'movie' || type === 'to-watch') {
      const src = String(o.source || '').trim();
      const status = String(o.status || 'to-watch').trim();
      const notes = paras(o.body);
      frontmatter = [
        '---',
        'type: movie',
        `status: ${status}`,
        `source: ${JSON.stringify(src)}`,
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        'tags: [movie]',
        '---',
        '',
      ];
      body = [
        `# ${name}`,
        '',
        '## Metadata',
        `- Source: ${src}`,
        `- Status: ${status}`,
        '',
        '## Notes',
        ...(notes.length ? [notes.join('\n')] : ['']),
        '',
        '## Summary',
        '',
      ];
      dailyHeading = '## Movies';
    } else if (info.slug === 'article' || type === 'article') {
      const tool = parseLinkValues(o.tool);
      if (!tool.length) throw new Error('Tool is required for article capture (pass tool=<Tool note path>)');
      const device = String(o.device || '').trim();
      if (!device) throw new Error('Device is required for article capture (pass device=<desktop|mobile|iphone|ipad|server|other>)');
      const sourceType = String(o.source_type || 'web').trim();
      const source = String(o.source || '').trim();
      const summary = String(o.summary || '').trim();
      const transcript = String(o.transcript || o.transcript_source || '').trim();
      const contextTags = Array.isArray(o.context_tags) ? o.context_tags : paras(o.context_tags);
      frontmatter = [
        '---',
        'type: article',
        'status: captured',
        `tool: ${serializeLinkValues(tool)}`,
        `device: ${JSON.stringify(device)}`,
        `source_type: ${sourceType}`,
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        `source: ${JSON.stringify(source)}`,
        `transcript_source: ${JSON.stringify(transcript)}`,
        `summary: ${JSON.stringify(summary)}`,
        `context_tags: [${contextTags.map((t) => JSON.stringify(String(t))).join(', ')}]`,
        'tags: [article]',
        '---',
        '',
      ];
      body = [
        `# ${name}`,
        '',
        '## Source',
        `- Source type: ${sourceType}`,
        `- URL/Path: ${source}`,
        `- Tool: ${formatLinkValues(tool)}`,
        `- Device: ${device}`,
        '',
        '## Instructions / Workflow',
        String(o.instructions || '').trim(),
        '',
        '## Content / Transcript',
        String(o.content || '').trim(),
        '',
        '## Agent Summary',
        `- Summary: ${summary}`,
        `- Context tags: ${contextTags.join(', ')}`,
        '- Key points:',
        '',
      ];
      dailyHeading = null;
    } else if (info.slug === 'tool') {
      const tool = String(o.tool || 'other').trim();
      const device = String(o.device || 'desktop').trim();
      const article = String(o.article || o.target_article || o.target || '').trim();
      const promptRef = parseLinkValues(o.prompt);
      const status = String(o.status || 'draft').trim();
      frontmatter = [
        '---',
        'type: tool',
        `status: ${status}`,
        `tool: ${tool}`,
        `device: ${device}`,
        `agent: ${JSON.stringify(agent)}`,
        `prompt: ${serializeLinkValues(promptRef)}`,
        `article: ${JSON.stringify(article)}`,
        `target_article: ${JSON.stringify(article)}`,
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        'tags: [tool]',
        '---',
        '',
      ];
      body = [
        `# ${name}`,
        '',
        '## Links',
        `- Agent: ${agent}`,
        `- Prompt: ${formatLinkValues(promptRef)}`,
        `- Article: ${article}`,
        '',
        '## Execution',
        `- Tool: ${tool}`,
        `- Device: ${device}`,
        `- Status: ${status}`,
        '',
        '## Instructions / Workflow',
        String(o.instructions || '').trim(),
        '',
        '## Notes',
        String(o.notes || o.content || '').trim(),
        '',
      ];
      dailyHeading = null;
    } else if (info.slug === 'skill') {
      const promptRef = parseLinkValues(o.prompt);
      const toolRef = parseLinkValues(o.tool || o.tools);
      const articleRef = parseLinkValues(o.article);
      if (articleRef.length && !toolRef.length) throw new Error('Skill linked to Article requires a Tool (pass tool=<Tool note path>)');
      frontmatter = [
        '---',
        'type: skill',
        `status: ${String(o.status || 'draft').trim()}`,
        `agent: ${JSON.stringify(agent)}`,
        `prompt: ${serializeLinkValues(promptRef)}`,
        `tool: ${serializeLinkValues(toolRef)}`,
        `article: ${serializeLinkValues(articleRef)}`,
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        'tags: [skill]',
        '---',
        '',
      ];
      body = [
        `# ${name}`,
        '',
        '## Links',
        `- Agent: ${agent}`,
        `- Prompt: ${formatLinkValues(promptRef)}`,
        `- Tool: ${formatLinkValues(toolRef)}`,
        `- Article: ${formatLinkValues(articleRef)}`,
        '',
        '## Purpose',
        String(o.purpose || '').trim(),
        '',
        '## Prerequisites',
        String(o.prerequisites || '').trim(),
        '',
        '## Steps',
        String(o.steps || '').trim(),
        '',
        '## Tool Choices',
        String(o.tool_choices || '').trim(),
        '',
        '## Expected Output',
        String(o.expected_output || '').trim(),
        '',
        '## Validation',
        String(o.validation || '').trim(),
        '',
      ];
      dailyHeading = null;
    } else if (info.slug === 'memory') {
      const whereRef = String(o.where || '').trim();
      const skillRef = parseLinkValues(o.skill);
      const toolRef = parseLinkValues(o.tool_used || o.tool);
      const articleRef = parseLinkValues(o.article);
      if (!agent) throw new Error('Agent is required for memory capture (pass agent=<name>)');
      if (!whereRef) throw new Error('Environment (where) is required for memory capture (pass where=<desktop|mobile|server>)');
      if (!toolRef.length) throw new Error('Tool is required for memory capture (pass tool=<Tool note path>)');
      if (!skillRef.length) throw new Error('Skill is required for memory capture (pass skill=<Skill note path>)');
      if (!articleRef.length) throw new Error('Article is required for memory capture (pass article=<Article note path>)');
      frontmatter = [
        '---',
        'type: memory',
        `status: ${String(o.status || 'recorded').trim()}`,
        `agent: ${JSON.stringify(agent)}`,
        `when: ${JSON.stringify(String(o.when || dateStr).trim())}`,
        `where: ${JSON.stringify(whereRef)}`,
        `skill: ${serializeLinkValues(skillRef)}`,
        `tool_used: ${serializeLinkValues(toolRef)}`,
        `article: ${serializeLinkValues(articleRef)}`,
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        'tags: [memory]',
        '---',
        '',
      ];
      body = [
        `# ${name}`,
        '',
        '## Links',
        `- Agent: ${agent}`,
        `- Article: ${formatLinkValues(articleRef)}`,
        `- Skill: ${formatLinkValues(skillRef)}`,
        `- Tool: ${formatLinkValues(toolRef)}`,
        '',
        '## When / Where',
        `- When: ${String(o.when || dateStr).trim()}`,
        `- Where: ${whereRef}`,
        '',
        '## Outcome',
        String(o.outcome || o.notes || '').trim(),
        '',
      ];
      dailyHeading = null;
    } else if (info.slug === 'prompt') {
      const promptType = String(o.prompt_type || 'plan').trim();
      const purpose = String(o.purpose || '').trim();
      const promptContent = String(o.content || o.prompt || '').trim();
      const status = String(o.status || 'draft').trim();
      const articleRef = parseLinkValues(o.article);
      const toolRef = parseLinkValues(o.tool || o.tools);
      const memoryRef = parseLinkValues(o.memory || o.memories);
      const skillRef = parseLinkValues(o.skill);
      frontmatter = [
        '---',
        'type: prompt',
        `status: ${status}`,
        `prompt_type: ${promptType}`,
        `agent: ${JSON.stringify(agent)}`,
        `article: ${serializeLinkValues(articleRef)}`,
        `tool: ${serializeLinkValues(toolRef)}`,
        `memory: ${serializeLinkValues(memoryRef)}`,
        `skill: ${serializeLinkValues(skillRef)}`,
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        'tags: [prompt]',
        '---',
        '',
      ];
      body = [
        `# ${name}`,
        '',
        '## Links',
        `- Agent: ${agent}`,
        `- Article: ${formatLinkValues(articleRef)}`,
        `- Tool: ${formatLinkValues(toolRef)}`,
        `- Memory: ${formatLinkValues(memoryRef)}`,
        `- Skill: ${formatLinkValues(skillRef)}`,
        '',
        '## Metadata',
        `- Prompt type: ${promptType}`,
        `- Status: ${status}`,
        '',
        '## Purpose',
        purpose,
        '',
        '## Prompt',
        promptContent,
        '',
      ];
      dailyHeading = null;
    } else if (info.slug === 'project') {
      const status = String(o.status || 'planning').trim();
      const phase = String(o.phase || '').trim();
      const instructions = String(o.instructions || '').trim();
      const links = String(o.links || o.linked_artifacts || o['linked-artifacts'] || o.linked_artifact || o['linked-artifact'] || '').trim();
      const notes = String(o.notes || '').trim();
      const tasks = String(o.tasks || '').trim();
      const table = String(o.table || '').trim();
      frontmatter = [
        '---',
        'type: project',
        `project_name: ${JSON.stringify(name)}`,
        `status: ${status}`,
        `phase: ${JSON.stringify(phase)}`,
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        'tags: [project]',
        '---',
        '',
      ];
      body = [
        `# ${name}`,
        '',
        '## Instructions / goal',
        instructions,
        '',
        '## Linked Artifacts',
        links,
        '',
        '## Notes',
        notes,
        '',
        '## Tasks',
        tasks,
        '',
        '## Table',
        table,
        '',
      ];
      dailyHeading = null;
    } else {
      // Fallback: treat as quick capture
      frontmatter = [
        '---',
        `type: ${info.slug || 'thought'}`,
        'status: unread',
        'read: false',
        `created: ${iso}`,
        `updated: ${iso}`,
        `date: ${dateStr}`,
        `time: ${timeStr}`,
        `tags: [${info.slug || 'thought'}]`,
        '---',
        '',
      ];
      body = [`# ${name}`, '', sanitizeName(text), ''];
      dailyHeading = null;
    }

    const content = [...frontmatter, ...body].join('\n');
    const file = await this.app.vault.create(path, content);
    const attachmentRaw = o.files ?? o.attachments ?? o.file ?? o.attachment;
    if ((info.slug === 'book' || info.slug === 'movie') && attachmentRaw !== undefined && attachmentRaw !== null && String(attachmentRaw).trim() !== '') {
      const raw = String(attachmentRaw).trim();
      const links = /^(none|clear|remove|-)$/i.test(raw)
        ? []
        : [...new Set(raw.split(/\r?\n|\\n|,/).map((x) => x.trim()).filter(Boolean).map((x) => {
            const m = /^\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]$/.exec(x);
            return m ? m[1].trim() : x;
          }).filter(Boolean))].map((p) => `[[${p}]]`);
      await this.setNoteAttachments(file, links);
    }
    // Daily note showcase: only reflection, book, movie created/ended that day (via capture paths).
    const dailyShowcase = new Set(['reflection', 'book', 'movie', 'to-watch']);
    if (this.settings.linkNotes && dailyShowcase.has(info.slug || type)) {
      await this.linkIntoDaily(dateStr, dailyHeading, `- ${this.formatTimeDisplay(timeStr)} ${this.linkFor(dailyLabel, path)}`);
    }
    return file;
  }

  async toggleInboxRead(path) {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) throw new Error('Inbox note not found');
    await this.app.vault.process(file, (text) => {
      const isRead = /^read:\s*true/m.test(text) || /^status:\s*read/m.test(text);
      const nextRead = !isRead;
      const nextStatus = nextRead ? 'read' : 'unread';
      let out = text;
      if (/^read:\s*(true|false)/m.test(out)) out = out.replace(/^read:\s*(true|false)/m, `read: ${nextRead}`);
      else out = out.replace(/^---\n/, `---\nread: ${nextRead}\n`);
      if (/^status:\s*\w+/m.test(out)) out = out.replace(/^status:\s*\w+/m, `status: ${nextStatus}`);
      if (/^updated:\s*.*$/m.test(out)) out = out.replace(/^updated:\s*.*$/m, `updated: ${new Date().toISOString()}`);
      return out;
    });
    return file;
  }
}

module.exports = AgenticDashboardPlugin;

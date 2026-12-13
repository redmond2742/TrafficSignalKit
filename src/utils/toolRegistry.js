/**
 * The tool list, in one place.
 *
 * There used to be five hand-maintained copies of this: the router, the SEO
 * metadata, four arrays in Header.vue, the Home page cards, and sitemap.xml.
 * They had drifted -- five tools were reachable from no menu at all, the GPX
 * Elevation plotter was in the desktop menu but missing from the mobile drawer,
 * and the same path carried different titles in different lists.
 *
 * This module owns navigation and search. The router still owns its own
 * component imports, and seo/routes.js is keyed by route name rather than path,
 * so those two are deliberately left alone for now; tests/toolRegistry.test.mjs
 * guards the registry against the router so the drift cannot come back quietly.
 *
 * Framework free, so it runs under `node --test`.
 *
 * Fields:
 *   path        router path, and the identity of the entry
 *   title       canonical name, used on the home card and in search results
 *   navTitle    shorter label for the nav menus, when it differs from title
 *   description one line, searchable
 *   image       home card art; absent for tools that have no card
 *   topics      searchable tags, also the home page's topic vocabulary
 *   group       which desktop menu it belongs to
 *   section     which part of that menu, for a menu with NAV_SECTIONS
 *   home        false for tools that are navigable and searchable but have no card
 *   nav         false for tools kept off the menus but still searchable, with
 *               a card if they have one
 */

/**
 * Home page running order, highest priority first. One list decides both the
 * order the cards appear in and which are featured, so the two cannot drift
 * apart: the first FEATURED_COUNT entries go above the divider.
 *
 * A home card missing from this list still renders, appended at the end, but
 * tests/toolRegistry.test.mjs fails so it gets placed deliberately.
 */
export const HOME_ORDER = [
  "/ped-conflict-correlator",
  "/detector-bubble-chart",
  "/yellow-red-running",
  "/preemption-plotter",
  "/pattern-calendar",
  "/yolo-image-annotator",
  "/pedestrian-crossing-time",
  "/phase-diagram",
  "/tsp-timing-calculator",
  "/unused-green-time",
  "/single-loop-speed-estimator",
  "/preemption-evaluator",
  "/detector-event-heat-map",
  "/pedestrian-investigator",
  "/gpx",
  "/enumeration-matrix",
  "/detection-plotter",
  "/phase-bubble-scatter",
  "/delay-estimator",
  "/startup-loss-average",
  "/gap-out-gap-reduction-helper",
  "/cabinet-pm-scheduler",
  "/split-history",
  "/signal-offsets",
  "/gpx-mapper",
  "/basic-timing-seeker",
  "/explainer",
  "/gpx-phase-plotter",
  "/phase-plotter",
  "/stuck-detectors",
  "/skipped-phase-finder",
  "/split-failure-checker",
  "/message-sign-designer",
  "/coordination-learning-tool",
  "/split-calculator",
  "/practice-exam",
  "/traffic-simulator",
  "/gpx-elevation",
  "/detectorRLR",
  "/geojson-mapper",
  "/video-frame-extractor",
];

/** How many of HOME_ORDER sit above the divider. */
export const FEATURED_COUNT = 6;

/**
 * The desktop menus, in bar order. Beyond Signal Kit follows them; it links
 * out to other sites, so it is BEYOND_SIGNAL_KIT below rather than a group of
 * tools. About and the blog used to be a menu of their own and are now the
 * foot of Misc.
 */
export const NAV_GROUPS = [
  { id: "data", label: "Traffic Signal Data" },
  { id: "gpx", label: "Time-Space & GPX" },
  { id: "misc", label: "Misc." },
];

/**
 * Related projects on other sites, for the last menu in the bar. Each opens
 * in a new tab. Descriptions follow each site's own, or for gtss.dev the
 * blog's (ConfigureOnceWithGtssPost.vue), since its page carries none;
 * Signal Pulse MCP's is the owner's wording.
 */
export const BEYOND_SIGNAL_KIT = {
  id: "beyond",
  label: "Beyond Signal Kit",
  links: [
    {
      title: "GTSS Specification",
      description: "The General Traffic Signal Specification: an open, plain-text format for describing a signal",
      href: "https://gtss.dev",
    },
    {
      title: "GTSS Builder",
      description: "Configure signals and build a GTSS feed, signal by signal",
      href: "https://app.gtss.dev",
    },
    {
      title: "Intersection Mix",
      description: "Design an intersection approach by approach, with phases, detectors and GTSS",
      href: "https://intersectionmix.net",
    },
    {
      title: "OpenRoad",
      description: "An iOS app that records your drive as roadway data",
      href: "https://openroad-landing.onrender.com/",
    },
    {
      title: "Signal Pulse MCP",
      description: "Use free AI models to ask questions about your signal data",
      href: "https://github.com/redmond2742/Signal-Pulse-MCP",
    },
  ],
};

/**
 * The parts of a menu, in reading order. Only Traffic Signal Data has them:
 * at 31 tools it was one alphabetical list about twice the height of the
 * window. A menu with no entry here stays one list.
 *
 * `column` places a section in the desktop menu's three columns. Left to CSS
 * columns, the browser stood Phases & splits alone in the middle with the
 * other two columns half again as tall.
 */
export const NAV_SECTIONS = [
  { id: "controller", group: "data", label: "Controller data", column: 1 },
  { id: "detection", group: "data", label: "Detection", column: 1 },
  { id: "phases", group: "data", label: "Phases & splits", column: 2 },
  { id: "priority", group: "data", label: "Preemption & TSP", column: 2 },
  { id: "timing", group: "data", label: "Timing & coordination", column: 3 },
  { id: "safety", group: "data", label: "Pedestrians & safety", column: 3 },
  // Misc: its tools, then the site's own pages at the foot
  { id: "misc-tools", group: "misc", label: null },
  { id: "about", group: "misc", label: "About" },
];

export const TOOLS = [
  {
    path: "/tsp-timing-calculator",
    title: "TSP Timing Calculator",
    navTitle: "TSP Timing (TSD & TED)",
    description:
      "Work out TSD and TED for transit signal priority, approach by approach, and watch the bus make the trip",
    image: "/images/tsp-timing-calculator.webp",
    topics: ["TSP", "Transit", "Timing", "Visualization"],
    group: "data",
    section: "priority",
  },
  {
    path: "/phase-diagram",
    title: "Phase Diagram Maker",
    navTitle: "Phase Diagram",
    description:
      "Draw intersection phase diagrams and tile them onto one big printable sheet",
    image: "/images/phase-diagram.webp",
    topics: ["Phases", "GTSS", "Printing", "Diagrams"],
    group: "data",
    section: "phases",
  },
  {
    path: "/unused-green-time",
    title: "Unused Green Time",
    navTitle: "Unused Green",
    description:
      "Wasted green under heavy volume and the wait for green under light volume, cycle by cycle",
    image: "/images/unused-green-time.webp",
    topics: ["Detectors", "Controller Data", "Phases", "Pedestrians", "Delay"],
    group: "data",
    section: "phases",
  },
  {
    path: "/single-loop-speed-estimator",
    title: "Single Loop Speed Estimator",
    navTitle: "Single Loop Speed",
    description:
      "Estimate speeds from one loop's occupancy time, filtered by signal colour",
    image: "/images/single-loop-speed-estimator.webp",
    topics: ["Detectors", "Controller Data", "Speed"],
    group: "data",
    section: "detection",
  },
  {
    path: "/yellow-red-running",
    title: "Yellow & Red Light Running Tool (V2)",
    navTitle: "Yellow & Red Light Running",
    description:
      "Detect detector-off events during yellow or red intervals",
    image: "/images/yellow-red-running.webp",
    topics: ["Red Light Running", "Controller Data"],
    group: "data",
    section: "safety",
  },
  {
    path: "/coordination-learning-tool",
    title: "Coordination Learning Tool",
    description:
      "Interactive sliders and visuals for cycle length, splits, offsets, scheduler plans, and coordinated phases.",
    image: "/images/coordination-learning-tool.webp",
    topics: ["Coordination", "Education", "Offsets"],
    group: "misc",
    section: "misc-tools",
  },
  {
    path: "/delay-estimator",
    title: "Delay & Count Estimator",
    description:
      "Estimate detector call delays to phase service",
    image: "/images/delay-estimator.webp",
    topics: ["Controller Data", "Delay", "Enumerations"],
    group: "data",
    section: "detection",
  },
  {
    path: "/yolo-image-annotator",
    title: "YOLO Image Annotator",
    description:
      "Box traffic signal heads in roadway images and export a YOLO training dataset.",
    image: "/images/yolo-image-annotator.webp",
    topics: ["Machine Learning", "Detection", "Datasets", "Video"],
    group: "misc",
    section: "misc-tools",
  },
  {
    path: "/ped-conflict-correlator",
    title: "Pedestrian Conflict Correlator",
    description:
      "Correlate detector on/off events with pedestrian walk and clearance intervals to see turning conflict exposure.",
    image: "/images/ped-conflict-correlator.webp",
    topics: ["Controller Data", "Pedestrians", "Safety", "Detection"],
    group: "data",
    section: "safety",
  },
  {
    path: "/pedestrian-crossing-time",
    title: "Pedestrian Crossing Time Calculator",
    navTitle: "Pedestrian Crossing Times",
    description:
      "Time WALK and flashing DON'T WALK to the MUTCD, see where a crossing lands in the yellow and red, place an LPI, and set RRFB flash time",
    image: "/images/pedestrian-crossing-time.webp",
    topics: ["Pedestrians", "Timing", "Calculator", "MUTCD", "Safety"],
    group: "data",
    section: "safety",
  },
  {
    path: "/pedestrian-investigator",
    title: "Pedestrian Investigator",
    description:
      "Summarize pedestrian walk, clearance, and crossing distance estimates.",
    image: "/images/pedestrian-investigator.webp",
    topics: ["Controller Data", "Pedestrians", "Diagnostics"],
    group: "data",
    section: "safety",
  },
  {
    path: "/stuck-detectors",
    title: "Stuck Detector Finder",
    description:
      "Find detectors that appear to stay on in high-resolution data",
    image: "/images/stuck-detectors.webp",
    topics: ["Controller Data", "Detection", "Diagnostics"],
    group: "data",
    section: "detection",
  },
  {
    path: "/skipped-phase-finder",
    title: "Skipped Phase Finder",
    description:
      "Find detector calls where the phase is not served within two minutes",
    image: "/images/skipped-phase-finder.webp",
    topics: ["Controller Data", "Detection", "Diagnostics"],
    group: "data",
    section: "phases",
  },
  {
    path: "/split-failure-checker",
    title: "Split Failure Checker",
    description:
      "Flag green terminations with stop bar detectors still on",
    image: "/images/split-failure-checker.webp",
    topics: ["Controller Data", "Detection", "Diagnostics"],
    group: "data",
    section: "phases",
  },
  {
    path: "/preemption-evaluator",
    title: "Preemption Evaluator",
    description:
      "Find preemption events, their duration and the channel that served them",
    image: "/images/preemption-evaluator.webp",
    topics: ["Controller Data", "Enumerations", "Preemption", "Diagnostics"],
    group: "data",
    section: "priority",
  },
  {
    path: "/preemption-plotter",
    title: "Timeseries Plot All Enumerations",
    description:
      "Plot preemption (101-119) enumeration events over time",
    image: "/images/preemption-plotter.webp",
    topics: ["Controller Data", "Enumerations", "Preemption"],
    group: "data",
    section: "controller",
  },
  {
    path: "/enumeration-matrix",
    title: "Enumeration Matrix",
    description:
      "Plot enumeration events by phase/channel with timestamp tooltips",
    image: "/images/enumeration-matrix.webp",
    topics: ["Controller Data", "Enumerations", "Diagnostics"],
    group: "data",
    section: "controller",
  },
  {
    path: "/detection-plotter",
    title: "Detection Channel Plotter",
    description:
      "Plot detection enumeration events by channel over time",
    image: "/images/detection-plotter.webp",
    topics: ["Controller Data", "Enumerations", "Detection"],
    group: "data",
    section: "detection",
  },
  {
    path: "/detector-bubble-chart",
    title: "Detector Bubble Chart",
    description:
      "Bubble chart of detector on-duration and off-to-on gaps by cycle",
    image: "/images/detector-bubble-chart.webp",
    topics: ["Controller Data", "Detection", "Cycles"],
    group: "data",
    section: "detection",
  },
  {
    path: "/phase-bubble-scatter",
    title: "Phase Bubble Scatter",
    description:
      "Bubble scatter of phase split, time since last ON, and detector OFF behavior",
    image: "/images/phase-bubble-scatter.webp",
    topics: ["Controller Data", "Detection", "Phase"],
    group: "data",
    section: "phases",
  },
  {
    path: "/detector-event-heat-map",
    title: "Detector Event Heat Map",
    description:
      "Heat map detector activity by time of day and phase/channel mappings",
    image: "/images/detector-event-heat-map.webp",
    topics: ["Controller Data", "Detection", "Heat Map"],
    group: "data",
    section: "detection",
  },
  {
    path: "/startup-loss-average",
    title: "Start Up Loss Average",
    description:
      "Estimate start-up loss from green intervals and detector-off events",
    image: "/images/stuck-detectors.webp",
    topics: ["Controller Data", "Detection", "Performance"],
    group: "data",
    section: "timing",
  },
  {
    path: "/gap-out-gap-reduction-helper",
    title: "Gap-Out & Gap Reduction Helper",
    description:
      "Estimate min green, passage, and optional gap-reduction settings from high-resolution detector headways.",
    image: "/images/gap-out-gap-reduction-helper.webp",
    topics: ["Controller Data", "Detection", "Timing"],
    group: "data",
    section: "timing",
  },
  {
    path: "/cabinet-pm-scheduler",
    title: "Traffic Signal Cabinet PM Scheduler",
    navTitle: "Cabinet PM Scheduler",
    description:
      "Plan preventative maintenance visits by technician and frequency.",
    image: "/images/cabinet-pm-scheduler.webp",
    topics: ["Maintenance", "Scheduling", "Cabinets"],
    group: "misc",
    section: "misc-tools",
  },
  {
    path: "/split-history",
    title: "High Resolution Split History",
    navTitle: "Split History",
    description:
      "Calculate Phase Durations from High Resolution Data",
    image: "/images/split-history.webp",
    topics: ["Controller Data", "Enumerations", "Split"],
    group: "data",
    section: "phases",
  },
  {
    path: "/signal-offsets",
    title: "Signal Offset Calculator",
    description:
      "Calculate coordinated phase offsets cycle by cycle",
    image: "/images/signal-offsets.webp",
    topics: ["Controller Data", "Coordination", "Offsets"],
    group: "data",
    section: "timing",
  },
  {
    path: "/pattern-calendar",
    title: "Pattern Calendar",
    description:
      "Visualize coordination pattern changes by day and time in a calendar view.",
    image: "/images/pattern-calendar.webp",
    topics: ["Controller Data", "Coordination", "Calendar"],
    group: "data",
    section: "timing",
  },
  {
    path: "/gpx-mapper",
    title: "GPX Mapper",
    description:
      "Plot GPX tracks on a map",
    image: "/images/gpx-mapper.webp",
    topics: ["GPX", "Map"],
    group: "gpx",
  },
  {
    path: "/geojson-mapper",
    title: "GeoJSON Mapper",
    description:
      "Upload and style GeoJSON files with map image export",
    image: "/images/gpx-mapper.webp",
    topics: ["GeoJSON", "Map", "Visualization"],
    group: "gpx",
  },
  {
    path: "/basic-timing-seeker",
    title: "Basic Timing Seeker",
    description:
      "Estimate GTSS timing parameters from high-resolution controller data.",
    image: "/images/basic-timing-seeker.webp",
    topics: ["Controller Data", "Timing", "GTSS"],
    group: "data",
    section: "timing",
  },
  {
    path: "/explainer",
    title: "High Resolution Data Explainer",
    navTitle: "High Resolution Explainer",
    description:
      "Explore traffic signal controller enumerations and high resolution data logs",
    image: "/images/explainer.webp",
    topics: ["Controller Data", "Enumerations"],
    group: "data",
    section: "controller",
  },
  {
    path: "/gpx-phase-plotter",
    title: "GPX Time-Space & Phase Plotter (with TSP Events)",
    navTitle: "GPX & Phase Plotter",
    description:
      "Plot GPX as time space combined with Phase State over Time (with Transit Signal Priority (TSP) events)",
    image: "/images/gpx-phase-plotter.webp",
    topics: ["Controller Data", "Enumerations", "GPX", "Time-Space", "Coordination"],
    group: "gpx",
  },
  {
    path: "/phase-plotter",
    title: "Phase Plotter",
    description:
      "Plot Phase State over Time",
    image: "/images/phase-plotter.webp",
    topics: ["Controller Data", "Enumerations"],
    group: "data",
    section: "controller",
  },
  {
    path: "/traffic-simulator",
    title: "Max Out and Gap Out Traffic Simulator",
    navTitle: "Intersection Simulator",
    description:
      "Simulate Basic Intersection Functionality",
    image: "/images/traffic-simulator.webp",
    topics: ["Simulation", "Basic Timing"],
    group: "misc",
    section: "misc-tools",
  },
  {
    path: "/message-sign-designer",
    title: "Message Sign Designer",
    description:
      "Preview changeable message sign text with realistic sizing.",
    image: "/images/message-sign-designer.webp",
    topics: ["Message Signs", "Visualization", "Field Devices"],
    group: "misc",
    section: "misc-tools",
  },
  {
    path: "/split-calculator",
    title: "Split Calculator",
    description:
      "Verify splits and cycle lengths during adjustments",
    image: "/images/split-calculator.webp",
    topics: ["Coordination", "Split", "Calculator"],
    group: "misc",
    section: "misc-tools",
  },
  {
    path: "/gpx",
    title: "Time Space Diagram Visualizer",
    navTitle: "Time Space Visualizer",
    description:
      "Plot a GPX file in a timespace diagram plot",
    image: "/images/gpx.webp",
    topics: ["GPX", "Time-Space"],
    group: "gpx",
  },
  {
    path: "/practice-exam",
    title: "Practice Exam",
    description:
      "Practice exam questions and grading",
    image: "/images/practice-exam.webp",
    topics: ["Exam", "Practice", "TE"],
    group: "misc",
    section: "misc-tools",
  },
  {
    path: "/gpx-elevation",
    title: "GPX Elevation Plotter",
    navTitle: "GPX Elevation",
    description:
      "Plot elevation data from GPX files",
    image: "/images/gpx-elevation.webp",
    topics: ["GPX", "Elevation", "Chart"],
    group: "gpx",
  },
  {
    path: "/detectorRLR",
    title: "Red Light Runner (Original)",
    description:
      "The first red light running table, for one intersection. Yellow & Red Light Running replaces it.",
    image: "/images/detectorrlr.webp",
    topics: ["Red Light Running", "Controller Data"],
    group: "data",
    section: "safety",
    // Sat beside its replacement in the menu as "Red Light Runners", with
    // nothing to say which to use. Still searchable, with its card.
    nav: false,
  },
  {
    path: "/dashboard",
    title: "Signal Data Dashboard",
    navTitle: "Dashboard",
    description:
      "Process high-resolution data to review detector status, phase plots, and split history in one dashboard.",
    topics: ["Controller Data", "Diagnostics", "Visualization"],
    group: "data",
    section: "controller",
    home: false,
  },
  {
    path: "/tsp-dashboard",
    title: "TSP Dashboard",
    description:
      "Upload high-resolution CSV files to analyze transit signal priority channels, event frequencies, and time-series patterns.",
    topics: ["Controller Data", "Diagnostics", "Visualization"],
    group: "data",
    section: "priority",
    home: false,
  },
  {
    path: "/phase-bubble-plot",
    title: "Phase Bubble Plot",
    description:
      "Combine detector-to-phase mappings with split history so split failure and red-light running metrics can be summarized by phase.",
    topics: ["Controller Data", "Split", "Red Light Running", "Visualization"],
    group: "data",
    section: "phases",
    home: false,
  },
  {
    path: "/phase-start-table",
    title: "Phase Start Table",
    description:
      "Generate a table of phase start timestamps for green, yellow, and red intervals.",
    topics: ["Controller Data", "Enumerations", "Timing"],
    group: "data",
    section: "controller",
    home: false,
  },
  {
    path: "/time-to-reduce",
    title: "Time to Reduce",
    description:
      "Combine controller events with detector assignments to see how long phases sit in minimum green, extension, and gap-out time.",
    topics: ["Controller Data", "Detection", "Timing"],
    group: "data",
    section: "timing",
    home: false,
  },
  {
    path: "/video-frame-extractor",
    title: "Video Frame Extractor",
    description:
      "Extract video frames at a chosen FPS or from timestamp CSVs using a sync reference frame.",
    image: "/images/video-frame-extractor.webp",
    topics: ["Video", "Detection", "Datasets"],
    group: "misc",
    section: "misc-tools",
  },
  {
    path: "/tools/block-logic",
    title: "Block Logic",
    description:
      "Build and step through block-diagram logic rules against high-resolution controller data, with loadable templates.",
    topics: ["Controller Data", "Education"],
    group: "misc",
    section: "misc-tools",
    home: false,
  },
  {
    path: "/reference",
    title: "Reference",
    description:
      "Quick reference notes and resources for traffic signal timing work.",
    topics: ["Education", "TE"],
    group: "misc",
    section: "misc-tools",
    home: false,
  },
  {
    path: "/about",
    title: "About Traffic Signal Kit",
    description:
      "How Traffic Signal Kit supports traffic engineers with controller event analysis and signal timing workflows.",
    topics: ["TE"],
    group: "misc",
    section: "about",
    home: false,
  },
  {
    path: "/blog",
    title: "Traffic Signal Kit Blog",
    navTitle: "Blog",
    description:
      "Updates, experiments, and explainers on ATSPM metrics, high-resolution controller data, and signal operations.",
    topics: ["Education", "TE"],
    group: "misc",
    section: "about",
    home: false,
  },
];

/** The label a nav menu or drawer should show. */
export function navLabel(tool) {
  return tool.navTitle || tool.title;
}

/**
 * Split a query into search terms. Exported because the empty-query case
 * ("no terms, so everything matches") is easy to get wrong at a call site.
 */
export function searchTerms(query) {
  return String(query == null ? "" : query)
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);
}

/**
 * Tools matching a free-text query.
 *
 * Title, description and topics are all searchable, so "pedestrians" finds a
 * tool whether the word is in its name or only in its topics. Every term has to
 * land somewhere, so extra words narrow the list rather than widening it.
 */
export function matchTools(tools, query) {
  const terms = searchTerms(query);
  if (!terms.length) return [...(tools || [])];
  return (tools || []).filter((tool) => {
    const haystack = [tool.title, tool.navTitle, tool.description, ...(tool.topics || [])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

/**
 * Tools that share words with a URL that went nowhere, best match first --
 * for the not-found page, so a mistyped or retired link still leads
 * somewhere.
 *
 * Unlike matchTools, any one word is enough, since a broken URL is rarely a
 * careful query. A word in a tool's name or path counts most, one in its
 * description or topics less, and a word whose first four letters start a
 * name ("histroy" for history) least.
 */
export function suggestForPath(tools, path, limit = 5) {
  const words = String(path == null ? "" : path)
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((word) => word.length >= 3);
  if (!words.length) return [];
  const scored = [];
  for (const tool of tools || []) {
    const name = [tool.title, tool.navTitle, tool.path].filter(Boolean).join(" ").toLowerCase();
    const rest = [tool.description, ...(tool.topics || [])].filter(Boolean).join(" ").toLowerCase();
    let score = 0;
    for (const word of words) {
      if (name.includes(word)) score += 3;
      else if (rest.includes(word)) score += 1;
      else if (word.length >= 5 && name.includes(word.slice(0, 4))) score += 1;
    }
    if (score > 0) scored.push({ tool, score });
  }
  scored.sort((a, b) => b.score - a.score || a.tool.title.localeCompare(b.tool.title));
  return scored.slice(0, limit).map((entry) => entry.tool);
}

/** Every topic with how many tools carry it, busiest first. */
export function topicCounts(tools) {
  const counts = new Map();
  for (const tool of tools || []) {
    for (const topic of tool.topics || []) {
      counts.set(topic, (counts.get(topic) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** One menu's tools, alphabetically, leaving out any kept off the menus. */
export function toolsInGroup(tools, group) {
  return (tools || [])
    .filter((tool) => tool.group === group && tool.nav !== false)
    .sort((a, b) => navLabel(a).localeCompare(navLabel(b)));
}

/**
 * One menu as its sections, each alphabetical, in NAV_SECTIONS order. A menu
 * without sections comes back as a single unlabelled one, so a caller can
 * draw every menu the same way. Empty sections are left out.
 */
export function navSections(tools, group) {
  const items = toolsInGroup(tools, group);
  const sections = NAV_SECTIONS.filter((section) => section.group === group);
  if (!sections.length) return [{ id: group, label: null, items }];
  return sections
    .map((section) => ({
      id: section.id,
      label: section.label,
      column: section.column,
      items: items.filter((tool) => tool.section === section.id),
    }))
    .filter((section) => section.items.length);
}

/** The home page cards, in HOME_ORDER. Anything unlisted lands at the end. */
export function homeTools(tools) {
  const cards = (tools || []).filter((tool) => tool.home !== false);
  const rank = new Map(HOME_ORDER.map((path, index) => [path, index]));
  const place = (tool) => (rank.has(tool.path) ? rank.get(tool.path) : HOME_ORDER.length);
  return cards
    .map((tool, index) => ({ tool, index }))
    // index breaks ties so unlisted tools keep their registry order
    .sort((a, b) => place(a.tool) - place(b.tool) || a.index - b.index)
    .map((entry) => entry.tool);
}

/** The cards above the divider. */
export function featuredTools(tools) {
  return homeTools(tools).slice(0, FEATURED_COUNT);
}

/** Everything below the divider. */
export function otherTools(tools) {
  return homeTools(tools).slice(FEATURED_COUNT);
}

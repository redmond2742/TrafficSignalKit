/**
 * What each chart and table on the dashboards shows, how to read it, and
 * what to look for: the text behind their (i) info tips (InfoTip.vue).
 *
 * Each topic is { title, body: [paragraphs], sections: [{ heading, items }] }.
 * Event codes are the Indiana high-resolution enumerations the dashboards
 * read (src/data/enumerations.json). Framework free, so tests can check that
 * every topic a dashboard names exists and is filled in.
 */

/** The Signal Data Dashboard (/dashboard). */
export const SIGNAL_DASHBOARD_HELP = {
  overview: {
    title: "Signal Data Dashboard",
    body: [
      "Reads a traffic signal controller's high-resolution event log, one event per line: a timestamp, an event code and a parameter, in the Indiana (ATSPM) enumerations. It puts the views you reach for first on one page: detector health, preemption, a detector and phase plot, every phase served with its split and why its green ended, pedestrian service, and the whole log decoded.",
    ],
    sections: [
      {
        heading: "Getting data in",
        items: [
          "Paste the log, upload one or more files, or load the sample to look around.",
          "A line starting with Signals: lists the signals in the file, and a row whose third field is Intersection# names the intersection in the title.",
          "The file is read in your browser; nothing is uploaded.",
        ],
      },
      {
        heading: "On this page",
        items: [
          "Each card has its own (i): hover it, or click or tap it, for what that card shows and what to look for.",
        ],
      },
    ],
  },

  detectorStatus: {
    title: "Detector status",
    body: [
      "Flags any detector the controller itself reported as failed: detector fault events 84 (Other), 85 (Watchdog), 86 (Open loop), 87 (Shorted loop) and 88 (Excessive change), and 91 (Pedestrian detector failed). Each is listed with its time and channel.",
    ],
    sections: [
      {
        heading: "Reading it",
        items: [
          "Green means the controller logged no detector faults in this file. A detector can still be bad without faulting: stuck on, never on, or chattering. The detector and phase plot shows those.",
          "Red lists every fault. A fault followed by 83 (Detector restored) came back on its own; repeated faults on one channel point to the loop, its lead-in or the detector card.",
          "Controllers are usually set to place a call on a failed detector's phase, so while it is faulted that phase may run every cycle, or to its max.",
        ],
      },
    ],
  },

  preemption: {
    title: "Preemption events",
    body: [
      "Lists every preemption event in the file, events 101 to 111 and 116, with its time. The number shown is the event's parameter: for these events, the preempt input.",
    ],
    sections: [
      {
        heading: "The usual sequence",
        items: [
          "102 Preempt call input on, then 105 Entry started, 106 Begin track clearance, 107 Begin dwell service, 111 Begin exit interval, and 104 Call input off.",
          "101 Advance warning and 103 Gate down come from railroad crossings wired with those inputs.",
          "116 Preemption force off: a phase was cut short so preemption could start.",
          "110 Max presence exceeded: the call stayed on longer than allowed and was dropped, often a stuck input.",
        ],
      },
      {
        heading: "Look for",
        items: [
          "Preemption you didn't expect here, or far more of it than usual.",
          "Repeated max presence, or a call with no exit: an input or detector problem.",
          "For track clearance and dwell timing in detail, use the Preemption Evaluator.",
        ],
      },
    ],
  },

  detectorPlot: {
    title: "Detector & phase plot",
    body: [
      "Every detector actuation in the file against time. Each row is a detection channel: a blue dot where its detector turned on and a purple dot where it turned off. Down the right side, each phase's green, yellow and red show as colored bands, so you can see what the phases were doing when a detector called.",
    ],
    sections: [
      {
        heading: "Moving around",
        items: [
          "Scroll or pinch to zoom in time, or drag across a stretch of time to zoom to it. Reset Zoom brings back the whole file.",
          "Hover a dot for the event, its channel and its time.",
        ],
      },
      {
        heading: "Lining detectors up with their phases",
        items: [
          "Open Detector-to-Phase Alignment and paste one detector per line with the phase it calls, such as Det 1 then a tab then 6. A phase of 0 means not assigned.",
          "Sort rows by Phase puts each phase's detectors next to each other.",
        ],
      },
      {
        heading: "Single phase",
        items: [
          "Choose Single phase and a phase to stack its greens: each row is one time that phase was served, and time runs from the start of its green.",
          "With a mapping, only that phase's detectors are shown. A detector already on when the green started is drawn at the start of green, marked active at green start.",
        ],
      },
      {
        heading: "Look for",
        items: [
          "A channel with no dots: a dead detector. On with no off for a long time: stuck on. Dense on and off pairs: chatter.",
          "Detectors still occupied when the green ends, cycle after cycle: the phase is running out of time (split failure).",
          "Calls that arrive in red and wait a long time for green.",
        ],
      },
    ],
  },

  splitTable: {
    title: "Phase & split table",
    body: [
      "One row for each time a phase was served, built from the phase events: when its green began, its split (green + yellow + all-red, in seconds), and why its green ended.",
    ],
    sections: [
      {
        heading: "Columns",
        items: [
          "Start timestamp: when the green began.",
          "#/Cycle length: which cycle it was in, counted from the start of the file, and that cycle's length, from its first green to the next cycle's first green. The last cycle, unfinished, shows the span so far.",
          "Duration (G/Y/AR): the whole split, then its green, yellow and all-red.",
          "Phase termination reason: gap out, max out, force off or skipped. The next card explains them.",
        ],
      },
      {
        heading: "Using it",
        items: [
          "Type in a filter box to narrow that column: a phase number, Max Out, or part of a time.",
          "Download CSV opens in Excel for charts or a report.",
        ],
      },
      {
        heading: "Look for",
        items: [
          "Yellow and all-red times that don't match the timing sheet.",
          "Cycle lengths that don't match the running pattern, or splits that swing on a coordinated phase: transition, preemption or a TSP adjustment.",
        ],
      },
    ],
  },

  terminationTable: {
    title: "Phase termination reasons",
    body: [
      "For phases 1 to 8, the share of greens that ended each way, and how many greens were counted. It answers one question: is each phase getting the time its traffic needs?",
    ],
    sections: [
      {
        heading: "The reasons",
        items: [
          "Gap out (event 4): vehicles stopped calling; the gap between them outlasted the passage time. The phase used only the green it needed.",
          "Max out (5): the green ran to its maximum with vehicles still calling. The usual end for a busy phase running free.",
          "Force off (6): the split ended on the coordination schedule with demand still there: coordination's max out.",
          "Skipped (14): the phase's turn in the ring came and it was passed over.",
        ],
      },
      {
        heading: "Look for",
        items: [
          "Mostly max outs or force offs in the busy hours: demand is outgrowing the time. Check queues, the max green or the split.",
          "Mostly gap outs on a phase while others max out: time could move from it to them.",
          "Max outs late at night, with little traffic: a detector stuck on, or a recall.",
          "Coordinated phases often show as force off or max out by design: judge them against the pattern.",
        ],
      },
    ],
  },

  pedestrian: {
    title: "Pedestrian investigator",
    body: [
      "Pedestrian service on each phase, from the walk and call events: 21 (Begin walk), 22 (Begin clearance, the flashing don't walk), 23 (Begin solid don't walk) and 45 (Pedestrian call registered). Then a heatmap of when the walks happened.",
    ],
    sections: [
      {
        heading: "Walk phase summary",
        items: [
          "Ped phase uses: walks served. Ped calls / hr: pushbutton calls per hour of log. A phase on pedestrian recall walks without logging calls.",
          "Full-service cycles: walk cycles in which every phase with a pedestrian call was served once, with no repeats, and the share of calls served in them.",
          "Avg walk time and avg walk change interval: the walk and flashing don't walk actually run, from the controller's timestamps (to 0.1 s).",
          "Avg call-to-walk delay: how long a pedestrian waited from pressing the button to the walk.",
          "Risk score: (avg change interval + avg call-to-walk delay) × ped calls per hour. A relative index for ranking crossings, not a measured risk.",
          "Estimated crossing distance: the average change interval × 3.5 ft/s; estimated lanes at 12 ft each. Only as good as the clearance timing it comes from.",
          "Click a heading to sort; type in a filter box to narrow.",
        ],
      },
      {
        heading: "Heatmap",
        items: [
          "Rows are phases and columns are stretches of time across the file. The darker the cell, the more walks started in it; hover a cell for its count.",
        ],
      },
      {
        heading: "Look for",
        items: [
          "Long call-to-walk delays: pedestrians may give up and cross against the signal.",
          "A change interval shorter than the crossing needs: check it with the Pedestrian Crossing Time Calculator.",
          "A phase with no calls where you expect them: check its pushbutton.",
        ],
      },
    ],
  },

  explainer: {
    title: "High resolution explainer",
    body: [
      "The whole log, decoded: every event with the name of its code. What the parameter means depends on the event: a phase for phase and pedestrian events, a detector channel for detector events, the preempt input for preemption, the TSP request for TSP, the pattern for coordination.",
    ],
    sections: [
      {
        heading: "Using it",
        items: [
          "Each filter box narrows its column to rows containing what you type: 82 in Event Code, 6 in Parameter, or gap in Description.",
          "The full screen button gives the table the whole window; Esc brings it back.",
        ],
      },
      {
        heading: "Codes you'll see most",
        items: [
          "Phases: 1 Begin green, 8 Begin yellow, 10 Begin red clearance; 4, 5, 6 Gap out, Max out, Force off.",
          "Detectors: 82 On, 81 Off. Pedestrians: 21 Begin walk, 22 Begin clearance, 45 Call registered.",
          "Others: 131 Coord pattern change, 102 Preempt call on, 112 TSP check in.",
        ],
      },
    ],
  },
};

/** The TSP Dashboard (/tsp-dashboard). */
export const TSP_DASHBOARD_HELP = {
  overview: {
    title: "TSP Dashboard",
    body: [
      "Transit signal priority from the controller's high-resolution event log. A bus or train checks in as it approaches; the controller may adjust the cycle to serve it, with an early green or a green extension; and it checks out once through. This dashboard pulls out those events, counts them by TSP channel, plots them against time, and measures how long each request and each priority service lasted.",
    ],
    sections: [
      {
        heading: "The TSP events",
        items: [
          "112 TSP check in: a priority request received.",
          "113 Adjustment to early green, 114 Adjustment to extend green: the controller adjusting the cycle to serve it.",
          "115 TSP check out: the request withdrawn.",
          "117 TSP early force off: a phase cut short for priority.",
          "118 TSP service start, 119 TSP service end: priority service begins and ends.",
        ],
      },
      {
        heading: "Channels",
        items: [
          "The channel is each event's parameter: the TSP request number set up in the controller, usually one per approach or route.",
          "The file is read in your browser; nothing is uploaded.",
        ],
      },
    ],
  },

  frequency: {
    title: "TSP channels and event frequency",
    body: [
      "How many TSP events each channel logged: all of them, then check ins, check outs, service starts (TSP on) and service ends (TSP off).",
    ],
    sections: [
      {
        heading: "Look for",
        items: [
          "Check ins and check outs should be about equal. More check ins than check outs means requests left open: a missed check out, or a detector or emitter problem.",
          "Fewer service starts than check ins is normal: a vehicle may arrive in its green, or during a lockout after recent priority. A channel that never gets service may be disabled or misconfigured.",
          "A channel you expect that is missing from the table logged nothing at all.",
        ],
      },
    ],
  },

  enumeration: {
    title: "TSP enumeration time series",
    body: [
      "Each TSP event as a dot: time runs across, the kind of event up the side, and the color is the channel.",
    ],
    sections: [
      {
        heading: "Reading it",
        items: [
          "Follow one request from left to right: check in, an early green or extend green adjustment, service start, then check out and service end.",
          "Click a channel in the legend to hide or show it. Hover a dot for its time, channel and event.",
        ],
      },
      {
        heading: "Look for",
        items: [
          "Check ins with nothing after them: requests that were not served.",
          "Bursts of requests on one channel: bunched vehicles, or one vehicle calling again and again.",
          "Early force offs (117) piling up: priority taking time from the other phases.",
        ],
      },
    ],
  },

  phaseState: {
    title: "TSP events by channel, with the phase state",
    body: [
      "The same events, each channel on its own row. Hover a dot to see what the phase was showing at that moment: green, yellow, red or inactive.",
    ],
    sections: [
      {
        heading: "Which phase",
        items: [
          "The state is that of the phase numbered the same as the channel: channel 2, phase 2. That fits controllers set up that way; where a request serves a differently numbered phase, read the state with care.",
          "Unknown means the file has no event for that phase before this one.",
        ],
      },
      {
        heading: "Look for",
        items: [
          "Check ins in red followed by an early green: the controller cutting the wait.",
          "Check ins late in green followed by an extend green: the controller holding the green for the vehicle.",
        ],
      },
    ],
  },

  pairs: {
    title: "Check in / check out durations",
    body: [
      "Each request as a line on its channel's row, from its check in to its check out: how long the vehicle was checked in, roughly from its approach detection to clearing the intersection.",
    ],
    sections: [
      {
        heading: "How pairs are matched",
        items: [
          "On each channel, every check out closes the earliest check in still open.",
          "A check out with no check in before it is drawn from the start of the file, and a check in never checked out runs to the end. Hover shows those as extrapolated: they lasted at least that long.",
        ],
      },
      {
        heading: "Look for",
        items: [
          "Durations far longer than the trip from the check-in point: a missed check out, or a vehicle held in a queue.",
          "Very short ones: false or duplicate calls.",
        ],
      },
    ],
  },

  metrics: {
    title: "Channel timing metrics",
    body: [
      "For each channel, how long requests lasted (check in → check out, 112 → 115) and how long priority was served (TSP on → TSP off, 118 → 119): the count, the average and the standard deviation, in seconds.",
    ],
    sections: [
      {
        heading: "Reading it",
        items: [
          "A steady check-in time (a small standard deviation) points to consistent detection; a wide one to queues or missed check outs.",
          "Service time against check-in time shows how much of each request the controller actually served.",
          "Pairs cut off by the start or end of the file count at their partial length, which pulls the average down.",
        ],
      },
    ],
  },

  detail: {
    title: "Detailed TSP event pairs",
    body: [
      "Every pair behind the metrics: the channel, which pair it is, the start and end events with their times, and the duration in seconds.",
    ],
    sections: [
      {
        heading: "Marks",
        items: [
          "(missing) on an event, and (+) on its time: that end of the pair was outside the file, so the file's first or last time stands in for it.",
          "A duration ending in +: it lasted at least that long.",
        ],
      },
    ],
  },
};

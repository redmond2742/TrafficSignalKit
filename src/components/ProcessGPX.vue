<template>
  <v-container class="grey lighten-5">
    <div class="left-justify-text">
      <v-expansion-panels v-model="gpxPanel" multiple>
        <v-expansion-panel
          title="Signal Locations as CSV: Name,Latitude,Longitude"
          value="about"
        >
          <v-expansion-panel-text>
            <div class="grow-wrap">
              <InputBox
                v-model="signalLocations"
                :defaultText="signalInfoTextboxDefaultText"
              />
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </div>
  </v-container>

  <div class="grow-wrap">
    <InputBox
      v-model="inputData"
      :defaultText="gpxTextboxDefaultText"
      :sample="sampleGpxPass"
      :sample-note="sampleNote"
      @sample="useSample"
    />
  </div>
  <div class="gpx-actions">
    <v-btn color="primary" @click="btnProcessGPX">Plot</v-btn>
    <v-switch
      v-model="switchValue"
      color="primary"
      label="Show speeds as color"
      density="compact"
      hide-details
      inset
    ></v-switch>
  </div>

  <!--
    Before a trip is plotted: what will appear here, rather than seven boxes
    with labels and nothing in them.
  -->
  <v-card v-if="!gpxSummary" variant="outlined" class="trip-empty">
    <v-icon icon="mdi-map-marker-distance" size="32" aria-hidden="true"></v-icon>
    <p class="trip-empty__title">No trip plotted yet</p>
    <p class="trip-empty__text">
      Paste or upload a GPX file and press Plot, or try the sample data. The
      trip's travel time, distance, speed and stops will show here, above its
      time-space diagram.
    </p>
  </v-card>

  <!-- After: the trip in six tiles, in one row on a desktop, two on a phone. -->
  <v-card v-else variant="outlined" class="trip-summary">
    <div class="trip-summary__head">
      <h2 class="trip-summary__title">Trip summary</h2>
      <p v-if="tripStart" class="trip-summary__start">Started {{ tripStart }}</p>
    </div>
    <dl class="trip-tiles">
      <div v-for="tile in tripTiles" :key="tile.key" class="trip-tile">
        <dt class="trip-tile__label">{{ tile.label }}</dt>
        <dd class="trip-tile__reading">
          <span class="trip-tile__value">{{ tile.value }}</span>
          <!-- the space comes from the expression: the compiler drops one in the markup -->
          <span v-if="tile.unit" class="trip-tile__unit">{{ " " + tile.unit }}</span>
        </dd>
      </div>
    </dl>
    <p class="trip-summary__note">A stop is {{ stopRule }}.</p>
  </v-card>

  <!--
    In the page from the start, since the chart draws on it, and collapsed
    rather than hidden until there is a trip: drawn inside display:none, the
    chart measured 0 by 0 and never recovered its size.
  -->
  <div class="trip-chart" :class="{ 'trip-chart--waiting': !gpxSummary }">
    <div class="trip-chart__bar">
      <v-btn variant="tonal" size="small" @click="resetZoom">Reset zoom</v-btn>
    </div>
    <canvas ref="scatterPlotCanvas"></canvas>
  </div>
</template>

<script>
import InputBox from "./foundational/InputBox.vue";
import processTimeSpace from "../mixins/processTimeSpace";
import { tripSummaryTiles, formatTripStart, STOP_RULE } from "../utils/tripSummary.js";
import { sampleGpxPass, SAMPLE_GPX_PASS_NOTE, sampleSignalLocations } from "../utils/sampleData.js";

export default {
  mixins: [processTimeSpace],
  components: { InputBox },
  props: {},
  data() {
    return {
      sampleNote: SAMPLE_GPX_PASS_NOTE,
      gpxTextboxDefaultText: "Paste in GPX file in XML format",
      signalInfoTextboxDefaultText:
        "For each signal location, Paste in CSV of: Name, Latitude, Longitude",
      gpxPanel: ["signal locations"],
      inputData: "",
      signalLocations: "",
      stopRule: STOP_RULE,
    };
  },
  computed: {
    tripTiles() {
      return tripSummaryTiles(this.gpxSummary);
    },
    tripStart() {
      return this.gpxSummary ? formatTripStart(this.gpxSummary.start) : "";
    },
  },
  mounted() {},
  methods: {
    // one pass: a time-space diagram plots distance travelled
    sampleGpxPass,
    /** The bus run, and the three signals it passes, as Name,Latitude,Longitude. */
    useSample() {
      this.signalLocations = sampleSignalLocations();
      this.$nextTick(this.btnProcessGPX);
    },
    btnProcessGPX() {
      this.ProcessGPX(this.inputData, this.signalLocations);
    },
    createSignal(signalName, signalData) {
      return {
        label: signalName,
        data: signalData,
        backgroundColor: "rgba(200, 200, 200, 0.2)",
        borderColor: "rgba(150, 150, 150, 1)",
        borderWidth: 1,
        showLine: true,
        fill: false,
      };
    },
    parseCSVToSignalObj(csvString) {
      // Split the CSV string into individual lines
      const lines = csvString.trim().split("\n");

      // Initialize an empty array to store the parsed objects
      const objects = [];

      // Iterate over each line and parse its fields
      lines.forEach((line) => {
        // Split the line into fields (name, latitude, longitude)
        const fields = line.trim().split(",");

        // Extract name, latitude, and longitude from the fields
        const name = fields[0].trim();
        const latitude = parseFloat(fields[1].trim());
        const longitude = parseFloat(fields[2].trim());

        // Construct an object with name, latitude, and longitude
        const object = {
          name: name,
          latitude: latitude,
          longitude: longitude,
          latlon: [latitude, longitude],
          distances: [[], []],
          cDistance: [],
        };

        // Push the object to the array of parsed objects
        objects.push(object);
      });

      // Return the array of parsed objects
      return objects;
    },
  },
};
</script>

<style scoped>
textarea {
  height: 400px;
}
signaltextarea {
  height: 200px;
}
.gpx-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 24px;
  margin: 16px 0;
}
.gpx-actions .v-switch {
  flex: none;
}

.trip-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 28px 20px;
  border-style: dashed;
  color: rgba(var(--v-theme-on-surface), 0.7);
}
.trip-empty .trip-empty__title {
  margin: 4px 0 0;
  font-weight: 600;
  text-align: center;
  color: rgba(var(--v-theme-on-surface), 0.87);
}
.trip-empty .trip-empty__text {
  max-width: 520px;
  margin: 0;
  text-align: center;
}

.trip-summary {
  padding: 16px;
  text-align: left;
}
.trip-summary__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 16px;
  margin-bottom: 12px;
}
.trip-summary__title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
}
.trip-summary .trip-summary__start,
.trip-summary .trip-summary__note {
  margin: 0;
  font-size: 0.85rem;
  color: rgba(var(--v-theme-on-surface), 0.7);
}
.trip-summary .trip-summary__note {
  margin-top: 10px;
}

/* two across on a phone, three on a tablet, all six in a row on a desktop */
.trip-tiles {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
}
@media (min-width: 600px) {
  .trip-tiles {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (min-width: 1100px) {
  .trip-tiles {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}
.trip-tile {
  padding: 10px 14px;
  border-radius: 8px;
  background: rgba(var(--v-theme-primary), 0.07);
}
.trip-tile__label {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgba(var(--v-theme-on-surface), 0.65);
}
.trip-tile__reading {
  margin: 2px 0 0;
  overflow-wrap: anywhere;
}
.trip-tile__value {
  font-size: 1.45rem;
  font-weight: 700;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
}
.trip-tile__unit {
  font-size: 0.9rem;
  color: rgba(var(--v-theme-on-surface), 0.7);
}

.trip-chart {
  margin-top: 16px;
}
/* full width, so the chart sizes itself properly, but no height and unseen */
.trip-chart--waiting {
  height: 0;
  margin: 0;
  overflow: hidden;
  visibility: hidden;
}
.trip-chart__bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 4px;
}
</style>

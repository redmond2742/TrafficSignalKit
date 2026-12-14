<template>
  <div class="ped-tool">
    &nbsp;
    <h1 class="h1-center-text">Pedestrian Crossing Time Calculator</h1>

    <div class="left-justify-text">
      <v-expansion-panels v-model="panel" multiple>
        <v-expansion-panel title="About" value="about">
          <v-expansion-panel-text>
            <p>
              Enter the crosswalk's length and get <b>WALK</b> and <b>flashing
              DON'T WALK</b> for a signalized crosswalk, or the <b>flash time</b>
              for a rectangular rapid-flashing beacon (RRFB), to the MUTCD. It
              checks the timing against every rule that applies, and shows where a
              pedestrian is when the yellow comes, when the red clearance starts,
              and when conflicting traffic is released.
            </p>
            <p class="mt-2">
              <b>Signal times</b> holds WALK, flashing DON'T WALK, the yellow and the
              red clearance. WALK and flashing DON'T WALK are worked out until you
              set your own, such as the times running in the field, and every
              rule is checked against the times shown.
            </p>
            <p class="mt-2">
              The <i>Advanced settings</i> hold the rest: other walking speeds and
              the extended pushbutton press, whether the clearance time may run into
              the yellow and red, a leading pedestrian interval, and the crosswalk
              lane by lane.
            </p>
            <p class="mt-2">
              To weigh options, <b>save</b> what the side panel shows as a scenario:
              A, B, C and on. Load one to change it, then save it again or save it
              as a new scenario. Their times line up side by side, each against
              the one you make the base. Counting a 4&nbsp;s yellow toward the
              clearance, for one, takes 4&nbsp;s off flashing DON'T WALK and off
              the pedestrian split.
            </p>
          </v-expansion-panel-text>
        </v-expansion-panel>

        <v-expansion-panel title="The MUTCD Rules" value="rules">
          <v-expansion-panel-text>
            <p>
              From the 2023 MUTCD (11th Edition), Section 4I.06 unless another is
              named. Paragraph numbers are that section's.
            </p>
            <ul class="steps mt-2">
              <li>
                <b>Clearance time</b> (Guidance ¶07): a pedestrian who leaves the
                curb as WALK ends reaches the far side of the traveled way, or a
                median wide enough to wait on, at <b>3.5&nbsp;ft/s</b>.
              </li>
              <li class="mt-1">
                <b>Slower</b> (Guidance ¶10): consider a slower speed where slower
                walkers or wheelchair users routinely cross. California asks for
                2.8&nbsp;ft/s where older or disabled pedestrians do (CA&nbsp;¶10a).
              </li>
              <li class="mt-1">
                <b>Faster</b> (Option ¶08): up to <b>4&nbsp;ft/s</b>, but only where
                an extended pushbutton press lets slower pedestrians ask for more
                time. That press needs the <b>R10-32P</b> plaque beside the
                pushbutton (Standard 4I.05&nbsp;¶18). The extra time may go on the
                WALK or on flashing DON'T WALK (¶09).
              </li>
              <li class="mt-1">
                <b>Into the yellow and red</b> (Standard ¶04): flashing DON'T WALK
                plus the steady DON'T WALK buffer after it must add up to at least
                the clearance time. The buffer must show for at least
                <b>2&nbsp;s</b> before conflicting traffic is released, and start no
                later than the red clearance. So the clearance time may run into
                the yellow and the red clearance, and no further.
              </li>
              <li class="mt-1">
                <b>WALK</b> (Guidance ¶11, Option ¶12): at least <b>7&nbsp;s</b>, or
                as short as <b>4&nbsp;s</b> where pedestrian volumes and
                characteristics don't need 7.
              </li>
              <li class="mt-1">
                <b>The 3&nbsp;ft/s check</b> (Guidance ¶14): WALK plus clearance
                lets a pedestrian who leaves the pushbutton (or a point 6&nbsp;ft
                behind the curb) as WALK starts reach the far side at
                <b>3&nbsp;ft/s</b>. Any shortfall goes on the WALK.
              </li>
              <li class="mt-1">
                <b>Leading pedestrian interval</b> (Guidance ¶22, ¶24): at least
                <b>3&nbsp;s</b>, long enough to cross at least one lane of traffic
                before turning traffic moves, with WALK at least the LPI plus
                7&nbsp;s.
              </li>
              <li class="mt-1">
                <b>Countdown</b> (Standard 4I.04&nbsp;¶01): required wherever
                flashing DON'T WALK runs over 7&nbsp;s.
              </li>
              <li class="mt-1">
                <b>RRFB</b> (4L.03): flashes for a set time after each push, based
                on the clearance-time procedure above (Guidance ¶03), and may add
                time for a pedestrian to see that drivers are yielding (Support
                ¶04). Every push starts the full time again (Standard ¶05).
              </li>
            </ul>
          </v-expansion-panel-text>
        </v-expansion-panel>

        <v-expansion-panel title="What It Does Not Do" value="limits">
          <v-expansion-panel-text>
            <p>
              It takes the parallel phase to go yellow the moment flashing DON'T
              WALK ends. That is the worst case for a late starter; a longer green
              only adds steady DON'T WALK time ahead of the yellow. It does not
              model flashing DON'T WALK carried through the yellow (an option
              under ¶05).
            </p>
            <p class="mt-2">
              Given just a length, it draws the crossing as lanes about 12&nbsp;ft
              wide, and checks an LPI against the first of them; build it lane by
              lane for the real first lane of traffic. It times the whole
              crossing. For a two-stage crossing, enter just the lanes up to the
              median. Timing only to a median needs
              median-mounted pedestrian signals and pushbuttons, and signing such
              as the R10-3d (Standard ¶16).
            </p>
            <p class="mt-2">
              It follows the national MUTCD, plus California's 2.8&nbsp;ft/s
              guidance. Your state's supplement and your agency's policy may ask
              for more. It is a calculator, not engineering judgment.
            </p>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </div>

    <br />

    <div class="ped-layout">
      <!-- The simple calculator: what controls the crossing, and its length -->
      <div class="ped-area-setup">
        <v-card class="setup-card" variant="outlined">
          <div class="setup-card__head">
            <h2 class="setup-card__title">The crossing</h2>
          </div>
          <v-btn-toggle v-model="kind" mandatory color="primary" variant="outlined" divided density="comfortable" class="kind-toggle">
            <v-btn value="signal">Pedestrian signal</v-btn>
            <v-btn value="rrfb">RRFB</v-btn>
          </v-btn-toggle>
          <p class="setup-card__hint">
            {{ isSignal
              ? "WALK and flashing DON'T WALK heads, timed with the parallel traffic phase."
              : "Rectangular rapid-flashing beacons: they flash for a set time after each push." }}
          </p>
          <SliderField
            v-if="!useLanes"
            v-model="distance"
            class="mt-4"
            label="Crosswalk length, curb to curb"
            :min="10"
            :max="150"
            :step="1"
            unit="ft"
            :hint="`Timed at ${fmtSpeed(speedValue)}. The walking speed, an LPI and the lanes are in the advanced settings.`"
          />
          <div v-else class="lane-distance mt-4">
            <div>
              <span class="lane-distance__label">Crosswalk length</span>
              <span class="lane-distance__value">{{ fmtFt(crossing.timedDistance) }}</span>
            </div>
            <p class="setup-card__hint">
              From the lanes in the advanced settings.
              <v-btn size="x-small" variant="text" color="primary" class="px-1" @click="setUseLanes(false)">Enter a length instead</v-btn>
            </p>
          </div>
        </v-card>

        <!-- The times a scenario saves: WALK and FDW worked out until set -->
        <v-card v-if="isSignal" class="setup-card times-card" variant="outlined">
          <div class="setup-card__head times-head">
            <h2 class="setup-card__title">Signal times</h2>
            <span v-if="timing.ok" class="times-split">Split <b>{{ fmtNum(timing.times.release) }} s</b></span>
          </div>
          <p class="setup-card__hint">
            WALK and flashing DON'T WALK are worked out to the MUTCD until you set
            your own, such as what is running in the field. Scenarios save the
            times shown here.
          </p>
          <div v-for="f in timeFields" :key="f.id" class="time-field" :class="{ 'time-field--set': f.set }">
            <SliderField
              :model-value="f.value"
              :label="f.label"
              :min="1"
              :max="f.max"
              :step="1"
              unit="s"
              @update:model-value="setTime(f.key, $event)"
            />
            <p class="time-field__note">
              <span class="time-field__tag">{{ f.set ? "Set" : "Worked out" }}</span>
              <template v-if="f.set && f.worked !== null">
                Worked out, it would be {{ f.worked }}&nbsp;s.
                <v-btn size="x-small" variant="text" color="primary" class="px-1" @click="setTime(f.key, null)">Use {{ f.worked }} s</v-btn>
              </template>
              <template v-else-if="f.set">
                <v-btn size="x-small" variant="text" color="primary" class="px-1" @click="setTime(f.key, null)">Work it out</v-btn>
              </template>
              <template v-else>{{ f.note }}</template>
            </p>
          </div>
          <SliderField
            v-model="yellow"
            class="mt-3"
            label="Yellow change interval (parallel phase)"
            :min="3"
            :max="6"
            :step="0.1"
            unit="s"
          />
          <SliderField
            v-model="redClearance"
            class="mt-2"
            label="Red clearance"
            :min="0"
            :max="6"
            :step="0.1"
            unit="s"
          />
          <p class="setup-card__hint mt-2">
            WALK + flashing DON'T WALK + yellow + red is the pedestrian split, from
            the start of WALK to conflicting traffic's green. WALK includes any LPI.
          </p>
        </v-card>
      </div>

      <!-- Results and the drawing -->
      <div ref="output" class="ped-area-output" :style="{ top: `${stickyTop}px` }">
        <v-card class="setup-card" variant="outlined">
          <template v-if="isSignal">
            <div class="result-row">
              <div class="result-tile result-tile--walk" :class="{ 'result-tile--off': !timing.ok }">
                <div class="result-tile__head">
                  <svg class="result-glyph" viewBox="0 0 24 24" aria-hidden="true"><path :d="paths.walk" /></svg>
                  <span class="metric-label">WALK</span>
                </div>
                <div class="result-value">{{ timing.ok ? timing.walk : "—" }}<span class="result-unit">s</span></div>
                <div class="muted">{{ walkNote }}</div>
                <div v-if="tileDelta.walk" class="tile-delta">{{ tileDelta.walk }}</div>
              </div>
              <div class="result-tile result-tile--fdw" :class="{ 'result-tile--off': !timing.ok }">
                <div class="result-tile__head">
                  <svg class="result-glyph" viewBox="0 0 24 24" aria-hidden="true"><path :d="paths.hand" /></svg>
                  <span class="metric-label">Flashing DON'T WALK</span>
                </div>
                <div class="result-value">{{ timing.ok ? timing.fdw : "—" }}<span class="result-unit">s</span></div>
                <div class="muted">{{ fdwNote }}</div>
                <div v-if="tileDelta.fdw" class="tile-delta">{{ tileDelta.fdw }}</div>
              </div>
            </div>
          </template>
          <div v-else class="result-row">
            <div class="result-tile result-tile--rrfb" :class="{ 'result-tile--off': !rrfb.ok }">
              <div class="result-tile__head">
                <span class="rrfb-glyph" aria-hidden="true"><i></i><i></i></span>
                <span class="metric-label">RRFB flash time</span>
              </div>
              <div class="result-value">{{ rrfb.ok ? rrfb.duration : "—" }}<span class="result-unit">s</span></div>
              <div class="muted">{{ rrfb.ok ? `${fmtS(rrfb.exact)}, rounded up` : "Check the inputs" }}</div>
              <div v-if="tileDelta.flash" class="tile-delta">{{ tileDelta.flash }}</div>
            </div>
          </div>

          <v-alert
            v-for="message in current.errors"
            :key="message"
            type="error"
            variant="tonal"
            density="compact"
            class="mt-3"
          >{{ message }}</v-alert>

          <template v-if="current.ok">
            <div class="verdict" :class="`verdict--${verdict.tone}`" role="status">
              <span class="verdict__dot" aria-hidden="true"></span>
              <div>
                <div class="verdict__title">{{ verdict.title }}</div>
                <div class="verdict__text">{{ verdict.text }}</div>
                <div v-if="verdict.more" class="verdict__text verdict__text--more">{{ verdict.more }}</div>
              </div>
            </div>

            <div class="figure-row">
              <div v-for="fig in figures" :key="fig.label" class="figure">
                <div class="figure-value">{{ fig.value }}</div>
                <div class="figure-label">{{ fig.label }}</div>
              </div>
            </div>

            <ul class="checks">
              <li v-for="item in current.checks" :key="item.id" class="check" :class="`check--${item.status}`">
                <span class="check__badge" :aria-label="statusWords[item.status]">{{ statusMarks[item.status] }}</span>
                <span class="check__text">{{ item.text }}</span>
                <span class="check__ref">{{ item.ref }}</span>
              </li>
            </ul>

            <div class="mt-1">
              <v-btn variant="text" size="small" class="px-1" @click="showMath = !showMath">
                {{ showMath ? "Hide the math" : "Show the math" }}
              </v-btn>
              <table v-if="showMath" class="math-table">
                <tbody>
                  <tr v-for="step in current.steps" :key="step.label">
                    <th>{{ step.label }}</th>
                    <td>{{ step.text }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>
        </v-card>

        <!-- Scenarios: set as many as needed, and compare their pedestrian times -->
        <v-card class="setup-card" variant="outlined">
          <div class="compare-head">
            <svg class="compare-lock" viewBox="0 0 24 24" aria-hidden="true"><path :d="paths.scenarios" /></svg>
            <h2 class="setup-card__title">Scenarios</h2>
          </div>
          <p v-if="!scenarios.length" class="setup-card__hint">
            Save what the side panel shows, its signal times and every setting, as
            scenario A. Change anything (count the yellow, shorten the WALK, slow
            the walker) and save that as B, and so on. Their times line up side by
            side, each against a base.
          </p>

          <ul v-if="scenarios.length" class="scenario-list">
            <li
              v-for="sc in scenarios"
              :key="sc.letter"
              class="scenario"
              :class="{ 'scenario--current': sc.letter === activeLetter, 'scenario--other': scenarioInfo[sc.letter].otherKind && sc.letter !== activeLetter }"
            >
              <span
                class="scenario__letter"
                :class="{ 'scenario__letter--base': sc.letter === baseColumnLetter }"
                aria-hidden="true"
              >{{ sc.letter }}</span>
              <div class="scenario__main">
                <input
                  v-model="sc.name"
                  class="scenario__name"
                  type="text"
                  maxlength="40"
                  :placeholder="`Scenario ${sc.letter}: name it`"
                  :aria-label="`Name for scenario ${sc.letter}`"
                />
                <div class="scenario__desc">
                  <span v-if="sc.letter === activeLetter" class="scenario__state" :class="{ 'scenario__state--dirty': dirty }">{{ dirty ? "Unsaved changes" : "In the side panel" }}</span>
                  {{ scenarioInfo[sc.letter].desc }}
                </div>
              </div>
              <div class="scenario__actions">
                <v-chip
                  v-if="!scenarioInfo[sc.letter].otherKind"
                  size="x-small"
                  :variant="sc.letter === baseColumnLetter ? 'flat' : 'outlined'"
                  :color="sc.letter === baseColumnLetter ? 'primary' : undefined"
                  :aria-pressed="sc.letter === baseColumnLetter ? 'true' : 'false'"
                  @click="baseLetter = sc.letter"
                >{{ sc.letter === baseColumnLetter ? "Base" : "Make base" }}</v-chip>
                <v-btn
                  size="x-small"
                  variant="text"
                  :disabled="sc.letter === activeLetter && !dirty"
                  :aria-label="sc.letter === activeLetter ? `Reload scenario ${sc.letter} as saved` : `Load scenario ${sc.letter} into the side panel`"
                  @click="sc.letter === activeLetter ? discardChanges() : loadScenario(sc.letter)"
                >{{ sc.letter !== activeLetter ? "Load" : dirty ? "Reload" : "Loaded" }}</v-btn>
                <v-btn
                  icon="mdi-close"
                  size="x-small"
                  variant="text"
                  :aria-label="`Remove scenario ${sc.letter}`"
                  @click="removeScenario(sc.letter)"
                ></v-btn>
              </div>
            </li>
          </ul>

          <div v-if="dropped" class="scenario-dropped" role="status">
            <span>Unsaved changes to {{ dropped.letter }} were set aside to load {{ dropped.into }}.</span>
            <v-btn size="x-small" variant="tonal" color="primary" @click="undoLoad">Bring them back</v-btn>
          </div>

          <ul v-if="unsavedChanges.length" class="unsaved-list" :aria-label="`Unsaved changes to ${activeLetter}`">
            <li v-for="change in unsavedChanges" :key="change.label">
              <span class="unsaved-list__label">{{ change.label }}</span>
              {{ change.before }} <span aria-hidden="true">→</span><span class="d-sr-only">to</span> <b>{{ change.after }}</b>
            </li>
          </ul>

          <div class="scenario-set">
            <v-btn v-if="activeScenario" color="primary" variant="flat" size="small" :disabled="!canSave" @click="saveScenario">
              Save {{ activeLetter }}
            </v-btn>
            <v-btn
              color="primary"
              :variant="activeScenario ? 'tonal' : 'flat'"
              size="small"
              :disabled="!canSaveNew"
              @click="saveAsNew"
            >{{ scenarios.length ? `Save as new scenario ${nextLetter}` : "Save as scenario A" }}</v-btn>
            <v-btn v-if="dirty" size="small" variant="text" @click="discardChanges">Discard changes</v-btn>
          </div>
          <p v-if="saveHint" class="setup-card__hint mt-1">{{ saveHint }}</p>

          <template v-if="comparison">
            <div class="scenario-scroll">
              <table class="compare-table scenario-table">
                <thead>
                  <tr>
                    <th scope="col"><span class="d-sr-only">Figure</span></th>
                    <th v-for="col in columns" :key="col.key" scope="col" :class="{ 'is-base': col.isBase }">
                      <span class="col-letter">{{ col.letter }}</span>
                      <span v-if="col.name" class="col-name">{{ col.name }}</span>
                      <span v-if="col.isBase" class="col-tag">base</span>
                      <span v-else-if="col.isNow" class="col-tag">not saved</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="r in comparison.rows" :key="r.id" :class="{ 'compare-table__total': r.total }">
                    <th scope="row">{{ r.label }}</th>
                    <td v-for="(v, i) in r.values" :key="i" :class="{ 'is-base': i === comparison.base }">
                      <span class="cell-value">
                        <span v-if="r.set && r.set[i]" class="cell-set" title="Set, not worked out">set</span>{{ fmtValue(v, r.unit) }}
                      </span>
                      <span v-if="r.deltas[i]" class="cell-delta">{{ fmtDelta(r.deltas[i], r.unit) }}</span>
                    </td>
                  </tr>
                </tbody>
                <tbody class="compare-table__more">
                  <tr v-for="r in comparison.more" :key="r.id">
                    <th scope="row">{{ r.label }}</th>
                    <td v-for="(v, i) in r.values" :key="i" :class="{ 'is-base': i === comparison.base }">
                      <span class="cell-value" :class="{ 'compare-table__late': r.signed && v < 0 }">{{ fmtValue(v, r.unit) }}</span>
                      <span v-if="r.deltas[i]" class="cell-delta">{{ fmtDelta(r.deltas[i], r.unit) }}</span>
                    </td>
                  </tr>
                  <tr v-if="comparison.landing">
                    <th scope="row">Late starter gets across</th>
                    <td v-for="(where, i) in comparison.landing" :key="i" :class="{ 'is-base': i === comparison.base }">
                      <span class="landing-tag" :class="`landing-tag--${where}`">{{ landingShort[where] }}</span>
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">MUTCD checks not met</th>
                    <td v-for="(iss, i) in comparison.issues" :key="i" :class="{ 'is-base': i === comparison.base }">
                      {{ issueText(iss) }}
                    </td>
                  </tr>
                </tbody>
                <tbody v-if="differing.length" class="compare-table__settings">
                  <tr>
                    <th :colspan="columns.length + 1" class="table-section">Settings that differ</th>
                  </tr>
                  <tr v-for="d in differing" :key="d.id">
                    <th scope="row">{{ d.label }}</th>
                    <td v-for="(v, i) in d.values" :key="i" :class="{ 'is-base': i === comparison.base }">{{ v }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <svg
              v-if="scenarioLine"
              class="compare-bars"
              xmlns="http://www.w3.org/2000/svg"
              :viewBox="`0 0 ${scenarioLine.width} ${scenarioLine.height}`"
              :width="scenarioLine.width"
              :height="scenarioLine.height"
              role="img"
              :aria-label="scenarioLine.label"
            >
              <g v-for="row in scenarioLine.rows" :key="row.id" font-family="Helvetica, Arial, sans-serif">
                <text x="2" :y="row.y + 14" font-size="10.5" :font-weight="row.isBase ? 700 : 400" fill="#334155">{{ row.label }}</text>
                <g v-for="(span, i) in row.spans" :key="i">
                  <rect
                    :x="span.x0"
                    :y="row.y"
                    :width="Math.max(0, span.x1 - span.x0)"
                    :height="T.row"
                    :fill="spanStyle[span.kind].fill"
                  />
                  <text
                    v-if="span.showText"
                    :x="(span.x0 + span.x1) / 2"
                    :y="row.y + 14"
                    font-size="10"
                    font-weight="600"
                    :fill="spanStyle[span.kind].text"
                    text-anchor="middle"
                  >{{ span.text }}</text>
                </g>
                <text :x="scenarioLine.totalX" :y="row.y + 14" font-size="10.5" font-weight="700" fill="#0f172a">{{ row.total }}</text>
              </g>
              <line
                :x1="scenarioLine.baseX" :x2="scenarioLine.baseX" y1="2" :y2="scenarioLine.axisY"
                stroke="#0f172a" stroke-width="1.5" stroke-dasharray="4 3"
              />
              <line :x1="scenarioLine.left" :x2="scenarioLine.right" :y1="scenarioLine.axisY" :y2="scenarioLine.axisY" stroke="#94a3b8" stroke-width="1" />
              <g v-for="tick in scenarioLine.ticks" :key="`st-${tick.label}`" font-family="Helvetica, Arial, sans-serif">
                <line :x1="tick.x" :x2="tick.x" :y1="scenarioLine.axisY" :y2="scenarioLine.axisY + 3" stroke="#94a3b8" stroke-width="1" />
                <text :x="tick.x" :y="scenarioLine.axisY + 13" font-size="9.5" fill="#475569" text-anchor="middle">{{ tick.label }}</text>
              </g>
            </svg>
            <p class="setup-card__hint">
              {{ comparison.kind === "rrfb"
                ? "Bars: each scenario's flash time. The dashed line is the base's."
                : "Bars: each scenario's split, from the start of WALK to conflicting traffic's green. The dashed line is the base's." }}
            </p>

            <ul v-if="issueNotes.length" class="checks">
              <li v-for="item in issueNotes" :key="item.key" class="check" :class="`check--${item.status}`">
                <span class="check__badge" :aria-label="statusWords[item.status]">{{ statusMarks[item.status] }}</span>
                <span class="check__text"><b>{{ item.lead }}</b> {{ item.text }}</span>
                <span class="check__ref">{{ item.ref }}</span>
              </li>
            </ul>
          </template>
          <p v-else-if="scenarios.length" class="setup-card__hint mt-3">{{ compareHint }}</p>

          <div v-if="scenarios.length" class="compare-actions">
            <v-btn size="small" variant="text" @click="clearScenarios">Clear all scenarios</v-btn>
          </div>
        </v-card>

        <v-card class="setup-card" variant="outlined">
          <div class="state-row" aria-live="off">
            <span class="state-chip state-chip--time"><b>t</b> = {{ t.toFixed(1) }} s</span>
            <template v-if="isSignal && timing.ok">
              <span class="state-chip" :class="`state-chip--${pedState.kind}`">
                Ped: {{ pedState.text }}
              </span>
              <span class="state-chip" :class="`state-chip--${parallelState.kind}`">Parallel: {{ parallelState.text }}</span>
              <span class="state-chip" :class="`state-chip--${conflictState.kind}`">Conflicting: {{ conflictState.text }}</span>
            </template>
            <template v-else-if="!isSignal && rrfb.ok">
              <span class="state-chip" :class="t < rrfb.duration ? 'state-chip--flash' : 'state-chip--dark'">
                Beacons: {{ t < rrfb.duration ? `flashing, ${Math.ceil(rrfb.duration - t - 1e-9)} s left` : "dark" }}
              </span>
            </template>
          </div>

          <div ref="sceneWrap" class="scene-wrap">
            <svg
              v-if="scene"
              class="ped-scene"
              xmlns="http://www.w3.org/2000/svg"
              :viewBox="`0 0 ${scene.width} ${scene.height}`"
              :width="scene.width"
              :height="scene.height"
              role="img"
              :aria-label="sceneLabel"
            >
              <rect :width="scene.width" :height="scene.height" fill="#e9efe7" />
              <!-- Sidewalks -->
              <rect :x="S.pad" :y="S.roadTop - 6" :width="scene.nearCurb - S.pad" :height="S.roadBottom - S.roadTop + 12" fill="#d5d9de" />
              <rect :x="scene.farCurb" :y="S.roadTop - 6" :width="scene.width - S.pad - scene.farCurb" :height="S.roadBottom - S.roadTop + 12" fill="#d5d9de" />
              <!-- The lanes -->
              <rect
                v-for="lane in scene.lanes"
                :key="`lane-${lane.x0}`"
                :x="lane.px0"
                :y="S.roadTop"
                :width="lane.px1 - lane.px0"
                :height="S.roadBottom - S.roadTop"
                :fill="laneFill[lane.type]"
              />
              <g v-for="lane in scene.lanes" :key="`label-${lane.x0}`" font-family="Helvetica, Arial, sans-serif">
                <text
                  v-if="lane.name"
                  :x="(lane.px0 + lane.px1) / 2"
                  :y="S.labelY"
                  font-size="10"
                  fill="#334155"
                  text-anchor="middle"
                >{{ lane.name }}</text>
                <text
                  v-if="lane.widthText"
                  :x="(lane.px0 + lane.px1) / 2"
                  :y="S.roadTop + 14"
                  font-size="10"
                  :fill="lane.type === 'median' ? '#334155' : '#e2e8f0'"
                  text-anchor="middle"
                >{{ lane.widthText }}</text>
              </g>
              <!-- Lane lines, broken by the crosswalk -->
              <g v-for="ln in scene.lines" :key="`line-${ln.x}`">
                <line
                  :x1="ln.x" :x2="ln.x" :y1="S.roadTop" :y2="S.walkTop - 8"
                  stroke="#f8fafc" stroke-width="1.5" :stroke-dasharray="ln.dashed ? '7 6' : null"
                />
                <line
                  :x1="ln.x" :x2="ln.x" :y1="S.walkBottom + 8" :y2="S.roadBottom"
                  stroke="#f8fafc" stroke-width="1.5" :stroke-dasharray="ln.dashed ? '7 6' : null"
                />
              </g>
              <!-- The crosswalk -->
              <rect
                v-for="bar in scene.bars"
                :key="`bar-${bar.x}`"
                :x="bar.x"
                :y="S.walkTop"
                :width="bar.w"
                :height="S.walkBottom - S.walkTop"
                fill="#f1f5f9"
              />
              <!-- Where the clearance time is timed to, when not the far curb -->
              <g v-if="Math.abs(scene.timedEnd - scene.farCurb) > 0.5">
                <line :x1="scene.timedEnd" :x2="scene.timedEnd" :y1="S.walkTop - 6" :y2="S.walkBottom + 6" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="3 2" />
              </g>
              <!-- The pushbutton -->
              <g v-if="isSignal">
                <circle :cx="scene.pushbutton" :cy="S.walkTop - 6" r="4" fill="#475569" />
                <circle :cx="scene.pushbutton" :cy="S.walkTop - 6" r="1.6" fill="#facc15" />
              </g>

              <!-- Pedestrian signal heads, or the beacons -->
              <g v-for="head in heads" :key="head.key" :transform="`translate(${head.x - 11}, ${S.walkTop - 52})`">
                <template v-if="isSignal">
                  <rect width="22" height="22" rx="3" fill="#111827" />
                  <path
                    v-if="pedState.kind === 'walk' || pedState.kind === 'lpi'"
                    :d="paths.walk"
                    transform="translate(2, 2) scale(0.75)"
                    fill="#f8fafc"
                  />
                  <path
                    v-else-if="pedState.kind === 'dw' || pedState.lit"
                    :d="paths.hand"
                    transform="translate(2, 2) scale(0.75)"
                    fill="#f97316"
                  />
                  <template v-if="pedState.kind === 'fdw'">
                    <rect y="23" width="22" height="13" rx="2" fill="#111827" />
                    <text
                      x="11" y="33.5" font-size="10" font-weight="700" fill="#fb923c"
                      text-anchor="middle" font-family="Helvetica, Arial, sans-serif"
                    >{{ pedState.countdown }}</text>
                  </template>
                </template>
                <template v-else>
                  <!-- a crossing sign over the two beacons -->
                  <rect x="4" y="-2" width="14" height="14" transform="rotate(45 11 5)" fill="#facc15" stroke="#111827" stroke-width="1" />
                  <path :d="paths.walk" transform="translate(5.5, -0.5) scale(0.46)" fill="#111827" />
                  <rect x="-3" y="16" width="12" height="6" rx="1" :fill="beaconOn(0) ? '#fbbf24' : '#57534e'" />
                  <rect x="13" y="16" width="12" height="6" rx="1" :fill="beaconOn(1) ? '#fbbf24' : '#57534e'" />
                </template>
              </g>

              <!-- Where the late starter is as each interval starts: every
                   line first, then the labels, haloed so a line passing
                   behind one does not cut it -->
              <line
                v-for="mark in marks"
                :key="`mark-line-${mark.key}`"
                :x1="mark.x" :x2="mark.x" :y1="mark.y1" :y2="mark.y2"
                :stroke="mark.color" stroke-width="2"
              />
              <text
                v-for="mark in marks"
                :key="`mark-text-${mark.key}`"
                :x="mark.tx" :y="mark.ty" font-size="10" font-weight="700" :fill="mark.color"
                :text-anchor="mark.anchor" font-family="Helvetica, Arial, sans-serif" class="halo"
              >{{ mark.label }}</text>

              <!-- The pedestrians -->
              <g v-for="walker in walkers" :key="walker.key">
                <circle
                  :cx="walker.x" :cy="walker.y" r="6.5"
                  :fill="walker.color" :fill-opacity="walker.waiting ? 0.45 : 1"
                  stroke="#ffffff" stroke-width="1.5"
                />
              </g>

              <!-- Ruler -->
              <g font-family="Helvetica, Arial, sans-serif">
                <line :x1="scene.nearCurb" :x2="scene.farCurb" :y1="S.rulerY" :y2="S.rulerY" stroke="#64748b" stroke-width="1" />
                <g v-for="tick in scene.ticks" :key="`tick-${tick.label}`">
                  <line :x1="tick.x" :x2="tick.x" :y1="S.rulerY - 3" :y2="S.rulerY + 3" stroke="#64748b" stroke-width="1" />
                  <text :x="tick.x" :y="S.rulerLabelY" font-size="9.5" fill="#475569" text-anchor="middle">{{ tick.label }}</text>
                </g>
                <text :x="scene.width - S.pad" :y="S.rulerLabelY" font-size="9.5" fill="#475569" text-anchor="end">ft</text>
              </g>
            </svg>
          </div>

          <!-- Timeline: also the scrubber -->
          <svg
            v-if="line"
            ref="timeline"
            class="ped-timeline"
            :viewBox="`0 0 ${line.width} ${line.height}`"
            :width="line.width"
            :height="line.height"
            role="slider"
            tabindex="0"
            :aria-label="`Playback time, seconds from ${isSignal ? 'the start of WALK' : 'the push'}`"
            :aria-valuemin="line.start"
            :aria-valuemax="line.end.toFixed(1)"
            :aria-valuenow="t.toFixed(1)"
            :aria-valuetext="`${t.toFixed(1)} seconds`"
            @pointerdown="startScrub"
            @pointermove="moveScrub"
            @pointerup="endScrub"
            @pointercancel="endScrub"
            @keydown="scrubKey"
          >
            <g v-for="row in line.rows" :key="row.id" font-family="Helvetica, Arial, sans-serif">
              <text x="2" :y="row.y + 14" font-size="10.5" fill="#334155">{{ row.label }}</text>
              <g v-for="(span, i) in row.spans" :key="i">
                <rect
                  :x="span.x0"
                  :y="row.y"
                  :width="Math.max(0, span.x1 - span.x0)"
                  :height="T.row"
                  :fill="spanStyle[span.kind].fill"
                />
                <text
                  v-if="span.showText"
                  :x="(span.x0 + span.x1) / 2"
                  :y="row.y + 14"
                  font-size="10"
                  font-weight="600"
                  :fill="spanStyle[span.kind].text"
                  text-anchor="middle"
                >{{ span.text }}</text>
              </g>
            </g>
            <line :x1="line.left" :x2="line.right" :y1="line.axisY" :y2="line.axisY" stroke="#94a3b8" stroke-width="1" />
            <g v-for="tick in line.ticks" :key="`t-${tick.label}`" font-family="Helvetica, Arial, sans-serif">
              <line :x1="tick.x" :x2="tick.x" :y1="line.axisY" :y2="line.axisY + 3" stroke="#94a3b8" stroke-width="1" />
              <text :x="tick.x" :y="line.axisY + 13" font-size="9.5" fill="#475569" text-anchor="middle">{{ tick.label }}</text>
            </g>
            <line :x1="line.T(t)" :x2="line.T(t)" :y1="2" :y2="line.axisY" stroke="#dc2626" stroke-width="2" />
            <circle :cx="line.T(t)" cy="4" r="4" fill="#dc2626" />
          </svg>

          <div class="legend">
            <template v-if="isSignal">
              <span class="legend-item"><i class="swatch swatch--dot" :style="{ background: walkerColors.late }"></i>Steps off as WALK ends, at {{ fmtSpeed(speedValue) }}</span>
              <span class="legend-item"><i class="swatch swatch--dot" :style="{ background: walkerColors.slow }"></i>Leaves the pushbutton as WALK starts, at 3 ft/s</span>
              <span v-if="timing.ok && timing.lead" class="legend-item"><i class="swatch swatch--dot" :style="{ background: walkerColors.lead }"></i>Steps off as the LPI starts</span>
              <span class="legend-item"><i class="swatch" :style="{ background: spanStyle['cross-yellow'].fill }"></i>Still crossing in the yellow</span>
              <span class="legend-item"><i class="swatch" :style="{ background: spanStyle['cross-red'].fill }"></i>In the red clearance</span>
              <span class="legend-item"><i class="swatch" :style="{ background: spanStyle['cross-late'].fill }"></i>After conflicting traffic goes</span>
            </template>
            <template v-else>
              <span class="legend-item"><i class="swatch swatch--dot" :style="{ background: walkerColors.late }"></i>Pedestrian at {{ fmtSpeed(speedValue) }}, after start-up</span>
              <span class="legend-item"><i class="swatch" :style="{ background: spanStyle.flash.fill }"></i>Beacons flashing</span>
            </template>
          </div>

          <div class="player">
            <v-btn
              :icon="playing ? 'mdi-pause' : 'mdi-play'"
              size="small"
              color="primary"
              variant="flat"
              :aria-label="playing ? 'Pause' : 'Play'"
              :disabled="!line"
              @click="togglePlay"
            ></v-btn>
            <v-btn size="small" variant="text" :disabled="!line" @click="restart">Restart</v-btn>
            <v-btn-toggle v-model="playbackSpeed" mandatory density="compact" variant="outlined" divided>
              <v-btn v-for="sp in [1, 2, 4]" :key="sp" :value="sp" size="small">{{ sp }}&times;</v-btn>
            </v-btn-toggle>
            <v-switch v-model="loop" label="Loop" color="primary" density="compact" hide-details class="loop-switch"></v-switch>
          </div>
          <p class="setup-card__hint">
            t = 0 is the start of {{ isSignal ? "WALK" : "the flashing, at the push" }}. Drag the
            timeline, or use the arrow keys on it, to step through.
          </p>
        </v-card>
      </div>

      <!-- Advanced settings -->
      <div class="ped-area-inputs">
        <div class="advanced-head">
          <h2 class="setup-card__title">Advanced settings</h2>
          <p class="setup-card__hint">Each shows what it is set to now; open one to change it.</p>
        </div>
        <v-expansion-panels v-model="advanced" multiple class="advanced">
          <v-expansion-panel value="speed">
            <v-expansion-panel-title>
              <span class="adv-title">Walking speed</span>
              <span class="adv-summary">{{ summaries.speed }}</span>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <div class="preset-row">
                <v-chip
                  v-for="choice in speedChips"
                  :key="choice.value"
                  size="small"
                  :variant="isSpeed(choice.value) ? 'flat' : 'outlined'"
                  :color="isSpeed(choice.value) ? 'primary' : undefined"
                  @click="useSpeed(choice)"
                >{{ choice.label }}</v-chip>
              </div>
              <SliderField
                v-model="speed"
                label="Walking speed"
                :min="2.5"
                :max="4"
                :step="0.1"
                unit="ft/s"
              />
              <div v-if="speedCheck" class="speed-note" :class="`check--${speedCheck.status}`">
                <span class="check__badge" :aria-label="statusWords[speedCheck.status]">{{ statusMarks[speedCheck.status] }}</span>
                <span>{{ speedCheck.text }} <span class="check__ref">{{ speedCheck.ref }}</span></span>
              </div>

              <p class="sub-title mt-4">This crossing at other speeds</p>
              <table class="speed-table">
                <thead>
                  <tr>
                    <th scope="col">Speed</th>
                    <th scope="col">Crossing</th>
                    <template v-if="isSignal">
                      <th scope="col">WALK</th>
                      <th scope="col">FDW</th>
                      <th scope="col">Split</th>
                    </template>
                    <th v-else scope="col">Flash time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in speedTable" :key="row.speed" :class="{ 'speed-table__now': row.current }">
                    <th scope="row">
                      {{ row.label }}<span v-if="row.note" class="speed-table__note">{{ row.note }}</span>
                    </th>
                    <td>{{ row.crossing }}</td>
                    <template v-if="isSignal">
                      <td>{{ row.walk }}</td>
                      <td>{{ row.fdw }}</td>
                      <td>{{ row.split }}</td>
                    </template>
                    <td v-else>{{ row.flash }}</td>
                  </tr>
                </tbody>
              </table>
              <p class="setup-card__hint">
                <template v-if="isSignal">
                  Split: WALK + flashing DON'T WALK + yellow + red, from the start of WALK to conflicting traffic's green.
                  <template v-if="timing.ok && timing.overridden">Worked out, not the times you set.</template>
                </template>
                <template v-else>Flash time: start-up plus the crossing, rounded up.</template>
              </p>

              <template v-if="isSignal">
                <v-checkbox
                  v-model="extendedPress"
                  color="primary"
                  density="compact"
                  hide-details
                  label="Extended pushbutton press, with its R10-32P plaque"
                  class="mt-2"
                ></v-checkbox>
                <div v-if="extendedPress" class="extended">
                  <div class="r10-32p" role="img" aria-label="R10-32P plaque: Push button for 2 seconds for extra crossing time">
                    <span>PUSH</span><span>BUTTON</span><span>FOR 2</span><span>SECONDS</span><span>FOR EXTRA</span><span>CROSSING TIME</span>
                  </div>
                  <div class="extended__fields">
                    <SliderField
                      v-model="extendedSpeed"
                      label="An extended press times the crossing at"
                      :min="2.5"
                      :max="3.5"
                      :step="0.1"
                      unit="ft/s"
                      hint="Holding the button gives slower pedestrians this speed's clearance time (¶08). The plaque goes beside the pushbutton (4I.05 ¶18)."
                    />
                  </div>
                </div>
              </template>
            </v-expansion-panel-text>
          </v-expansion-panel>

          <template v-if="isSignal">
            <v-expansion-panel value="clearance">
              <v-expansion-panel-title>
                <span class="adv-title">Clearance into the yellow and red</span>
                <span class="adv-summary">{{ summaries.clearance }}</span>
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <p class="sub-title">The clearance time may run</p>
                <v-btn-toggle v-model="clearanceMode" mandatory color="primary" variant="outlined" divided density="compact" class="mode-toggle">
                  <v-btn v-for="mode in clearanceModes" :key="mode.id" :value="mode.id" size="small">{{ mode.short }}</v-btn>
                </v-btn-toggle>
                <p class="setup-card__hint mt-2">{{ modeHint }}</p>
                <p v-if="timing.ok && timing.set.fdw" class="setup-card__hint mt-1">
                  Flashing DON'T WALK is set in the signal times, so this changes what
                  it would be worked out to, not the time itself.
                </p>
              </v-expansion-panel-text>
            </v-expansion-panel>

            <v-expansion-panel value="lpi">
              <v-expansion-panel-title>
                <span class="adv-title">Leading pedestrian interval</span>
                <span class="adv-summary">{{ summaries.lpi }}</span>
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <v-switch
                  v-model="lpiOn"
                  color="primary"
                  density="compact"
                  hide-details
                  inset
                  label="Start WALK before parallel traffic gets green"
                ></v-switch>
                <template v-if="lpiOn">
                  <SliderField
                    v-model="lpi"
                    class="mt-2"
                    label="LPI"
                    :min="0"
                    :max="10"
                    :step="0.5"
                    unit="s"
                    hint="At least 3 s, and enough to cross at least one lane of traffic before turning traffic moves (¶22). Consider banning turns across the crosswalk during it (¶23), and accessible pedestrian signals (¶20)."
                  />
                  <p v-if="timing.ok && timing.set.walk" class="setup-card__hint">
                    WALK is set in the signal times, and includes the LPI, so it stays
                    at {{ fmtNum(timing.walk) }}&nbsp;s. Worked out, it would be the LPI plus 7&nbsp;s or more.
                  </p>
                  <p v-if="lpiAdvice" class="lpi-advice">
                    {{ lpiAdvice.text }}
                    <v-btn
                      v-if="lpiAdvice.value !== lpiValue"
                      size="x-small"
                      variant="tonal"
                      color="primary"
                      @click="lpi = lpiAdvice.value"
                    >Use {{ lpiAdvice.value }} s</v-btn>
                  </p>
                </template>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </template>

          <v-expansion-panel value="lanes">
            <v-expansion-panel-title>
              <span class="adv-title">{{ isSignal ? "Lanes and the pushbutton" : "Lanes" }}</span>
              <span class="adv-summary">{{ summaries.lanes }}</span>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-switch
                :model-value="useLanes"
                color="primary"
                density="compact"
                hide-details
                inset
                label="Build the crosswalk lane by lane"
                @update:model-value="setUseLanes"
              ></v-switch>
              <p class="setup-card__hint mb-3">
                {{ useLanes
                  ? "From the near curb to the far curb; the length comes from the lanes."
                  : "Off, the crossing is just its length, drawn as lanes about 12 ft wide. Lane by lane, a far-side parking lane or shoulder can be left out of the timing, and an LPI is checked against the real first lane of traffic." }}
              </p>
              <template v-if="useLanes">
                  <div class="preset-row">
                    <span class="preset-row__label">Start from</span>
                    <v-chip
                      v-for="preset in presets"
                      :key="preset.id"
                      size="small"
                      variant="outlined"
                      @click="usePreset(preset.id)"
                    >{{ preset.label }}</v-chip>
                  </div>
                  <ol class="lane-list">
                    <li v-for="(lane, i) in lanes" :key="lane.id" class="lane-row">
                      <span class="lane-row__index" aria-hidden="true">{{ i + 1 }}</span>
                      <v-select
                        v-model="lane.type"
                        :items="laneTypeItems"
                        :label="`Lane ${i + 1}`"
                        density="compact"
                        variant="outlined"
                        hide-details
                        class="lane-row__type"
                        @update:model-value="lane.width = laneTypes[lane.type].width"
                      ></v-select>
                      <v-text-field
                        v-model.number="lane.width"
                        type="number"
                        min="0"
                        label="Width"
                        suffix="ft"
                        density="compact"
                        variant="outlined"
                        hide-details
                        class="lane-row__width"
                      ></v-text-field>
                      <v-btn
                        icon="mdi-close"
                        size="small"
                        variant="text"
                        :aria-label="`Remove lane ${i + 1}`"
                        :disabled="lanes.length < 2"
                        @click="removeLane(i)"
                      ></v-btn>
                    </li>
                  </ol>
                  <div class="lane-actions">
                    <v-btn prepend-icon="mdi-plus" size="small" variant="tonal" @click="addLane">Add a lane</v-btn>
                    <span class="distance-line">
                      Curb to curb <b>{{ fmtFt(crossing.curbToCurb) }}</b>
                      &middot; {{ crossing.trafficLanes }} {{ crossing.trafficLanes === 1 ? "lane" : "lanes" }} of traffic
                    </span>
                  </div>
                  <template v-if="crossing.farSideExcluded > 0">
                    <v-switch
                      v-model="toFarCurb"
                      color="primary"
                      density="compact"
                      hide-details
                      inset
                      :label="`Time to the far curb, across the far ${farSideName}`"
                      class="mt-2"
                    ></v-switch>
                    <p class="setup-card__hint">
                      The MUTCD times the crossing to the far side of the traveled way,
                      which leaves out a parking lane or shoulder ({{ fmtFt(crossing.traveledEnd) }} here).
                      Many agencies time to the far curb ({{ fmtFt(crossing.curbToCurb) }}) anyway.
                    </p>
                  </template>
              </template>
              <SliderField
                v-if="isSignal"
                v-model="pushbutton"
                class="mt-3"
                label="Pushbutton, behind the curb"
                :min="0"
                :max="10"
                :step="0.5"
                unit="ft"
                hint="Where the 3 ft/s check starts. With no pushbutton, 6 ft (¶14). Best 1.5 to 6 ft, never over 10 (4I.05)."
              />
            </v-expansion-panel-text>
          </v-expansion-panel>

          <v-expansion-panel v-if="!isSignal" value="startup">
            <v-expansion-panel-title>
              <span class="adv-title">RRFB start-up time</span>
              <span class="adv-summary">{{ summaries.startUp }}</span>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <SliderField
                v-model="startUp"
                label="Start-up time"
                :min="0"
                :max="10"
                :step="0.5"
                unit="s"
                hint="Time to step off once drivers yield. The MUTCD names no figure, but lets the flash time include time for pedestrians to see that drivers are yielding (4L.03 ¶04). Use your agency's."
              />
              <p class="formula mt-2">flash time = start-up + crossing distance &divide; walking speed</p>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <div class="start-over">
          <v-btn variant="text" size="small" @click="startOver">Start over</v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mdiCompareHorizontal, mdiHandBackRight, mdiWalk } from "@mdi/js";
import SliderField from "../components/foundational/SliderField.vue";
import {
  CLEARANCE_MODES,
  CROSSING_PRESETS,
  LANE_TYPES,
  MUTCD,
  crossingGeometry,
  laneType,
  positionAt,
  presetLanes,
  solveCrossing,
} from "../utils/pedCrossing.js";
import {
  LANDING_SHORT,
  compareScenarios,
  differingSettings,
  num1,
  settingChanges,
  settingsKey,
} from "../utils/pedCrossingCompare.js";
import {
  DEFAULTS,
  MAX_SCENARIOS,
  SAVED_FIELDS,
  cleanScenarios,
  cleanSettings,
  lanesForLength,
  nextLetter as letterAfter,
  numberOr,
} from "../utils/pedCrossingSettings.js";
import {
  SCENE,
  TIMELINE,
  barEnd,
  packMarks,
  pedSignalRows,
  rrfbRows,
  scenarioRows,
  sceneGeometry,
  timelineGeometry,
} from "../utils/pedCrossingScene.js";

const STORAGE_KEY = "tsk-ped-crossing-time";
const LOOP_PAUSE = 1.5;

let laneIds = 0;
const withIds = (lanes) => lanes.map((lane) => ({ id: ++laneIds, type: lane.type, width: lane.width }));

export default {
  name: "PedestrianCrossingTime",
  components: { SliderField },
  data() {
    return {
      panel: [],
      advanced: [],
      ...DEFAULTS,
      // settings set aside to compare: [{ letter, name, settings }]
      scenarios: [],
      // the scenario the others are measured against
      baseLetter: null,
      // the scenario in the side panel: last saved or loaded, which "Save" saves over
      activeLetter: null,
      // unsaved changes dropped by loading another scenario, to bring back
      dropped: null,
      lanes: withIds(presetLanes(DEFAULTS.preset)),
      showMath: false,
      t: 0,
      playing: false,
      playbackSpeed: 1,
      loop: true,
      scrubbing: false,
      frame: null,
      lastFrame: null,
      sceneWidth: 640,
      stickyTop: 76,
      S: SCENE,
      T: TIMELINE,
      paths: { walk: mdiWalk, hand: mdiHandBackRight, scenarios: mdiCompareHorizontal },
      landingShort: LANDING_SHORT,
      presets: CROSSING_PRESETS,
      laneTypes: LANE_TYPES,
      clearanceModes: CLEARANCE_MODES,
      laneTypeItems: Object.entries(LANE_TYPES).map(([value, type]) => ({ title: type.label, value })),
      speedChoices: [
        { value: 3.5, label: "3.5 ft/s · MUTCD" },
        { value: 3, label: "3.0 ft/s · slower" },
        { value: 2.8, label: "2.8 ft/s · California, older pedestrians" },
        { value: 4, label: "4.0 ft/s · extended press", extended: true },
      ],
      statusMarks: { pass: "✓", warn: "!", fail: "✕", info: "i" },
      statusWords: { pass: "Meets it", warn: "Guidance not met", fail: "Does not meet it", info: "Note" },
      laneFill: {
        travel: "#424a55",
        turn: "#424a55",
        bike: "#3f6b55",
        parking: "#596270",
        shoulder: "#596270",
        median: "#b7c4a8",
      },
      walkerColors: { late: "#0f766e", slow: "#7c3aed", lead: "#2563eb" },
      spanStyle: {
        lpi: { fill: "#0d9488", text: "#ffffff" },
        walk: { fill: "#5eead4", text: "#134e4a" },
        fdw: { fill: "#fb923c", text: "#431407" },
        dw: { fill: "#9a3412", text: "#ffffff" },
        green: { fill: "#16a34a", text: "#ffffff" },
        yellow: { fill: "#facc15", text: "#422006" },
        "red-clear": { fill: "#f87171", text: "#450a0a" },
        red: { fill: "#dc2626", text: "#ffffff" },
        cross: { fill: "#0f766e", text: "#ffffff" },
        "cross-yellow": { fill: "#eab308", text: "#422006" },
        "cross-red": { fill: "#ef4444", text: "#ffffff" },
        "cross-late": { fill: "#7f1d1d", text: "#ffffff" },
        flash: { fill: "#f59e0b", text: "#422006" },
        dark: { fill: "#cbd5e1", text: "#334155" },
        startup: { fill: "#94a3b8", text: "#0f172a" },
      },
    };
  },
  computed: {
    isSignal() {
      return this.kind === "signal";
    },
    /** Every setting, lanes without their ids: what is saved, set as a scenario, and solved. */
    settings() {
      const out = { lanes: this.lanes.map(({ type, width }) => ({ type, width })) };
      for (const key of SAVED_FIELDS) out[key] = this[key];
      return out;
    },
    solved() {
      return solveCrossing(this.settings);
    },
    crossing() {
      return this.solved.crossing;
    },
    farSideName() {
      const last = this.crossing.segments[this.crossing.segments.length - 1];
      return last ? laneType(last.type).label.toLowerCase() : "parking lane";
    },
    speedValue() {
      return numberOr(this.speed, NaN);
    },
    speedChips() {
      // 4 ft/s rests on an extended pushbutton press, which an RRFB lacks
      return this.isSignal ? this.speedChoices : this.speedChoices.filter((c) => !c.extended);
    },
    lpiValue() {
      return this.lpiOn ? numberOr(this.lpi, NaN) : 0;
    },
    timing() {
      return this.solved.timing;
    },
    rrfb() {
      return this.solved.rrfb;
    },
    current() {
      return this.solved.current;
    },
    /* Advanced settings, each summed up in its panel's title */
    summaries() {
      const val = (x, unit) => (x === "" || !Number.isFinite(Number(x)) ? "—" : `${num1(Number(x))} ${unit}`);
      const mode = CLEARANCE_MODES.find((m) => m.id === this.clearanceMode) || CLEARANCE_MODES[0];
      const c = this.crossing;
      return {
        speed: `${val(this.speed, "ft/s")}${this.isSignal && this.extendedPress ? ", extended press" : ""}`,
        clearance: mode.label,
        lpi: this.lpiOn ? val(this.lpi, "s") : "Off",
        lanes: this.useLanes
          ? `${c.segments.length} ${c.segments.length === 1 ? "lane" : "lanes"}, ${this.fmtFt(c.curbToCurb)}`
          : "Off, a length only",
        startUp: val(this.startUp, "s"),
      };
    },
    /** The crossing worked out at the usual walking speeds. */
    speedTable() {
      const speeds = this.isSignal ? [2.8, 3, 3.5, 4] : [2.8, 3, 3.5];
      const notes = { 2.8: "California", 3: "slower", 3.5: "MUTCD", 4: "extended press" };
      return speeds.map((v) => {
        const r = solveCrossing({ ...this.settings, speed: v, walkTime: null, fdwTime: null });
        const row = { speed: v, label: `${v.toFixed(1)} ft/s`, note: notes[v], current: this.isSpeed(v) };
        if (!r.current.ok) return { ...row, crossing: "—", walk: "—", fdw: "—", split: "—", flash: "—" };
        if (this.isSignal) {
          const tm = r.timing;
          return { ...row, crossing: this.fmtS(tm.pct), walk: `${tm.walk} s`, fdw: `${tm.fdw} s`, split: `${num1(tm.times.release)} s` };
        }
        return { ...row, crossing: this.fmtS(r.rrfb.crossing), flash: `${r.rrfb.duration} s` };
      });
    },
    /* Scenarios, and how they compare */
    currentKey() {
      return settingsKey(this.settings, this.solved);
    },
    scenarioInfo() {
      const out = {};
      for (const sc of this.scenarios) {
        const solved = solveCrossing(sc.settings);
        let desc = "Missing an input";
        if (solved.current.ok && solved.kind === "rrfb") {
          desc = `RRFB · ${this.fmtFt(solved.rrfb.distance)} · ${solved.rrfb.duration} s flash`;
        } else if (solved.current.ok) {
          const tm = solved.timing;
          desc = `${this.fmtFt(tm.distance)} · WALK ${tm.walk} s · FDW ${tm.fdw} s · split ${num1(tm.times.release)} s`;
          if (solved.kind !== this.solved.kind) desc = `Signal · ${desc}`;
        }
        out[sc.letter] = {
          solved,
          key: settingsKey(sc.settings, solved),
          otherKind: solved.kind !== this.solved.kind,
          desc,
        };
      }
      return out;
    },
    /** The scenario in the side panel, if one is loaded. */
    activeScenario() {
      return this.scenarios.find((sc) => sc.letter === this.activeLetter) || null;
    },
    /** The side panel holds changes not saved to its scenario yet. */
    dirty() {
      return !!this.activeScenario && this.scenarioInfo[this.activeLetter].key !== this.currentKey;
    },
    /** What those changes are: [{ label, before, after }]. */
    unsavedChanges() {
      if (!this.dirty) return [];
      const sc = this.activeScenario;
      return settingChanges(sc.settings, this.settings, this.scenarioInfo[sc.letter].solved, this.solved);
    },
    nextLetter() {
      return letterAfter(this.scenarios);
    },
    canSave() {
      return this.dirty && this.current.ok;
    },
    canSaveNew() {
      return this.current.ok
        && (this.dirty || !this.activeScenario)
        && this.scenarios.length < MAX_SCENARIOS
        && !!this.nextLetter;
    },
    saveHint() {
      if (!this.current.ok) return "Fill in the missing inputs first.";
      const full = this.scenarios.length >= MAX_SCENARIOS;
      if (this.dirty) {
        return full
          ? `Save the changes to ${this.activeLetter}, or discard them. ${MAX_SCENARIOS} scenarios is the most; remove one to save another.`
          : `Save the changes to ${this.activeLetter}, or save them as scenario ${this.nextLetter} and leave ${this.activeLetter} as it was.`;
      }
      if (this.activeScenario) {
        return `Scenario ${this.activeLetter} is in the side panel. Change anything there, then save it to ${this.activeLetter} or as a new scenario.`;
      }
      if (full) return `${MAX_SCENARIOS} scenarios is the most; remove one to save another.`;
      if (this.scenarios.length) return "The side panel is not saved as a scenario: it is the Now column.";
      return "";
    },
    /**
     * The table's columns: each saved scenario of this kind of crossing, then
     * the side panel ("Now") when it is not saved as it stands: not a
     * scenario yet, or one with unsaved changes.
     */
    columns() {
      const cols = [];
      for (const sc of this.scenarios) {
        const info = this.scenarioInfo[sc.letter];
        if (info.otherKind || !info.solved.current.ok) continue;
        const inPanel = sc.letter === this.activeLetter && !this.dirty;
        cols.push({ key: sc.letter, letter: sc.letter, name: sc.name, settings: sc.settings, solved: info.solved, isNow: false, inPanel });
      }
      if (this.current.ok && (this.dirty || !this.activeScenario)) {
        const name = this.dirty ? `${this.activeLetter}, edited` : "";
        cols.push({ key: "now", letter: "Now", name, settings: this.settings, solved: this.solved, isNow: true, inPanel: true });
      }
      const base = Math.max(0, cols.findIndex((c) => !c.isNow && c.letter === this.baseLetter));
      return cols.map((c, i) => ({ ...c, isBase: i === base }));
    },
    baseColumnLetter() {
      const base = this.columns.find((c) => c.isBase);
      return base && !base.isNow ? base.letter : null;
    },
    comparison() {
      if (this.columns.length < 2) return null;
      return compareScenarios(this.columns, this.columns.findIndex((c) => c.isBase));
    },
    differing() {
      return this.comparison ? differingSettings(this.columns) : [];
    },
    compareHint() {
      const others = this.scenarios.filter((sc) => this.scenarioInfo[sc.letter].otherKind).length;
      if (others && others === this.scenarios.length) {
        return `The scenarios saved so far are for ${this.isSignal ? "an RRFB" : "a pedestrian signal"}. Switch back to compare them, or save these.`;
      }
      return "Change anything in the side panel to compare it with what is saved.";
    },
    /** "−4 s from A's 21 s" under a result tile, where the settings now differ from the base. */
    tileDelta() {
      const out = {};
      const c = this.comparison;
      if (!c) return out;
      const now = this.columns.findIndex((col) => col.inPanel);
      if (now < 0 || now === c.base) return out;
      const base = this.columns[c.base].letter;
      for (const r of c.rows) {
        if (r.deltas[now] !== 0) out[r.id] = `${this.fmtDelta(r.deltas[now], "s")} from ${base}'s ${num1(r.values[c.base])} s`;
      }
      return out;
    },
    /** One split bar per column, the base's end dashed across them all. */
    scenarioLine() {
      const c = this.comparison;
      if (!c) return null;
      const kind = c.kind;
      const items = this.columns.map((col) => ({
        id: col.key,
        label: col.letter,
        timing: kind === "rrfb" ? col.solved.rrfb : col.solved.timing,
      }));
      const ends = items.map((it) => barEnd(it.timing, kind));
      const longest = Math.max(...ends);
      const width = this.sceneWidth;
      const labelColumn = 40;
      // leave room right of the longest bar for its total
      const plot = width - 8 - labelColumn;
      const end = (longest * plot) / Math.max(1, plot - 40);
      const geo = timelineGeometry(scenarioRows(items, kind), { end, width, labelColumn });
      geo.rows.forEach((row, i) => {
        row.total = `${num1(ends[i])} s`;
        row.isBase = i === c.base;
      });
      geo.totalX = geo.T(longest) + 6;
      geo.baseX = geo.T(ends[c.base]);
      const what = kind === "rrfb" ? "flash time" : "pedestrian split";
      geo.label = `Each scenario's ${what}: ${items.map((it, i) => `${it.label} ${num1(ends[i])} s`).join(", ")}.`;
      return geo;
    },
    /** What each scenario fails that the base does not. */
    issueNotes() {
      const c = this.comparison;
      if (!c) return [];
      return c.issues.flatMap((iss, i) =>
        iss.added.map((check) => ({
          key: `${this.columns[i].key}-${check.id}`,
          status: check.status,
          lead: `${this.columns[i].letter}:`,
          text: check.text,
          ref: check.ref,
        })),
      );
    },
    speedCheck() {
      return this.current.ok ? this.current.checks.find((c) => c.id === "speed") : null;
    },
    /** WALK and flashing DON'T WALK in the side panel: as set, or as worked out. */
    timeFields() {
      const tm = this.timing;
      const field = (id, key, label, max) => {
        const raw = this[key];
        const set = raw !== null && raw !== undefined;
        const worked = tm.ok ? tm.calculated[id] : null;
        return {
          id,
          key,
          label,
          max,
          set,
          worked,
          value: set ? raw : worked ?? "",
          note: tm.ok ? (id === "walk" ? this.walkWorkedOut : this.fdwWorkedOut) : "",
        };
      };
      return [
        field("walk", "walkTime", "WALK", 30),
        field("fdw", "fdwTime", "Flashing DON'T WALK", 45),
      ];
    },
    /** How WALK is worked out: the LPI, 7 s with traffic, and any more the 3 ft/s check needs. */
    walkWorkedOut() {
      const tm = this.timing;
      const parts = [];
      if (tm.lpi > 0) parts.push(`${this.fmtNum(tm.lpi)} s LPI`);
      parts.push(`${MUTCD.walk} s with traffic`);
      if (tm.calculated.walkExtra > 1e-9) parts.push("more for 3 ft/s");
      return parts.join(" + ");
    },
    fdwWorkedOut() {
      const tm = this.timing;
      if (tm.mode === "fdw") return `${this.fmtS(tm.pct)} clearance, rounded up`;
      return `${this.fmtS(tm.pct)} clearance less ${this.fmtS(tm.counted)} of ${tm.mode === "yellow" ? "yellow" : "yellow and red"}, rounded up`;
    },
    walkNote() {
      const tm = this.timing;
      if (!tm.ok) return "Check the inputs";
      return tm.set.walk ? `As set; worked out: ${tm.calculated.walk} s` : this.walkWorkedOut;
    },
    fdwNote() {
      const tm = this.timing;
      if (!tm.ok) return "Check the inputs";
      return tm.set.fdw ? `As set; worked out: ${tm.calculated.fdw} s` : this.fdwWorkedOut;
    },
    modeHint() {
      if (this.clearanceMode === "yellow") {
        return "The yellow counts toward the clearance time, so a late starter may still be in the crosswalk when it starts.";
      }
      if (this.clearanceMode === "yellow-red") {
        return "The MUTCD's least: flashing DON'T WALK plus the yellow and red clearance just covers the clearance time, so a late starter reaches the far side as conflicting traffic is released (¶04).";
      }
      return "Flashing DON'T WALK covers the whole clearance time; the yellow and red clearance are margin on top.";
    },
    lpiAdvice() {
      const lead = this.timing.ok ? this.timing.lead : null;
      if (!lead || !lead.target) return null;
      return {
        value: lead.recommended,
        text: `Clearing the first lane of traffic means getting ${this.fmtFt(lead.target)} out: ${this.fmtS(lead.needed)} at ${this.fmtSpeed(this.speedValue)}, so ${lead.recommended} s.`,
      };
    },
    verdict() {
      if (!this.isSignal) {
        const r = this.rrfb;
        return {
          tone: "fdw",
          title: `The beacons flash for ${r.duration} s after each push`,
          text: `${this.fmtS(r.startUp)} to start, then ${this.fmtS(r.crossing)} to walk ${this.fmtFt(r.distance)} at ${this.fmtSpeed(r.speed)}. A pedestrian who steps off after ${this.fmtS(r.startUp)} reaches the far side with ${this.fmtS(r.duration - r.walker.arrive)} of flashing to spare.`,
        };
      }
      const tm = this.timing;
      const late = tm.late;
      const lead = "A pedestrian who steps off the curb as WALK ends";
      const slowMore = this.slowSentence;
      if (late.landing === "fdw") {
        return {
          tone: "fdw",
          title: "Across before the yellow",
          text: `${lead} reaches the far side ${this.fmtS(tm.times.yellowStart - late.arrive)} before the yellow.`,
          more: slowMore,
        };
      }
      if (late.landing === "yellow") {
        return {
          tone: "yellow",
          title: "The crossing runs into the yellow",
          text: `${lead} is still ${this.fmtFt(late.toGoAtYellow)} from the far side when the yellow starts, and gets across ${this.fmtS(late.arrive - tm.times.yellowStart)} into it.`,
          more: slowMore,
        };
      }
      if (late.landing === "red") {
        return {
          tone: "red",
          title: "The crossing runs into the red clearance",
          text: `${lead} is ${this.fmtFt(late.toGoAtYellow)} out when the yellow starts and ${this.fmtFt(late.toGoAtRed)} out when the red clearance starts, getting across ${this.fmtS(tm.times.release - late.arrive)} before conflicting traffic goes.`,
          more: slowMore,
        };
      }
      return {
        tone: "after",
        title: "Conflicting traffic gets green with someone still crossing",
        text: `${lead} is still ${this.fmtFt(late.toGoAtRelease)} from the far side when conflicting traffic is released.`,
        more: slowMore,
      };
    },
    slowSentence() {
      const tm = this.timing;
      if (!tm.ok) return "";
      const slow = tm.slow;
      const who = "Someone leaving the pushbutton as WALK starts, at 3 ft/s,";
      if (slow.landing === "after") {
        return `${who} is still ${this.fmtFt(slow.toGoAtRelease)} out when conflicting traffic goes.`;
      }
      const where = {
        fdw: "before the yellow",
        yellow: "during the yellow",
        red: "during the red clearance",
      }[slow.landing];
      return `${who} gets across ${where}, at ${this.fmtS(slow.arrive)}.`;
    },
    figures() {
      if (!this.isSignal) {
        const r = this.rrfb;
        return [
          { label: this.crossing.timedDistance < this.crossing.curbToCurb ? "Crossing, to the traveled way" : "Crossing distance", value: this.fmtFt(r.distance) },
          { label: "Walking it", value: this.fmtS(r.crossing) },
          { label: "Start-up", value: this.fmtS(r.startUp) },
        ];
      }
      const tm = this.timing;
      const out = [
        { label: this.crossing.timedDistance < this.crossing.curbToCurb ? "Timed distance" : "Crossing distance", value: this.fmtFt(tm.distance) },
        { label: `Clearance at ${this.fmtSpeed(tm.speed)}`, value: this.fmtS(tm.pct) },
        { label: "Buffer (yellow + red)", value: this.fmtS(tm.buffer) },
        { label: "Min green for the ped", value: this.fmtS(tm.minGreen) },
        { label: "WALK to conflicting green", value: this.fmtS(tm.times.release) },
        { label: "3 ft/s from the button", value: this.fmtS(tm.totalNeeded) },
      ];
      if (tm.extended) out.push({ label: "Extended press FDW", value: `${tm.extended.fdw} s` });
      return out;
    },
    /* Playback */
    motionEnd() {
      if (this.isSignal) {
        const tm = this.timing;
        if (!tm.ok) return 0;
        return Math.max(tm.times.release, tm.late.arrive, tm.slow.arrive) + 2;
      }
      const r = this.rrfb;
      if (!r.ok) return 0;
      return Math.max(r.duration, r.walker.arrive) + 2;
    },
    scene() {
      if (!this.current.ok) return null;
      return sceneGeometry(this.crossing, {
        width: this.sceneWidth,
        pushbutton: this.isSignal ? numberOr(this.pushbutton, 0) : 0,
      });
    },
    line() {
      if (!this.current.ok) return null;
      const end = this.motionEnd;
      const rows = this.isSignal ? pedSignalRows(this.timing, end) : rrfbRows(this.rrfb, end);
      return timelineGeometry(rows, {
        end,
        width: this.sceneWidth,
        labelColumn: this.sceneWidth < 420 ? 74 : 84,
      });
    },
    heads() {
      if (!this.scene) return [];
      return [
        { key: "near", x: this.scene.nearHead },
        { key: "far", x: this.scene.farHead },
      ];
    },
    pedState() {
      const tm = this.timing;
      if (!tm.ok) return { kind: "dw", text: "DON'T WALK" };
      const t = this.t;
      if (t < tm.lpi) return { kind: "lpi", text: "WALK (LPI)" };
      if (t < tm.walk) return { kind: "walk", text: "WALK" };
      if (t < tm.times.yellowStart) {
        const left = Math.ceil(tm.times.yellowStart - t - 1e-9);
        // flashes at 1 Hz, lit for the first half of each second
        const lit = (t - tm.walk) % 1 < 0.5;
        return { kind: "fdw", text: `flashing DON'T WALK, ${left}`, countdown: left, lit };
      }
      return { kind: "dw", text: "DON'T WALK" };
    },
    parallelState() {
      const tm = this.timing;
      const t = this.t;
      if (t < tm.times.greenStart) return { kind: "red", text: "red (LPI)" };
      if (t < tm.times.yellowStart) return { kind: "green", text: "green" };
      if (t < tm.times.redStart) return { kind: "yellow", text: "yellow" };
      if (t < tm.times.release) return { kind: "red", text: "red clearance" };
      return { kind: "red", text: "red" };
    },
    conflictState() {
      return this.t < this.timing.times.release
        ? { kind: "red", text: "red" }
        : { kind: "green", text: "green" };
    },
    walkerRows() {
      const mid = (SCENE.walkTop + SCENE.walkBottom) / 2;
      return { top: SCENE.walkTop + 12, mid, bottom: SCENE.walkBottom - 12 };
    },
    walkers() {
      if (!this.scene) return [];
      const X = this.scene.X;
      const rows = this.walkerRows;
      if (!this.isSignal) {
        const w = this.rrfb.walker;
        return [
          { key: "rrfb", color: this.walkerColors.late, x: X(positionAt(this.t, w)), y: rows.mid, waiting: this.t < w.start },
        ];
      }
      const tm = this.timing;
      const out = [
        { key: "late", color: this.walkerColors.late, x: X(positionAt(this.t, tm.late)), y: rows.top, waiting: this.t < tm.late.start },
        { key: "slow", color: this.walkerColors.slow, x: X(positionAt(this.t, tm.slow)), y: rows.bottom, waiting: false },
      ];
      if (tm.lead) {
        out.push({ key: "lead", color: this.walkerColors.lead, x: X(positionAt(this.t, tm.lead)), y: rows.mid, waiting: false });
      }
      return out;
    },
    marks() {
      if (!this.scene || !this.isSignal || !this.timing.ok) return [];
      const tm = this.timing;
      const X = this.scene.X;
      const D = tm.distance;
      const late = tm.late;
      // Where the late starter is as each closing interval starts (left out
      // once they are across), then where the LPI gets the early starter.
      const list = [];
      if (late.toGoAtYellow > 0.05) {
        list.push({ key: "yellow", x: X(D - late.toGoAtYellow), label: "at yellow", color: "#a16207" });
      }
      if (late.toGoAtRed > 0.05 && tm.redClearance > 0) {
        list.push({ key: "red", x: X(D - late.toGoAtRed), label: "at red clearance", color: "#b91c1c" });
      }
      if (late.toGoAtRelease > 0.05) {
        list.push({ key: "release", x: X(D - late.toGoAtRelease), label: "at conflicting green", color: "#7f1d1d" });
      }
      if (tm.lead) {
        list.push({ key: "lpi", x: X(tm.lead.atGreen), label: "LPI ends", color: "#1d4ed8" });
      }
      return packMarks(list, this.scene.width);
    },
    sceneLabel() {
      if (!this.current.ok) return "Crosswalk";
      const base = this.useLanes
        ? `Plan view of a ${this.fmtFt(this.crossing.curbToCurb)} crosswalk across ${this.crossing.segments.length} lanes.`
        : `Plan view of a ${this.fmtFt(this.crossing.curbToCurb)} crosswalk.`;
      return `${base} ${this.verdict.title}. ${this.verdict.text}`;
    },
    snapshot() {
      return {
        ...this.settings,
        scenarios: this.scenarios.map(({ letter, name, settings }) => ({ letter, name, settings })),
        baseLetter: this.baseLetter,
        activeLetter: this.activeLetter,
      };
    },
  },
  watch: {
    snapshot: {
      deep: true,
      handler(value) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
        } catch {
          // private mode or a full quota: nothing to do but carry on
        }
      },
    },
    motionEnd(end) {
      if (this.t > end) this.t = end;
    },
    kind() {
      this.restart();
    },
  },
  created() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      saved = null;
    }
    if (saved && typeof saved === "object") {
      this.applySettings(saved);
      this.scenarios = cleanScenarios(saved.scenarios);
      // the earlier single "locked" set becomes scenario A
      if (!this.scenarios.length && saved.locked && typeof saved.locked === "object") {
        this.scenarios = [{ letter: "A", name: "", settings: cleanSettings(saved.locked) }];
      }
      const has = (letter) => this.scenarios.some((sc) => sc.letter === letter);
      this.baseLetter = has(saved.baseLetter) ? saved.baseLetter : this.scenarios[0]?.letter || null;
      this.activeLetter = has(saved.activeLetter) ? saved.activeLetter : null;
    }
  },
  mounted() {
    if (typeof ResizeObserver !== "undefined" && this.$refs.sceneWrap) {
      this.resizer = new ResizeObserver(([entry]) => {
        const width = Math.round(entry.contentRect.width);
        if (width > 0) this.sceneWidth = Math.max(280, width);
      });
      this.resizer.observe(this.$refs.sceneWrap);
    }
    // Sticky under the header while it fits the window; when it is taller,
    // it scrolls until its foot is in view and sticks there instead, so no
    // part of it is ever out of reach.
    this.onWindowResize = () => this.updateSticky();
    window.addEventListener("resize", this.onWindowResize);
    if (typeof ResizeObserver !== "undefined" && this.$refs.output) {
      this.outputResizer = new ResizeObserver(() => this.updateSticky());
      this.outputResizer.observe(this.$refs.output);
    }
    this.updateSticky();
    const reduced = typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) this.play();
  },
  beforeUnmount() {
    this.pause();
    if (this.resizer) this.resizer.disconnect();
    if (this.outputResizer) this.outputResizer.disconnect();
    window.removeEventListener("resize", this.onWindowResize);
  },
  methods: {
    updateSticky() {
      const output = this.$refs.output;
      if (!output) return;
      this.stickyTop = Math.min(76, window.innerHeight - output.offsetHeight - 16);
    },
    applySettings(raw) {
      const clean = cleanSettings(raw);
      for (const key of SAVED_FIELDS) this[key] = clean[key];
      this.lanes = withIds(clean.lanes);
    },
    /* Scenarios */
    copyOfSettings() {
      return cleanSettings(JSON.parse(JSON.stringify(this.settings)));
    },
    /** The side panel, saved over the scenario loaded in it. */
    saveScenario() {
      const sc = this.activeScenario;
      if (!sc || !this.canSave) return;
      sc.settings = this.copyOfSettings();
      this.dropped = null;
    },
    /** The side panel, saved as a new scenario, which it then holds. */
    saveAsNew() {
      if (!this.canSaveNew) return;
      const letter = this.nextLetter;
      this.scenarios.push({ letter, name: "", settings: this.copyOfSettings() });
      if (!this.scenarios.some((sc) => sc.letter === this.baseLetter)) this.baseLetter = letter;
      this.activeLetter = letter;
      this.dropped = null;
    },
    /** Back to the scenario as saved. */
    discardChanges() {
      if (!this.activeScenario) return;
      this.applySettings(this.activeScenario.settings);
      this.dropped = null;
    },
    loadScenario(letter) {
      const sc = this.scenarios.find((x) => x.letter === letter);
      if (!sc) return;
      // unsaved changes are not lost to a stray click: they can be brought back
      this.dropped = this.dirty ? { letter: this.activeLetter, settings: this.copyOfSettings(), into: letter } : null;
      this.applySettings(sc.settings);
      this.activeLetter = letter;
      this.restart();
    },
    undoLoad() {
      const d = this.dropped;
      if (!d) return;
      this.applySettings(d.settings);
      this.activeLetter = this.scenarios.some((sc) => sc.letter === d.letter) ? d.letter : null;
      this.dropped = null;
      this.restart();
    },
    removeScenario(letter) {
      this.scenarios = this.scenarios.filter((sc) => sc.letter !== letter);
      if (this.baseLetter === letter) this.baseLetter = this.scenarios[0]?.letter || null;
      if (this.activeLetter === letter) this.activeLetter = null;
      if (this.dropped && this.dropped.into === letter) this.dropped = null;
    },
    clearScenarios() {
      this.scenarios = [];
      this.baseLetter = null;
      this.activeLetter = null;
      this.dropped = null;
    },
    /** A time typed or slid in the side panel; null goes back to worked out. */
    setTime(key, value) {
      this[key] = value;
    },
    /** "all met", or "1 ✕ · 2 !" for Standards and guidance not met. */
    issueText(iss) {
      const parts = [];
      if (iss.fail) parts.push(`${iss.fail} ${this.statusMarks.fail}`);
      if (iss.warn) parts.push(`${iss.warn} ${this.statusMarks.warn}`);
      return parts.length ? parts.join(" · ") : "all met";
    },
    /**
     * Lane by lane, or just a length. Turning lanes off keeps their length;
     * turning them on keeps the lanes if they are that length already, and
     * otherwise starts from lanes about 12 ft wide that add up to it.
     */
    setUseLanes(on) {
      on = !!on;
      if (on === this.useLanes) return;
      const fromLanes = crossingGeometry(this.lanes, { toFarCurb: this.toFarCurb }).timedDistance;
      if (on) {
        const D = numberOr(this.distance, NaN);
        if (D > 0 && Math.abs(fromLanes - D) > 0.5) {
          this.lanes = withIds(lanesForLength(D));
          this.toFarCurb = true;
        }
      } else if (fromLanes > 0) {
        this.distance = Math.round(fromLanes * 10) / 10;
      }
      this.useLanes = on;
    },
    /** Every setting back to its default, no longer any scenario. */
    startOver() {
      Object.assign(this, DEFAULTS);
      this.lanes = withIds(presetLanes(DEFAULTS.preset));
      this.activeLetter = null;
      this.dropped = null;
      this.restart();
    },
    usePreset(id) {
      this.lanes = withIds(presetLanes(id));
    },
    addLane() {
      const last = this.lanes[this.lanes.length - 1];
      const type = last && laneType(last.type).traffic ? last.type : "travel";
      this.lanes.push(...withIds([{ type, width: LANE_TYPES[type].width }]));
    },
    removeLane(index) {
      if (this.lanes.length > 1) this.lanes.splice(index, 1);
    },
    isSpeed(value) {
      // the slider steps in tenths, which float arithmetic leaves ragged
      return Math.abs(this.speedValue - value) < 1e-6;
    },
    useSpeed(choice) {
      this.speed = choice.value;
      if (choice.extended) this.extendedPress = true;
    },
    beaconOn(side) {
      if (!this.rrfb.ok || this.t >= this.rrfb.duration) return false;
      // the two beacons take turns, each 0.4 s of every 0.8 s sequence
      const inCycle = ((this.t % 0.8) + 0.8) % 0.8;
      return side === 0 ? inCycle < 0.4 : inCycle >= 0.4;
    },
    /* Formatting */
    fmtNum(x) {
      return Number.isInteger(x) ? String(x) : x.toFixed(1);
    },
    fmtS(x) {
      return `${(Math.round(x * 10) / 10).toFixed(1)} s`;
    },
    fmtFt(x) {
      return `${Math.round(x)} ft`;
    },
    fmtSpeed(x) {
      return Number.isFinite(x) ? `${x.toFixed(1)} ft/s` : "—";
    },
    fmtValue(x, unit) {
      return `${x < 0 ? "−" : ""}${num1(Math.abs(x))} ${unit}`;
    },
    /** +4 s, −3.5 s, or "no change". */
    fmtDelta(d, unit) {
      if (!d) return "no change";
      return `${d > 0 ? "+" : "−"}${num1(Math.abs(d))} ${unit}`;
    },
    /* Playback */
    togglePlay() {
      if (this.playing) this.pause();
      else this.play();
    },
    play() {
      if (this.playing) return;
      if (this.t >= this.motionEnd) this.t = 0;
      this.playing = true;
      this.lastFrame = null;
      this.frame = requestAnimationFrame(this.tick);
    },
    pause() {
      this.playing = false;
      if (this.frame) cancelAnimationFrame(this.frame);
      this.frame = null;
    },
    restart() {
      this.t = 0;
    },
    tick(now) {
      if (!this.playing) return;
      const end = this.motionEnd;
      if (this.lastFrame !== null && !this.scrubbing && end > 0) {
        // A background tab stops frames; do not jump the whole gap on return.
        const dt = Math.min(0.1, (now - this.lastFrame) / 1000) * this.playbackSpeed;
        let next = this.t + dt;
        if (next >= end) {
          // hold on the last frame for a moment before looping
          this.held = (this.held || 0) + dt;
          if (this.held >= LOOP_PAUSE) {
            this.held = 0;
            if (!this.loop) {
              this.t = end;
              this.pause();
              return;
            }
            next = 0;
          } else {
            next = end;
          }
        } else {
          this.held = 0;
        }
        this.t = next;
      }
      this.lastFrame = now;
      this.frame = requestAnimationFrame(this.tick);
    },
    timeAt(event) {
      const svg = this.$refs.timeline;
      if (!svg || !this.line) return this.t;
      const rect = svg.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / rect.width) * this.line.width;
      const f = (px - this.line.left) / (this.line.right - this.line.left);
      return Math.min(this.line.end, Math.max(0, f * this.line.end));
    },
    startScrub(event) {
      this.scrubbing = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      this.t = this.timeAt(event);
    },
    moveScrub(event) {
      if (this.scrubbing) this.t = this.timeAt(event);
    },
    endScrub() {
      this.scrubbing = false;
    },
    scrubKey(event) {
      if (!this.line) return;
      const end = this.line.end;
      const moves = { ArrowLeft: -0.5, ArrowRight: 0.5, ArrowDown: -0.5, ArrowUp: 0.5, PageDown: -5, PageUp: 5 };
      if (event.key in moves) {
        this.pause();
        this.t = Math.min(end, Math.max(0, this.t + moves[event.key]));
      } else if (event.key === "Home") {
        this.pause();
        this.t = 0;
      } else if (event.key === "End") {
        this.pause();
        this.t = end;
      } else if (event.key === " ") {
        this.togglePlay();
      } else {
        return;
      }
      event.preventDefault();
    },
  },
};
</script>

<style scoped>
.ped-layout {
  display: grid;
  grid-template-columns: minmax(320px, 440px) minmax(0, 1fr);
  grid-template-areas:
    "setup output"
    "inputs output";
  grid-template-rows: auto 1fr;
  column-gap: 16px;
  align-items: start;
}
.ped-area-setup {
  grid-area: setup;
}
/* Signal times: what a scenario saves */
.times-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}
.times-split {
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
}
.time-field {
  margin-top: 12px;
}
.time-field .slider-field {
  margin-bottom: 0;
}
.time-field__note {
  margin: 2px 0 0;
  font-size: 0.78rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 6px;
  color: rgba(var(--v-theme-on-surface), 0.75);
}
.time-field__tag {
  display: inline-block;
  padding: 0 6px;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  background: rgba(var(--v-theme-on-surface), 0.08);
  color: rgba(var(--v-theme-on-surface), 0.8);
}
.time-field--set .time-field__tag {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}
.ped-area-inputs {
  grid-area: inputs;
}
.ped-area-output {
  grid-area: output;
  position: sticky;
}
@media (max-width: 1100px) {
  .ped-layout {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "setup"
      "output"
      "inputs";
  }
  .ped-area-output {
    position: static;
  }
}
.setup-card {
  padding: 16px;
  margin-bottom: 16px;
  border-radius: 12px;
  text-align: left;
}
.setup-card__head {
  margin-bottom: 12px;
}
.setup-card__title {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
  text-align: left;
}
.setup-card__hint {
  margin: 4px 0 0;
  font-size: 0.82rem;
  opacity: 0.75;
  text-align: left;
}
.sub-title {
  text-align: left;
  font-size: 0.85rem;
  font-weight: 600;
  margin: 0 0 6px;
}
.steps {
  padding-left: 1.2rem;
}
.formula {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.88rem;
  background: rgba(var(--v-theme-on-surface), 0.05);
  border-radius: 8px;
  padding: 8px 12px;
}
.kind-toggle {
  width: 100%;
}
.kind-toggle .v-btn {
  flex: 1 1 0;
}
.preset-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
}
.preset-row__label {
  font-size: 0.8rem;
  opacity: 0.75;
  margin-right: 2px;
}
.lane-list {
  list-style: none;
  padding: 0;
  margin: 0 0 10px;
}
.lane-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.lane-row__index {
  flex: 0 0 18px;
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  opacity: 0.6;
  text-align: right;
}
.lane-row__type {
  flex: 1 1 150px;
  min-width: 0;
}
.lane-row__width {
  flex: 0 0 104px;
}
.lane-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
}
.distance-line {
  font-size: 0.88rem;
}
.slider-field {
  margin-bottom: 12px;
}
.mode-toggle {
  flex-wrap: wrap;
  height: auto !important;
}
.lpi-advice {
  font-size: 0.85rem;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
}
.extended {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  align-items: flex-start;
  margin-top: 10px;
}
/* a SliderField needs about 250px; on a phone it drops under the plaque */
.extended__fields {
  flex: 1 1 250px;
  min-width: 0;
}
/* The R10-32P plaque, roughly to its 9 x 15 proportions */
.r10-32p {
  flex: 0 0 auto;
  width: 66px;
  padding: 6px 3px;
  background: #fff;
  color: #111;
  border: 2px solid #111;
  outline: 2px solid #fff;
  box-shadow: 0 0 0 3px #cbd5e1;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  font: 700 8px/1.25 Helvetica, Arial, sans-serif;
  letter-spacing: 0.02em;
  text-align: center;
}
.start-over {
  text-align: right;
  margin-top: 8px;
}

/* The simple calculator's length, when the lanes set it */
.lane-distance__label {
  font-size: 0.85rem;
  font-weight: 500;
  margin-right: 8px;
}
.lane-distance__value {
  font-size: 1.25rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

/* The site styles every table (borders, grey header cells); these draw their own */
.speed-table,
.compare-table,
.math-table {
  border: 0;
  font-family: inherit;
}
.speed-table th,
.speed-table td,
.compare-table th,
.compare-table td,
.math-table th,
.math-table td {
  border: 0;
  background: transparent;
}

/* Advanced settings */
.advanced-head {
  margin: 4px 0 10px;
}
.advanced {
  text-align: left;
}
.advanced :deep(.v-expansion-panel-title) {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 12px;
  align-items: baseline;
  padding-top: 14px;
  padding-bottom: 14px;
}
.adv-title {
  font-weight: 600;
  font-size: 0.95rem;
}
.adv-summary {
  font-size: 0.8rem;
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
  margin-right: 8px;
}
.speed-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
}
.speed-table th,
.speed-table td {
  padding: 4px 6px;
  text-align: right;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.speed-table th:first-child {
  text-align: left;
  padding-left: 0;
}
.speed-table thead th {
  font-weight: 600;
  font-size: 0.78rem;
  opacity: 0.75;
}
.speed-table tbody th {
  font-weight: 500;
}
.speed-table td {
  white-space: nowrap;
}
.speed-table__note {
  display: block;
  font-size: 0.72rem;
  font-weight: 400;
  opacity: 0.65;
}
.speed-table__now th,
.speed-table__now td {
  background: rgba(var(--v-theme-primary), 0.1);
  font-weight: 700;
}
.speed-table__now th:first-child {
  padding-left: 6px;
}

/* Scenarios */
.compare-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.compare-lock {
  width: 20px;
  height: 20px;
  fill: rgb(var(--v-theme-primary));
  flex: 0 0 auto;
}
.scenario-list {
  list-style: none;
  padding: 0;
  margin: 4px 0 0;
}
.scenario {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 4px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
.scenario--current {
  background: rgba(var(--v-theme-primary), 0.07);
  border-radius: 8px;
}
.scenario--other {
  opacity: 0.6;
}
.scenario__letter {
  flex: 0 0 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.9rem;
  border: 2px solid rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-primary));
}
.scenario__letter--base {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}
.scenario__main {
  flex: 1 1 auto;
  min-width: 0;
}
/* the site styles every text input as a boxed form field; this one is inline */
input.scenario__name[type="text"] {
  display: block;
  width: 100%;
  margin: 0;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  color: inherit;
  border: 0;
  border-bottom: 1px dashed transparent;
  border-radius: 0;
  padding: 1px 0;
  background: transparent;
}
input.scenario__name[type="text"]:hover,
input.scenario__name[type="text"]:focus {
  border-bottom-color: rgba(var(--v-theme-on-surface), 0.4);
  outline: none;
}
.scenario__name::placeholder {
  color: inherit;
  opacity: 0.55;
  font-weight: 500;
}
.scenario__desc {
  font-size: 0.78rem;
  opacity: 0.72;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.scenario__actions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 0 0 auto;
}
.scenario-set {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  margin-top: 12px;
}
.scenario__state {
  display: inline-block;
  margin-right: 4px;
  padding: 0 5px;
  border-radius: 5px;
  font-size: 0.7rem;
  font-weight: 700;
  background: rgba(var(--v-theme-primary), 0.14);
  color: rgb(var(--v-theme-primary));
}
.scenario__state--dirty {
  background: #fef3c7;
  color: #78350f;
}
.scenario-dropped {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  margin-top: 10px;
  font-size: 0.82rem;
}
.unsaved-list {
  list-style: none;
  margin: 10px 0 0;
  padding: 8px 10px;
  border-radius: 8px;
  background: #fffbeb;
  font-size: 0.82rem;
  font-variant-numeric: tabular-nums;
}
.unsaved-list li + li {
  margin-top: 2px;
}
.unsaved-list__label {
  display: inline-block;
  min-width: 8.5rem;
  opacity: 0.8;
}
.scenario-set .setup-card__hint {
  margin: 0;
}
.scenario-scroll {
  overflow-x: auto;
  margin-top: 14px;
}
.compare-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
  font-variant-numeric: tabular-nums;
}
.compare-table th,
.compare-table td {
  padding: 4px 8px;
  text-align: right;
  vertical-align: top;
}
.compare-table td {
  white-space: nowrap;
}
.compare-table th:first-child {
  text-align: left;
  padding-left: 0;
  font-weight: 500;
}
.compare-table thead th {
  font-weight: 600;
  font-size: 0.78rem;
  vertical-align: bottom;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}
/* the row labels stay put while many scenarios scroll past */
.scenario-table th:first-child {
  position: sticky;
  left: 0;
  z-index: 1;
  background: rgb(var(--v-theme-surface));
  min-width: 9rem;
}
.scenario-table .is-base {
  background: rgba(var(--v-theme-primary), 0.08);
}
.col-letter {
  display: block;
  font-size: 0.95rem;
  font-weight: 700;
}
.col-name {
  display: block;
  font-weight: 500;
  max-width: 9rem;
  margin-left: auto;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.col-tag {
  display: block;
  font-weight: 400;
  font-size: 0.72rem;
  opacity: 0.7;
}
.cell-value {
  display: block;
}
.cell-set {
  display: inline-block;
  margin-right: 4px;
  padding: 0 4px;
  border-radius: 4px;
  font-size: 0.66rem;
  font-weight: 700;
  vertical-align: 1px;
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}
.cell-delta {
  display: block;
  font-size: 0.74rem;
  font-weight: 700;
  opacity: 0.8;
}
.compare-table__total th,
.compare-table__total td {
  border-top: 2px solid rgba(var(--v-theme-on-surface), 0.6);
  font-weight: 700;
}
.compare-table__more tr:first-child th,
.compare-table__more tr:first-child td {
  padding-top: 12px;
}
/* faded with colour, not opacity: an opaque label must hide what scrolls under it */
.compare-table__more th:first-child,
.compare-table__settings th:first-child {
  color: rgba(var(--v-theme-on-surface), 0.78);
}
.compare-table__settings td {
  white-space: normal;
  min-width: 5.5rem;
}
.compare-table .table-section {
  text-align: left;
  font-weight: 600;
  font-size: 0.78rem;
  padding: 14px 0 4px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  position: static;
  background: transparent;
}
.compare-table__late {
  color: #b91c1c;
}
.landing-tag {
  display: inline-block;
  padding: 0 6px;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
}
.landing-tag--fdw {
  background: #ccfbf1;
  color: #134e4a;
}
.landing-tag--yellow {
  background: #fef08a;
  color: #422006;
}
.landing-tag--red {
  background: #fecaca;
  color: #7f1d1d;
}
.landing-tag--after {
  background: #7f1d1d;
  color: #fff;
}
.compare-bars {
  display: block;
  width: 100%;
  height: auto;
  margin-top: 12px;
}
.compare-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.tile-delta {
  display: inline-block;
  margin-top: 6px;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
  font-variant-numeric: tabular-nums;
}

/* Results */
.result-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.result-tile {
  flex: 1 1 200px;
  border-radius: 12px;
  padding: 12px 16px;
  color: #fff;
}
.result-tile--walk {
  background: #1e293b;
}
.result-tile--fdw {
  background: #c2410c;
}
.result-tile--rrfb {
  background: #92400e;
}
.result-tile--off {
  background: #94a3b8;
}
.result-tile__head {
  display: flex;
  align-items: center;
  gap: 6px;
}
.result-glyph {
  width: 20px;
  height: 20px;
  fill: currentColor;
}
.result-tile--walk .result-glyph {
  fill: #f8fafc;
}
.result-tile--fdw .result-glyph {
  fill: #ffedd5;
}
.rrfb-glyph {
  display: inline-flex;
  gap: 3px;
}
.rrfb-glyph i {
  display: block;
  width: 11px;
  height: 6px;
  border-radius: 1px;
  background: #fbbf24;
}
.result-tile .metric-label,
.result-tile .muted {
  color: rgba(255, 255, 255, 0.88);
  opacity: 1;
}
.result-value {
  font-size: 2.6rem;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.result-unit {
  font-size: 1.1rem;
  font-weight: 600;
  margin-left: 4px;
}
.metric-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  opacity: 0.75;
}
.muted {
  opacity: 0.7;
  font-size: 0.8rem;
}
.verdict {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  border-left: 5px solid;
}
.verdict__dot {
  flex: 0 0 auto;
  width: 12px;
  height: 12px;
  margin-top: 4px;
  border-radius: 50%;
}
.verdict__title {
  font-weight: 700;
}
.verdict__text {
  font-size: 0.88rem;
}
.verdict__text--more {
  margin-top: 4px;
  opacity: 0.85;
}
.verdict--fdw {
  background: #ecfdf5;
  border-color: #0f766e;
}
.verdict--fdw .verdict__dot {
  background: #0f766e;
}
.verdict--yellow {
  background: #fefce8;
  border-color: #ca8a04;
}
.verdict--yellow .verdict__dot {
  background: #eab308;
}
.verdict--red {
  background: #fef2f2;
  border-color: #dc2626;
}
.verdict--red .verdict__dot {
  background: #ef4444;
}
.verdict--after {
  background: #fee2e2;
  border-color: #7f1d1d;
}
.verdict--after .verdict__dot {
  background: #7f1d1d;
}
/* three across, or two on a phone: six figures never leave one hanging */
.figure-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}
@media (max-width: 520px) {
  .figure-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.figure {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  border-radius: 10px;
  padding: 6px 10px;
}
.figure-value {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.figure-label {
  font-size: 0.72rem;
  opacity: 0.7;
}
.checks {
  list-style: none;
  padding: 0;
  margin: 12px 0 0;
}
.check,
.speed-note {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 5px 0;
  font-size: 0.86rem;
}
.check + .check {
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}
.speed-note {
  margin-top: -4px;
}
.check__badge {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: #fff;
  transform: translateY(3px);
}
.check__text {
  flex: 1 1 auto;
}
.check__ref {
  flex: 0 0 auto;
  font-size: 0.74rem;
  opacity: 0.65;
  white-space: nowrap;
}
.check--pass .check__badge {
  background: #15803d;
}
.check--warn .check__badge {
  background: #b45309;
}
.check--fail .check__badge {
  background: #b91c1c;
}
.check--info .check__badge {
  background: #475569;
  font-style: italic;
  font-family: Georgia, serif;
}
.math-table {
  border-collapse: collapse;
  font-size: 0.85rem;
  margin-top: 4px;
}
.math-table th {
  text-align: left;
  font-weight: 600;
  padding: 2px 12px 2px 0;
  white-space: nowrap;
  vertical-align: top;
}
.math-table td {
  padding: 2px 0;
  font-variant-numeric: tabular-nums;
}

/* The drawing */
.state-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
}
.state-chip {
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.15);
  white-space: nowrap;
}
.state-chip--time {
  min-width: 74px;
}
.state-chip--walk,
.state-chip--lpi {
  background: #ccfbf1;
  border-color: #5eead4;
}
.state-chip--fdw {
  background: #ffedd5;
  border-color: #fb923c;
}
.state-chip--dw {
  background: #fed7aa;
  border-color: #c2410c;
}
.state-chip--green {
  background: #dcfce7;
  border-color: #16a34a;
}
.state-chip--yellow {
  background: #fef9c3;
  border-color: #ca8a04;
}
.state-chip--red {
  background: #fee2e2;
  border-color: #dc2626;
}
.state-chip--flash {
  background: #fef3c7;
  border-color: #f59e0b;
}
.state-chip--dark {
  background: #f1f5f9;
}
.scene-wrap {
  width: 100%;
  overflow: hidden;
  border-radius: 8px;
}
.ped-scene,
.ped-timeline {
  display: block;
  width: 100%;
  height: auto;
}
.ped-timeline {
  margin-top: 8px;
  cursor: ew-resize;
  touch-action: none;
  border-radius: 6px;
}
.ped-timeline:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
/* the scene's own background, so a line behind a label stops short of it */
.halo {
  paint-order: stroke;
  stroke: #e9efe7;
  stroke-width: 4px;
  stroke-linejoin: round;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  font-size: 0.78rem;
  opacity: 0.85;
  margin-top: 4px;
}
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.swatch {
  display: inline-block;
  width: 12px;
  height: 8px;
  border-radius: 2px;
}
.swatch--dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.player {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}
.loop-switch {
  flex: 0 0 auto;
}
</style>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import { LOCALE_META, type Locale } from "@/i18n/index.ts";

interface Props {
  describedBy?: string;
  endDate?: string;
  invalid?: boolean;
  labelId?: string;
  locale?: Locale;
  popoverId: string;
  startDate: string;
}

interface DayCell {
  day: number;
  dayOfWeek: number;
  isDisabled: boolean;
  isEnd: boolean;
  isInRange: boolean;
  isLastOfMonth: boolean;
  iso: string;
  isStart: boolean;
  isToday: boolean;
  label: string;
}

interface MonthBlock {
  cells: (DayCell | null)[];
  key: string;
  label: string;
  month: number;
  year: number;
}

const props = withDefaults(defineProps<Props>(), {
  describedBy: undefined,
  endDate: "",
  invalid: false,
  labelId: undefined,
  locale: "en",
});

const emit = defineEmits<{
  save: [payload: { endDate: string; startDate: string }];
  "update:endDate": [value: string];
  "update:startDate": [value: string];
}>();

function toIsoDate(value: Date): string {
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${value.getFullYear()}-${month}-${day}`;
}

function parseIsoDate(iso: string): Date | null {
  if (!iso) {
    return null;
  }
  const [year, month, day] = iso.split("-", 3).map(Number);
  if (
    year === undefined
    || month === undefined
    || day === undefined
    || Number.isNaN(year)
    || Number.isNaN(month)
    || Number.isNaN(day)
  ) {
    return null;
  }
  return new Date(year, month - 1, day);
}

function formatDotDate(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) {
    return "";
  }
  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${parsed.getFullYear()}`;
}

function diffDays(startIso: string, endIso: string): number {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end) {
    return 0;
  }
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

const bcp47 = computed(() => LOCALE_META[props.locale].bcp47);

const WEEKDAY_LABELS = computed(() => {
  const formatter = new Intl.DateTimeFormat(bcp47.value, { weekday: "short" });
  // 2026-01-04 is a Sunday; iterate Sun..Sat for localized weekday column headers.
  return Array.from({ length: 7 }, (_, idx) =>
    formatter
      .format(new Date(2026, 0, 4 + idx))
      .replace(/\.$/u, "")
      .toUpperCase(),
  );
});
const MOBILE_MONTH_COUNT = 6;

const today = new Date();
const todayIso = toIsoDate(today);
const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

const popoverRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const draftStart = ref(props.startDate);
const draftEnd = ref(props.endDate);
const hoveredIso = ref("");
const activeField = ref<"start" | "end">("start");
const viewYear = ref(today.getFullYear());
const viewMonth = ref(today.getMonth());

watch(
  () => [props.startDate, props.endDate] as const,
  ([nextStart, nextEnd]) => {
    draftStart.value = nextStart;
    draftEnd.value = nextEnd;
  },
);

const effectiveRange = computed(() => {
  const start = draftStart.value;
  let end = draftEnd.value;
  if (start && !end && hoveredIso.value && hoveredIso.value > start) {
    end = hoveredIso.value;
  }
  return { end, start };
});

function buildMonthBlock(year: number, month: number): MonthBlock {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const { start, end } = effectiveRange.value;
  const cells: (DayCell | null)[] = Array.from({ length: startOffset }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cellDate = new Date(year, month, day);
    const iso = toIsoDate(cellDate);
    const isStart = Boolean(start && iso === start);
    const isEnd = Boolean(end && iso === end);
    const isInRange = Boolean(start && end && iso > start && iso < end);

    cells.push({
      day,
      dayOfWeek: cellDate.getDay(),
      isDisabled: iso < todayIso,
      isEnd,
      isInRange,
      isLastOfMonth: day === daysInMonth,
      isStart,
      isToday: iso === todayIso,
      iso,
      label: new Intl.DateTimeFormat(bcp47.value, { dateStyle: "long" }).format(cellDate),
    });
  }

  return {
    cells,
    key: `${year}-${month}`,
    label: new Intl.DateTimeFormat(bcp47.value, { month: "long", year: "numeric" }).format(
      firstDay,
    ),
    month,
    year,
  };
}

const desktopMonths = computed<MonthBlock[]>(() => {
  const left = buildMonthBlock(viewYear.value, viewMonth.value);
  const nextDate = new Date(viewYear.value, viewMonth.value + 1, 1);
  const right = buildMonthBlock(nextDate.getFullYear(), nextDate.getMonth());
  return [left, right];
});

const mobileMonths = computed<MonthBlock[]>(() =>
  Array.from({ length: MOBILE_MONTH_COUNT }, (_, offset) => {
    const date = new Date(viewYear.value, viewMonth.value + offset, 1);
    return buildMonthBlock(date.getFullYear(), date.getMonth());
  }),
);

const canShiftPrev = computed(() => {
  const viewStart = new Date(viewYear.value, viewMonth.value, 1);
  return viewStart.getTime() > currentMonthStart.getTime();
});

const nightsCount = computed(() => {
  if (!draftStart.value || !draftEnd.value) {
    return 0;
  }
  return Math.max(0, diffDays(draftStart.value, draftEnd.value));
});

const savedNightsCount = computed(() => {
  if (!props.startDate || !props.endDate) {
    return 0;
  }
  return Math.max(0, diffDays(props.startDate, props.endDate));
});

const triggerText = computed(() => {
  if (!props.startDate) {
    return "";
  }
  const startFormatted = formatDotDate(props.startDate);
  if (!props.endDate) {
    return startFormatted;
  }
  return `${startFormatted} – ${formatDotDate(props.endDate)}`;
});

const formattedDraftStart = computed(() => formatDotDate(draftStart.value) || "DD.MM.YYYY");
const formattedDraftEnd = computed(() => formatDotDate(draftEnd.value) || "DD.MM.YYYY");

function shiftMonth(delta: -1 | 1) {
  if (delta === -1 && !canShiftPrev.value) {
    return;
  }
  const next = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = next.getFullYear();
  viewMonth.value = next.getMonth();
}

function handleDayClick(iso: string) {
  if (iso < todayIso) {
    return;
  }
  hoveredIso.value = "";

  if (activeField.value === "end" && draftStart.value && iso >= draftStart.value) {
    draftEnd.value = iso === draftStart.value ? "" : iso;
    activeField.value = "start";
    return;
  }

  if (!draftStart.value || (draftStart.value && draftEnd.value) || iso < draftStart.value) {
    draftStart.value = iso;
    draftEnd.value = "";
    activeField.value = "end";
    return;
  }

  if (iso === draftStart.value) {
    draftEnd.value = "";
    activeField.value = "end";
    return;
  }

  draftEnd.value = iso;
  activeField.value = "start";
}

function handleDayEnter(iso: string) {
  if (draftStart.value && !draftEnd.value && iso >= draftStart.value) {
    hoveredIso.value = iso;
  }
}

function handleGridLeave() {
  hoveredIso.value = "";
}

function clearSelection() {
  draftStart.value = "";
  draftEnd.value = "";
  hoveredIso.value = "";
  activeField.value = "start";
}

function saveDates() {
  emit("update:startDate", draftStart.value);
  emit("update:endDate", draftEnd.value);
  emit("save", { endDate: draftEnd.value, startDate: draftStart.value });
  popoverRef.value?.hidePopover();
  triggerRef.value?.focus();
}

function closePopover() {
  draftStart.value = props.startDate;
  draftEnd.value = props.endDate;
  hoveredIso.value = "";
  popoverRef.value?.hidePopover();
  triggerRef.value?.focus();
}

async function handleToggle(event: Event) {
  const toggleEvent = event as ToggleEvent;
  if (toggleEvent.newState === "open") {
    draftStart.value = props.startDate;
    draftEnd.value = props.endDate;
    activeField.value = draftStart.value && !draftEnd.value ? "end" : "start";
    const anchorDate = parseIsoDate(props.startDate);
    if (anchorDate && anchorDate.getTime() >= currentMonthStart.getTime()) {
      viewYear.value = anchorDate.getFullYear();
      viewMonth.value = anchorDate.getMonth();
    } else {
      viewYear.value = today.getFullYear();
      viewMonth.value = today.getMonth();
    }
    await nextTick();
    popoverRef.value?.focus();
  } else {
    hoveredIso.value = "";
  }
}

function getDayCellClasses(cell: DayCell) {
  const { start, end } = effectiveRange.value;
  const hasRange = Boolean(start && end && end > start);
  return {
    "is-disabled": cell.isDisabled,
    "is-end": cell.isEnd,
    "is-in-range": cell.isInRange,
    "is-range-cap-end":
      hasRange && (cell.isEnd || (cell.isInRange && (cell.dayOfWeek === 6 || cell.isLastOfMonth))),
    "is-range-cap-start":
      hasRange && (cell.isStart || (cell.isInRange && (cell.dayOfWeek === 0 || cell.day === 1))),
    "is-range-end-connected": hasRange && cell.isEnd && cell.dayOfWeek !== 0 && cell.day !== 1,
    "is-range-start-connected":
      hasRange && cell.isStart && cell.dayOfWeek !== 6 && !cell.isLastOfMonth,
    "is-selected": cell.isStart || cell.isEnd,
    "is-start": cell.isStart,
    "is-today": cell.isToday,
  };
}

defineExpose({
  focus() {
    triggerRef.value?.focus();
  },
});
</script>

<template>
  <div class="date-picker_root">
    <button
      ref="triggerRef"
      type="button"
      class="date-picker_trigger"
      :class="{ 'is-empty': !triggerText }"
      :popovertarget="popoverId"
      :aria-labelledby="labelId"
      aria-haspopup="dialog"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="describedBy"
    >
      <span class="date-picker_trigger-main">
        <svg
          aria-hidden="true"
          class="date-picker_trigger-icon solar solar-calendar-range-broken"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke-width="1.5"
        >
          <path
            d="M7 12.75H12M12 16.75H17"
            stroke-linecap="round"
            stroke="currentColor"
          />
          <path
            d="M7 16.75H7.0001"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke="currentColor"
          />
          <path
            d="M17 12.75H17.0001"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke="currentColor"
          />
          <path
            d="M14 21.75H10C6.22876 21.75 4.34315 21.75 3.17157 20.5784C2 19.4069 2 17.5212 2 13.75V11.75C2 7.97876 2 6.09315 3.17157 4.92157C4.34315 3.75 6.22876 3.75 10 3.75H14C17.7712 3.75 19.6569 3.75 20.8284 4.92157C22 6.09315 22 7.97876 22 11.75V13.75C22 17.5212 22 19.4069 20.8284 20.5784C20.1752 21.2316 19.3001 21.5206 18 21.6485"
            stroke-linecap="round"
            stroke="currentColor"
          />
          <path
            d="M7 3.78496V2.25"
            stroke-linecap="round"
            stroke="currentColor"
          />
          <path
            d="M17 3.78496V2.25"
            stroke-linecap="round"
            stroke="currentColor"
          />
          <path
            d="M21.965 8.75H16.6249H10.7499M5.87488 8.75H2.03485"
            stroke-linecap="round"
            stroke="currentColor"
          />
        </svg>
        <span class="date-picker_trigger-value">
          {{ triggerText || "Select travel dates" }}
        </span>
      </span>
      <span
        v-if="savedNightsCount > 0"
        class="date-picker_trigger-badge"
      >
        {{ savedNightsCount }} {{ savedNightsCount === 1 ? "night" : "nights" }}
      </span>
    </button>

    <div
      :id="popoverId"
      ref="popoverRef"
      popover
      tabindex="-1"
      class="date-picker_popover theme-light"
      role="dialog"
      aria-label="Select your travel dates"
      @toggle="handleToggle"
    >
      <div class="date-picker_shell">
        <!-- Mobile Sheet Header & Floating Start/End Inputs (matches CALENDAR.webp shape) -->
        <div class="date-picker_mobile-head">
          <button
            type="button"
            class="date-picker_grabber-btn"
            aria-label="Close calendar"
            @click="closePopover"
          >
            <span
              aria-hidden="true"
              class="date-picker_grabber"
            />
          </button>

          <p class="date-picker_mobile-title">Select your travel dates</p>

          <div class="date-picker_fields">
            <button
              type="button"
              class="date-picker_field-box"
              :class="{ 'is-active': activeField === 'start', 'is-filled': Boolean(draftStart) }"
              @click="activeField = 'start'"
            >
              <span class="date-picker_field-label">Start date</span>
              <span class="date-picker_field-content">
                <svg
                  aria-hidden="true"
                  class="date-picker_field-icon"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M5 17V4h7v13M3 17h14M12 8h3v9M8 7.5h1M8 10.5h1" />
                </svg>
                <span>{{ formattedDraftStart }}</span>
              </span>
            </button>

            <button
              type="button"
              class="date-picker_field-box"
              :class="{ 'is-active': activeField === 'end', 'is-filled': Boolean(draftEnd) }"
              @click="activeField = 'end'"
            >
              <span class="date-picker_field-label">End date</span>
              <span class="date-picker_field-content">
                <svg
                  aria-hidden="true"
                  class="date-picker_field-icon"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M5 17V4h10v13M3 17h14M9 17v-3h2v3M8 7.5h4M8 10.5h4" />
                </svg>
                <span>{{ formattedDraftEnd }}</span>
              </span>
            </button>
          </div>

          <div
            class="date-picker_weekdays is-sticky"
            aria-hidden="true"
          >
            <span
              v-for="weekday in WEEKDAY_LABELS"
              :key="`m-${weekday}`"
              class="date-picker_weekday"
            >
              {{ weekday }}
            </span>
          </div>
        </div>

        <!-- Desktop Dual-Month Grid with Vertical Dashed Divider -->
        <div class="date-picker_desktop-months">
          <section
            v-for="(monthBlock, idx) in desktopMonths"
            :key="monthBlock.key"
            class="date-picker_month"
            :aria-label="monthBlock.label"
          >
            <div class="date-picker_month-head">
              <button
                v-if="idx === 0"
                type="button"
                class="date-picker_nav-btn"
                :disabled="!canShiftPrev"
                aria-label="Previous month"
                @click="shiftMonth(-1)"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M12.5 5L7.5 10l5 5" />
                </svg>
              </button>
              <span
                v-else
                aria-hidden="true"
                class="date-picker_nav-spacer"
              />

              <strong class="date-picker_month-label">{{ monthBlock.label }}</strong>

              <button
                v-if="idx === 1"
                type="button"
                class="date-picker_nav-btn"
                aria-label="Next month"
                @click="shiftMonth(1)"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M7.5 5l5 5-5 5" />
                </svg>
              </button>
              <span
                v-else
                aria-hidden="true"
                class="date-picker_nav-spacer"
              />
            </div>

            <div
              class="date-picker_weekdays"
              aria-hidden="true"
            >
              <span
                v-for="weekday in WEEKDAY_LABELS"
                :key="`${monthBlock.key}-${weekday}`"
                class="date-picker_weekday"
              >
                {{ weekday }}
              </span>
            </div>

            <div class="date-picker_days">
              <template
                v-for="(cell, cellIdx) in monthBlock.cells"
                :key="cell ? cell.iso : `${monthBlock.key}-blank-${cellIdx}`"
              >
                <span
                  v-if="cell === null"
                  aria-hidden="true"
                  class="date-picker_blank"
                />
                <div
                  v-else
                  class="date-picker_cell"
                  :class="getDayCellClasses(cell)"
                >
                  <button
                    type="button"
                    class="date-picker_day"
                    :disabled="cell.isDisabled"
                    :aria-label="cell.label"
                    :aria-pressed="cell.isStart || cell.isEnd"
                    :aria-current="cell.isToday ? 'date' : undefined"
                    @click="handleDayClick(cell.iso)"
                    @mouseenter="handleDayEnter(cell.iso)"
                    @mouseleave="handleGridLeave"
                    @focus="handleDayEnter(cell.iso)"
                    @blur="handleGridLeave"
                  >
                    {{ cell.day }}
                  </button>
                </div>
              </template>
            </div>
          </section>
        </div>

        <!-- Mobile Vertically Stacked Scrollable Months -->
        <div class="date-picker_mobile-months">
          <section
            v-for="(monthBlock, idx) in mobileMonths"
            :key="`mobile-${monthBlock.key}`"
            class="date-picker_month"
            :aria-label="monthBlock.label"
          >
            <div class="date-picker_mobile-month-head">
              <strong class="date-picker_month-label is-left">{{ monthBlock.label }}</strong>
              <div
                v-if="idx === 0"
                class="date-picker_mobile-nav"
              >
                <button
                  type="button"
                  class="date-picker_nav-btn is-compact"
                  :disabled="!canShiftPrev"
                  aria-label="Previous month"
                  @click="shiftMonth(-1)"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M12.5 5L7.5 10l5 5" />
                  </svg>
                </button>
                <button
                  type="button"
                  class="date-picker_nav-btn is-compact"
                  aria-label="Next month"
                  @click="shiftMonth(1)"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M7.5 5l5 5-5 5" />
                  </svg>
                </button>
              </div>
            </div>
            <div class="date-picker_days">
              <template
                v-for="(cell, cellIdx) in monthBlock.cells"
                :key="cell ? `m-${cell.iso}` : `m-${monthBlock.key}-blank-${cellIdx}`"
              >
                <span
                  v-if="cell === null"
                  aria-hidden="true"
                  class="date-picker_blank"
                />
                <div
                  v-else
                  class="date-picker_cell"
                  :class="getDayCellClasses(cell)"
                >
                  <button
                    type="button"
                    class="date-picker_day"
                    :disabled="cell.isDisabled"
                    :aria-label="cell.label"
                    :aria-pressed="cell.isStart || cell.isEnd"
                    :aria-current="cell.isToday ? 'date' : undefined"
                    @click="handleDayClick(cell.iso)"
                  >
                    {{ cell.day }}
                  </button>
                </div>
              </template>
            </div>
          </section>
        </div>

        <!-- Footer Bar: Boarding-Pass Dashed Seam + Two Half-Circles on Desktop, Pure Full-Width Pill on Mobile -->
        <div class="date-picker_footer">
          <div class="date-picker_fields is-desktop-only">
            <button
              type="button"
              class="date-picker_field-box"
              :class="{ 'is-active': activeField === 'start', 'is-filled': Boolean(draftStart) }"
              @click="activeField = 'start'"
            >
              <span class="date-picker_field-label">Start date</span>
              <span class="date-picker_field-content">
                <svg
                  aria-hidden="true"
                  class="date-picker_field-icon"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M5 17V4h7v13M3 17h14M12 8h3v9M8 7.5h1M8 10.5h1" />
                </svg>
                <span>{{ formattedDraftStart }}</span>
              </span>
            </button>

            <button
              type="button"
              class="date-picker_field-box"
              :class="{ 'is-active': activeField === 'end', 'is-filled': Boolean(draftEnd) }"
              @click="activeField = 'end'"
            >
              <span class="date-picker_field-label">End date</span>
              <span class="date-picker_field-content">
                <svg
                  aria-hidden="true"
                  class="date-picker_field-icon"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M5 17V4h10v13M3 17h14M9 17v-3h2v3M8 7.5h4M8 10.5h4" />
                </svg>
                <span>{{ formattedDraftEnd }}</span>
              </span>
            </button>
          </div>

          <div class="date-picker_footer-actions">
            <span
              v-if="nightsCount > 0"
              class="date-picker_nights-meta"
              aria-live="polite"
            >
              {{ nightsCount }} {{ nightsCount === 1 ? "night" : "nights" }}
            </span>
            <button
              v-if="draftStart"
              type="button"
              class="date-picker_clear-btn"
              @click="clearSelection"
            >
              Clear
            </button>
            <button
              type="button"
              class="date-picker_save-btn"
              :disabled="!draftStart"
              @click="saveDates"
            >
              Save dates
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
@layer components {
  .date-picker_root {
    position: relative;
    inline-size: 100%;
  }

  .date-picker_trigger {
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 2.75rem;
    padding: clamp(0.5rem, calc(0.42rem + 0.4vw), 0.625rem)
      clamp(0.6875rem, calc(0.58rem + 0.5vw), 0.875rem);
    border: var(--border-width) solid var(--light-300);
    border-radius: var(--radius-small);
    background-color: var(--light-200);
    color: var(--dark-900);
    font-family: inherit;
    font-size: 1rem;
    font-weight: var(--primary-regular);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.375rem 0.5rem;
    text-align: start;
    cursor: pointer;
    transition:
      border-color var(--hover-duration) var(--ease-snappy),
      background-color var(--hover-duration) var(--ease-snappy);

    @media (width >= 48rem) {
      flex-wrap: nowrap;
      font-size: 0.875rem;
    }

    &.is-empty {
      color: var(--dark-800);
    }

    &[aria-invalid="true"] {
      border-color: var(--sahara-600);
    }

    @media (hover: hover) {
      &:hover {
        border-color: var(--card-border-hover);
      }
    }
  }

  .date-picker_trigger-main {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-inline-size: 0;
  }

  .date-picker_trigger-icon {
    inline-size: 1.0625rem;
    block-size: 1.0625rem;
    color: var(--gold);
    flex: none;
  }

  .date-picker_trigger-value {
    font-family: var(--mono-family);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .date-picker_trigger-badge {
    flex: none;
    padding: 0.1875rem 0.5rem;
    border-radius: var(--radius-round);
    background-color: var(--light-100);
    border: var(--border-width) solid var(--border);
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    color: var(--gold);
  }

  /* Native Top-Layer Popover: Mobile Rounded Floating Card Sheet -> Desktop Dual-Month Ticket Card */
  .date-picker_popover {
    --_shell-bg: var(--light-200);
    --_inner-radius: calc(var(--card-radius) - var(--card-shell-padding));

    position: fixed;
    inset: 0;
    margin: auto;
    padding: 0;
    inline-size: min(22.5rem, calc(100% - 1rem));
    max-inline-size: calc(100% - 1rem);
    max-block-size: min(88dvh, 41.5rem);
    border: var(--card-border);
    border-radius: clamp(1.25rem, calc(1rem + 2vw), 1.75rem);
    background-color: var(--light-100);
    color: var(--dark-900);
    box-shadow: 0 1.25rem 3.5rem color-mix(in oklch, var(--dark-900) 28%, transparent);
    overflow: hidden;
    overscroll-behavior: contain;

    &::backdrop {
      background-color: color-mix(in oklch, var(--dark-900) 56%, transparent);
      backdrop-filter: blur(0.25rem);
    }

    @media (width >= 48rem) {
      padding: var(--card-shell-padding);
      inline-size: min(46rem, calc(100% - 2rem));
      max-inline-size: 46rem;
      max-block-size: min(90dvh, 39rem);
      border-radius: var(--card-radius);
      background-color: var(--_shell-bg);
      box-shadow: 0 1.5rem 4rem color-mix(in oklch, var(--dark-900) 26%, transparent);
    }
  }

  .date-picker_shell {
    position: relative;
    display: flex;
    flex-direction: column;
    max-block-size: inherit;
    background-color: var(--light-100);
    border-radius: inherit;
    overflow: hidden;

    @media (width >= 48rem) {
      border-radius: var(--_inner-radius);
      border: var(--card-border);
      overflow: visible;
    }
  }

  /* Mobile Sheet Header (matches CALENDAR.webp shape: centered grabber, clean title, slim Start/End boxes, borderless weekday row) */
  .date-picker_mobile-head {
    display: flex;
    flex-direction: column;
    gap: clamp(0.5rem, calc(0.4rem + 0.8vw), 0.75rem);
    padding: 0.5rem clamp(0.75rem, calc(0.5rem + 2vw), 1.25rem) 0.25rem;
    background-color: var(--light-100);

    @media (width >= 48rem) {
      display: none;
    }
  }

  .date-picker_grabber-btn {
    align-self: center;
    min-inline-size: 3.5rem;
    min-block-size: 1.5rem;
    display: grid;
    place-items: center;
    cursor: pointer;
  }

  .date-picker_grabber {
    inline-size: 2.5rem;
    block-size: 0.25rem;
    border-radius: var(--radius-round);
    background-color: color-mix(in oklch, var(--dark-900) 22%, transparent);
  }

  .date-picker_mobile-title {
    margin: 0;
    text-align: center;
    font-size: clamp(0.9375rem, calc(0.85rem + 0.6vw), 1.0625rem);
    font-weight: var(--primary-semibold);
    letter-spacing: -0.01em;
    color: var(--dark-900);
  }

  /* Floating-Label Start / End Outlined Boxes */
  .date-picker_fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(0.4375rem, calc(0.35rem + 0.6vw), 0.625rem);
    padding-block-start: 0.25rem;

    &.is-desktop-only {
      display: none;

      @media (width >= 48rem) {
        display: grid;
        grid-template-columns: repeat(2, minmax(8.5rem, 9.75rem));
        gap: 0.75rem;
        padding-block-start: 0;
      }
    }
  }

  .date-picker_field-box {
    position: relative;
    display: flex;
    align-items: center;
    min-inline-size: 0;
    min-block-size: 2.5rem;
    padding: 0.5rem clamp(0.4375rem, calc(0.3rem + 0.9vw), 0.6875rem);
    border: var(--border-width) solid var(--border);
    border-radius: var(--radius-small);
    background-color: var(--light-100);
    color: var(--text-2);
    text-align: start;
    cursor: pointer;
    transition: border-color var(--hover-duration) var(--ease-snappy);

    @media (width >= 48rem) {
      min-block-size: 2.75rem;
      padding: 0.5625rem 0.75rem;
    }

    &.is-active {
      border-color: var(--dark-900);
    }

    &.is-filled {
      color: var(--dark-900);
    }

    @media (hover: hover) {
      &:hover {
        border-color: var(--dark-800);
      }
    }
  }

  .date-picker_field-label {
    position: absolute;
    inset-block-start: -0.4375rem;
    inset-inline-start: 0.5rem;
    padding-inline: 0.25rem;
    background-color: var(--light-100);
    font-size: 0.6875rem;
    font-weight: var(--primary-medium);
    line-height: 1;
    color: var(--text-2);
  }

  .date-picker_field-content {
    display: inline-flex;
    align-items: center;
    gap: clamp(0.25rem, calc(0.18rem + 0.5vw), 0.4375rem);
    min-inline-size: 0;
    font-family: var(--mono-family);
    font-size: clamp(0.6875rem, calc(0.6rem + 0.45vw), 0.75rem);
    font-weight: var(--primary-medium);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;

    @media (width >= 48rem) {
      font-size: 0.8125rem;
    }
  }

  .date-picker_field-icon {
    inline-size: 0.875rem;
    block-size: 0.875rem;
    color: var(--text-2);
    flex: none;

    @media (width >= 48rem) {
      inline-size: 0.9375rem;
      block-size: 0.9375rem;
    }
  }

  /* Desktop Dual-Month Container with Vertical Dashed Divider + Ticket Half-Circles */
  .date-picker_desktop-months {
    display: none;

    @media (width >= 48rem) {
      position: relative;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      padding-inline: clamp(1rem, calc(0.6rem + 1.5vw), 1.75rem);
    }
  }

  /* Mobile Scrollable Stacked Months (compact dual-month visibility, no visible scrollbar gutter) */
  .date-picker_mobile-months {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 0.5rem clamp(0.75rem, calc(0.5rem + 2vw), 1.25rem) 0.75rem;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    flex: 1;

    @media (width >= 48rem) {
      display: none;
    }
  }

  .date-picker_month {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    @media (width >= 48rem) {
      position: relative;
      gap: 0.625rem;
      padding-block: 1.5rem 1.25rem;

      &:first-child {
        padding-inline-end: 1.5rem;
        border-inline-end: var(--border-width) dashed var(--border);

        /* Top semicircular ticket notch aligned with the vertical dashed divider */
        &::before {
          content: "";
          position: absolute;
          inset-block-start: 0;
          inset-inline-end: calc(-0.5rem - var(--border-width) * 0.5);
          inline-size: 1rem;
          block-size: 0.5rem;
          background-color: var(--_shell-bg);
          border: var(--card-border);
          border-block-start: 0;
          border-radius: 0 0 var(--radius-round) var(--radius-round);
          box-shadow: 0 -0.1875rem 0 0 var(--_shell-bg);
          pointer-events: none;
        }
      }

      &:last-child {
        padding-inline-start: 1.5rem;
      }
    }
  }

  .date-picker_month-head {
    display: grid;
    grid-template-columns: 2.375rem 1fr 2.375rem;
    align-items: center;
    margin-block-end: 0.25rem;
  }

  .date-picker_mobile-month-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .date-picker_mobile-nav {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
  }

  .date-picker_month-label {
    font-size: 1rem;
    font-weight: var(--primary-semibold);
    color: var(--dark-900);
    text-align: center;

    &.is-left {
      text-align: start;
      font-size: 0.875rem;
    }
  }

  .date-picker_nav-btn {
    inline-size: 2.375rem;
    block-size: 2.375rem;
    border-radius: var(--radius-round);
    border: var(--card-border);
    background-color: var(--light-200);
    display: grid;
    place-items: center;
    color: var(--dark-900);
    cursor: pointer;
    transition:
      background-color var(--hover-duration) var(--ease-snappy),
      border-color var(--hover-duration) var(--ease-snappy),
      color var(--hover-duration) var(--ease-snappy),
      transform 150ms var(--ease-snappy);

    &.is-compact {
      inline-size: 2.25rem;
      block-size: 2.25rem;

      @media (pointer: coarse) {
        inline-size: 2.75rem;
        block-size: 2.75rem;
      }
    }

    & svg {
      inline-size: 1.0625rem;
      block-size: 1.0625rem;
    }

    &:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }

    &:not(:disabled):active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover:not(:disabled) {
        background-color: var(--dark-900);
        border-color: var(--dark-900);
        color: var(--light-100);
      }
    }
  }

  .date-picker_nav-spacer {
    inline-size: 2.375rem;
    block-size: 2.375rem;
  }

  .date-picker_weekdays {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    text-align: center;

    &.is-sticky {
      padding-block: 0.125rem 0;
    }
  }

  .date-picker_weekday {
    font-family: var(--primary-family);
    font-size: 0.75rem;
    font-weight: var(--primary-medium);
    letter-spacing: var(--letter-spacing-normal);
    color: var(--text-2);
    padding-block: 0.1875rem;
  }

  /* 7-Column Calendar Grid with Continuous Pill Range Track */
  .date-picker_days {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    row-gap: 0.125rem;

    @media (width >= 48rem) {
      row-gap: 0.25rem;
    }
  }

  .date-picker_blank {
    min-block-size: 2.25rem;

    @media (width >= 48rem) {
      min-block-size: 2.5rem;
    }
  }

  .date-picker_cell {
    position: relative;
    display: grid;
    place-items: center;

    &::before {
      content: "";
      position: absolute;
      inset-block: 0.125rem;
      inset-inline: 0;
      background-color: transparent;
      pointer-events: none;
      z-index: 0;
    }

    &.is-in-range::before {
      background-color: color-mix(in oklch, var(--brand-500) 12%, var(--light-100));
    }

    &.is-range-cap-start::before {
      border-start-start-radius: var(--radius-round);
      border-end-start-radius: var(--radius-round);
    }

    &.is-range-cap-end::before {
      border-start-end-radius: var(--radius-round);
      border-end-end-radius: var(--radius-round);
    }

    &.is-range-start-connected::before {
      inset-inline-start: 50%;
      background-color: color-mix(in oklch, var(--brand-500) 12%, var(--light-100));
    }

    &.is-range-end-connected::before {
      inset-inline-end: 50%;
      background-color: color-mix(in oklch, var(--brand-500) 12%, var(--light-100));
    }
  }

  .date-picker_day {
    position: relative;
    z-index: 1;
    inline-size: clamp(2rem, calc(1.7rem + 1.5vw), 2.375rem);
    block-size: clamp(2rem, calc(1.7rem + 1.5vw), 2.375rem);
    border-radius: var(--radius-round);
    display: grid;
    place-items: center;
    font-family: var(--mono-family);
    font-size: clamp(0.75rem, calc(0.7rem + 0.25vw), 0.8125rem);
    font-weight: var(--primary-medium);
    font-variant-numeric: tabular-nums;
    color: var(--dark-900);
    background-color: transparent;
    cursor: pointer;
    transition:
      background-color 140ms var(--ease-snappy),
      color 140ms var(--ease-snappy),
      transform 150ms var(--ease-snappy);

    @media (width >= 48rem) {
      inline-size: 2.5rem;
      block-size: 2.5rem;
    }

    &:disabled {
      color: color-mix(in oklch, var(--text-2) 45%, transparent);
      cursor: not-allowed;
    }

    &:not(:disabled):active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover:not(:disabled) {
        background-color: var(--light-200);
      }
    }

    .date-picker_cell.is-today & {
      color: var(--gold);
      font-weight: var(--primary-bold);
    }

    .date-picker_cell.is-selected & {
      background-color: var(--dark-900);
      color: var(--light-100);
      font-weight: var(--primary-semibold);
    }
  }

  /* Footer Bar: Clean Full-Width Pill on Mobile, Boarding-Pass Dashed Seam + Two Half-Circles on Desktop */
  .date-picker_footer {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 1.25rem 1.25rem;
    background-color: var(--light-100);

    @media (width >= 48rem) {
      padding: 1.125rem 1.75rem;
      border-block-start: var(--border-width) dashed var(--border);
      border-radius: 0 0 calc(var(--_inner-radius) - var(--border-width))
        calc(var(--_inner-radius) - var(--border-width));

      /* Sub-pixel-immune semicircular left & right ticket notches (matches TourFilter.vue cards) */
      &::before,
      &::after {
        content: "";
        position: absolute;
        inset-block-start: calc(var(--border-width) * -0.5);
        inline-size: 0.5rem;
        block-size: 1rem;
        background-color: var(--_shell-bg);
        border: var(--card-border);
        transform: translateY(-50%);
        pointer-events: none;
      }

      &::before {
        inset-inline-start: 0;
        border-inline-start: 0;
        border-radius: 0 var(--radius-round) var(--radius-round) 0;
        box-shadow: -0.1875rem 0 0 0 var(--_shell-bg);
      }

      &::after {
        inset-inline-end: 0;
        border-inline-end: 0;
        border-radius: var(--radius-round) 0 0 var(--radius-round);
        box-shadow: 0.1875rem 0 0 0 var(--_shell-bg);
      }
    }
  }

  .date-picker_footer-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.75rem;
    inline-size: 100%;

    @media (width >= 48rem) {
      inline-size: auto;
    }
  }

  .date-picker_nights-meta {
    display: none;
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--gold);

    @media (width >= 48rem) {
      display: inline;
    }
  }

  .date-picker_clear-btn {
    display: none;
    align-items: center;
    justify-content: center;
    min-block-size: 2.75rem;
    padding-inline: 0.75rem;
    border-radius: var(--radius-round);
    font-size: 0.8125rem;
    font-weight: var(--primary-semibold);
    white-space: nowrap;
    color: var(--text-2);
    cursor: pointer;

    @media (width >= 48rem) {
      display: inline-flex;
    }

    &:not(:disabled):active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover {
        color: var(--dark-900);
        background-color: var(--light-200);
      }
    }
  }

  .date-picker_save-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    flex: 1;
    min-block-size: 3rem;
    padding-inline: 1.5rem;
    border-radius: var(--radius-round);
    background-color: var(--dark-900);
    color: var(--light-100);
    font-size: 0.9375rem;
    font-weight: var(--primary-semibold);
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--hover-duration) var(--ease-snappy),
      transform 150ms var(--ease-snappy),
      opacity var(--hover-duration) var(--ease-snappy);

    @media (width >= 48rem) {
      flex: none;
      min-block-size: 2.75rem;
      font-size: 0.875rem;
    }

    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    &:not(:disabled):active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover:not(:disabled) {
        background-color: var(--brand-500);
      }
    }
  }
}
</style>

<script setup lang="ts">
import { computed, nextTick, ref, useId } from "vue";
import { buildWhatsAppUrl, BUSINESS_INFO } from "@/consts.ts";
import { formatLocalePrice, LOCALE_META, type Locale } from "@/i18n/index.ts";
import BookingDateRangePicker from "./BookingDateRangePicker.vue";

interface Props {
  locale?: Locale;
}

const props = withDefaults(defineProps<Props>(), { locale: "en" });

const formatPrice = (eurAmount: number): string => formatLocalePrice(eurAmount, props.locale);

interface RegionOption {
  readonly id: string;
  readonly name: string;
  readonly stops: string;
}

interface StayTierOption {
  readonly description: string;
  readonly id: "boutique" | "luxury";
  readonly rateNote: string;
  readonly title: string;
}

type InvalidField = "fullName" | "email" | null;

const step = ref(1);

const wizardSteps = [
  { id: 1, num: "01", label: "Regions" },
  { id: 2, num: "02", label: "Dates & group" },
  { id: 3, num: "03", label: "Stay & pace" },
  { id: 4, num: "04", label: "Contact" },
] as const;

const regionOptions: readonly RegionOption[] = [
  { id: "mediterranean", name: "Mediterranean North", stops: "Tangier, Tetouan, Al Hoceima" },
  { id: "rif", name: "Chefchaouen & Rif", stops: "Blue medina, mountain passes" },
  { id: "imperial", name: "Imperial Cities", stops: "Fes, Meknes, Rabat" },
  { id: "marrakech", name: "Marrakech & High Atlas", stops: "Red City, Ourika, Ait Benhaddou" },
  { id: "sahara", name: "Sahara Desert", stops: "Erg Chebbi, Erg Chigaga" },
  { id: "atlantic", name: "Atlantic South", stops: "Essaouira, Taghazout, Legzira, Dakhla" },
] as const;

const stayTiers: readonly StayTierOption[] = [
  {
    id: "boutique",
    title: "Boutique riads (4-star)",
    description: "4-star courtyard riads, kasbah lodges, and an en-suite desert camp.",
    rateNote: "From €195 / day base",
  },
  {
    id: "luxury",
    title: "Signature luxury (5-star)",
    description: "Relais & Châteaux palaces, pool villas, desert suites, and private concierge.",
    rateNote: "From €310 / day base",
  },
] as const;

const interestOptions = [
  "Boutique riads & architecture",
  "Sahara camp & 4x4 crossing",
  "Atlantic drives, surf & lagoons",
  "Licensed historians & medinas",
  "Moroccan table & cooking",
  "High Atlas valley walks",
] as const;

const arrivalOptions = [
  "Marrakech (RAK)",
  "Casablanca (CMN)",
  "Tangier (TNG / Spain Ferry)",
  "Fes (FEZ)",
  "Agadir / Essaouira (AGA / ESU)",
  "Flexible (Advise best airport)",
] as const;

const selectedRegions = ref<string[]>(["Marrakech & High Atlas", "Sahara Desert"]);
const arrivalCity = ref<string>("Marrakech (RAK)");
const days = ref(8);
const travelers = ref(2);
const startDate = ref("");
const endDate = ref("");
const comfortTier = ref<"boutique" | "luxury">("boutique");
const selectedInterests = ref<string[]>([
  "Boutique riads & architecture",
  "Sahara camp & 4x4 crossing",
]);

const fullName = ref("");
const email = ref("");
const phone = ref("");
const notes = ref("");
const submitted = ref(false);
const isSubmitting = ref(false);
const validationError = ref("");
const invalidField = ref<InvalidField>(null);
const selectionHint = ref("");
const copied = ref(false);
const copyStatus = ref("");

const fullNameRef = ref<HTMLInputElement | null>(null);
const emailRef = ref<HTMLInputElement | null>(null);
const statusRef = ref<HTMLHeadingElement | null>(null);

const wizardDateUid = useId();
const wizardDateLabelId = `${wizardDateUid}-date-label`;
const wizardDatePopoverId = `${wizardDateUid}-calendar`;
const arrivalSelectId = `${wizardDateUid}-arrival`;
const fullNameId = `${wizardDateUid}-full-name`;
const emailId = `${wizardDateUid}-email`;
const phoneId = `${wizardDateUid}-phone`;
const notesId = `${wizardDateUid}-notes`;
const errorNameId = `${wizardDateUid}-error-name`;
const errorEmailId = `${wizardDateUid}-error-email`;

const dateFormatter = computed(
  () =>
    new Intl.DateTimeFormat(LOCALE_META[props.locale].bcp47, { month: "short", day: "numeric" }),
);

function parseIsoDate(iso: string): Date | null {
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

function formatIsoDay(iso: string): string {
  const parsed = parseIsoDate(iso);
  return parsed ? dateFormatter.value.format(parsed) : iso;
}

const formattedDateRange = computed(() => {
  if (!startDate.value) {
    return "Flexible dates";
  }
  if (!endDate.value) {
    return `From ${formatIsoDay(startDate.value)}`;
  }
  return `${formatIsoDay(startDate.value)} to ${formatIsoDay(endDate.value)}`;
});

const safeDays = computed(() => {
  const raw = Number.isFinite(days.value) ? days.value : 8;
  return Math.min(16, Math.max(3, Math.round(raw)));
});
const safeTravelers = computed(() => {
  const raw = Number.isFinite(travelers.value) ? travelers.value : 2;
  return Math.min(14, Math.max(1, Math.round(raw)));
});

function adjustDays(delta: number) {
  days.value = Math.min(16, Math.max(3, safeDays.value + delta));
}

function adjustTravelers(delta: number) {
  travelers.value = Math.min(14, Math.max(1, safeTravelers.value + delta));
}

function normalizeTravelers() {
  travelers.value = safeTravelers.value;
}

function syncDaysFromRange(payload: { endDate: string; startDate: string }) {
  if (!payload.startDate || !payload.endDate) {
    return;
  }
  const start = parseIsoDate(payload.startDate);
  const end = parseIsoDate(payload.endDate);
  if (!start || !end) {
    return;
  }
  const spanDays = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  if (spanDays >= 3) {
    days.value = Math.min(16, Math.max(3, spanDays));
  }
}

function toggleItem(list: string[], value: string, kind: "region" | "interest") {
  const idx = list.indexOf(value);
  if (idx === -1) {
    list.push(value);
    selectionHint.value = "";
    return;
  }
  if (list.length > 1) {
    list.splice(idx, 1);
    selectionHint.value = "";
    return;
  }
  selectionHint.value =
    kind === "region" ?
      "Keep at least one region selected."
    : "Keep at least one priority selected.";
}

function clearFieldError(field: Exclude<InvalidField, null>) {
  if (invalidField.value === field) {
    invalidField.value = null;
    validationError.value = "";
  }
}

const estimatedPerPersonEur = computed(() => {
  const dailyBase = comfortTier.value === "luxury" ? 310 : 195;
  const groupFactor =
    safeTravelers.value >= 5 ? 0.8
    : safeTravelers.value >= 3 ? 0.88
    : 1;
  return Math.round(safeDays.value * dailyBase * groupFactor);
});

const estimatedTotalEur = computed(() => estimatedPerPersonEur.value * safeTravelers.value);

const vehicleNote = computed(() =>
  safeTravelers.value <= 3 ? "Private SUV or sedan"
  : safeTravelers.value <= 6 ? "Private Mercedes V-Class"
  : "Private touring minibus",
);

const blueprintText = computed(() =>
  [
    "Custom Morocco Route Brief",
    `Name: ${fullName.value.trim() || "Traveler"}`,
    email.value.trim() ? `Email: ${email.value.trim()}` : null,
    phone.value.trim() ? `Phone/WhatsApp: ${phone.value.trim()}` : null,
    `Gateway: ${arrivalCity.value}`,
    `Duration: ${safeDays.value} days, ${safeTravelers.value} ${safeTravelers.value === 1 ? "traveler" : "travelers"} (${vehicleNote.value})`,
    `Dates: ${formattedDateRange.value}`,
    `Regions: ${selectedRegions.value.join(", ")}`,
    `Stay tier: ${comfortTier.value === "luxury" ? "Signature luxury (5-star)" : "Boutique riads (4-star)"}`,
    `Priorities: ${selectedInterests.value.join(", ")}`,
    `Indicative estimate: ${formatPrice(estimatedPerPersonEur.value)} / person (${formatPrice(estimatedTotalEur.value)} total in EUR)`,
    notes.value.trim() ? `Notes: ${notes.value.trim()}` : null,
  ]
    .filter(Boolean)
    .join("\n"),
);

const whatsappHref = computed(() =>
  buildWhatsAppUrl(`Hello Mediterany Atlantic Sud,\n${blueprintText.value}`),
);

const mailtoHref = computed(() => {
  const subject = encodeURIComponent(
    `Custom Morocco Route (${safeDays.value} days, ${safeTravelers.value} travelers)`,
  );
  const body = encodeURIComponent(blueprintText.value);
  return `mailto:${BUSINESS_INFO.email}?subject=${subject}&body=${body}`;
});

function nextStep() {
  if (step.value < 4) {
    selectionHint.value = "";
    step.value += 1;
  }
}

function prevStep() {
  if (step.value > 1) {
    selectionHint.value = "";
    step.value -= 1;
  }
}

function selectStep(next: number) {
  selectionHint.value = "";
  step.value = next;
}

// Submit hands off to email/WhatsApp dispatch cleanly until a backend endpoint is wired.
async function handleSubmit() {
  if (isSubmitting.value) {
    return;
  }
  isSubmitting.value = true;
  try {
    validationError.value = "";
    invalidField.value = null;
    if (!fullName.value.trim()) {
      invalidField.value = "fullName";
      validationError.value = "Enter your full name before preparing your proposal.";
      step.value = 4;
      await nextTick();
      fullNameRef.value?.focus();
      return;
    }
    if (!email.value.trim() || !email.value.includes("@")) {
      invalidField.value = "email";
      validationError.value = "Enter a valid email address so we can reply with a quote.";
      step.value = 4;
      await nextTick();
      emailRef.value?.focus();
      return;
    }
    copied.value = false;
    copyStatus.value = "";
    submitted.value = true;
    await nextTick();
    statusRef.value?.focus();
  } finally {
    isSubmitting.value = false;
  }
}

async function copyBlueprint() {
  try {
    await navigator.clipboard.writeText(blueprintText.value);
    copied.value = true;
    copyStatus.value = "Route brief copied to clipboard.";
  } catch {
    copied.value = false;
    copyStatus.value = "Copy unavailable in this browser. Use Open in email client instead.";
  }
}
</script>

<template>
  <div class="trip-wizard_shell">
    <div class="trip-wizard_wrap">
      <div class="trip-wizard_main">
        <div class="trip-wizard_stepper">
          <nav
            aria-label="Trip builder steps"
            class="trip-wizard_stepper-nav"
          >
            <ol
              class="trip-wizard_steps"
              role="list"
            >
              <template
                v-for="(s, idx) in wizardSteps"
                :key="s.id"
              >
                <li class="trip-wizard_step-item">
                  <button
                    type="button"
                    class="trip-wizard_step-btn"
                    :class="{ 'is-active': step === s.id, 'is-done': step > s.id }"
                    :aria-current="step === s.id ? 'step' : undefined"
                    @click="selectStep(s.id)"
                  >
                    <span class="trip-wizard_step-num">{{ s.num }}</span>
                    <span>{{ s.label }}</span>
                    <svg
                      v-if="step > s.id"
                      aria-hidden="true"
                      class="trip-wizard_step-check solar solar-check-broken"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke-width="1.5"
                    >
                      <path
                        d="M14 12L9 17L5 13"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke="currentColor"
                      />
                      <path
                        d="M16.5 9.5L19 7"
                        stroke-linecap="round"
                        stroke="currentColor"
                      />
                    </svg>
                  </button>
                </li>
                <li
                  v-if="idx < wizardSteps.length - 1"
                  aria-hidden="true"
                  class="trip-wizard_step-sep"
                />
              </template>
            </ol>
          </nav>

          <progress
            class="sr-only"
            aria-label="Trip builder progress"
            :value="step"
            max="4"
          >
            Step {{ step }} of 4
          </progress>
        </div>

        <div
          v-if="submitted"
          class="trip-wizard_success"
          role="status"
        >
          <hgroup class="trip-wizard_success-head">
            <h2
              ref="statusRef"
              tabindex="-1"
              class="trip-wizard_legend"
            >
              Your route brief is ready to send
            </h2>
            <p class="trip-wizard_hint">
              Prepared for <strong>{{ fullName }}</strong>: {{ safeDays }} days for
              {{ safeTravelers }} {{ safeTravelers === 1 ? "traveler" : "travelers" }} across
              {{ selectedRegions.join(", ") }}. Open it in your email app for a written quote within
              12 hours, or copy the brief below.
            </p>
          </hgroup>

          <div class="trip-wizard_preview">
            <pre class="trip-wizard_preview-text">{{ blueprintText }}</pre>
          </div>

          <div class="trip-wizard_success-actions">
            <a
              :href="mailtoHref"
              class="button_wrap"
            >
              <span class="button_text text-style-trim">Open in email client</span>
              <span
                class="button_badge"
                aria-hidden="true"
              >
                <span class="button_arrows">
                  <svg
                    aria-hidden="true"
                    class="button_arrow button_arrow-default"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M18 15V6H9M18 6L11.5 12.5M6 18L8.5 15.5" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    class="button_arrow button_arrow-hover"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M14 18L20 12L14 6M20 12H9.5M4 12H6.5" />
                  </svg>
                </span>
              </span>
            </a>

            <div class="trip-wizard_secondary-actions">
              <a
                :href="whatsappHref"
                target="_blank"
                rel="noopener noreferrer"
                class="trip-wizard_util-btn"
              >
                Send via WhatsApp
              </a>
              <button
                type="button"
                class="trip-wizard_util-btn"
                @click="copyBlueprint"
              >
                {{ copied ? "Brief copied" : "Copy brief" }}
              </button>
              <button
                type="button"
                class="trip-wizard_util-btn"
                @click="
                  submitted = false;
                  step = 1;
                "
              >
                Edit route
              </button>
            </div>
          </div>

          <p
            class="sr-only"
            role="status"
          >
            {{ copyStatus }}
          </p>
        </div>

        <form
          v-else
          class="trip-wizard_panel"
          aria-label="Custom Morocco trip builder"
          novalidate
          @submit.prevent="handleSubmit"
        >
          <fieldset
            v-show="step === 1"
            class="trip-wizard_stage"
          >
            <legend class="trip-wizard_legend">Which regions belong on your route?</legend>
            <p class="trip-wizard_hint">
              Select all corridors you want to link, from Mediterranean coves to the Sahara and
              Atlantic South.
            </p>

            <div class="trip-wizard_group">
              <div class="trip-wizard_group-bar">
                <span class="trip-wizard_group-label">Corridors</span>
                <span class="trip-wizard_group-count">
                  {{ selectedRegions.length }} of {{ regionOptions.length }} selected
                </span>
              </div>

              <div class="trip-wizard_region-grid">
                <button
                  v-for="region in regionOptions"
                  :key="region.id"
                  type="button"
                  class="trip-wizard_option-card"
                  :class="{ 'is-selected': selectedRegions.includes(region.name) }"
                  :aria-pressed="selectedRegions.includes(region.name)"
                  @click="toggleItem(selectedRegions, region.name, 'region')"
                >
                  <span class="trip-wizard_option-top">
                    <span class="trip-wizard_option-title">{{ region.name }}</span>
                    <span
                      class="trip-wizard_check"
                      aria-hidden="true"
                    >
                      <svg
                        v-if="selectedRegions.includes(region.name)"
                        class="solar solar-check-broken"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke-width="1.5"
                      >
                        <path
                          d="M14 12L9 17L5 13"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke="currentColor"
                        />
                        <path
                          d="M16.5 9.5L19 7"
                          stroke-linecap="round"
                          stroke="currentColor"
                        />
                      </svg>
                    </span>
                  </span>
                  <span class="trip-wizard_option-sub">{{ region.stops }}</span>
                </button>
              </div>
            </div>

            <div class="trip-wizard_field">
              <label
                :for="arrivalSelectId"
                class="trip-wizard_field-label"
              >
                Arrival city
              </label>
              <div class="trip-wizard_select-wrap">
                <select
                  :id="arrivalSelectId"
                  v-model="arrivalCity"
                >
                  <option
                    v-for="city in arrivalOptions"
                    :key="city"
                    :value="city"
                  >
                    {{ city }}
                  </option>
                </select>
                <svg
                  aria-hidden="true"
                  class="trip-wizard_select-chevron trip-wizard_select-chevron-down solar solar-alt-arrow-down-broken"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke-width="1.5"
                >
                  <path
                    d="M19 9L12 15L10.25 13.5M5 9L7.33333 11"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="currentColor"
                  />
                </svg>
                <svg
                  aria-hidden="true"
                  class="trip-wizard_select-chevron trip-wizard_select-chevron-up solar solar-alt-arrow-up-broken"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke-width="1.5"
                >
                  <path
                    d="M19 15L12 9L10.25 10.5M5 15L7.33333 13"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="currentColor"
                  />
                </svg>
              </div>
            </div>
          </fieldset>

          <fieldset
            v-show="step === 2"
            class="trip-wizard_stage"
          >
            <legend class="trip-wizard_legend">Duration, group size, and dates</legend>
            <p class="trip-wizard_hint">
              Adjust trip length and party size to calculate your indicative EUR tariff.
            </p>

            <div class="trip-wizard_deck">
              <div class="trip-wizard_control-card">
                <div class="trip-wizard_control-head">
                  <span class="trip-wizard_field-label">Trip length</span>
                  <strong class="trip-wizard_readout">{{ safeDays }} days</strong>
                </div>

                <div class="trip-wizard_range-row">
                  <button
                    type="button"
                    class="trip-wizard_step-btn-sm"
                    aria-label="Decrease trip length by 1 day"
                    :disabled="safeDays <= 3"
                    @click="adjustDays(-1)"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                    >
                      <path d="M5 12h14" />
                    </svg>
                  </button>

                  <input
                    v-model.number="days"
                    type="range"
                    min="3"
                    max="16"
                    aria-label="Trip length in days"
                    class="trip-wizard_range"
                  />

                  <button
                    type="button"
                    class="trip-wizard_step-btn-sm"
                    aria-label="Increase trip length by 1 day"
                    :disabled="safeDays >= 16"
                    @click="adjustDays(1)"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                </div>

                <div class="trip-wizard_control-foot">
                  <span>3 days</span>
                  <span>16 days</span>
                </div>
              </div>

              <div class="trip-wizard_control-card">
                <div class="trip-wizard_control-head">
                  <span class="trip-wizard_field-label">Travelers</span>
                  <span class="trip-wizard_vehicle-note">{{ vehicleNote }}</span>
                </div>

                <div class="trip-wizard_stepper-box">
                  <button
                    type="button"
                    class="trip-wizard_step-btn-sm"
                    aria-label="Decrease travelers"
                    :disabled="safeTravelers <= 1"
                    @click="adjustTravelers(-1)"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                    >
                      <path d="M5 12h14" />
                    </svg>
                  </button>

                  <input
                    v-model.number="travelers"
                    type="number"
                    inputmode="numeric"
                    min="1"
                    max="14"
                    aria-label="Number of travelers"
                    class="trip-wizard_num-input"
                    required
                    @blur="normalizeTravelers"
                  />

                  <button
                    type="button"
                    class="trip-wizard_step-btn-sm"
                    aria-label="Increase travelers"
                    :disabled="safeTravelers >= 14"
                    @click="adjustTravelers(1)"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </button>
                </div>

                <div class="trip-wizard_control-foot">
                  <span>100% private vehicle, never shared</span>
                </div>
              </div>
            </div>

            <div class="trip-wizard_dates-block">
              <span
                :id="wizardDateLabelId"
                class="trip-wizard_field-label"
              >
                Preferred travel dates <span class="trip-wizard_opt">(optional)</span>
              </span>
              <BookingDateRangePicker
                v-model:start-date="startDate"
                v-model:end-date="endDate"
                :locale="props.locale"
                :popover-id="wizardDatePopoverId"
                :label-id="wizardDateLabelId"
                @save="syncDaysFromRange"
              />
              <p class="trip-wizard_field-hint">
                Selecting dates updates your trip length automatically.
              </p>
            </div>
          </fieldset>

          <fieldset
            v-show="step === 3"
            class="trip-wizard_stage"
          >
            <legend class="trip-wizard_legend">Stay tier and travel priorities</legend>
            <p class="trip-wizard_hint">
              Choose your riad standard and what matters most along the road.
            </p>

            <div class="trip-wizard_tier-grid">
              <button
                v-for="tier in stayTiers"
                :key="tier.id"
                type="button"
                class="trip-wizard_tier"
                :class="{ 'is-selected': comfortTier === tier.id }"
                :aria-pressed="comfortTier === tier.id"
                @click="comfortTier = tier.id"
              >
                <span class="trip-wizard_tier-top">
                  <strong class="trip-wizard_tier-title">{{ tier.title }}</strong>
                  <span
                    class="trip-wizard_radio"
                    aria-hidden="true"
                  />
                </span>
                <span class="trip-wizard_tier-desc">{{ tier.description }}</span>
                <span class="trip-wizard_tier-rate">{{ tier.rateNote }}</span>
              </button>
            </div>

            <div class="trip-wizard_group">
              <div class="trip-wizard_group-bar">
                <span class="trip-wizard_group-label">Priorities &amp; interests</span>
                <span class="trip-wizard_group-count">
                  {{ selectedInterests.length }} selected
                </span>
              </div>

              <div class="trip-wizard_interest-grid">
                <button
                  v-for="interest in interestOptions"
                  :key="interest"
                  type="button"
                  class="trip-wizard_option-card is-compact"
                  :class="{ 'is-selected': selectedInterests.includes(interest) }"
                  :aria-pressed="selectedInterests.includes(interest)"
                  @click="toggleItem(selectedInterests, interest, 'interest')"
                >
                  <span class="trip-wizard_option-top">
                    <span class="trip-wizard_option-title">{{ interest }}</span>
                    <span
                      class="trip-wizard_check"
                      aria-hidden="true"
                    >
                      <svg
                        v-if="selectedInterests.includes(interest)"
                        class="solar solar-check-broken"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke-width="1.5"
                      >
                        <path
                          d="M14 12L9 17L5 13"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke="currentColor"
                        />
                        <path
                          d="M16.5 9.5L19 7"
                          stroke-linecap="round"
                          stroke="currentColor"
                        />
                      </svg>
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </fieldset>

          <fieldset
            v-show="step === 4"
            class="trip-wizard_stage"
          >
            <legend class="trip-wizard_legend">Where should we send your written quote?</legend>
            <p class="trip-wizard_hint">
              Our Marrakech and Tangier planners reply by email within 12 hours.
            </p>

            <div class="trip-wizard_grid">
              <div class="trip-wizard_field">
                <label
                  :for="fullNameId"
                  class="trip-wizard_field-label"
                >
                  Full name <abbr aria-hidden="true">*</abbr>
                </label>
                <input
                  :id="fullNameId"
                  ref="fullNameRef"
                  v-model="fullName"
                  type="text"
                  autocomplete="name"
                  required
                  placeholder="Nadia Benali"
                  :aria-invalid="invalidField === 'fullName' ? 'true' : undefined"
                  :aria-describedby="invalidField === 'fullName' ? errorNameId : undefined"
                  @input="clearFieldError('fullName')"
                />
                <span
                  v-if="invalidField === 'fullName'"
                  :id="errorNameId"
                  class="trip-wizard_field-error"
                  role="alert"
                >
                  {{ validationError }}
                </span>
              </div>

              <div class="trip-wizard_field">
                <label
                  :for="emailId"
                  class="trip-wizard_field-label"
                >
                  Email address <abbr aria-hidden="true">*</abbr>
                </label>
                <input
                  :id="emailId"
                  ref="emailRef"
                  v-model="email"
                  type="email"
                  autocomplete="email"
                  inputmode="email"
                  required
                  placeholder="nadia@example.com"
                  :aria-invalid="invalidField === 'email' ? 'true' : undefined"
                  :aria-describedby="invalidField === 'email' ? errorEmailId : undefined"
                  @input="clearFieldError('email')"
                />
                <span
                  v-if="invalidField === 'email'"
                  :id="errorEmailId"
                  class="trip-wizard_field-error"
                  role="alert"
                >
                  {{ validationError }}
                </span>
              </div>
            </div>

            <div class="trip-wizard_field">
              <label
                :for="phoneId"
                class="trip-wizard_field-label"
              >
                WhatsApp or phone <span class="trip-wizard_opt">(optional)</span>
              </label>
              <input
                :id="phoneId"
                v-model="phone"
                type="tel"
                autocomplete="tel"
                inputmode="tel"
                placeholder="+44 7700 900123"
              />
            </div>

            <div class="trip-wizard_field">
              <label
                :for="notesId"
                class="trip-wizard_field-label"
              >
                Notes or occasion <span class="trip-wizard_opt">(optional)</span>
              </label>
              <textarea
                :id="notesId"
                v-model="notes"
                rows="3"
                enterkeyhint="send"
                placeholder="Honeymoon, children's ages, dietary notes, surf gear, or preferred riads"
              />
            </div>
          </fieldset>

          <p
            v-if="selectionHint"
            class="trip-wizard_inline-note"
          >
            {{ selectionHint }}
          </p>
          <p
            class="sr-only"
            role="status"
          >
            {{ selectionHint }}
          </p>

          <div class="trip-wizard_nav">
            <button
              v-if="step > 1"
              type="button"
              class="trip-wizard_back-btn"
              @click="prevStep"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              <span>Back</span>
            </button>

            <span class="trip-wizard_nav-count">Step 0{{ step }} / 04</span>

            <button
              v-if="step < 4"
              type="button"
              class="button_wrap trip-wizard_next-cta"
              @click="nextStep"
            >
              <span class="button_text text-style-trim">Continue</span>
              <span
                class="button_badge"
                aria-hidden="true"
              >
                <span class="button_arrows">
                  <svg
                    aria-hidden="true"
                    class="button_arrow button_arrow-default"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M18 15V6H9M18 6L11.5 12.5M6 18L8.5 15.5" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    class="button_arrow button_arrow-hover"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M14 18L20 12L14 6M20 12H9.5M4 12H6.5" />
                  </svg>
                </span>
              </span>
            </button>

            <button
              v-else
              type="submit"
              class="button_wrap trip-wizard_next-cta"
            >
              <span class="button_text text-style-trim">Prepare email brief</span>
              <span
                class="button_badge"
                aria-hidden="true"
              >
                <span class="button_arrows">
                  <svg
                    aria-hidden="true"
                    class="button_arrow button_arrow-default"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M18 15V6H9M18 6L11.5 12.5M6 18L8.5 15.5" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    class="button_arrow button_arrow-hover"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M14 18L20 12L14 6M20 12H9.5M4 12H6.5" />
                  </svg>
                </span>
              </span>
            </button>
          </div>
        </form>
      </div>

      <aside
        class="trip-wizard_summary theme-dark"
        aria-label="Live trip estimate summary"
      >
        <div class="trip-wizard_summary-head">
          <h2 class="trip-wizard_summary-title">Private route estimate</h2>
          <span class="trip-wizard_draft-tag">0{{ step }} / 04</span>
        </div>

        <div class="trip-wizard_tariff">
          <output
            class="trip-wizard_price"
            aria-label="Estimated price per traveler"
          >
            <data :value="estimatedPerPersonEur">{{ formatPrice(estimatedPerPersonEur) }}</data>
            <span class="trip-wizard_price-unit">est. / traveler</span>
          </output>
          <p class="trip-wizard_total">
            Est. group total
            <strong class="trip-wizard_total-val">{{ formatPrice(estimatedTotalEur) }}</strong>
            for {{ safeTravelers }} {{ safeTravelers === 1 ? "traveler" : "travelers" }}
          </p>
          <p class="trip-wizard_note">
            Written EUR quote confirmed by email · 100% private vehicle &amp; driver
          </p>
        </div>

        <div class="trip-wizard_telemetry">
          <div class="trip-wizard_telemetry-cell">
            <span class="trip-wizard_telemetry-label">Duration</span>
            <span class="trip-wizard_telemetry-val">{{ safeDays }} days</span>
          </div>
          <div class="trip-wizard_telemetry-cell">
            <span class="trip-wizard_telemetry-label">Vehicle</span>
            <span class="trip-wizard_telemetry-val">{{ vehicleNote }}</span>
          </div>
        </div>

        <dl class="trip-wizard_recap">
          <div class="trip-wizard_recap-row">
            <dt>Gateway</dt>
            <dd>{{ arrivalCity }}</dd>
          </div>
          <div class="trip-wizard_recap-row">
            <dt>Dates</dt>
            <dd>{{ formattedDateRange }}</dd>
          </div>
          <div class="trip-wizard_recap-row">
            <dt>Stay tier</dt>
            <dd>
              {{
                comfortTier === "luxury" ? "Signature luxury (5-star)" : "Boutique riads (4-star)"
              }}
            </dd>
          </div>
          <div class="trip-wizard_recap-corridors">
            <dt>Corridors ({{ selectedRegions.length }})</dt>
            <dd>
              <ul
                class="trip-wizard_tag-list"
                role="list"
              >
                <li
                  v-for="region in selectedRegions"
                  :key="region"
                  class="trip-wizard_tag"
                >
                  {{ region }}
                </li>
              </ul>
            </dd>
          </div>
        </dl>

        <div class="trip-wizard_stub-actions">
          <a
            :href="mailtoHref"
            class="button_wrap is-full"
          >
            <span class="button_text text-style-trim">Email this brief</span>
            <span
              class="button_badge"
              aria-hidden="true"
            >
              <span class="button_arrows">
                <svg
                  aria-hidden="true"
                  class="button_arrow button_arrow-default"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M18 15V6H9M18 6L11.5 12.5M6 18L8.5 15.5" />
                </svg>
                <svg
                  aria-hidden="true"
                  class="button_arrow button_arrow-hover"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M14 18L20 12L14 6M20 12H9.5M4 12H6.5" />
                </svg>
              </span>
            </span>
          </a>

          <a
            :href="whatsappHref"
            target="_blank"
            rel="noopener noreferrer"
            class="trip-wizard_stub-link"
          >
            Or share directly on WhatsApp
          </a>
        </div>
      </aside>
    </div>
  </div>
</template>

<style>
@layer components {
  .trip-wizard_shell {
    inline-size: 100%;
    padding: var(--card-shell-padding);
    border-radius: var(--card-radius);
    border: var(--card-border);
    background-color: var(--background);
    transition: border-color var(--hover-duration) var(--ease-snappy);

    @media (hover: hover) {
      &:hover {
        border-color: var(--card-border-hover);
      }
    }
  }

  .trip-wizard_wrap {
    --_notch-bg: var(--background);
    --_seam-width: var(--border-width);
    --_seam-color: color-mix(in oklch, var(--light-100) 44%, transparent);
    --_frame-border-width: 0rem;
    --_frame-border: 0;
    --_inner-radius: var(--card-inner-radius);

    position: relative;
    inline-size: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
    align-items: stretch;
    border-radius: var(--card-inner-radius);
    background-color: transparent;
    background-clip: padding-box;

    @media (width >= 64rem) {
      grid-template-columns: minmax(0, 1.618fr) minmax(0, 1fr);
    }
  }

  .trip-wizard_main {
    position: relative;
    z-index: 1;
    container-type: inline-size;
    container-name: trip-wizard-form;
    min-inline-size: 0;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    padding: clamp(1rem, calc(0.75rem + 1.1vw), 1.5rem);
    background-color: var(--background-3);
    border: 0;
    border-radius: var(--_inner-radius) var(--_inner-radius) 0 0;

    @media (width >= 64rem) {
      border-radius: var(--_inner-radius) 0 0 var(--_inner-radius);
    }
  }

  /* ── Hairline Index Stepper (matches .legal-doc_bar / .legal-doc_tab) ─── */
  .trip-wizard_stepper {
    inline-size: 100%;
    border-block: var(--border-width) solid var(--border);
  }

  .trip-wizard_stepper-nav {
    min-inline-size: 0;
    overflow-x: auto;
  }

  .trip-wizard_steps {
    margin: 0;
    padding: 0;
    list-style: none;
    inline-size: 100%;
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: var(--fib-sm);

    @container trip-wizard-form (width >= 34rem) {
      gap: 0;
    }
  }

  .trip-wizard_step-item {
    display: flex;
    flex: none;
    justify-content: center;

    @container trip-wizard-form (width >= 34rem) {
      flex: 1 1 0;
      min-inline-size: 0;
    }
  }

  .trip-wizard_step-sep {
    inline-size: var(--border-width);
    block-size: 1rem;
    flex: none;
    background-color: var(--border);
  }

  .trip-wizard_step-btn {
    display: inline-flex;
    align-items: center;
    gap: var(--fib-xs);
    min-block-size: 2.75rem;
    padding-block: var(--fib-xs);
    padding-inline: 0;
    border: 0;
    border-block-end: 0.125rem solid transparent;
    background-color: transparent;
    color: var(--text-2);
    font-family: var(--mono-family);
    font-size: 0.8125rem;
    font-weight: var(--primary-medium);
    white-space: nowrap;
    cursor: pointer;
    transition:
      color var(--hover-duration) var(--ease-snappy),
      border-color var(--hover-duration) var(--ease-snappy);

    &.is-active {
      color: var(--text);
      border-color: var(--gold);
    }

    &.is-done {
      color: var(--text);
    }

    @media (hover: hover) {
      &:hover:not(.is-active) {
        color: var(--text);
        border-color: var(--gold);
      }
    }
  }

  .trip-wizard_step-num {
    color: var(--gold);
    font-variant-numeric: tabular-nums;
    font-weight: var(--primary-semibold);
  }

  .trip-wizard_step-check {
    inline-size: 0.875rem;
    block-size: 0.875rem;
    color: var(--brand-500);
    flex: none;
  }

  /* ── Stage Form Content ────────────────────────────────────────────────── */
  .trip-wizard_panel,
  .trip-wizard_stage,
  .trip-wizard_success,
  .trip-wizard_success-head {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-inline-size: 0;
  }

  .trip-wizard_panel,
  .trip-wizard_success {
    flex: 1;
  }

  .trip-wizard_stage {
    border: 0;
    margin: 0;
    padding: 0;
    min-inline-size: 0;
  }

  .trip-wizard_legend {
    padding: 0;
    margin-block-end: 0.25rem;
    inline-size: 100%;
    font-size: clamp(1.125rem, calc(0.95rem + 0.9vw), 1.5rem);
    font-weight: var(--primary-semibold);
    line-height: 1.25;
    letter-spacing: -0.015em;
    color: var(--text);
    text-wrap: balance;

    &:focus {
      outline: none;
    }
  }

  .trip-wizard_hint {
    margin: 0;
    color: var(--text-2);
    font-size: 0.875rem;
    line-height: 1.5;
    max-inline-size: 62ch;
    text-wrap: pretty;
  }

  .trip-wizard_group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-inline-size: 0;
  }

  .trip-wizard_group-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .trip-wizard_group-label,
  .trip-wizard_field-label {
    font-size: 0.875rem;
    font-weight: var(--primary-medium);
    color: var(--text);

    & abbr {
      color: var(--gold);
      text-decoration: none;
    }
  }

  .trip-wizard_opt {
    font-weight: var(--primary-regular);
    color: var(--text-2);
  }

  .trip-wizard_group-count {
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-medium);
    font-variant-numeric: tabular-nums;
    color: var(--text-2);
  }

  /* ── Selectable Option Cards (Regions & Interests) ─────────────────────── */
  .trip-wizard_region-grid,
  .trip-wizard_interest-grid,
  .trip-wizard_deck,
  .trip-wizard_tier-grid,
  .trip-wizard_grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.5rem;

    @container trip-wizard-form (width >= 26rem) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .trip-wizard_tier-grid,
  .trip-wizard_deck,
  .trip-wizard_grid {
    gap: 0.75rem;
  }

  .trip-wizard_option-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.25rem;
    min-inline-size: 0;
    min-block-size: 3.5rem;
    padding: 0.75rem 0.875rem;
    border-radius: var(--radius-small);
    border: var(--card-border);
    background-color: var(--background);
    color: var(--text);
    text-align: start;
    cursor: pointer;
    transition:
      background-color 150ms var(--ease-out-expo),
      border-color 150ms var(--ease-out-expo),
      color 150ms var(--ease-out-expo),
      transform 150ms ease-out;

    &.is-compact {
      min-block-size: 2.75rem;
      padding: 0.625rem 0.875rem;
    }

    &:active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover {
        border-color: var(--gold);
      }
    }

    &.is-selected {
      background-color: var(--brand-500);
      border-color: var(--brand-500);
      color: var(--light-100);
    }

    @media (prefers-reduced-motion: reduce) {
      transition:
        background-color 150ms ease-out,
        border-color 150ms ease-out;

      &:active {
        transform: none;
      }
    }
  }

  .trip-wizard_option-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .trip-wizard_option-title {
    font-size: 0.875rem;
    font-weight: var(--primary-semibold);
    line-height: 1.3;
  }

  .trip-wizard_option-sub {
    font-size: 0.75rem;
    line-height: 1.4;
    color: var(--text-2);
  }

  .trip-wizard_option-card.is-selected .trip-wizard_option-sub {
    color: color-mix(in oklch, var(--light-100) 82%, transparent);
  }

  .trip-wizard_check {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: var(--radius-round);
    border: var(--border-width) solid var(--border);
    background-color: var(--background-3);
    color: var(--brand-500);

    & svg {
      inline-size: 0.875rem;
      block-size: 0.875rem;
    }
  }

  .trip-wizard_option-card.is-selected .trip-wizard_check {
    border-color: var(--light-100);
    background-color: var(--light-100);
    color: var(--brand-500);
  }

  /* ── Form Inputs & Custom Select ───────────────────────────────────────── */
  .trip-wizard_field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    min-inline-size: 0;
  }

  .trip-wizard_field input:not([type="range"]),
  .trip-wizard_field select,
  .trip-wizard_field textarea {
    inline-size: 100%;
    min-inline-size: 0;
    min-block-size: 2.75rem;
    padding: 0.625rem 0.875rem;
    border-radius: var(--radius-small);
    border: var(--card-border);
    background-color: var(--background);
    color: var(--text);
    font-family: inherit;
    font-size: 1rem;
    font-weight: var(--primary-regular);
    transition: border-color 150ms ease-out;

    @media (width >= 48rem) {
      font-size: 0.875rem;
    }

    &[aria-invalid="true"] {
      border-color: var(--gold);
    }
  }

  .trip-wizard_select-wrap {
    position: relative;
    display: block;
    inline-size: 100%;
    min-inline-size: 0;

    & select {
      appearance: none;
      padding-inline-end: 2.75rem;
      cursor: pointer;

      @media (hover: hover) {
        &:hover {
          border-color: var(--gold);
        }
      }
    }
  }

  .trip-wizard_select-chevron {
    position: absolute;
    inset-inline-end: 0.875rem;
    inset-block-start: 50%;
    translate: 0 -50%;
    inline-size: 1.125rem;
    block-size: 1.125rem;
    pointer-events: none;
    color: var(--text);
  }

  .trip-wizard_select-chevron-up {
    display: none;
  }

  @supports (appearance: base-select) {
    .trip-wizard_select-wrap select,
    .trip-wizard_select-wrap select::picker(select) {
      appearance: base-select;
    }

    .trip-wizard_select-wrap select::picker-icon {
      display: none;
    }

    .trip-wizard_select-wrap select {
      display: flex;
      align-items: center;

      &:open {
        background-color: var(--background-3);
        border-color: var(--gold);
      }

      &:open ~ .trip-wizard_select-chevron-down {
        display: none;
      }

      &:open ~ .trip-wizard_select-chevron-up {
        display: block;
      }
    }

    .trip-wizard_select-wrap select::picker(select) {
      margin-block-start: 0.25rem;
      padding: 0.375rem;
      max-block-size: min(18rem, calc(100dvh - 6rem));
      overscroll-behavior: contain;
      background-color: var(--background-3);
      border: var(--border-width) solid var(--border);
      border-radius: var(--radius-small);
      box-shadow: var(--shadow-picker);
      opacity: 0;
      scale: 0.98;
      transition:
        opacity var(--open-duration) var(--open-ease),
        scale var(--open-duration) var(--open-ease),
        overlay var(--open-duration) var(--open-ease) allow-discrete,
        display var(--open-duration) var(--open-ease) allow-discrete;

      @media (prefers-reduced-motion: reduce) {
        transition: none;
      }
    }

    .trip-wizard_select-wrap select:open::picker(select) {
      opacity: 1;
      scale: 1;
    }

    @starting-style {
      .trip-wizard_select-wrap select:open::picker(select) {
        opacity: 0;
        scale: 0.98;
      }
    }

    .trip-wizard_select-wrap option {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-block-size: 2.5rem;
      padding: 0.5rem 0.75rem;
      border-radius: calc(var(--radius-small) - 0.125rem);
      font-size: 0.875rem;
      line-height: 1.35;
      color: var(--text);
      background-color: transparent;
      cursor: pointer;
      transition: background-color 150ms ease-out;

      &:hover,
      &:focus {
        background-color: var(--background);
        outline: 0;
      }

      &:checked {
        background-color: color-mix(in oklch, var(--brand-500) 10%, transparent);
        font-weight: var(--primary-semibold);
      }
    }

    .trip-wizard_select-wrap option::checkmark {
      order: 1;
      margin-inline-start: auto;
      color: var(--gold);
    }
  }

  .trip-wizard_field textarea {
    resize: vertical;
    min-block-size: 5.5rem;

    @supports (field-sizing: content) {
      field-sizing: content;
    }
  }

  .trip-wizard_field-error {
    font-size: 0.8125rem;
    font-weight: var(--primary-medium);
    color: var(--gold);
  }

  /* ── Step 2 Tactile Deck (Duration + Travelers + Dates) ────────────────── */
  .trip-wizard_control-card,
  .trip-wizard_dates-block {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-inline-size: 0;
    padding: 0.875rem 1rem;
    border-radius: var(--radius-small);
    border: var(--card-border);
    background-color: var(--background);
  }

  .trip-wizard_control-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .trip-wizard_readout {
    font-family: var(--mono-family);
    font-size: 0.875rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }

  .trip-wizard_vehicle-note,
  .trip-wizard_field-hint,
  .trip-wizard_control-foot {
    margin: 0;
    font-size: 0.75rem;
    color: var(--text-2);
  }

  .trip-wizard_control-foot {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    font-family: var(--mono-family);
    font-variant-numeric: tabular-nums;
  }

  .trip-wizard_range-row,
  .trip-wizard_stepper-box {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-inline-size: 0;
  }

  .trip-wizard_stepper-box {
    justify-content: space-between;
    padding: 0.25rem;
    border: var(--card-border);
    border-radius: var(--radius-small);
    background-color: var(--background-3);
  }

  .trip-wizard_step-btn-sm {
    inline-size: 2.75rem;
    block-size: 2.75rem;
    flex: none;
    display: grid;
    place-items: center;
    border-radius: calc(var(--radius-small) - 0.125rem);
    border: var(--card-border);
    background-color: var(--background-3);
    color: var(--text);
    cursor: pointer;
    transition:
      background-color 150ms ease-out,
      border-color 150ms ease-out,
      transform 150ms ease-out;

    & svg {
      inline-size: 1rem;
      block-size: 1rem;
    }

    &:disabled {
      opacity: 0.38;
      cursor: not-allowed;
    }

    &:not(:disabled):active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:not(:disabled):hover {
        border-color: var(--gold);
        background-color: var(--background);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      transition: background-color 150ms ease-out;

      &:not(:disabled):active {
        transform: none;
      }
    }
  }

  .trip-wizard_range {
    flex: 1;
    min-inline-size: 0;
    block-size: 2.75rem;
    accent-color: var(--dark-900);
    cursor: pointer;
  }

  .trip-wizard_num-input {
    inline-size: 4rem;
    min-inline-size: 0;
    min-block-size: 2.5rem;
    border: 0;
    background: transparent;
    color: var(--text);
    text-align: center;
    font-family: var(--mono-family);
    font-size: 1rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    appearance: textfield;
  }

  /* ── Step 3 Stay Tier Cards ────────────────────────────────────────────── */
  .trip-wizard_tier {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-inline-size: 0;
    padding: 1rem;
    border-radius: var(--radius-small);
    border: var(--card-border);
    background-color: var(--background);
    color: var(--text);
    text-align: start;
    cursor: pointer;
    transition:
      background-color 150ms var(--ease-out-expo),
      border-color 150ms var(--ease-out-expo),
      color 150ms var(--ease-out-expo),
      transform 150ms ease-out;

    &:active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover {
        border-color: var(--gold);
      }
    }

    &.is-selected {
      border-color: var(--dark-900);
      background-color: var(--dark-900);
      color: var(--light-100);
    }

    @media (prefers-reduced-motion: reduce) {
      transition:
        background-color 150ms ease-out,
        border-color 150ms ease-out;

      &:active {
        transform: none;
      }
    }
  }

  .trip-wizard_tier-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .trip-wizard_tier-title {
    font-size: 0.9375rem;
    font-weight: var(--primary-semibold);
    line-height: 1.3;
  }

  .trip-wizard_radio {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    flex: none;
    border-radius: var(--radius-round);
    border: var(--border-width) solid color-mix(in oklch, var(--text) 32%, transparent);
    background-color: var(--background-3);
    transition:
      border-color 150ms ease-out,
      background-color 150ms ease-out;
  }

  .trip-wizard_tier.is-selected .trip-wizard_radio {
    border: 0.1875rem solid var(--sahara-400);
    background-color: var(--brand-500);
  }

  .trip-wizard_tier-desc {
    font-size: 0.8125rem;
    line-height: 1.5;
    color: var(--text-2);
  }

  .trip-wizard_tier.is-selected .trip-wizard_tier-desc {
    color: color-mix(in oklch, var(--light-100) 82%, transparent);
  }

  .trip-wizard_tier-rate {
    margin-block-start: auto;
    padding-block-start: 0.5rem;
    border-block-start: var(--border-width) solid var(--border);
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-medium);
    font-variant-numeric: tabular-nums;
    color: var(--gold);
  }

  .trip-wizard_tier.is-selected .trip-wizard_tier-rate {
    border-block-start-color: color-mix(in oklch, var(--light-100) 16%, transparent);
    color: var(--sahara-400);
  }

  /* ── Inline Polite Hint & Step Navigation ──────────────────────────────── */
  .trip-wizard_inline-note {
    margin: 0;
    font-size: 0.8125rem;
    font-weight: var(--primary-medium);
    color: var(--gold);
  }

  .trip-wizard_nav {
    margin-block-start: auto;
    padding-block-start: 1rem;
    border-block-start: var(--border-width) solid var(--border);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .trip-wizard_back-btn {
    min-block-size: 2.75rem;
    padding: 0.5rem 1rem;
    border-radius: var(--radius-small);
    border: var(--card-border);
    background-color: var(--background);
    color: var(--text);
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-weight: var(--primary-medium);
    cursor: pointer;
    transition:
      border-color 150ms ease-out,
      background-color 150ms ease-out,
      transform 150ms ease-out;

    & svg {
      inline-size: 1rem;
      block-size: 1rem;
    }

    &:active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover {
        border-color: var(--gold);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      transition: border-color 150ms ease-out;

      &:active {
        transform: none;
      }
    }
  }

  .trip-wizard_nav-count {
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-medium);
    font-variant-numeric: tabular-nums;
    color: var(--text-2);
  }

  .trip-wizard_next-cta {
    margin-inline-start: auto;
  }

  /* ── Ready / Submitted Panel ───────────────────────────────────────────── */
  .trip-wizard_preview {
    padding: 1rem;
    border-radius: var(--radius-small);
    border: var(--card-border);
    background-color: var(--background);
    overflow-x: auto;
  }

  .trip-wizard_preview-text {
    margin: 0;
    font-family: var(--mono-family);
    font-size: 0.75rem;
    line-height: 1.65;
    color: var(--text);
    white-space: pre-wrap;
    overflow-wrap: break-word;
  }

  .trip-wizard_success-actions {
    margin-block-start: auto;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .trip-wizard_secondary-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .trip-wizard_util-btn {
    min-block-size: 2.75rem;
    padding: 0.5rem 0.875rem;
    border-radius: var(--radius-small);
    border: var(--card-border);
    background-color: var(--background);
    color: var(--text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    font-size: 0.8125rem;
    font-weight: var(--primary-medium);
    cursor: pointer;
    transition:
      border-color 150ms ease-out,
      background-color 150ms ease-out,
      transform 150ms ease-out;

    &:active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover {
        border-color: var(--gold);
      }
    }
  }

  /* ── Right Dark Ticket Stub ────────────────────────────────────────────── */
  .trip-wizard_summary {
    position: relative;
    z-index: 2;
    min-inline-size: 0;
    padding: clamp(1.125rem, calc(0.85rem + 1.1vw), 1.5rem);
    border: 0;
    border-radius: 0 0 var(--_inner-radius) var(--_inner-radius);
    background-color: var(--dark-900);
    background-image: repeating-linear-gradient(
      to right,
      var(--_seam-color) 0 0.375rem,
      transparent 0.375rem 0.75rem
    );
    background-size: 100% var(--_seam-width);
    background-position: top;
    background-repeat: no-repeat;
    color: var(--light-100);
    display: flex;
    flex-direction: column;
    gap: 1rem;

    &::before,
    &::after {
      content: "";
      position: absolute;
      inset-block-start: calc(var(--_seam-width) * -0.5);
      inline-size: 0.625rem;
      block-size: 1.25rem;
      background-color: var(--_notch-bg);
      border: var(--_frame-border);
      transform: translateY(-50%);
      pointer-events: none;

      @media (width >= 30rem) {
        inline-size: 0.875rem;
        block-size: 1.75rem;
      }
    }

    &::before {
      inset-inline-start: calc(var(--_frame-border-width) * -1);
      border-inline-start: 0;
      border-radius: 0 var(--radius-round) var(--radius-round) 0;
      box-shadow: -0.25rem 0 0 0 var(--_notch-bg);
    }

    &::after {
      inset-inline-end: calc(var(--_frame-border-width) * -1);
      border-inline-end: 0;
      border-radius: var(--radius-round) 0 0 var(--radius-round);
      box-shadow: 0.25rem 0 0 0 var(--_notch-bg);
    }

    @media (width >= 64rem) {
      border-radius: 0 var(--_inner-radius) var(--_inner-radius) 0;
      background-image: repeating-linear-gradient(
        to bottom,
        var(--_seam-color) 0 0.375rem,
        transparent 0.375rem 0.75rem
      );
      background-size: var(--_seam-width) 100%;
      background-position: left top;

      [dir="rtl"] & {
        background-position: right top;
      }

      &::before,
      &::after {
        inline-size: 1.75rem;
        block-size: 0.875rem;
        inset-inline: calc(-0.875rem - var(--_seam-width) * 0.5) auto;
        transform: none;
      }

      &::before {
        inset-block: calc(var(--_frame-border-width) * -1) auto;
        border: var(--_frame-border);
        border-block-start: 0;
        border-radius: 0 0 var(--radius-round) var(--radius-round);
        box-shadow: 0 -0.25rem 0 0 var(--_notch-bg);
      }

      &::after {
        inset-block: auto calc(var(--_frame-border-width) * -1);
        border: var(--_frame-border);
        border-block-end: 0;
        border-radius: var(--radius-round) var(--radius-round) 0 0;
        box-shadow: 0 0.25rem 0 0 var(--_notch-bg);
      }
    }
  }

  .trip-wizard_summary-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .trip-wizard_summary-title {
    margin: 0;
    font-size: 1.125rem;
    font-weight: var(--primary-semibold);
    line-height: 1.25;
    color: var(--light-100);
  }

  .trip-wizard_draft-tag {
    padding: 0.25rem 0.5rem;
    border: var(--border-width) solid color-mix(in oklch, var(--light-100) 20%, transparent);
    border-radius: 0.375rem;
    font-family: var(--primary-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    color: color-mix(in oklch, var(--light-100) 85%, transparent);
  }

  .trip-wizard_tariff {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .trip-wizard_price {
    font-size: clamp(1.75rem, calc(1.35rem + 1.1vw), 2.25rem);
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .trip-wizard_price-unit {
    font-size: 0.875rem;
    font-weight: var(--primary-regular);
    color: color-mix(in oklch, var(--light-100) 78%, transparent);
  }

  .trip-wizard_total {
    margin: 0.25rem 0 0;
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
    color: color-mix(in oklch, var(--light-100) 88%, transparent);
  }

  .trip-wizard_total-val {
    color: var(--sahara-400);
    font-weight: var(--primary-semibold);
  }

  .trip-wizard_note {
    margin: 0.25rem 0 0;
    font-size: 0.8125rem;
    line-height: 1.45;
    color: color-mix(in oklch, var(--light-100) 76%, transparent);
  }

  .trip-wizard_telemetry {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    border-block: var(--border-width) solid color-mix(in oklch, var(--light-100) 16%, transparent);
  }

  .trip-wizard_telemetry-cell {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    padding: 0.5rem 0.75rem;
    min-inline-size: 0;

    & + .trip-wizard_telemetry-cell {
      border-inline-start: var(--border-width) solid
        color-mix(in oklch, var(--light-100) 16%, transparent);
    }
  }

  .trip-wizard_telemetry-label {
    font-family: var(--primary-family);
    font-size: 0.75rem;
    font-weight: var(--primary-medium);
    color: var(--sahara-400);
  }

  .trip-wizard_telemetry-val {
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    color: var(--light-100);
    overflow-wrap: break-word;
  }

  .trip-wizard_recap {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    padding-block: 0.875rem;
    border-block: var(--border-width) solid color-mix(in oklch, var(--light-100) 16%, transparent);

    & dt {
      font-family: var(--mono-family);
      font-size: 0.75rem;
      font-weight: var(--primary-medium);
      color: var(--sahara-400);
    }

    & dd {
      margin: 0;
      font-size: 0.875rem;
      color: var(--light-100);
    }
  }

  .trip-wizard_recap-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;

    & dd {
      text-align: end;
    }
  }

  .trip-wizard_recap-corridors {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .trip-wizard_tag-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  .trip-wizard_tag {
    padding: 0.25rem 0.5rem;
    border-radius: 0.375rem;
    border: var(--border-width) solid color-mix(in oklch, var(--light-100) 18%, transparent);
    background-color: var(--dark-800);
    font-size: 0.75rem;
    font-weight: var(--primary-medium);
    color: var(--light-100);
  }

  .trip-wizard_stub-actions {
    margin-block-start: auto;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .trip-wizard_stub-link {
    min-block-size: 2.75rem;
    padding: 0.5rem 0.875rem;
    border-radius: var(--radius-small);
    border: var(--border-width) solid color-mix(in oklch, var(--light-100) 22%, transparent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    font-size: 0.8125rem;
    font-weight: var(--primary-medium);
    color: var(--light-100);
    transition:
      border-color 150ms ease-out,
      background-color 150ms ease-out,
      transform 150ms ease-out;

    &:active {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover {
        border-color: var(--sahara-400);
        background-color: color-mix(in oklch, var(--light-100) 8%, transparent);
      }
    }
  }

  @supports (corner-shape: scoop) {
    .trip-wizard_wrap {
      --_notch-r: 0.625rem;

      @media (width >= 30rem) {
        --_notch-r: 0.875rem;
      }
    }

    .trip-wizard_main {
      border-radius: var(--_inner-radius) var(--_inner-radius) var(--_notch-r) var(--_notch-r);
      corner-shape: round round scoop scoop;

      @media (width >= 64rem) {
        border-radius: var(--_inner-radius) var(--_notch-r) var(--_notch-r) var(--_inner-radius);
        corner-shape: round scoop scoop round;

        [dir="rtl"] & {
          border-radius: var(--_notch-r) var(--_inner-radius) var(--_inner-radius) var(--_notch-r);
          corner-shape: scoop round round scoop;
        }
      }
    }

    .trip-wizard_summary {
      border-radius: var(--_notch-r) var(--_notch-r) var(--_inner-radius) var(--_inner-radius);
      corner-shape: scoop scoop round round;

      &::before,
      &::after {
        display: none;
      }

      @media (width >= 64rem) {
        border-radius: var(--_notch-r) var(--_inner-radius) var(--_inner-radius) var(--_notch-r);
        corner-shape: scoop round round scoop;

        [dir="rtl"] & {
          border-radius: var(--_inner-radius) var(--_notch-r) var(--_notch-r) var(--_inner-radius);
          corner-shape: round scoop scoop round;
        }
      }
    }
  }
}
</style>

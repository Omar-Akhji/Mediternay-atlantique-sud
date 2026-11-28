<script setup lang="ts">
import { computed, ref } from "vue";
import { buildWhatsAppUrl, BUSINESS_INFO } from "@/consts.ts";
import { CURRENCIES, formatPrice, type CurrencyCode } from "@/data/morocco.ts";

const step = ref(1);
const currency = ref<CurrencyCode>("EUR");

const regionOptions = [
  "Mediterranean North (Tangier, Tetouan, Al Hoceima)",
  "Chefchaouen & Rif Mountains",
  "Imperial Cities (Fes, Meknes, Rabat)",
  "Marrakech & High Atlas",
  "Sahara Desert (Erg Chebbi / Erg Chigaga)",
  "Atlantic South (Essaouira, Taghazout, Legzira, Dakhla)",
] as const;

const interestOptions = [
  "Luxury Riads & Design Stays",
  "Sahara Desert Camp & 4x4",
  "Coastal Drives, Surf & Lagoons",
  "Licensed Historians & Architecture",
  "Moroccan Gastronomy & Cooking",
  "High Atlas Village Trekking",
] as const;

const selectedRegions = ref<string[]>([
  "Marrakech & High Atlas",
  "Sahara Desert (Erg Chebbi / Erg Chigaga)",
]);
const arrivalCity = ref("Marrakech (RAK)");
const days = ref(8);
const travelers = ref(2);
const startDate = ref("");
const comfortTier = ref<"boutique" | "luxury">("boutique");
const selectedInterests = ref<string[]>([
  "Luxury Riads & Design Stays",
  "Sahara Desert Camp & 4x4",
]);
const fullName = ref("");
const email = ref("");
const phone = ref("");
const notes = ref("");
const submitted = ref(false);
const validationError = ref("");
const copied = ref(false);

function toggleItem(list: string[], value: string) {
  const idx = list.indexOf(value);
  if (idx === -1) {
    list.push(value);
  } else if (list.length > 1) {
    list.splice(idx, 1);
  }
}

const estimatedPerPersonEur = computed(() => {
  const dailyBase = comfortTier.value === "luxury" ? 310 : 195;
  const groupFactor =
    travelers.value >= 5 ? 0.8
    : travelers.value >= 3 ? 0.88
    : 1;
  return Math.round(days.value * dailyBase * groupFactor);
});

const blueprintText = computed(() =>
  [
    "Custom Morocco Trip Request",
    `Name: ${fullName.value || "Traveler"}`,
    email.value ? `Email: ${email.value}` : null,
    phone.value ? `Phone/WhatsApp: ${phone.value}` : null,
    `Start City: ${arrivalCity.value}`,
    `Duration: ${days.value} days, ${travelers.value} travelers`,
    `Regions: ${selectedRegions.value.join(", ")}`,
    `Tier: ${comfortTier.value === "luxury" ? "Signature Luxury (5-Star)" : "Boutique Handpicked"}`,
    `Interests: ${selectedInterests.value.join(", ")}`,
    startDate.value ? `Target Date: ${startDate.value}` : null,
    notes.value ? `Notes: ${notes.value}` : null,
  ]
    .filter(Boolean)
    .join("\n"),
);

const whatsappHref = computed(() =>
  buildWhatsAppUrl(`Hello Mediterany Atlantic Sud,\n${blueprintText.value}`),
);

const mailtoHref = computed(() => {
  const subject = encodeURIComponent(
    `Custom Morocco Route (${days.value} days, ${travelers.value} travelers)`,
  );
  const body = encodeURIComponent(blueprintText.value);
  return `mailto:${BUSINESS_INFO.email}?subject=${subject}&body=${body}`;
});

function nextStep() {
  if (step.value < 4) {
    step.value += 1;
  }
}

function prevStep() {
  if (step.value > 1) {
    step.value -= 1;
  }
}

// TODO: POST blueprint payload to backend endpoint when server dispatch is connected.
function handleSubmit() {
  validationError.value = "";
  if (!fullName.value.trim()) {
    validationError.value = "Enter your full name before preparing the proposal.";
    step.value = 4;
    return;
  }
  if (!email.value.trim() || !email.value.includes("@")) {
    validationError.value = "Enter a valid email address so we can reply.";
    step.value = 4;
    return;
  }
  copied.value = false;
  submitted.value = true;
}

async function copyBlueprint() {
  try {
    await navigator.clipboard.writeText(blueprintText.value);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="trip-wizard_wrap">
    <div class="trip-wizard_main">
      <ol
        class="trip-wizard_steps"
        aria-label="Trip builder steps"
        role="list"
      >
        <li
          v-for="idx in [1, 2, 3, 4]"
          :key="idx"
          class="trip-wizard_step-pill"
          :class="{ 'is-active': step === idx, 'is-done': step > idx }"
        >
          <button
            type="button"
            :aria-current="step === idx ? 'step' : undefined"
            @click="step = idx"
          >
            <span>0{{ idx }}</span>
            <span>{{ ["Regions", "Dates & Group", "Style", "Contact"][idx - 1] }}</span>
          </button>
        </li>
      </ol>
      <progress
        class="sr-only"
        aria-label="Trip builder progress"
        :value="step"
        max="4"
      >
        Step {{ step }} of 4
      </progress>

      <div
        v-if="submitted"
        class="trip-wizard_success"
        role="status"
      >
        <hgroup class="trip-wizard_success-head">
          <h2 class="text-style-h4">Your Morocco Route Blueprint Is Ready</h2>
          <p class="text-style-main">
            Thank you, <strong>{{ fullName }}</strong>. Your brief for
            <strong>{{ days }} days</strong> ({{ travelers }}
            {{ travelers === 1 ? "traveler" : "travelers" }}) covering
            {{ selectedRegions.join(", ") }} is formatted and ready. Send it directly to our
            Marrakech and Tangier desk via WhatsApp or Email below:
          </p>
        </hgroup>
        <div class="trip-wizard_nav">
          <a
            :href="whatsappHref"
            target="_blank"
            rel="noopener noreferrer"
            class="button_wrap"
          >
            <span class="button_text text-style-trim">Send via WhatsApp</span>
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
            :href="mailtoHref"
            class="button_wrap secondary"
          >
            <span class="button_text text-style-trim">Open in Email Client</span>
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
          <button
            type="button"
            class="button_wrap secondary"
            @click="copyBlueprint"
          >
            <span class="button_text text-style-trim">
              {{ copied ? "Blueprint Copied" : "Copy Blueprint" }}
            </span>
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
            type="button"
            class="button_wrap secondary"
            @click="
              submitted = false;
              step = 1;
            "
          >
            <span class="button_text text-style-trim">Edit Blueprint</span>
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
      </div>

      <form
        v-else
        class="trip-wizard_panel"
        aria-label="Custom Morocco trip builder"
        novalidate
        @submit.prevent="handleSubmit"
      >
        <p
          v-if="validationError"
          class="trip-wizard_error text-style-small"
          role="alert"
        >
          {{ validationError }}
        </p>
        <fieldset
          v-show="step === 1"
          class="trip-wizard_stage"
        >
          <legend class="text-style-h4">1. Which parts of Morocco fit your trip?</legend>
          <p class="text-style-small trip-wizard_hint">
            Select all corridors you want to cover, from Mediterranean coves to Sahara dunes and the
            Atlantic South.
          </p>
          <div class="trip-wizard_chips">
            <button
              v-for="region in regionOptions"
              :key="region"
              type="button"
              class="trip-wizard_chip"
              :class="{ 'is-selected': selectedRegions.includes(region) }"
              :aria-pressed="selectedRegions.includes(region)"
              @click="toggleItem(selectedRegions, region)"
            >
              {{ region }}
            </button>
          </div>

          <label class="trip-wizard_field">
            <span>Preferred Arrival / Start City</span>
            <select v-model="arrivalCity">
              <option>Marrakech (RAK)</option>
              <option>Casablanca (CMN)</option>
              <option>Tangier (TNG / Spain Ferry)</option>
              <option>Fes (FEZ)</option>
              <option>Agadir / Essaouira (AGA / ESU)</option>
              <option>Flexible (Advise Best Airport)</option>
            </select>
          </label>
        </fieldset>

        <!-- Step 2 -->
        <fieldset
          v-show="step === 2"
          class="trip-wizard_stage"
        >
          <legend class="text-style-h4">2. Duration, travelers &amp; timing</legend>
          <div class="trip-wizard_grid">
            <label class="trip-wizard_field">
              <span
                >Trip Length: <strong>{{ days }} Days</strong></span
              >
              <input
                v-model.number="days"
                type="range"
                min="3"
                max="16"
              />
            </label>
            <label class="trip-wizard_field">
              <span>Number of Travelers</span>
              <input
                v-model.number="travelers"
                type="number"
                inputmode="numeric"
                min="1"
                max="14"
                required
              />
            </label>
          </div>
          <label class="trip-wizard_field">
            <span>Approximate Arrival Date</span>
            <input
              v-model="startDate"
              type="date"
            />
          </label>
        </fieldset>

        <!-- Step 3 -->
        <fieldset
          v-show="step === 3"
          class="trip-wizard_stage"
        >
          <legend class="text-style-h4">3. Accommodation tier &amp; travel pace</legend>
          <div class="trip-wizard_grid">
            <button
              type="button"
              class="trip-wizard_tier"
              :class="{ 'is-selected': comfortTier === 'boutique' }"
              :aria-pressed="comfortTier === 'boutique'"
              @click="comfortTier = 'boutique'"
            >
              <strong>Boutique Handpicked</strong>
              <span class="text-style-small">
                Character-rich 4-star courtyard riads, kasbah lodges &amp; en-suite luxury desert
                camp.
              </span>
            </button>
            <button
              type="button"
              class="trip-wizard_tier"
              :class="{ 'is-selected': comfortTier === 'luxury' }"
              :aria-pressed="comfortTier === 'luxury'"
              @click="comfortTier = 'luxury'"
            >
              <strong>Signature Luxury (5-Star)</strong>
              <span class="text-style-small">
                Relais &amp; Châteaux palaces, pool villas, premier desert suites &amp; private
                concierge.
              </span>
            </button>
          </div>

          <div>
            <p class="trip-wizard_label">Priorities &amp; Interests</p>
            <div class="trip-wizard_chips">
              <button
                v-for="interest in interestOptions"
                :key="interest"
                type="button"
                class="trip-wizard_chip"
                :class="{ 'is-selected': selectedInterests.includes(interest) }"
                :aria-pressed="selectedInterests.includes(interest)"
                @click="toggleItem(selectedInterests, interest)"
              >
                {{ interest }}
              </button>
            </div>
          </div>
        </fieldset>

        <!-- Step 4 -->
        <fieldset
          v-show="step === 4"
          class="trip-wizard_stage"
        >
          <legend class="text-style-h4">4. Where should we send your custom proposal?</legend>
          <div class="trip-wizard_grid">
            <label class="trip-wizard_field">
              <span>Full Name *</span>
              <input
                v-model="fullName"
                type="text"
                autocomplete="name"
                required
                placeholder="Your full name"
              />
            </label>
            <label class="trip-wizard_field">
              <span>Email Address *</span>
              <input
                v-model="email"
                type="email"
                autocomplete="email"
                inputmode="email"
                required
                placeholder="name@domain.com"
              />
            </label>
          </div>
          <label class="trip-wizard_field">
            <span>WhatsApp or Phone (optional)</span>
            <input
              v-model="phone"
              type="tel"
              autocomplete="tel"
              inputmode="tel"
              placeholder="+33 / +44 / +1 ..."
            />
          </label>
          <label class="trip-wizard_field">
            <span>Special Notes or Occasion</span>
            <textarea
              v-model="notes"
              rows="3"
              enterkeyhint="send"
              placeholder="Honeymoon, kids' ages, dietary notes, surf/kitesurf gear, specific riads…"
            />
          </label>
        </fieldset>

        <div class="trip-wizard_nav">
          <button
            v-if="step > 1"
            type="button"
            class="button_wrap secondary"
            @click="prevStep"
          >
            <span class="button_text text-style-trim">Back</span>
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
            v-if="step < 4"
            type="button"
            class="button_wrap"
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
            class="button_wrap"
          >
            <span class="button_text text-style-trim">Prepare Custom Proposal</span>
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
      <div class="trip-wizard_summary-top">
        <p class="trip-wizard_kicker">Live Private Estimate</p>
        <div
          class="trip-wizard_curr"
          role="group"
          aria-label="Estimate currency"
        >
          <button
            v-for="curr in CURRENCIES"
            :key="curr.code"
            type="button"
            class="trip-wizard_curr-btn"
            :class="{ 'is-active': currency === curr.code }"
            @click="currency = curr.code"
          >
            {{ curr.code }}
          </button>
        </div>
      </div>

      <output
        class="trip-wizard_price"
        aria-label="Estimated price per traveler"
      >
        <data :value="estimatedPerPersonEur">{{
          formatPrice(estimatedPerPersonEur, currency)
        }}</data>
        <span class="trip-wizard_price-unit">est. per traveler</span>
      </output>
      <p class="text-style-small trip-wizard_mad">
        ≈ {{ formatPrice(estimatedPerPersonEur, "MAD") }} per person · 100% private vehicle &amp;
        driver
      </p>

      <dl class="trip-wizard_recap text-style-small">
        <div>
          <dt>Gateway</dt>
          <dd>{{ arrivalCity }}</dd>
        </div>
        <div>
          <dt>Duration &amp; Party</dt>
          <dd>
            {{ days }} Days · {{ travelers }} {{ travelers === 1 ? "Traveler" : "Travelers" }}
          </dd>
        </div>
        <div>
          <dt>Comfort Tier</dt>
          <dd>
            {{ comfortTier === "luxury" ? "Signature Luxury (5-Star)" : "Boutique Handpicked" }}
          </dd>
        </div>
        <div>
          <dt>Corridors ({{ selectedRegions.length }})</dt>
          <dd>{{ selectedRegions.join(" · ") }}</dd>
        </div>
      </dl>

      <a
        :href="whatsappHref"
        target="_blank"
        rel="noopener noreferrer"
        class="button_wrap is-full"
      >
        <span class="button_text text-style-trim">Send Blueprint on WhatsApp</span>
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
    </aside>
  </div>
</template>

<style>
@layer components {
  .trip-wizard_wrap {
    width: 100%;
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-5);
    align-items: start;

    @media (width >= 64rem) {
      grid-template-columns: minmax(0, 1.45fr) minmax(17rem, 1fr);
      gap: var(--space-6);
    }

    @media (width >= 80rem) {
      grid-template-columns: minmax(0, 1.618fr) minmax(19rem, 1fr);
      gap: var(--space-7);
    }
  }

  .trip-wizard_main {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    padding: var(--space-4);
    background-color: var(--background-3);
    border: var(--border-width) solid var(--border);
    border-radius: var(--radius-main);

    @media (width >= 48rem) {
      padding: var(--space-6);
    }
  }

  .trip-wizard_steps {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);

    @media (width >= 48rem) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  .trip-wizard_step-pill button {
    width: 100%;
    min-height: 2.75rem;
    padding: 0.625rem 0.875rem;
    border-radius: var(--radius-round);
    border: var(--border-width) solid var(--border);
    background-color: var(--background-2);
    color: var(--text-2);
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-medium);
    letter-spacing: 0.01em;
    font-variant-numeric: tabular-nums;
    transition:
      background-color var(--hover-duration) var(--hover-ease),
      color var(--hover-duration) var(--hover-ease),
      border-color var(--hover-duration) var(--hover-ease),
      transform var(--hover-duration) var(--ease-out-expo);
  }

  .trip-wizard_step-pill button:active {
    transform: scale(0.98);
  }

  .trip-wizard_step-pill.is-active button {
    background-color: var(--dark-900);
    border-color: var(--dark-900);
    color: var(--light-100);
  }

  .trip-wizard_step-pill.is-done button {
    border-color: var(--brand-500);
    color: var(--brand-500);
  }

  .trip-wizard_panel,
  .trip-wizard_stage,
  .trip-wizard_success,
  .trip-wizard_success-head {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .trip-wizard_stage {
    border: 0;
    margin: 0;
    padding: 0;
    min-width: 0;
  }

  .trip-wizard_stage > legend {
    padding: 0;
    margin-bottom: var(--space-2);
    width: 100%;
  }

  .trip-wizard_hint,
  .trip-wizard_mad {
    color: var(--text-2);
  }

  .trip-wizard_chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .trip-wizard_chip {
    padding: 0.625rem 1rem;
    border-radius: var(--radius-round);
    border: var(--border-width) solid var(--border);
    background-color: var(--background-2);
    color: var(--text);
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    letter-spacing: 0.04em;
    transition:
      background-color var(--hover-duration) var(--hover-ease),
      color var(--hover-duration) var(--hover-ease),
      border-color var(--hover-duration) var(--hover-ease),
      transform var(--hover-duration) var(--ease-out-expo);
  }

  .trip-wizard_chip:active {
    transform: scale(0.98);
  }

  .trip-wizard_chip.is-selected {
    background-color: var(--brand-500);
    border-color: var(--brand-500);
    color: var(--light-100);
  }

  .trip-wizard_grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-4);

    @media (width >= 30rem) {
      grid-template-columns: 1fr 1fr;
    }
  }

  .trip-wizard_field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-size: 0.875rem;
    font-weight: var(--primary-medium);
  }

  .trip-wizard_label {
    font-size: 0.875rem;
    font-weight: var(--primary-semibold);
    margin-bottom: var(--space-2);
  }

  .trip-wizard_field input:not([type="range"]),
  .trip-wizard_field select,
  .trip-wizard_field textarea {
    width: 100%;
    padding: 0.75rem 0.875rem;
    border-radius: var(--radius-small);
    border: var(--border-width) solid var(--border);
    background-color: var(--background-2);
    color: var(--text);
  }

  .trip-wizard_tier {
    padding: var(--space-4);
    border-radius: var(--radius-main);
    border: var(--border-width) solid var(--border);
    background-color: var(--background-2);
    color: var(--text);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    text-align: start;
  }

  .trip-wizard_tier.is-selected {
    border-color: var(--dark-900);
    background-color: var(--dark-900);
    color: var(--light-100);
  }

  .trip-wizard_nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    padding-top: var(--space-3);
    border-top: var(--border-width) solid var(--border);
  }

  .trip-wizard_summary {
    padding: var(--space-6);
    border-radius: var(--radius-main);
    background-color: var(--dark-900);
    color: var(--light-100);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    position: sticky;
    top: calc(var(--nav-height) + var(--space-4));
  }

  .trip-wizard_summary-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .trip-wizard_kicker {
    font-family: var(--mono-family);
    font-size: 0.8125rem;
    font-weight: var(--primary-medium);
    letter-spacing: 0.01em;
    color: var(--sahara-400);
  }

  .trip-wizard_curr {
    display: inline-flex;
    gap: 0.25rem;
  }

  .trip-wizard_error {
    padding: 0.625rem 0.875rem;
    border-radius: var(--radius-small);
    border: var(--border-width) solid var(--sahara-600);
    background-color: var(--sahara-100);
    color: var(--dark-900);
    font-weight: var(--primary-semibold);
  }

  .trip-wizard_curr-btn {
    min-height: 2rem;
    padding: 0.25rem 0.625rem;
    border-radius: var(--radius-round);
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    color: color-mix(in sRGB, var(--light-100) 85%, transparent);
    border: var(--border-width) solid color-mix(in sRGB, var(--light-100) 24%, transparent);
    transition:
      background-color var(--hover-duration) var(--hover-ease),
      color var(--hover-duration) var(--hover-ease),
      transform var(--hover-duration) var(--ease-out-expo);

    @media (pointer: coarse) {
      min-height: 2.75rem;
      min-width: 2.75rem;
    }
  }

  .trip-wizard_curr-btn:active {
    transform: scale(0.96);
  }

  .trip-wizard_curr-btn.is-active {
    background-color: var(--sahara-400);
    border-color: var(--sahara-400);
    color: var(--dark-900);
  }

  .trip-wizard_price {
    font-size: clamp(1.75rem, 3vw, 2.25rem);
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .trip-wizard_price-unit {
    font-size: 0.875rem;
    font-weight: var(--primary-regular);
    color: color-mix(in sRGB, var(--light-100) 75%, transparent);
  }

  .trip-wizard_recap {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding-block: var(--space-4);
    border-block: var(--border-width) solid color-mix(in sRGB, var(--light-100) 16%, transparent);
  }

  .trip-wizard_recap dt {
    font-family: var(--mono-family);
    font-size: 0.75rem;
    letter-spacing: 0.01em;
    color: var(--sahara-400);
    font-weight: var(--primary-medium);
  }

  .trip-wizard_recap dd {
    color: var(--light-100);
  }
}
</style>

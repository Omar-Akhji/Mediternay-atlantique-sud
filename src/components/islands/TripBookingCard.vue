<script setup lang="ts">
import { computed, ref } from "vue";
import BookingModal from "@/components/islands/BookingModal.vue";
import { buildWhatsAppUrl } from "@/consts.ts";
import { CURRENCIES, formatPrice, type CurrencyCode } from "@/data/morocco.ts";

interface PricingTierRow {
  readonly boutiqueEur: number;
  readonly luxuryEur: number;
  readonly travelers: string;
}

interface Props {
  departureCity: string;
  driveLabel: string;
  durationLabel: string;
  groupPricing?: readonly PricingTierRow[];
  kind: "tour" | "excursion";
  priceEur: number;
  title: string;
}

const props = withDefaults(defineProps<Props>(), { groupPricing: () => [] });

const currencies: readonly CurrencyCode[] = CURRENCIES.map((c) => c.code);
const currency = ref<CurrencyCode>("EUR");
const travelers = ref(2);
const tier = ref<"boutique" | "luxury">("boutique");
const modalOpen = ref(false);

const hasTiers = computed(() => props.kind === "tour" && props.groupPricing.length > 0);

const activePerPersonEur = computed(() => {
  if (!hasTiers.value) {
    return props.priceEur;
  }
  const rows = props.groupPricing;
  const firstRow = rows[0];
  if (!firstRow) {
    return props.priceEur;
  }
  const tierIdx =
    travelers.value <= 2 ? 0
    : travelers.value <= 4 ? 1
    : 2;
  const matched = rows[Math.min(tierIdx, rows.length - 1)] ?? firstRow;
  return tier.value === "luxury" ? matched.luxuryEur : matched.boutiqueEur;
});

const estimatedTotalEur = computed(() => activePerPersonEur.value * travelers.value);
const formattedPerPerson = computed(() => formatPrice(activePerPersonEur.value, currency.value));
const formattedTotal = computed(() => formatPrice(estimatedTotalEur.value, currency.value));

const tierDisplay = computed(() =>
  tier.value === "luxury" ? "Signature Luxury (5-Star)" : "Boutique Handpicked",
);

const whatsappHref = computed(() => {
  const tierPart = hasTiers.value ? `, ${tierDisplay.value}` : "";
  const label = props.kind === "excursion" ? "private day excursion" : "private Morocco tour";
  return buildWhatsAppUrl(
    `Hello Mediterany Atlantic Sud, I would like a quote for the ${label} "${props.title}" (${travelers.value} ${travelers.value === 1 ? "traveler" : "travelers"}${tierPart}, starting from ${props.departureCity}).`,
  );
});

function decrementTravelers() {
  if (travelers.value > 1) {
    travelers.value -= 1;
  }
}

function incrementTravelers() {
  if (travelers.value < 12) {
    travelers.value += 1;
  }
}
</script>

<template>
  <div class="trip-booking_wrap">
    <!-- Machined Double-Bezel focal instrument (outer shell + concentric inner plate) -->
    <div class="trip-booking_bezel">
      <div class="trip-booking_card">
        <header class="trip-booking_head">
          <div class="trip-booking_rate-block">
            <p class="trip-booking_eyebrow">
              {{ kind === "excursion" ? "Private day rate" : "Private rate per guest" }}
            </p>
            <p class="trip-booking_price">
              <data :value="activePerPersonEur">{{ formattedPerPerson }}</data>
              <span class="trip-booking_unit">/ guest</span>
            </p>
          </div>

          <div
            class="trip-booking_currency"
            role="group"
            aria-label="Display currency"
          >
            <button
              v-for="code in currencies"
              :key="code"
              type="button"
              class="trip-booking_currency-btn"
              :class="{ 'is-active': currency === code }"
              :aria-pressed="currency === code"
              @click="currency = code"
            >
              {{ code }}
            </button>
          </div>
        </header>

        <div class="trip-booking_controls">
          <div class="trip-booking_row">
            <div class="trip-booking_field-copy">
              <span class="trip-booking_label">Travelers</span>
              <span class="trip-booking_hint">Private vehicle only</span>
            </div>
            <div
              class="trip-booking_stepper"
              role="group"
              aria-label="Number of travelers"
            >
              <button
                type="button"
                class="trip-booking_step-btn"
                aria-label="Decrease travelers"
                :disabled="travelers <= 1"
                @click="decrementTravelers"
              >
                -
              </button>
              <span
                class="trip-booking_step-val"
                aria-live="polite"
              >
                {{ travelers }}
              </span>
              <button
                type="button"
                class="trip-booking_step-btn"
                aria-label="Increase travelers"
                :disabled="travelers >= 12"
                @click="incrementTravelers"
              >
                +
              </button>
            </div>
          </div>

          <div
            v-if="hasTiers"
            class="trip-booking_tiers"
            role="group"
            aria-label="Accommodation tier"
          >
            <button
              type="button"
              class="trip-booking_tier-btn"
              :class="{ 'is-active': tier === 'boutique' }"
              :aria-pressed="tier === 'boutique'"
              @click="tier = 'boutique'"
            >
              Boutique Handpicked
            </button>
            <button
              type="button"
              class="trip-booking_tier-btn"
              :class="{ 'is-active': tier === 'luxury' }"
              :aria-pressed="tier === 'luxury'"
              @click="tier = 'luxury'"
            >
              Signature Luxury
            </button>
          </div>

          <dl class="trip-booking_summary">
            <div class="trip-booking_summary-row">
              <dt>Estimated group total</dt>
              <dd class="trip-booking_total">
                <data :value="estimatedTotalEur">{{ formattedTotal }}</data>
              </dd>
            </div>
            <div class="trip-booking_summary-row">
              <dt>Duration</dt>
              <dd>{{ durationLabel }}</dd>
            </div>
            <div class="trip-booking_summary-row">
              <dt>Departure hub</dt>
              <dd>{{ departureCity }}</dd>
            </div>
          </dl>
        </div>

        <!-- Strictly ONE primary kinetic action button per card + quiet hairline utility link -->
        <div class="trip-booking_actions">
          <button
            type="button"
            class="button_wrap is-full trip-booking_primary"
            @click="modalOpen = true"
          >
            <span class="button_text text-style-trim">Request Private Proposal</span>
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

          <a
            :href="whatsappHref"
            target="_blank"
            rel="noopener noreferrer"
            class="trip-booking_wa-link"
          >
            <span>Prefer direct chat? Message our WhatsApp desk</span>
            <span
              aria-hidden="true"
              class="trip-booking_wa-arrow"
            >
              →
            </span>
          </a>
        </div>

        <p class="trip-booking_footnote">
          Zero deposit to receive your written itinerary. Direct Marrakech reply under 12 hours.
        </p>
      </div>
    </div>

    <BookingModal
      :open="modalOpen"
      :initial-destination="title"
      @close="modalOpen = false"
    />
  </div>
</template>

<style>
@layer components {
  .trip-booking_wrap {
    width: 100%;
  }

  /* Double-Bezel machined enclosure (outer = inner + shell padding) */
  .trip-booking_bezel {
    padding: var(--card-shell-padding);
    border-radius: var(--card-radius);
    border: var(--border-width) solid var(--border);
    background-color: var(--light-300);
  }

  .trip-booking_card {
    display: flex;
    flex-direction: column;
    gap: var(--fib-sm);
    padding: var(--fib-sm) var(--fib-md);
    border-radius: var(--card-inner-radius);
    border: var(--border-width) solid var(--border);
    background-color: var(--background-3);
  }

  .trip-booking_head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--fib-sm);
    padding-bottom: var(--fib-sm);
    border-bottom: var(--border-width) solid var(--border);
  }

  .trip-booking_rate-block {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .trip-booking_eyebrow {
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    color: var(--gold);
    margin: 0;
  }

  .trip-booking_price {
    display: flex;
    align-items: baseline;
    gap: 0.375rem;
    font-size: 1.875rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
    color: var(--text);
    margin: 0;
  }

  .trip-booking_unit {
    font-family: var(--mono-family);
    font-size: 0.8125rem;
    font-weight: var(--primary-medium);
    color: var(--text-2);
  }

  .trip-booking_currency {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem;
    border-radius: var(--radius-round);
    background-color: var(--background);
    border: var(--border-width) solid var(--border);
  }

  .trip-booking_currency-btn {
    min-height: 2.75rem;
    min-width: 2.75rem;
    padding: 0.25rem 0.625rem;
    border-radius: var(--radius-round);
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
    color: var(--text-2);
    background-color: transparent;
    cursor: pointer;
    transition:
      background-color var(--hover-duration) var(--ease-snappy),
      color var(--hover-duration) var(--ease-snappy);

    &.is-active {
      background-color: var(--dark-900);
      color: var(--light-100);
    }
  }

  .trip-booking_controls {
    display: flex;
    flex-direction: column;
    gap: var(--fib-sm);
  }

  .trip-booking_row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--fib-xs) var(--fib-sm);
  }

  .trip-booking_field-copy {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.1875rem;
  }

  .trip-booking_label {
    font-size: 0.9375rem;
    font-weight: var(--primary-semibold);
    color: var(--text);
  }

  .trip-booking_hint {
    font-size: 0.8125rem;
    color: var(--text-2);
  }

  .trip-booking_stepper {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem;
    border-radius: var(--radius-round);
    border: var(--border-width) solid var(--border);
    background-color: var(--background);
  }

  .trip-booking_step-btn {
    width: 2.75rem;
    height: 2.75rem;
    display: grid;
    place-items: center;
    border-radius: var(--radius-round);
    background-color: var(--background-3);
    color: var(--text);
    font-family: var(--mono-family);
    font-size: 1rem;
    font-weight: var(--primary-semibold);
    cursor: pointer;
    transition:
      background-color var(--hover-duration) var(--ease-snappy),
      color var(--hover-duration) var(--ease-snappy),
      transform var(--hover-duration) var(--ease-snappy);

    &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    &:active:not(:disabled) {
      transform: scale(0.96);
    }

    @media (hover: hover) {
      &:hover:not(:disabled) {
        background-color: var(--dark-900);
        color: var(--light-100);
      }
    }
  }

  .trip-booking_step-val {
    min-width: 1.75rem;
    text-align: center;
    font-family: var(--mono-family);
    font-size: 0.9375rem;
    font-weight: var(--primary-semibold);
    font-variant-numeric: tabular-nums;
    color: var(--text);
  }

  .trip-booking_tiers {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.375rem;
    padding: 0.25rem;
    border-radius: var(--radius-main);
    border: var(--border-width) solid var(--border);
    background-color: var(--background);
  }

  .trip-booking_tier-btn {
    min-height: 2.75rem;
    padding: 0.5rem 0.625rem;
    border-radius: var(--radius-small);
    font-family: var(--mono-family);
    font-size: 0.75rem;
    font-weight: var(--primary-medium);
    color: var(--text-2);
    background-color: transparent;
    cursor: pointer;
    transition:
      background-color var(--hover-duration) var(--ease-snappy),
      color var(--hover-duration) var(--ease-snappy);

    &.is-active {
      background-color: var(--dark-900);
      color: var(--light-100);
    }
  }

  .trip-booking_summary {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    padding-block: var(--fib-sm);
    border-block: var(--border-width) solid var(--border);
    margin: 0;
  }

  .trip-booking_summary-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--fib-sm);
    font-size: var(--text-small);

    & dt {
      color: var(--text-2);
    }

    & dd {
      margin: 0;
      font-weight: var(--primary-medium);
      color: var(--text);
      text-align: end;
      font-variant-numeric: tabular-nums;
    }
  }

  .trip-booking_total {
    font-family: var(--mono-family);
    font-weight: var(--primary-semibold);
    color: var(--text);
  }

  .trip-booking_actions {
    display: flex;
    flex-direction: column;
    gap: var(--fib-sm);
  }

  .trip-booking_primary:active {
    transform: scale(0.985);
  }

  .trip-booking_wa-link {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--fib-xs);
    min-block-size: 2.75rem;
    padding-block: var(--fib-xs);
    border-bottom: var(--border-width) solid var(--border);
    font-size: var(--text-small);
    font-weight: var(--primary-medium);
    color: var(--text);
    text-decoration: none;
    transition:
      border-color var(--hover-duration) var(--ease-snappy),
      color var(--hover-duration) var(--ease-snappy);

    @media (hover: hover) {
      &:hover {
        border-color: var(--gold);

        & .trip-booking_wa-arrow {
          transform: translateX(0.25rem);
        }
      }
    }
  }

  .trip-booking_wa-arrow {
    color: var(--gold);
    display: inline-block;
    transition: transform var(--hover-duration) var(--ease-snappy);
  }

  :dir(rtl) .trip-booking_wa-arrow {
    transform: scaleX(-1);
  }

  @media (hover: hover) {
    :dir(rtl) .trip-booking_wa-link:hover .trip-booking_wa-arrow {
      transform: scaleX(-1) translateX(0.25rem);
    }
  }

  .trip-booking_footnote {
    font-size: 0.8125rem;
    color: var(--text-2);
    margin: 0;
    line-height: 1.5;
  }
}
</style>

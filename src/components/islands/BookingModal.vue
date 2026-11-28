<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { buildWhatsAppUrl, BUSINESS_INFO } from "@/consts.ts";

interface Props {
  initialDestination?: string;
  open: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  initialDestination: "Sahara Erg Chebbi Private Expedition",
});

const emit = defineEmits<{ close: [] }>();

const destination = ref(props.initialDestination);
const departureCity = ref("Marrakech");
const tier = ref("Boutique Handpicked");
const date = ref("");
const travelers = ref(2);
const email = ref("");
const notes = ref("");
const submitted = ref(false);
const validationError = ref("");
const copied = ref(false);
const dialogRef = ref<HTMLDialogElement | null>(null);
const closeBtnRef = ref<HTMLButtonElement | null>(null);

const summaryText = computed(() =>
  [
    `Private Route Inquiry: ${destination.value}`,
    `Start City: ${departureCity.value}`,
    `Travelers: ${travelers.value}`,
    `Comfort Tier: ${tier.value}`,
    date.value ? `Preferred Date: ${date.value}` : null,
    email.value ? `Reply Email: ${email.value}` : null,
    notes.value ? `Notes: ${notes.value}` : null,
  ]
    .filter(Boolean)
    .join("\n"),
);

const whatsappHref = computed(() =>
  buildWhatsAppUrl(
    `Hello Mediterany Atlantic Sud, I would like a private quote:\n${summaryText.value}`,
  ),
);

const mailtoHref = computed(() => {
  const subject = encodeURIComponent(`Private Route Inquiry: ${destination.value}`);
  const body = encodeURIComponent(summaryText.value);
  return `mailto:${BUSINESS_INFO.email}?subject=${subject}&body=${body}`;
});

watch(
  () => props.initialDestination,
  (next) => {
    destination.value = next;
  },
);

watch(
  () => props.open,
  async (isOpen) => {
    const dialog = dialogRef.value;
    if (isOpen) {
      submitted.value = false;
      validationError.value = "";
      copied.value = false;
      await nextTick();
      const el = dialogRef.value;
      if (el && !el.open) {
        el.showModal();
      }
      closeBtnRef.value?.focus();
    } else if (dialog?.open) {
      dialog.close();
    }
  },
);

// TODO: POST inquiry payload to backend endpoint when server dispatch is connected.
function handleSubmit() {
  validationError.value = "";
  if (!destination.value.trim()) {
    validationError.value = "Enter a destination or route name.";
    return;
  }
  if (!date.value) {
    validationError.value = "Select a preferred start date.";
    return;
  }
  if (!email.value.trim() || !email.value.includes("@")) {
    validationError.value = "Enter a valid email address so we can reply.";
    return;
  }
  submitted.value = true;
}

async function copySummary() {
  try {
    await navigator.clipboard.writeText(summaryText.value);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}

function handleBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value) {
    emit("close");
  }
}

onMounted(() => {
  dialogRef.value?.addEventListener("click", handleBackdropClick);
});

onBeforeUnmount(() => {
  dialogRef.value?.removeEventListener("click", handleBackdropClick);
});
</script>

<template>
  <dialog
    ref="dialogRef"
    class="booking-modal_wrap"
    closedby="any"
    aria-labelledby="booking-modal-title"
    @cancel.prevent="emit('close')"
    @close="if (open) emit('close');"
  >
    <div class="booking-modal_card theme-light">
      <div class="booking-modal_header">
        <hgroup>
          <p class="booking-modal_eyebrow">Mediterany Atlantic Sud Concierge</p>
          <h2
            id="booking-modal-title"
            class="text-style-h4"
          >
            Request Private Itinerary
          </h2>
        </hgroup>
        <button
          ref="closeBtnRef"
          type="button"
          class="booking-modal_close"
          aria-label="Close inquiry dialog"
          @click="emit('close')"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      <div
        v-if="submitted"
        class="booking-modal_success"
        role="status"
      >
        <p class="text-style-h5">Route Summary Ready to Send</p>
        <p class="text-style-small">
          This static site does not auto-send emails in the background. Send your prepared brief for
          <strong>{{ destination }}</strong> ({{ travelers }}
          {{ travelers === 1 ? "traveler" : "travelers" }}, {{ tier }}, from {{ departureCity }})
          directly to our desk via WhatsApp or Email below:
        </p>
        <div class="booking-modal_actions">
          <a
            :href="whatsappHref"
            target="_blank"
            rel="noopener noreferrer"
            class="button_wrap is-full"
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
            class="button_wrap secondary is-full"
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
            class="button_wrap secondary is-full"
            @click="copySummary"
          >
            <span class="button_text text-style-trim">
              {{ copied ? "Summary Copied" : "Copy Brief Text" }}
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
        </div>
      </div>

      <form
        v-else
        class="booking-modal_form"
        aria-labelledby="booking-modal-title"
        novalidate
        @submit.prevent="handleSubmit"
      >
        <p
          v-if="validationError"
          class="booking-modal_error text-style-small"
          role="alert"
        >
          {{ validationError }}
        </p>
        <label class="booking-modal_field">
          <span>Journey or Region</span>
          <input
            v-model="destination"
            type="text"
            required
          />
        </label>

        <div class="booking-modal_row">
          <label class="booking-modal_field">
            <span>Arrival / Start City</span>
            <select v-model="departureCity">
              <option value="Marrakech">Marrakech (RAK)</option>
              <option value="Casablanca">Casablanca (CMN)</option>
              <option value="Tangier">Tangier (TNG / Ferry)</option>
              <option value="Fes">Fes (FEZ)</option>
              <option value="Agadir / Essaouira">Agadir / Essaouira</option>
            </select>
          </label>
          <label class="booking-modal_field">
            <span>Comfort Tier</span>
            <select v-model="tier">
              <option value="Boutique Handpicked">Boutique Handpicked</option>
              <option value="Signature Luxury (5-Star)">Signature Luxury (5-Star)</option>
            </select>
          </label>
        </div>

        <div class="booking-modal_row">
          <label class="booking-modal_field">
            <span>Preferred Start Date</span>
            <input
              v-model="date"
              type="date"
              required
            />
          </label>
          <label class="booking-modal_field">
            <span>Travelers</span>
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

        <label class="booking-modal_field">
          <span>Email Address</span>
          <input
            v-model="email"
            type="email"
            autocomplete="email"
            inputmode="email"
            placeholder="name@domain.com"
            required
          />
        </label>

        <label class="booking-modal_field">
          <span>Notes (optional)</span>
          <input
            v-model="notes"
            type="text"
            enterkeyhint="send"
            placeholder="Dietary preferences, surfboards, family pacing…"
          />
        </label>

        <div class="booking-modal_actions">
          <button
            type="submit"
            class="button_wrap is-full"
          >
            <span class="button_text text-style-trim">Send Private Request</span>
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
            class="button_wrap secondary is-full"
          >
            <span class="button_text text-style-trim">Or Chat via WhatsApp</span>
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
        </div>
      </form>
    </div>
  </dialog>
</template>

<style>
@layer components {
  .booking-modal_wrap {
    position: fixed;
    inset: 0;
    z-index: 200;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    border: 0;
    display: grid;
    place-items: center;
    padding: var(--space-4);
    background-color: transparent;
    color: inherit;
    overflow-y: auto;

    &:not([open]) {
      display: none;
    }

    &::backdrop {
      background-color: color-mix(in sRGB, var(--dark-900) 76%, transparent);
      backdrop-filter: blur(0.5rem);
    }
  }

  .booking-modal_card {
    position: relative;
    z-index: 1;
    width: min(100%, 34rem);
    background-color: var(--light-100);
    color: var(--dark-900);
    border-radius: var(--radius-main);
    padding: var(--space-6);
    box-shadow: 0 1.5rem 4rem color-mix(in srgb, #000 32%, transparent);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  .booking-modal_header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .booking-modal_eyebrow {
    font-family: var(--mono-family);
    font-size: 0.8125rem;
    font-weight: var(--primary-medium);
    letter-spacing: 0.01em;
    color: var(--gold);
    margin-bottom: 0.75rem;
  }

  .booking-modal_close {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: var(--radius-round);
    display: grid;
    place-items: center;
    color: var(--dark-900);
    background-color: var(--light-200);
    flex: none;
    transition: background-color var(--hover-duration) var(--hover-ease);
  }

  .booking-modal_error {
    padding: 0.625rem 0.875rem;
    border-radius: var(--radius-small);
    border: var(--border-width) solid var(--sahara-600);
    background-color: var(--sahara-100);
    color: var(--dark-900);
    font-weight: var(--primary-semibold);
  }

  .booking-modal_close:hover {
    background-color: var(--light-300);
  }

  .booking-modal_close svg {
    width: 1.125rem;
    height: 1.125rem;
  }

  .booking-modal_form,
  .booking-modal_success {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .booking-modal_row {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-3);

    @media (width >= 30rem) {
      grid-template-columns: 1fr 1fr;
    }
  }

  .booking-modal_field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-size: 0.875rem;
    font-weight: var(--primary-medium);
    color: var(--dark-800);
  }

  .booking-modal_field input,
  .booking-modal_field select {
    width: 100%;
    min-height: 2.75rem;
    padding: 0.75rem 0.875rem;
    border: var(--border-width) solid var(--light-300);
    border-radius: var(--radius-small);
    background-color: var(--light-200);
    color: var(--dark-900);
  }

  .booking-modal_actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin-top: var(--space-1);
  }
}
</style>

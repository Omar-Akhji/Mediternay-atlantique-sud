<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";

import closeIconUrl from "@/assets/icons/close.svg?url";
import { BUSINESS_INFO } from "@/consts.ts";
import { formatMessage, formatPlural, type Locale } from "@/i18n/config.ts";
import type { TranslationDictionary } from "@/i18n/schema.ts";
import {
  buildMailtoHref,
  clampTravelers,
  copyText,
  formatInquiryBrief,
  isValidEmail,
} from "@/utils/inquiry.ts";

import BookingDateRangePicker from "./BookingDateRangePicker.vue";
import ButtonArrowBadge from "./ButtonArrowBadge.vue";

interface Props {
  copy: TranslationDictionary["bookingModal"];
  datePickerCopy: TranslationDictionary["datePicker"];
  errorCopy: Pick<
    TranslationDictionary["formUi"],
    "errorFallback" | "errorNetwork" | "errorTimeout"
  >;
  initialDestination?: string;
  inline?: boolean;
  locale?: Locale;
  open?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  initialDestination: "Sahara Erg Chebbi Private Expedition",
  inline: false,
  locale: "en",
  open: false,
});

const emit = defineEmits<{ close: [] }>();

type InvalidField = "fullName" | "email" | "date" | null;

const pickerUid = useId();
const titleId = `${pickerUid}-title`;
const errorId = `${pickerUid}-error`;
const dateLabelId = `${pickerUid}-date-label`;
const datePopoverId = `${pickerUid}-calendar`;

const destination = ref(props.initialDestination);
const fullName = ref("");
const phone = ref("");
const date = ref("");
const endDate = ref("");
const travelers = ref(2);
const email = ref("");
const notes = ref("");
const website = ref("");
const fullNameRef = ref<HTMLInputElement | null>(null);
const emailRef = ref<HTMLInputElement | null>(null);
const dateTriggerRef = ref<{ focus: () => void } | null>(null);
const statusRef = ref<HTMLElement | null>(null);
const submitted = ref(false);
const isSubmitting = ref(false);
const validationError = ref("");
const invalidField = ref<InvalidField>(null);
const copied = ref(false);
const copyStatus = ref("");
const dialogRef = ref<HTMLElement | null>(null);
const closeBtnRef = ref<HTMLButtonElement | null>(null);

const readyStatusText = computed(() =>
  submitted.value
    ? formatMessage(props.copy.readyStatusTemplate, { destination: destination.value })
    : "",
);

const readyDescText = computed(() =>
  formatMessage(props.copy.readyDescTemplate, {
    destination: destination.value,
    travelers: formatPlural(travelers.value, props.copy.travelersCount, props.locale),
  }),
);

function clearFieldError(field: Exclude<InvalidField, null>) {
  if (invalidField.value === field) {
    invalidField.value = null;
    validationError.value = "";
  }
}

const summaryText = computed(() =>
  formatInquiryBrief(`Private Route Inquiry: ${destination.value}`, [
    ["Name", fullName.value],
    ["Phone", phone.value],
    ["Travelers", String(travelers.value)],
    [
      "Preferred Dates",
      date.value ? `${date.value}${endDate.value ? ` to ${endDate.value}` : ""}` : "",
    ],
    ["Reply Email", email.value],
    ["Notes", notes.value],
  ]),
);

const mailtoHref = computed(() =>
  buildMailtoHref(
    BUSINESS_INFO.email,
    `Private Route Inquiry: ${destination.value}`,
    summaryText.value,
  ),
);

watch(
  () => props.initialDestination,
  (next) => {
    destination.value = next;
  },
);

watch(
  () => props.open,
  async (isOpen) => {
    if (props.inline) {
      return;
    }
    const dialog = dialogRef.value;
    if (isOpen) {
      submitted.value = false;
      validationError.value = "";
      invalidField.value = null;
      copied.value = false;
      copyStatus.value = "";
      await nextTick();
      if (!props.open) {
        return;
      }
      const el = dialogRef.value;
      if (el instanceof HTMLDialogElement && !el.open) {
        el.showModal();
      }
      closeBtnRef.value?.focus();
    } else if (dialog instanceof HTMLDialogElement && dialog.open) {
      dialog.close();
    }
  },
  { immediate: true },
);

async function handleSubmit() {
  if (isSubmitting.value) {
    return;
  }
  validationError.value = "";
  invalidField.value = null;
  const normalizedTravelers = Number.isFinite(travelers.value) ? Math.round(travelers.value) : 2;
  travelers.value = clampTravelers(normalizedTravelers);
  if (!fullName.value.trim()) {
    invalidField.value = "fullName";
    validationError.value = props.copy.errName;
    fullNameRef.value?.focus();
    return;
  }
  if (!isValidEmail(email.value)) {
    invalidField.value = "email";
    validationError.value = props.copy.errEmail;
    emailRef.value?.focus();
    return;
  }
  if (!date.value) {
    invalidField.value = "date";
    validationError.value = props.copy.errDate;
    dateTriggerRef.value?.focus();
    return;
  }

  isSubmitting.value = true;
  try {
    const response = await fetch("/api/booking", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        destination: destination.value,
        fullName: fullName.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        numberOfPeople: travelers.value,
        date: date.value,
        endDate: endDate.value,
        message: notes.value.trim(),
        website: website.value,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      let serverError = "";
      try {
        const payload = (await response.json()) as { error?: unknown } | null;
        if (typeof payload?.error === "string") {
          serverError = payload.error;
        }
      } catch {
        serverError = "";
      }
      validationError.value = serverError || props.errorCopy.errorFallback;
      return;
    }
    submitted.value = true;
    await nextTick();
    statusRef.value?.focus();
  } catch (error) {
    validationError.value =
      error instanceof DOMException && error.name === "TimeoutError"
        ? props.errorCopy.errorTimeout
        : props.errorCopy.errorNetwork;
  } finally {
    isSubmitting.value = false;
  }
}

async function copySummary() {
  const ok = await copyText(summaryText.value);
  copied.value = ok;
  copyStatus.value = ok ? props.copy.copied : props.copy.copyFailed;
}

let pointerDownOnBackdrop = false;

function handleBackdropMouseDown(event: MouseEvent) {
  pointerDownOnBackdrop = event.target === dialogRef.value;
}

function handleBackdropClick(event: MouseEvent) {
  if (pointerDownOnBackdrop && event.target === dialogRef.value) {
    emit("close");
  }
  pointerDownOnBackdrop = false;
}

onMounted(() => {
  if (props.inline) {
    return;
  }
  const supportsClosedBy =
    typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype;
  if (!supportsClosedBy && dialogRef.value instanceof HTMLDialogElement) {
    dialogRef.value.addEventListener("mousedown", handleBackdropMouseDown);
    dialogRef.value.addEventListener("click", handleBackdropClick);
  }
});

onBeforeUnmount(() => {
  if (dialogRef.value instanceof HTMLDialogElement) {
    dialogRef.value.removeEventListener("mousedown", handleBackdropMouseDown);
    dialogRef.value.removeEventListener("click", handleBackdropClick);
  }
});
</script>

<template>
  <component
    :is="inline ? 'section' : 'dialog'"
    :id="inline ? undefined : 'booking'"
    ref="dialogRef"
    class="booking-modal_wrap"
    :class="{ 'is-inline': inline }"
    :closedby="inline ? undefined : 'any'"
    :aria-labelledby="titleId"
    @cancel.prevent="emit('close')"
    @close="if (open) emit('close');"
  >
    <div class="booking-modal_card theme-light">
      <div class="booking-modal_header">
        <h2 :id="titleId" class="text-style-h4">
          {{ copy.headerTitle }}
        </h2>
        <button
          v-if="!inline"
          ref="closeBtnRef"
          type="button"
          class="booking-modal_close"
          :aria-label="copy.closeAria"
          @click="emit('close')"
        >
          <img :src="closeIconUrl" alt="" aria-hidden="true" width="24" height="24" />
        </button>
      </div>

      <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {{ readyStatusText }}
      </div>

      <div v-if="submitted" ref="statusRef" tabindex="-1" class="booking-modal_success">
        <p class="text-style-h5">{{ copy.readyTitle }}</p>
        <p class="text-style-small">{{ readyDescText }}</p>
        <div class="booking-modal_actions">
          <a :href="mailtoHref" class="button_wrap secondary is-full">
            <span class="button_text text-style-trim">{{ copy.openEmail }}</span>
            <ButtonArrowBadge />
          </a>
          <button type="button" class="button_wrap secondary is-full" @click="copySummary">
            <span class="button_text text-style-trim">
              {{ copied ? copy.copied : copy.copyBrief }}
            </span>
            <ButtonArrowBadge />
          </button>
          <p v-if="copyStatus" class="text-style-small" role="status" aria-live="polite">
            {{ copyStatus }}
          </p>
        </div>
      </div>

      <form
        v-else
        class="booking-modal_form"
        :aria-labelledby="titleId"
        novalidate
        @submit.prevent="handleSubmit"
      >
        <div
          :id="errorId"
          role="alert"
          aria-atomic="true"
          :class="validationError ? 'booking-modal_error text-style-small' : 'sr-only'"
        >
          {{ validationError }}
        </div>

        <div aria-hidden="true" class="sr-only">
          <label>
            Website
            <input v-model="website" autocomplete="off" name="website" tabindex="-1" type="text" />
          </label>
        </div>

        <fieldset class="booking-modal_group">
          <legend class="booking-modal_legend">{{ copy.personalLegend }}</legend>
          <label class="booking-modal_field">
            <span>{{ copy.fullNameLabel }} <abbr :title="copy.requiredTitle">*</abbr></span>
            <input
              ref="fullNameRef"
              v-model="fullName"
              type="text"
              name="fullName"
              autocomplete="name"
              :placeholder="copy.fullNamePlaceholder"
              :aria-invalid="invalidField === 'fullName' ? 'true' : undefined"
              :aria-describedby="invalidField === 'fullName' ? errorId : undefined"
              required
              @input="clearFieldError('fullName')"
            />
          </label>
          <div class="booking-modal_row">
            <label class="booking-modal_field">
              <span>{{ copy.emailLabel }} <abbr :title="copy.requiredTitle">*</abbr></span>
              <input
                ref="emailRef"
                v-model="email"
                type="email"
                name="email"
                autocomplete="email"
                inputmode="email"
                :placeholder="copy.emailPlaceholder"
                :aria-invalid="invalidField === 'email' ? 'true' : undefined"
                :aria-describedby="invalidField === 'email' ? errorId : undefined"
                required
                @input="clearFieldError('email')"
              />
            </label>
            <label class="booking-modal_field">
              <span>{{ copy.phoneLabel }}</span>
              <input
                v-model="phone"
                type="tel"
                name="phone"
                autocomplete="tel"
                inputmode="tel"
                placeholder="+212 6 00 00 00 00"
              />
            </label>
          </div>
        </fieldset>

        <fieldset class="booking-modal_group">
          <legend class="booking-modal_legend">{{ copy.tripLegend }}</legend>
          <div class="booking-modal_trip-grid">
            <label class="booking-modal_field">
              <span>{{ copy.travelersLabel }} <abbr :title="copy.requiredTitle">*</abbr></span>
              <input
                v-model.number="travelers"
                type="number"
                name="numberOfPeople"
                inputmode="numeric"
                min="1"
                max="14"
                required
              />
            </label>
            <div class="booking-modal_field booking-modal_date">
              <span :id="dateLabelId"
                >{{ copy.datesLabel }} <abbr :title="copy.requiredTitle">*</abbr></span
              >
              <BookingDateRangePicker
                ref="dateTriggerRef"
                v-model:start-date="date"
                v-model:end-date="endDate"
                :copy="props.datePickerCopy"
                :locale="props.locale"
                :popover-id="datePopoverId"
                :label-id="dateLabelId"
                :invalid="invalidField === 'date'"
                :described-by="invalidField === 'date' ? errorId : undefined"
                @save="clearFieldError('date')"
              />
            </div>
          </div>
          <label class="booking-modal_field">
            <span>{{ copy.notesLabel }}</span>
            <textarea
              v-model="notes"
              name="message"
              rows="3"
              :placeholder="copy.notesPlaceholder"
            ></textarea>
          </label>
        </fieldset>

        <div class="booking-modal_actions">
          <button type="submit" class="button_wrap is-full" :disabled="isSubmitting">
            <span class="button_text text-style-trim">{{ copy.submitLabel }}</span>
            <ButtonArrowBadge />
          </button>
        </div>
      </form>
    </div>
  </component>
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
    padding: clamp(0.625rem, calc(0.4rem + 1.5vw), 1.5rem);
    background-color: transparent;
    color: inherit;
    overflow-y: auto;
    overscroll-behavior: contain;

    &:not([open]) {
      display: none;
    }

    &::backdrop {
      background-color: color-mix(in sRGB, var(--dark-900) 76%, transparent);
      backdrop-filter: blur(0.5rem);
    }
  }

  .booking-modal_wrap.is-inline {
    position: static;
    display: block;
    height: auto;
    padding: 0;
    overflow: visible;
  }

  .booking-modal_card {
    container-type: inline-size;
    container-name: booking-form;
    position: relative;
    z-index: 1;
    width: min(100%, 34rem);
    min-inline-size: 0;
    background-color: var(--light-100);
    color: var(--dark-900);
    border-radius: var(--radius-main);
    padding: clamp(1rem, calc(0.75rem + 1.8vw), 2rem);
    box-shadow: 0 1.5rem 4rem color-mix(in oklch, var(--dark-900) 32%, transparent);
    display: flex;
    flex-direction: column;
    gap: clamp(1rem, calc(0.75rem + 1vw), 1.5rem);
  }

  .booking-modal_wrap.is-inline .booking-modal_card {
    width: 100%;
    max-width: 48rem;
    margin-inline: auto;
    box-shadow: none;
    border: var(--border-width) solid var(--light-300);
  }

  .booking-modal_header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: clamp(0.625rem, calc(0.5rem + 0.6vw), 1rem);
    min-inline-size: 0;

    & hgroup {
      min-inline-size: 0;
    }

    & h2 {
      font-size: clamp(1.0625rem, calc(0.95rem + 0.5vw), 1.3125rem);
      line-height: 1.25;
      text-wrap: balance;
      overflow-wrap: break-word;
    }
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
    padding: clamp(0.5rem, calc(0.45rem + 0.3vw), 0.625rem)
      clamp(0.75rem, calc(0.65rem + 0.4vw), 0.875rem);
    border-radius: var(--radius-small);
    border: var(--border-width) solid var(--sahara-600);
    background-color: var(--sahara-100);
    color: var(--dark-900);
    font-size: 0.75rem;
    font-weight: var(--primary-semibold);
  }

  @media (hover: hover) {
    .booking-modal_close:hover {
      background-color: var(--light-300);
    }
  }

  .booking-modal_close img {
    width: 1.125rem;
    height: 1.125rem;
  }

  .booking-modal_form,
  .booking-modal_success {
    display: flex;
    flex-direction: column;
    gap: clamp(0.875rem, calc(0.7rem + 0.8vw), 1.25rem);
    min-inline-size: 0;
  }

  .booking-modal_row {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(0.625rem, calc(0.5rem + 0.5vw), 0.875rem);

    @container booking-form (width >= 25rem) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .booking-modal_field {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    min-inline-size: 0;
    font-size: clamp(0.75rem, calc(0.72rem + 0.15vw), 0.8125rem);
    font-weight: var(--primary-medium);
    color: var(--dark-800);
  }

  .booking-modal_trip-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(0.625rem, calc(0.5rem + 0.5vw), 0.875rem);

    @container booking-form (width >= 27rem) {
      grid-template-columns: minmax(6.5rem, 1fr) minmax(0, 1.618fr);
    }
  }

  .booking-modal_field input,
  .booking-modal_field select,
  .booking-modal_field textarea {
    width: 100%;
    min-inline-size: 0;
    min-height: 2.75rem;
    padding: clamp(0.5625rem, calc(0.45rem + 0.5vw), 0.75rem)
      clamp(0.75rem, calc(0.625rem + 0.5vw), 0.875rem);
    border: var(--border-width) solid var(--light-300);
    border-radius: var(--radius-small);
    background-color: var(--light-200);
    color: var(--dark-900);
    font-family: inherit;
    font-size: 1rem;
    font-weight: var(--primary-regular);

    &::placeholder {
      color: var(--text-2);
      opacity: 1;
    }

    @media (width >= 48rem) {
      font-size: 0.8125rem;
    }

    &[aria-invalid="true"] {
      border-color: var(--sahara-600);
    }
  }

  .booking-modal_field textarea {
    resize: vertical;
    field-sizing: content;
    min-block-size: clamp(4.75rem, calc(4.25rem + 1.5vw), 5.5rem);
  }

  .booking-modal_field abbr {
    color: var(--gold);
    text-decoration: none;
  }

  .booking-modal_group {
    display: flex;
    flex-direction: column;
    gap: clamp(0.625rem, calc(0.5rem + 0.5vw), 0.875rem);
    margin: 0;
    padding: 0;
    min-inline-size: 0;
    border: 0;

    & + .booking-modal_group {
      padding-block-start: clamp(0.875rem, calc(0.7rem + 0.8vw), 1.25rem);
      border-block-start: var(--border-width) solid var(--light-300);
    }
  }

  .booking-modal_legend {
    padding: 0;
    margin-block-end: 0.25rem;
    font-family: var(--primary-family);
    font-size: 0.6875rem;
    font-weight: var(--primary-semibold);
    color: var(--gold);
  }

  .booking-modal_date {
    position: relative;
    min-inline-size: 0;
  }

  .booking-modal_actions {
    display: flex;
    flex-direction: column;
    gap: clamp(0.625rem, calc(0.5rem + 0.5vw), 0.875rem);
    margin-block-start: var(--space-1);

    & .button_wrap {
      min-inline-size: 0;
      font-size: 0.8125rem;
    }
  }
}
</style>

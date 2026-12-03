<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import { buildWhatsAppUrl, BUSINESS_INFO } from "@/consts.ts";
import type { Locale } from "@/i18n/index.ts";
import BookingDateRangePicker from "./BookingDateRangePicker.vue";

interface Props {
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

const COPY = {
  en: {
    closeAria: "Close inquiry dialog",
    copied: "Summary Copied",
    copyBrief: "Copy Brief Text",
    datesLabel: "Preferred dates",
    editDetails: "Edit details",
    emailLabel: "Email",
    emailPlaceholder: "name@domain.com",
    errDate: "Select a preferred start date.",
    errEmail: "Enter a valid email address so we can reply.",
    errName: "Enter your full name.",
    fullNameLabel: "Full name",
    fullNamePlaceholder: "Your full name",
    headerTitle: "Request Private Itinerary",
    notesLabel: "Message (optional)",
    notesPlaceholder: "Dietary preferences, pacing, comfort level, special requests…",
    openEmail: "Open in Email Client",
    orWhatsapp: "Or Chat via WhatsApp",
    personalLegend: "Personal details",
    phoneLabel: "Phone / WhatsApp",
    readyDescEnd: "directly to our Marrakech desk via WhatsApp, Email, or Copy below:",
    readyDescStart: "Your private route brief for",
    readyTitle: "Route Brief Ready to Send",
    requiredTitle: "required",
    sendWhatsapp: "Send via WhatsApp",
    submitLabel: "Prepare Private Request",
    travelerPlural: "travelers",
    travelerSingular: "traveler",
    travelersLabel: "Number of travelers",
    tripLegend: "Trip details",
  },
  fr: {
    closeAria: "Fermer la fenêtre de demande",
    copied: "Récapitulatif copié",
    copyBrief: "Copier le récapitulatif",
    datesLabel: "Dates souhaitées",
    editDetails: "Modifier les détails",
    emailLabel: "E-mail",
    emailPlaceholder: "nom@domaine.com",
    errDate: "Sélectionnez une date de départ souhaitée.",
    errEmail: "Saisissez une adresse e-mail valide pour recevoir notre réponse.",
    errName: "Saisissez votre nom complet.",
    fullNameLabel: "Nom complet",
    fullNamePlaceholder: "Votre nom complet",
    headerTitle: "Demander un itinéraire privé",
    notesLabel: "Message (optionnel)",
    notesPlaceholder: "Préférences alimentaires, rythme, confort, demandes particulières…",
    openEmail: "Ouvrir dans votre messagerie",
    orWhatsapp: "Ou écrire sur WhatsApp",
    personalLegend: "Vos coordonnées",
    phoneLabel: "Téléphone / WhatsApp",
    readyDescEnd:
      "directement à notre bureau de Marrakech par WhatsApp, e-mail ou copie ci-dessous :",
    readyDescStart: "Votre demande privée pour",
    readyTitle: "Demande prête à envoyer",
    requiredTitle: "obligatoire",
    sendWhatsapp: "Envoyer sur WhatsApp",
    submitLabel: "Préparer ma demande privée",
    travelerPlural: "voyageurs",
    travelerSingular: "voyageur",
    travelersLabel: "Nombre de voyageurs",
    tripLegend: "Détails du voyage",
  },
  es: {
    closeAria: "Cerrar ventana de consulta",
    copied: "Resumen copiado",
    copyBrief: "Copiar resumen",
    datesLabel: "Fechas preferidas",
    editDetails: "Editar detalles",
    emailLabel: "Correo electrónico",
    emailPlaceholder: "nombre@dominio.com",
    errDate: "Seleccione una fecha de inicio preferida.",
    errEmail: "Introduzca un correo electrónico válido para responderle.",
    errName: "Introduzca su nombre completo.",
    fullNameLabel: "Nombre completo",
    fullNamePlaceholder: "Su nombre completo",
    headerTitle: "Solicitar itinerario privado",
    notesLabel: "Mensaje (opcional)",
    notesPlaceholder: "Preferencias alimentarias, ritmo, categoría de alojamiento…",
    openEmail: "Abrir en cliente de correo",
    orWhatsapp: "O escribir por WhatsApp",
    personalLegend: "Datos personales",
    phoneLabel: "Teléfono / WhatsApp",
    readyDescEnd: "directamente a nuestra oficina en Marrakech por WhatsApp, correo o copia:",
    readyDescStart: "Su consulta privada para",
    readyTitle: "Resumen listo para enviar",
    requiredTitle: "obligatorio",
    sendWhatsapp: "Enviar por WhatsApp",
    submitLabel: "Preparar solicitud privada",
    travelerPlural: "viajeros",
    travelerSingular: "viajero",
    travelersLabel: "Número de viajeros",
    tripLegend: "Detalles del viaje",
  },
  de: {
    closeAria: "Anfragefenster schließen",
    copied: "Text kopiert",
    copyBrief: "Anfrage kopieren",
    datesLabel: "Wunschdaten",
    editDetails: "Angaben bearbeiten",
    emailLabel: "E-Mail",
    emailPlaceholder: "name@domain.de",
    errDate: "Bitte wählen Sie ein gewünschtes Startdatum.",
    errEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    errName: "Bitte geben Sie Ihren vollständigen Namen ein.",
    fullNameLabel: "Vollständiger Name",
    fullNamePlaceholder: "Ihr vollständiger Name",
    headerTitle: "Private Route anfragen",
    notesLabel: "Nachricht (optional)",
    notesPlaceholder: "Ernährungswünsche, Reisetempo, Hotelkategorie, besondere Wünsche…",
    openEmail: "Im E-Mail-Programm öffnen",
    orWhatsapp: "Oder per WhatsApp schreiben",
    personalLegend: "Kontaktdaten",
    phoneLabel: "Telefon / WhatsApp",
    readyDescEnd: "direkt per WhatsApp, E-Mail oder Kopie an unser Büro in Marrakesch senden:",
    readyDescStart: "Ihre private Routenanfrage für",
    readyTitle: "Anfrage bereit zum Versand",
    requiredTitle: "erforderlich",
    sendWhatsapp: "Per WhatsApp senden",
    submitLabel: "Private Anfrage vorbereiten",
    travelerPlural: "Reisende",
    travelerSingular: "Reisender",
    travelersLabel: "Anzahl der Reisenden",
    tripLegend: "Reisedetails",
  },
} as const;

const copy = computed(() => COPY[props.locale]);

function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /\s/u.test(trimmed)) {
    return false;
  }
  const parts = trimmed.split("@");
  if (parts.length !== 2) {
    return false;
  }
  const [local, domain] = parts;
  if (!local || !domain?.includes(".")) {
    return false;
  }
  const tld = domain.slice(domain.lastIndexOf(".") + 1);
  return tld.length >= 2 && !domain.startsWith(".");
}

type InvalidField = "fullName" | "email" | "date" | null;

const pickerUid = useId();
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
const fullNameRef = ref<HTMLInputElement | null>(null);
const emailRef = ref<HTMLInputElement | null>(null);
const dateTriggerRef = ref<{ focus: () => void } | null>(null);
const statusRef = ref<HTMLElement | null>(null);
const submitted = ref(false);
const validationError = ref("");
const invalidField = ref<InvalidField>(null);
const copied = ref(false);
const dialogRef = ref<HTMLDialogElement | null>(null);
const closeBtnRef = ref<HTMLButtonElement | null>(null);

function clearFieldError(field: Exclude<InvalidField, null>) {
  if (invalidField.value === field) {
    invalidField.value = null;
    validationError.value = "";
  }
}

const summaryText = computed(() =>
  [
    `Private Route Inquiry: ${destination.value}`,
    fullName.value ? `Name: ${fullName.value}` : null,
    phone.value ? `Phone: ${phone.value}` : null,
    `Travelers: ${travelers.value}`,
    date.value ?
      `Preferred Dates: ${date.value}${endDate.value ? ` to ${endDate.value}` : ""}`
    : null,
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
      invalidField.value = null;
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
async function handleSubmit() {
  validationError.value = "";
  invalidField.value = null;
  if (!fullName.value.trim()) {
    invalidField.value = "fullName";
    validationError.value = copy.value.errName;
    fullNameRef.value?.focus();
    return;
  }
  if (!isValidEmail(email.value)) {
    invalidField.value = "email";
    validationError.value = copy.value.errEmail;
    emailRef.value?.focus();
    return;
  }
  if (!date.value) {
    invalidField.value = "date";
    validationError.value = copy.value.errDate;
    dateTriggerRef.value?.focus();
    return;
  }
  submitted.value = true;
  await nextTick();
  statusRef.value?.focus();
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
  <component
    :is="inline ? 'section' : 'dialog'"
    id="booking"
    ref="dialogRef"
    class="booking-modal_wrap"
    :class="{ 'is-inline': inline }"
    :closedby="inline ? undefined : 'any'"
    aria-labelledby="booking-modal-title"
    @cancel.prevent="emit('close')"
    @close="if (open) emit('close');"
  >
    <div class="booking-modal_card theme-light">
      <div class="booking-modal_header">
        <h2
          id="booking-modal-title"
          class="text-style-h4"
        >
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
        class="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {{ submitted ? `Route summary ready to send for ${destination}.` : "" }}
      </div>

      <div
        v-if="submitted"
        ref="statusRef"
        tabindex="-1"
        class="booking-modal_success"
      >
        <p class="text-style-h5">{{ copy.readyTitle }}</p>
        <p class="text-style-small">
          {{ copy.readyDescStart }}
          <strong>{{ destination }}</strong> ({{ travelers }}
          {{ travelers === 1 ? copy.travelerSingular : copy.travelerPlural }})
          {{ copy.readyDescEnd }}
        </p>
        <div class="booking-modal_actions">
          <a
            :href="whatsappHref"
            target="_blank"
            rel="noopener noreferrer"
            class="button_wrap is-full"
          >
            <span class="button_text text-style-trim">{{ copy.sendWhatsapp }}</span>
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
            <span class="button_text text-style-trim">{{ copy.openEmail }}</span>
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
              {{ copied ? copy.copied : copy.copyBrief }}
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
        <div
          id="booking-modal-error"
          role="alert"
          aria-atomic="true"
          :class="validationError ? 'booking-modal_error text-style-small' : 'sr-only'"
        >
          {{ validationError }}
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
              :aria-describedby="invalidField === 'fullName' ? 'booking-modal-error' : undefined"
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
                :aria-describedby="invalidField === 'email' ? 'booking-modal-error' : undefined"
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
                :popover-id="datePopoverId"
                :label-id="dateLabelId"
                :invalid="invalidField === 'date'"
                :described-by="invalidField === 'date' ? 'booking-modal-error' : undefined"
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
          <button
            type="submit"
            class="button_wrap is-full"
          >
            <span class="button_text text-style-trim">{{ copy.submitLabel }}</span>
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
            <span class="button_text text-style-trim">{{ copy.orWhatsapp }}</span>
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
      font-size: clamp(1.25rem, calc(1rem + 1.15vw), 1.75rem);
      line-height: 1.2;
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
    font-size: clamp(0.8125rem, calc(0.78rem + 0.2vw), 0.875rem);
    font-weight: var(--primary-semibold);
  }

  @media (hover: hover) {
    .booking-modal_close:hover {
      background-color: var(--light-300);
    }
  }

  .booking-modal_close svg {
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
    font-size: clamp(0.8125rem, calc(0.78rem + 0.2vw), 0.875rem);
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
      font-size: 0.875rem;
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
    font-size: clamp(0.6875rem, calc(0.65rem + 0.2vw), 0.75rem);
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
      font-size: clamp(0.8125rem, calc(0.78rem + 0.25vw), 0.9375rem);
    }
  }
}
</style>

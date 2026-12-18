<script setup>
import { ref, watch } from 'vue';
import { saveEvent } from '../services/api.js';

const props = defineProps({
  event: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['saved', 'cancel']);

const title = ref('');
const description = ref('');
const venue = ref('');
const startsAt = ref('');
const capacity = ref(50);
const status = ref('published');

const error = ref('');
const fieldErrors = ref({});
const saving = ref(false);

function hydrateForm(ev) {
  title.value = ev?.title ?? '';
  description.value = ev?.description ?? '';
  venue.value = ev?.venue ?? '';
  startsAt.value = ev?.starts_at ? String(ev.starts_at).slice(0, 16) : '';
  capacity.value = ev?.capacity ?? 50;
  status.value = ev?.status ?? 'published';
  error.value = '';
  fieldErrors.value = {};
}

watch(() => props.event, hydrateForm, { immediate: true });

function formatFieldError(msg) {
  if (typeof msg !== 'string') return 'El campo esta vacio';
  const clean = msg.trim();
  if (
    /^the .+ field is required\.?$/i.test(clean) ||
    /^el campo .+ es obligatorio\.?$/i.test(clean) ||
    /required/i.test(clean)
  ) {
    return 'El campo esta vacio';
  }
  return clean || 'El campo esta vacio';
}

function firstFieldError(key) {
  const list = fieldErrors.value?.[key];
  if (Array.isArray(list) && list.length > 0) return formatFieldError(list[0]);
  if (typeof list === 'string') return formatFieldError(list);
  return '';
}

async function handleSubmit() {
  saving.value = true;
  error.value = '';
  fieldErrors.value = {};

  try {
    await saveEvent({
      id: props.event?.id ?? null,
      title: title.value.trim(),
      description: description.value.trim(),
      venue: venue.value.trim(),
      starts_at: startsAt.value,
      capacity: capacity.value,
      status: status.value,
    });

    if (!props.event?.id) {
      hydrateForm(null);
    }
    emit('saved');
  } catch (err) {
    fieldErrors.value = err?.fieldErrors ?? {};
    error.value = err?.message || 'No se pudo guardar el evento.';
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" novalidate>
    <h2>{{ props.event?.id ? 'Editar evento' : 'Crear evento' }}</h2>

    <div>
      <label for="event-title">Título</label>
      <input id="event-title" v-model="title" type="text" :disabled="saving">
      <p v-if="firstFieldError('title')" class="field-error" role="alert">
        {{ firstFieldError('title') }}
      </p>
    </div>

    <div>
      <label for="event-description">Descripción</label>
      <textarea id="event-description" v-model="description" rows="2" :disabled="saving"></textarea>
      <p v-if="firstFieldError('description')" class="field-error" role="alert">
        {{ firstFieldError('description') }}
      </p>
    </div>

    <div>
      <label for="event-venue">Lugar</label>
      <input id="event-venue" v-model="venue" type="text" :disabled="saving">
      <p v-if="firstFieldError('venue')" class="field-error" role="alert">
        {{ firstFieldError('venue') }}
      </p>
    </div>

    <div>
      <label for="event-starts-at">Fecha y hora</label>
      <input id="event-starts-at" v-model="startsAt" type="datetime-local" :disabled="saving">
      <p v-if="firstFieldError('starts_at')" class="field-error" role="alert">
        {{ firstFieldError('starts_at') }}
      </p>
    </div>

    <div>
      <label for="event-capacity">Cupo</label>
      <input id="event-capacity" v-model="capacity" type="number" min="0" :disabled="saving">
      <p v-if="firstFieldError('capacity')" class="field-error" role="alert">
        {{ firstFieldError('capacity') }}
      </p>
    </div>

    <div>
      <label for="event-status">Estado</label>
      <select id="event-status" v-model="status" :disabled="saving">
        <option value="published">published</option>
        <option value="draft">draft</option>
      </select>
      <p v-if="firstFieldError('status')" class="field-error" role="alert">
        {{ firstFieldError('status') }}
      </p>
    </div>

    <div>
      <button type="submit" :disabled="saving">
        {{ saving ? 'Guardando…' : (props.event?.id ? 'Actualizar evento' : 'Crear evento') }}
      </button>
      <button v-if="props.event?.id" type="button" :disabled="saving" @click="emit('cancel')">
        Cancelar edición
      </button>
    </div>

    <p v-if="error" role="alert">{{ error }}</p>
  </form>
</template>
<script setup>
import { onMounted, ref } from 'vue';
import EventCard from './components/EventCard.vue';
import EventForm from './components/EventForm.vue';
import { getEvents } from './services/api.js';

const events = ref([]);
const editingEvent = ref(null);
const loading = ref(true);
const loadError = ref('');

async function loadEvents() {
  loading.value = true;
  loadError.value = '';

  try {
    events.value = await getEvents();
  } catch (err) {
    loadError.value = err?.message || 'No se pudieron cargar los eventos.';
  } finally {
    loading.value = false;
  }
}

function startEditing(eventItem) {
  editingEvent.value = { ...eventItem };
}

async function handleSaved() {
  editingEvent.value = null;
  await loadEvents();
}

onMounted(loadEvents);
</script>

<template>
  <main class="container">
    <h1>Eventos USFA</h1>

    <EventForm
      :key="editingEvent?.id ?? 'new'"
      :event="editingEvent"
      @saved="handleSaved"
      @cancel="editingEvent = null"
    />

    <p v-if="loading" role="status">Cargando eventos…</p>

    <div v-else-if="loadError" role="alert">
      <p>{{ loadError }}</p>
      <button type="button" @click="loadEvents">Reintentar</button>
    </div>

    <p v-else-if="events.length === 0">No hay eventos publicados.</p>

    <ul v-else class="event-list">
      <li v-for="event in events" :key="event.id">
        <EventCard :event="event" @edit="startEditing" />
      </li>
    </ul>
  </main>
</template>
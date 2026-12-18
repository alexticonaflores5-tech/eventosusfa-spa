<script setup>
defineProps({
  event: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['edit']);
</script>

<template>
  <article class="event-card">
    <h2>{{ event.title }}</h2>
    <p v-if="event.description">{{ event.description }}</p>
    <p v-if="event.venue"><strong>Lugar:</strong> {{ event.venue }}</p>
    <p v-if="event.starts_at"><strong>Fecha:</strong> {{ event.starts_at }}</p>
    <p v-if="event.capacity !== undefined && event.capacity !== null">
      <strong>Cupo:</strong> {{ event.capacity }}
    </p>
    <p v-if="event.status"><strong>Estado:</strong> {{ event.status }}</p>
    <button type="button" @click="emit('edit', event)">Editar</button>
  </article>
</template>
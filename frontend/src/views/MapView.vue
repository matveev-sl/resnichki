<template>
  <div id="map" class="map"></div>

  <!-- Индикатор загрузки -->
  <transition name="fade">
    <div v-if="loading" class="loader">
      <div class="spinner"></div>
      <span>Загрузка мастеров...</span>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import L from 'leaflet'
import { getMasters } from '@/api'

const defaultCenter: [number, number] = [59.939095, 30.315868]
const loading = ref(false)
let map: L.Map

// Основная иконка мастера
const masterIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/1077/1077012.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
})

// Активная (подсвеченная) иконка
const activeIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/190/190411.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
})

let activeMarker: L.Marker | null = null

async function loadMasters(lat: number, lng: number) {
  try {
    loading.value = true
    console.log('📡 Загружаем мастеров для координат:', lat, lng)

    const masters = await getMasters(lat, lng)
    console.log(`✅ Получено мастеров: ${masters.length}`)

    // Удаляем старые маркеры (кроме слоя карты)
    map.eachLayer(layer => {
      if (layer instanceof L.Marker && !(layer as any)._isBaseTile) {
        map.removeLayer(layer)
      }
    })

    masters.forEach((m: any) => {
      const [lngCoord, latCoord] = m.location.coordinates
      const marker = L.marker([latCoord, lngCoord], { icon: masterIcon })
      marker.bindPopup(`
        <div class="popup">
          <b>${m.name}</b><br>
          ${m.services?.join(', ') || 'услуги не указаны'}
        </div>
      `)

      // Обработчик клика по маркеру
      marker.on('click', () => {
        if (activeMarker) activeMarker.setIcon(masterIcon)
        marker.setIcon(activeIcon)
        activeMarker = marker
      })

      marker.addTo(map)
    })
  } catch (err) {
    console.error('❌ Ошибка при загрузке мастеров:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  map = L.map('map').setView(defaultCenter, 12)
  console.log('🗺️ Карта инициализирована:', map)

  const base = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  })
  ;(base as any)._isBaseTile = true
  base.addTo(map)

  // начальная загрузка мастеров
  const [lat, lng] = defaultCenter
  loadMasters(lat, lng)

  // Подгрузка при перемещении
  map.on('moveend', () => {
    const center = map.getCenter()
    loadMasters(center.lat, center.lng)
  })

  // Геолокация пользователя
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        map.setView([lat, lng], 13)
        loadMasters(lat, lng)
      },
      () => console.warn('⚠️ Геолокация отклонена — остаёмся в СПБ')
    )
  }

  setTimeout(() => map.invalidateSize(), 0)
})
</script>

<style scoped>
.map {
  height: 100vh;
  width: 100%;
}

/* Загрузочный блок */
.loader {
  position: absolute;
  top: 15px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.95);
  padding: 8px 14px;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  z-index: 9999;
  font-weight: 500;
  color: #333;
}

/* Анимация спиннера */
.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #ccc;
  border-top-color: #0078ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Popup стиль */
.leaflet-popup-content-wrapper {
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
}

.popup b {
  color: #0078ff;
  font-size: 14px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

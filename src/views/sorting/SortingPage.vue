<template>
  <div class="max-w-6xl mx-auto space-y-4">
    <!-- Scan bar -->
    <div class="card">
      <div class="flex flex-col sm:flex-row gap-3">
        <div class="relative flex-1">
          <svg class="w-6 h-6 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"/>
          </svg>
          <input ref="scanInput" v-model="scanValue" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
            placeholder="Отсканируйте или введите трек-номер и нажмите Enter"
            class="input-field pl-12 py-4 text-lg font-mono"
            @keydown.enter.prevent="lookup()" />
        </div>
        <div class="flex gap-2">
          <button type="button" class="btn btn-primary px-6 py-4 flex-1 sm:flex-none" :disabled="loading || !scanValue.trim()" @click="lookup()">
            {{ loading ? 'Поиск…' : 'Найти' }}
          </button>
          <button v-if="cameraSupported" type="button" class="btn btn-ghost border border-gray-200 px-4 py-4"
            :class="{ 'bg-primary-50 text-primary border-primary': cameraOn }"
            title="Сканировать камерой" @click="toggleCamera">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
          </button>
        </div>
      </div>

      <div v-if="cameraOn" class="mt-3 relative rounded-xl overflow-hidden bg-black max-w-md mx-auto">
        <video ref="video" class="w-full" playsinline muted></video>
        <div class="absolute inset-x-8 top-1/2 h-0.5 bg-red-500/80"></div>
      </div>
      <p v-if="cameraError" class="mt-2 text-sm text-red-600">{{ cameraError }}</p>

      <label class="mt-3 flex items-start gap-2 text-sm text-gray-600 cursor-pointer select-none">
        <input type="checkbox" v-model="autoArrive" class="w-4 h-4 mt-0.5 rounded border-gray-300 text-primary" />
        <span>
          Автоматически ставить статус <b>«Прибыл в Душанбе»</b> при сканировании
          <span class="text-gray-400">(клиент получит уведомление)</span>
        </span>
      </label>
    </div>

    <!-- Not found -->
    <div v-if="notFound" class="card border-2 border-red-200 bg-red-50">
      <div class="flex items-start gap-3">
        <div class="text-3xl leading-none">⚠️</div>
        <div class="min-w-0">
          <p class="text-lg font-bold text-red-700">Посылка не найдена</p>
          <p class="font-mono text-sm text-red-600 break-all">{{ notFound.tracking }}</p>
          <div v-if="notFound.record && notFound.record.customers" class="mt-3 p-3 bg-white rounded-lg border border-red-100">
            <p class="text-xs text-gray-500 mb-1">Этот трек-номер добавлен клиентом, но посылка ещё не оформлена на складе:</p>
            <p class="text-2xl font-black font-mono text-primary">{{ notFound.record.customers.customer_code }}</p>
            <p class="font-semibold text-gray-900">{{ fullName(notFound.record.customers) }}</p>
            <p class="text-sm text-gray-600">{{ notFound.record.customers.phone }}</p>
            <p class="text-sm text-gray-600">{{ notFound.record.customers.delivery_address }}</p>
          </div>
          <p v-else class="text-sm text-red-600 mt-1">Передайте посылку администратору для проверки.</p>
        </div>
      </div>
    </div>

    <!-- Result -->
    <div v-if="parcel" class="card border-2" :class="parcel.customers ? 'border-primary-200' : 'border-orange-300'">
      <!-- Recipient header: the sorting key -->
      <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-4 border-b border-gray-100">
        <div class="min-w-0">
          <template v-if="parcel.customers">
            <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Код клиента</p>
            <p class="text-4xl sm:text-5xl font-black font-mono text-primary leading-tight">{{ parcel.customers.customer_code }}</p>
            <p class="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{{ fullName(parcel.customers) }}</p>
          </template>
          <template v-else>
            <p class="text-3xl font-black text-orange-600">Клиент не назначен</p>
            <p class="text-sm text-gray-600 mt-1">Неизвестный получатель — отложите посылку и сообщите администратору.</p>
          </template>
        </div>
        <div class="flex md:flex-col items-center md:items-end gap-3">
          <div class="text-right">
            <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Вес</p>
            <p class="text-4xl font-black text-gray-900 leading-tight">
              {{ parcel.weight ? formatWeight(parcel.weight) : '—' }}<span v-if="parcel.weight" class="text-xl font-bold text-gray-500"> кг</span>
            </p>
          </div>
          <StatusBadge :status="parcel.status" />
        </div>
      </div>

      <!-- Delivery -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 border-b border-gray-100">
        <div class="md:col-span-2 p-4 rounded-xl bg-primary-50 border border-primary-100">
          <p class="text-xs font-semibold text-primary-700 uppercase tracking-wider mb-1">Адрес доставки</p>
          <p class="text-lg sm:text-xl font-bold text-gray-900 break-words">{{ deliveryAddress || '—' }}</p>
        </div>
        <div>
          <p class="info-label">Телефон</p>
          <a v-if="phone" :href="'tel:' + phone" class="text-lg font-semibold text-primary no-underline">{{ phone }}</a>
          <p v-else class="info-value">—</p>
        </div>
        <div>
          <p class="info-label">Получатель</p>
          <p class="info-value">{{ recipientName || '—' }}</p>
          <p v-if="parcel.recipient_name && !parcel.recipient_is_customer" class="text-xs text-orange-600">Получатель отличается от клиента</p>
        </div>
        <div>
          <p class="info-label">Страна назначения</p>
          <p class="info-value">{{ parcel.destination_country || 'Таджикистан' }}</p>
        </div>
        <div v-if="parcel.customers && parcel.customers.email">
          <p class="info-label">Email</p>
          <p class="info-value break-all">{{ parcel.customers.email }}</p>
        </div>
      </div>

      <!-- Parcel -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-b border-gray-100">
        <div class="col-span-2">
          <p class="info-label">Трек-номер</p>
          <p class="info-value font-mono break-all">{{ parcel.tracking_number }}</p>
        </div>
        <div>
          <p class="info-label">Склад отправки</p>
          <p class="info-value">{{ parcel.warehouses ? `${parcel.warehouses.name} (${parcel.warehouses.country})` : '—' }}</p>
        </div>
        <div>
          <p class="info-label">AWB</p>
          <p class="info-value font-mono">{{ parcel.airway_bills?.awb_number || '—' }}</p>
        </div>
        <div>
          <p class="info-label">Размеры</p>
          <p class="info-value">{{ parcel.dimensions || '—' }}</p>
        </div>
        <div>
          <p class="info-label">Стоимость доставки</p>
          <p class="info-value">{{ parcel.total_cost != null ? '$' + Number(parcel.total_cost).toFixed(2) : '—' }}</p>
        </div>
        <div>
          <p class="info-label">Объявленная ценность</p>
          <p class="info-value">{{ parcel.declared_value ? '$' + parcel.declared_value : '—' }}</p>
        </div>
        <div>
          <p class="info-label">Принято на складе</p>
          <p class="info-value">{{ formatDate(parcel.arrival_date || parcel.created_at) }}</p>
        </div>
        <div class="col-span-2">
          <p class="info-label">Описание товара</p>
          <p class="info-value">{{ parcel.product_description || '—' }}</p>
        </div>
        <div class="col-span-2">
          <p class="info-label">Доп. услуги</p>
          <div v-if="services.length" class="flex flex-wrap gap-1 mt-0.5">
            <span v-for="s in services" :key="s" class="badge bg-gray-100 text-gray-700">{{ s }}</span>
          </div>
          <p v-else class="info-value">—</p>
        </div>
        <div v-if="parcel.notes" class="col-span-2 md:col-span-4">
          <p class="info-label">Заметки</p>
          <p class="info-value whitespace-pre-line">{{ parcel.notes }}</p>
        </div>
      </div>

      <!-- Photos -->
      <div v-if="photos.length" class="py-4 border-b border-gray-100">
        <p class="info-label mb-2">Фото</p>
        <div class="flex gap-2 overflow-x-auto">
          <a v-for="url in photos" :key="url" :href="url" target="_blank" rel="noopener">
            <img :src="url" alt="" class="w-24 h-24 object-cover rounded-lg border border-gray-200" />
          </a>
        </div>
      </div>

      <!-- Status actions -->
      <div class="pt-4">
        <p class="info-label mb-2">Изменить статус</p>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
          <button v-for="s in statusActions" :key="s.key" type="button"
            class="btn border py-3"
            :class="parcel.status === s.key ? 'bg-primary text-white border-primary' : 'btn-ghost border-gray-200'"
            :disabled="statusSaving || parcel.status === s.key"
            @click="setStatus(s.key)">
            {{ s.label }}
          </button>
        </div>
      </div>

      <!-- History -->
      <details v-if="history.length" class="pt-4">
        <summary class="text-sm font-medium text-gray-600 cursor-pointer select-none">История статусов ({{ history.length }})</summary>
        <ul class="mt-2 space-y-1">
          <li v-for="h in history" :key="h.id" class="flex justify-between gap-3 text-sm">
            <StatusBadge :status="h.status" />
            <span class="text-gray-500 text-xs whitespace-nowrap">{{ formatDateTime(h.created_at) }}</span>
          </li>
        </ul>
      </details>
    </div>

    <!-- Session log -->
    <div class="card">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 class="font-semibold text-gray-900">Отсканировано за смену</h3>
          <p class="text-xs text-gray-500">
            {{ session.length }} шт. · {{ sessionWeight }} кг · клиентов: {{ sessionCustomers }}
          </p>
        </div>
        <div class="flex gap-2">
          <button type="button" class="btn btn-ghost border border-gray-200 btn-sm" :disabled="!session.length" @click="exportCsv">CSV</button>
          <button type="button" class="btn btn-ghost border border-gray-200 btn-sm text-red-500" :disabled="!session.length" @click="clearSession">Очистить</button>
        </div>
      </div>

      <p v-if="!session.length" class="text-sm text-gray-400 py-6 text-center">Пока ничего не отсканировано</p>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left text-xs text-gray-500 border-b border-gray-100">
              <th class="py-2 pr-3">Время</th>
              <th class="py-2 pr-3">Код</th>
              <th class="py-2 pr-3">Клиент</th>
              <th class="py-2 pr-3">Вес</th>
              <th class="py-2 pr-3">Адрес</th>
              <th class="py-2 pr-3">Трек</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in session" :key="row.key" class="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
              :class="{ 'bg-red-50': !row.found }" @click="lookup(row.tracking)">
              <td class="py-2 pr-3 text-xs text-gray-500 whitespace-nowrap">{{ formatTime(row.at) }}</td>
              <td class="py-2 pr-3 font-mono font-bold text-primary whitespace-nowrap">
                {{ row.code || (row.found ? '—' : 'НЕ НАЙДЕНО') }}
                <span v-if="row.code && customerCounts[row.code] > 1" class="badge bg-primary-50 text-primary ml-1">×{{ customerCounts[row.code] }}</span>
              </td>
              <td class="py-2 pr-3 whitespace-nowrap">{{ row.name || '—' }}</td>
              <td class="py-2 pr-3 whitespace-nowrap">{{ row.weight ? formatWeight(row.weight) + ' кг' : '—' }}</td>
              <td class="py-2 pr-3 min-w-[180px]">{{ row.address || '—' }}</td>
              <td class="py-2 pr-3 font-mono text-xs text-gray-500">{{ row.tracking }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <DushanbeReceivedReport />

    <!-- Toast -->
    <Teleport to="body">
      <transition name="fade">
        <div v-if="toast.message"
          class="fixed top-4 right-4 z-[60] px-4 py-3 rounded-lg shadow-lg text-sm font-medium border"
          :class="toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'">
          {{ toast.message }}
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script>
import { parcelsAPI } from '@/api/index.js'
import StatusBadge from '@/components/common/StatusBadge.vue'
import DushanbeReceivedReport from '@/components/reports/DushanbeReceivedReport.vue'

const SESSION_KEY = 'ce66_sorting_session'
const AUTO_ARRIVE_KEY = 'ce66_sorting_auto_arrive'
const SESSION_MAX = 500

// Statuses that come before arrival in Dushanbe: auto-arrive only moves these forward.
const PRE_ARRIVAL = ['awaiting_arrival', 'received_at_warehouse', 'processing', 'assigned_to_flight', 'dispatched', 'in_transit']

export default {
  name: 'SortingPage',

  components: { StatusBadge, DushanbeReceivedReport },

  data() {
    return {
      scanValue: '',
      loading: false,
      statusSaving: false,
      parcel: null,
      notFound: null,
      session: [],
      autoArrive: localStorage.getItem(AUTO_ARRIVE_KEY) === '1',
      toast: { message: '', type: 'success' },
      toastTimer: null,
      cameraSupported: typeof window !== 'undefined' && 'BarcodeDetector' in window && !!navigator.mediaDevices?.getUserMedia,
      cameraOn: false,
      cameraError: '',
      cameraStream: null,
      cameraTimer: null,
      audioCtx: null,
      statusActions: [
        { key: 'arrived_in_dushanbe', label: 'Прибыл в Душанбе' },
        { key: 'customs_clearance', label: 'Таможня' },
        { key: 'ready_for_pickup', label: 'Готово к выдаче' },
        { key: 'delivered', label: 'Выдано' }
      ]
    }
  },

  computed: {
    phone() {
      return this.parcel?.customers?.phone || ''
    },
    deliveryAddress() {
      return this.parcel?.customers?.delivery_address || ''
    },
    recipientName() {
      const p = this.parcel
      if (!p) return ''
      if (p.recipient_name && !p.recipient_is_customer) return p.recipient_name
      return p.customers ? this.fullName(p.customers) : p.recipient_name || ''
    },
    services() {
      return (this.parcel?.parcel_services || [])
        .map(ps => ps.additional_services?.name)
        .filter(Boolean)
    },
    photos() {
      const ph = this.parcel?.photos
      return Array.isArray(ph) ? ph.filter(Boolean) : []
    },
    history() {
      return this.parcel?.parcel_status_history || []
    },
    sessionWeight() {
      const sum = this.session.reduce((acc, r) => acc + (parseFloat(r.weight) || 0), 0)
      return this.formatWeight(sum)
    },
    customerCounts() {
      const counts = {}
      for (const r of this.session) {
        if (r.code) counts[r.code] = (counts[r.code] || 0) + 1
      }
      return counts
    },
    sessionCustomers() {
      return Object.keys(this.customerCounts).length
    }
  },

  watch: {
    autoArrive(v) {
      localStorage.setItem(AUTO_ARRIVE_KEY, v ? '1' : '0')
    }
  },

  mounted() {
    try {
      const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || '[]')
      this.session = Array.isArray(saved) ? saved : []
    } catch (e) {
      this.session = []
    }
    this.focusInput()
  },

  beforeUnmount() {
    clearTimeout(this.toastTimer)
    this.stopCamera()
  },

  methods: {
    fullName(c) {
      if (!c) return ''
      return [c.last_name, c.first_name, c.middle_name].filter(Boolean).join(' ')
    },

    formatWeight(w) {
      const n = parseFloat(w)
      if (!Number.isFinite(n)) return '—'
      return String(Math.round(n * 1000) / 1000)
    },

    formatDate(d) {
      if (!d) return '—'
      return new Date(d).toLocaleDateString('ru-RU')
    },

    formatDateTime(d) {
      if (!d) return '—'
      return new Date(d).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    },

    formatTime(d) {
      return new Date(d).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    },

    focusInput() {
      this.$nextTick(() => this.$refs.scanInput?.focus())
    },

    showToast(message, type = 'success') {
      clearTimeout(this.toastTimer)
      this.toast = { message, type }
      this.toastTimer = setTimeout(() => { this.toast = { message: '', type: 'success' } }, 3000)
    },

    beep(ok) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext
        if (!Ctx) return
        if (!this.audioCtx) this.audioCtx = new Ctx()
        const ctx = this.audioCtx
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.value = ok ? 1200 : 300
        gain.gain.value = 0.15
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + (ok ? 0.12 : 0.4))
      } catch (e) {
        // sound is optional
      }
    },

    async lookup(value) {
      const tracking = String(value ?? this.scanValue).trim()
      if (!tracking || this.loading) return
      this.loading = true
      this.notFound = null
      try {
        const r = await parcelsAPI.lookup(tracking)
        const parcel = r.data?.data?.parcel
        if (!parcel) throw Object.assign(new Error('not found'), { response: { status: 404 } })
        this.parcel = parcel
        this.beep(!!parcel.customers)
        this.logScan(tracking, parcel, null)
        if (this.autoArrive && PRE_ARRIVAL.includes(parcel.status)) {
          await this.setStatus('arrived_in_dushanbe', { silent: true })
        }
      } catch (e) {
        this.parcel = null
        if (e.response?.status === 404) {
          const record = e.response?.data?.data?.tracking_record || null
          this.notFound = { tracking, record }
          this.logScan(tracking, null, record)
        } else {
          this.showToast(e.response?.data?.error || 'Ошибка поиска', 'error')
        }
        this.beep(false)
      } finally {
        this.loading = false
        this.scanValue = ''
        this.focusInput()
      }
    },

    logScan(tracking, parcel, record) {
      const customer = parcel?.customers || record?.customers || null
      const row = {
        key: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        at: new Date().toISOString(),
        tracking: parcel?.tracking_number || tracking,
        found: !!parcel,
        code: customer?.customer_code || '',
        name: customer ? this.fullName(customer) : (parcel?.recipient_name || ''),
        phone: customer?.phone || '',
        address: customer?.delivery_address || '',
        weight: parcel?.weight || null
      }
      // Re-scanning the same parcel moves it to the top instead of duplicating it.
      this.session = [row, ...this.session.filter(r => r.tracking !== row.tracking)].slice(0, SESSION_MAX)
      this.saveSession()
    },

    saveSession() {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(this.session))
      } catch (e) {
        // storage full or unavailable — log stays in memory
      }
    },

    clearSession() {
      if (!confirm('Очистить список отсканированных посылок?')) return
      this.session = []
      this.saveSession()
      this.focusInput()
    },

    exportCsv() {
      const head = ['Время', 'Трек-номер', 'Код клиента', 'Клиент', 'Телефон', 'Адрес доставки', 'Вес (кг)', 'Найдено']
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
      const lines = [head.map(esc).join(',')]
      for (const r of [...this.session].reverse()) {
        lines.push([this.formatDateTime(r.at), r.tracking, r.code, r.name, r.phone, r.address, r.weight ?? '', r.found ? 'да' : 'нет'].map(esc).join(','))
      }
      const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `sorting-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    },

    async setStatus(status, { silent = false } = {}) {
      if (!this.parcel || this.statusSaving) return
      this.statusSaving = true
      try {
        await parcelsAPI.updateStatus(this.parcel.id, status)
        this.parcel = {
          ...this.parcel,
          status,
          parcel_status_history: [
            { id: `local-${Date.now()}`, status, created_at: new Date().toISOString() },
            ...(this.parcel.parcel_status_history || [])
          ]
        }
        const label = this.statusActions.find(s => s.key === status)?.label || status
        this.showToast(silent ? `Статус: ${label}` : `Статус обновлён: ${label}`)
      } catch (e) {
        this.showToast(e.response?.data?.error || 'Не удалось обновить статус', 'error')
      } finally {
        this.statusSaving = false
        this.focusInput()
      }
    },

    async toggleCamera() {
      if (this.cameraOn) {
        this.stopCamera()
        return
      }
      this.cameraError = ''
      try {
        this.cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        this.cameraOn = true
        await this.$nextTick()
        const video = this.$refs.video
        video.srcObject = this.cameraStream
        await video.play()
        // eslint-disable-next-line no-undef
        const detector = new BarcodeDetector()
        let busy = false
        this.cameraTimer = setInterval(async () => {
          if (busy || this.loading || !this.cameraOn) return
          busy = true
          try {
            const codes = await detector.detect(video)
            const value = codes[0]?.rawValue?.trim()
            if (value) {
              this.stopCamera()
              await this.lookup(value)
            }
          } catch (e) {
            // frame not ready — try next tick
          } finally {
            busy = false
          }
        }, 300)
      } catch (e) {
        this.cameraError = 'Не удалось включить камеру. Разрешите доступ к камере в браузере.'
        this.stopCamera()
      }
    },

    stopCamera() {
      clearInterval(this.cameraTimer)
      this.cameraTimer = null
      if (this.cameraStream) {
        this.cameraStream.getTracks().forEach(t => t.stop())
        this.cameraStream = null
      }
      this.cameraOn = false
    }
  }
}
</script>

<style scoped>
.info-label {
  @apply text-xs font-semibold text-gray-500 uppercase tracking-wider;
}
.info-value {
  @apply text-base font-semibold text-gray-900;
}
</style>

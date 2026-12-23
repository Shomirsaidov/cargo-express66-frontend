<template>
  <div class="card p-6">
    <h2 class="section-title mb-1">📦 Отчёт: получено в Душанбе</h2>
    <p class="text-xs text-gray-500 mb-5">
      Посылки, принятые складом в Душанбе (первый статус «Прибыл в Душанбе», «Таможня», «Готово к выдаче» или «Выдано»).
      <template v-if="allowAwb">Выберите AWB, чтобы сверить с отчётом отправления: что получено, а что нет.</template>
    </p>

    <div v-if="allowAwb" class="grid grid-cols-2 gap-2 mb-4">
      <button type="button" class="btn border py-2" :class="mode === 'awb' ? 'bg-primary text-white border-primary' : 'btn-ghost border-gray-200'" @click="setMode('awb')">
        Сверка по AWB
      </button>
      <button type="button" class="btn border py-2" :class="mode === 'period' ? 'bg-primary text-white border-primary' : 'btn-ghost border-gray-200'" @click="setMode('period')">
        За период
      </button>
    </div>

    <div class="space-y-4">
      <div v-if="mode === 'awb'">
        <label class="form-label">AWB (отправление):</label>
        <select v-model="awbId" class="input-field">
          <option value="">— Выберите AWB —</option>
          <option v-for="a in awbs" :key="a.id" :value="a.id">
            {{ a.awb_number }} · {{ a.departure_country || '' }} · {{ formatDate(a.departure_date) }}
          </option>
        </select>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="form-label">Начало периода:</label>
          <input v-model="startDate" type="date" class="input-field" />
        </div>
        <div>
          <label class="form-label">Конец периода:</label>
          <input v-model="endDate" type="date" class="input-field" />
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-ghost border border-gray-200 flex-1" :disabled="!canRun || previewing" @click="loadPreview">
          {{ previewing ? 'Загрузка…' : '👁 Показать' }}
        </button>
        <button v-for="f in formats" :key="f.key" type="button" class="btn btn-primary flex-1"
          :disabled="!canRun || downloading" @click="download(f.key)">
          📥 {{ f.label }}
        </button>
      </div>

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
    </div>

    <!-- Preview -->
    <div v-if="preview" class="mt-6 space-y-4">
      <div class="grid gap-3 text-center" :class="preview.mode === 'awb' ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'">
        <div v-if="preview.mode === 'awb'" class="p-3 bg-gray-50 rounded-xl">
          <p class="text-2xl font-bold text-gray-800">{{ preview.summary.total }}</p>
          <p class="text-[11px] text-gray-500 mt-1">Отправлено · {{ fmtW(preview.summary.totalWeight) }} кг</p>
        </div>
        <div class="p-3 bg-green-50 rounded-xl">
          <p class="text-2xl font-bold text-green-600">{{ preview.summary.received }}</p>
          <p class="text-[11px] text-gray-500 mt-1">Получено · {{ fmtW(preview.summary.receivedWeight) }} кг</p>
        </div>
        <div v-if="preview.mode === 'awb'" class="p-3 rounded-xl" :class="preview.summary.missing ? 'bg-red-50' : 'bg-gray-50'">
          <p class="text-2xl font-bold" :class="preview.summary.missing ? 'text-red-600' : 'text-gray-400'">{{ preview.summary.missing }}</p>
          <p class="text-[11px] text-gray-500 mt-1">Не получено · {{ fmtW(preview.summary.missingWeight) }} кг</p>
        </div>
      </div>

      <div v-if="missingRows.length" class="border border-red-200 rounded-xl overflow-hidden">
        <p class="px-3 py-2 bg-red-50 text-sm font-semibold text-red-700">Не получено в Душанбе ({{ missingRows.length }})</p>
        <div class="overflow-x-auto max-h-80">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-left text-xs text-gray-500 border-b border-gray-100">
                <th class="py-2 px-3">Трек-номер</th>
                <th class="py-2 px-3">Код</th>
                <th class="py-2 px-3">Клиент</th>
                <th class="py-2 px-3">Вес</th>
                <th class="py-2 px-3">Статус</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in missingRows" :key="r.tracking_number" class="border-b border-gray-50">
                <td class="py-1.5 px-3 font-mono text-xs">{{ r.tracking_number }}</td>
                <td class="py-1.5 px-3 font-mono font-bold text-primary whitespace-nowrap">{{ r.customer_code || '—' }}</td>
                <td class="py-1.5 px-3">{{ r.customer_name }}</td>
                <td class="py-1.5 px-3 whitespace-nowrap">{{ r.weight != null ? fmtW(r.weight) + ' кг' : '—' }}</td>
                <td class="py-1.5 px-3 text-xs text-gray-600">{{ r.status }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <p v-else-if="preview.mode === 'awb' && preview.summary.total" class="text-sm text-green-700 font-medium text-center">
        ✅ Все посылки AWB получены в Душанбе
      </p>
      <p v-else-if="!preview.summary.total" class="text-sm text-gray-400 text-center">Нет данных</p>
    </div>
  </div>
</template>

<script>
import { reportsAPI, awbAPI } from '@/api/index.js'

const today = () => new Date().toISOString().split('T')[0]

export default {
  name: 'DushanbeReceivedReport',

  props: {
    allowAwb: { type: Boolean, default: false }
  },

  data() {
    return {
      mode: this.allowAwb ? 'awb' : 'period',
      awbs: [],
      awbId: '',
      startDate: today(),
      endDate: today(),
      downloading: false,
      previewing: false,
      preview: null,
      error: '',
      formats: [
        { key: 'excel', label: 'Excel' },
        { key: 'pdf', label: 'PDF' },
        { key: 'csv', label: 'CSV' }
      ]
    }
  },

  computed: {
    canRun() {
      if (this.mode === 'awb') return !!this.awbId
      return !!this.startDate && !!this.endDate && this.startDate <= this.endDate
    },
    params() {
      return this.mode === 'awb'
        ? { awb_id: this.awbId }
        : { start_date: this.startDate, end_date: this.endDate }
    },
    missingRows() {
      return (this.preview?.rows || []).filter(r => !r.received)
    }
  },

  watch: {
    awbId() { this.preview = null },
    startDate() { this.preview = null },
    endDate() { this.preview = null }
  },

  async mounted() {
    if (!this.allowAwb) return
    try {
      const r = await awbAPI.getAll({ limit: 500 })
      this.awbs = r.data?.data || []
    } catch (e) {
      this.awbs = []
    }
  },

  methods: {
    setMode(m) {
      this.mode = m
      this.preview = null
      this.error = ''
    },

    fmtW(w) {
      return String(Math.round((parseFloat(w) || 0) * 1000) / 1000)
    },

    formatDate(d) {
      return d ? new Date(d).toLocaleDateString('ru-RU') : '—'
    },

    async readBlobError(e) {
      try {
        const data = e.response?.data
        if (data instanceof Blob) return JSON.parse(await data.text()).error
        return data?.error
      } catch (_) {
        return null
      }
    },

    async loadPreview() {
      this.previewing = true
      this.error = ''
      try {
        const r = await reportsAPI.dushanbeReceived({ ...this.params, format: 'json' })
        this.preview = r.data?.data || null
      } catch (e) {
        this.preview = null
        this.error = e.response?.data?.error || 'Не удалось загрузить отчёт'
      } finally {
        this.previewing = false
      }
    },

    async download(format) {
      this.downloading = true
      this.error = ''
      try {
        const response = await reportsAPI.downloadDushanbeReceived({ ...this.params, format })
        const blob = new Blob([response.data], { type: response.headers['content-type'] })
        const ext = format === 'excel' ? 'xlsx' : format
        let filename = `dushanbe-received.${ext}`
        const disposition = response.headers['content-disposition']
        if (disposition && disposition.includes('filename=')) {
          filename = disposition.split('filename=')[1].replace(/"/g, '')
        }
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = filename
        link.click()
        URL.revokeObjectURL(link.href)
      } catch (e) {
        this.error = (await this.readBlobError(e)) || 'Не удалось скачать отчёт'
      } finally {
        this.downloading = false
      }
    }
  }
}
</script>

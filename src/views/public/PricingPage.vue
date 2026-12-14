<template>
  <div class="max-w-5xl mx-auto px-4 py-12">
    <!-- Header -->
    <div class="text-center mb-12">
      <span class="bg-primary-50 text-primary border border-primary-200 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
        Тарифная сетка
      </span>
      <h1 class="text-3xl lg:text-4xl font-extrabold text-gray-900 mt-3 mb-4">
        Цены и оплата услуг
      </h1>
      <p class="text-gray-500 text-base max-w-2xl mx-auto">
        Действуют с <strong>16 апреля 2026 года</strong>. Простые, прозрачные и понятные тарифы на доставку грузов из США и Европы в Таджикистан (Душанбе, Худжанд).
      </p>
    </div>

    <!-- Tier-based weight section -->
    <div class="bg-gradient-to-br from-primary-800 to-primary-600 rounded-3xl p-8 text-white shadow-xl mb-12 relative overflow-hidden">
      <!-- Decorative background -->
      <div class="absolute inset-0 opacity-10">
        <div class="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-white"></div>
        <div class="absolute -bottom-10 -right-10 w-80 h-80 rounded-full bg-white"></div>
      </div>
      
      <div class="relative z-10">
        <h2 class="text-2xl font-bold mb-2">📦 Обычный груз (Тариф по весу)</h2>
        <p class="text-blue-100 text-sm mb-8 max-w-xl">
          Стоимость доставки за 1 кг зависит от общего веса вашей партии. Подходит для одежды, обуви, косметики и других стандартных товаров.
        </p>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-white bg-opacity-10 backdrop-blur-md rounded-2xl p-6 border border-white border-opacity-10 hover:bg-opacity-15 transition-all">
            <p class="text-xs text-blue-200 uppercase font-semibold tracking-wider">До 100 кг</p>
            <p class="text-4xl font-black mt-2 mb-1">${{ activeBaseRate }} <span class="text-lg font-normal">/ кг</span></p>
            <p class="text-xs text-blue-100">Для небольших и средних посылок</p>
          </div>
          
          <div class="bg-white bg-opacity-10 backdrop-blur-md rounded-2xl p-6 border border-white border-opacity-10 hover:bg-opacity-15 transition-all">
            <p class="text-xs text-blue-200 uppercase font-semibold tracking-wider">От 100 кг</p>
            <p class="text-4xl font-black mt-2 mb-1">${{ Math.max(1, activeBaseRate - 1) }} <span class="text-lg font-normal">/ кг</span></p>
            <p class="text-xs text-blue-100">Выгодный тариф для оптовых партий</p>
          </div>
          
          <div class="bg-white bg-opacity-10 backdrop-blur-md rounded-2xl p-6 border border-white border-opacity-10 hover:bg-opacity-15 transition-all">
            <p class="text-xs text-blue-200 uppercase font-semibold tracking-wider">От 1000 кг</p>
            <p class="text-4xl font-black mt-2 mb-1">${{ Math.max(1, activeBaseRate - 5) }} <span class="text-lg font-normal">/ кг</span></p>
            <p class="text-xs text-blue-100">Крупногабаритные карго-поставки</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Destinations Pricing Widget -->
    <div class="mb-12">
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">🌍 Тарифы по направлениям доставки</h2>
          <p class="text-sm text-gray-500 mt-1">Цены за авиадоставку обычного груза в Таджикистан (Душанбе, Худжанд)</p>
        </div>
      </div>

      <!-- Grid container (stacked on mobile, grid on desktop) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div v-for="d in directionsPricing" :key="d.country"
          class="w-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow group relative">
          
          <!-- Top Section -->
          <div class="p-5">
            <div class="flex items-center justify-between">
              <span class="text-lg font-bold text-gray-900 flex items-center gap-2">
                <span>{{ d.flag }}</span> {{ d.country }}
              </span>
              <span v-if="d.note" :title="d.note"
                class="w-6 h-6 rounded-full bg-cyan-50 text-cyan-500 hover:bg-cyan-100 flex items-center justify-center text-xs font-serif font-bold cursor-help transition-all">
                i
              </span>
            </div>
            <div class="text-xs text-gray-400 mt-2 flex items-center gap-1.5 font-medium">
              <span>⚖️</span> за 1 кг
            </div>
          </div>

          <!-- Bottom Section (Dark Navy) -->
          <div class="bg-[#1b2537] p-4 text-white flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white/80 group-hover:scale-105 transition-all">
                ✈
              </div>
              <div>
                <p class="text-[9px] text-gray-400 uppercase tracking-widest font-black leading-tight">Авиа</p>
                <p class="text-xs font-bold text-white flex items-center gap-1 mt-0.5">
                  ⏱ ≈{{ d.time }}
                </p>
              </div>
            </div>
            <div class="text-lg font-black tracking-tight text-white">
              {{ d.price }}
            </div>
          </div>
        </div>
      </div>

      <!-- Standalone Highlighted Direction for Kazakhstan -->
      <div class="border-t border-gray-150 mt-6 pt-6">
        <div class="bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md border border-primary/20 relative overflow-hidden group">
          <!-- Glow background effect -->
          <div class="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          
          <div class="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row relative z-10">
            <span class="text-4xl bg-white/20 w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0">🇰🇿</span>
            <div>
              <div class="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                <span class="bg-white/20 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">Спецнаправление</span>
                <span class="bg-white/20 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">Из США</span>
              </div>
              <h4 class="text-xl font-bold mt-1.5 flex items-center justify-center sm:justify-start gap-2 text-white">
                США <span class="text-white/60">→</span> Казахстан
              </h4>
              <p class="text-xs text-white/95 mt-1 leading-relaxed">
                Авиадоставка сборных грузов и посылок из США по направлению Казахстан.
              </p>
            </div>
          </div>
          
          <div class="flex items-center gap-6 relative z-10 w-full sm:w-auto justify-center">
            <div class="text-center sm:text-right">
              <span class="text-[9px] text-white/70 uppercase tracking-widest block font-bold">Сроки</span>
              <span class="text-xs sm:text-sm font-bold flex items-center justify-center sm:justify-end gap-1 mt-0.5 text-white">
                ⏱ ≈{{ kazakhstanTariff ? kazakhstanTariff.delivery_time : '5-10 раб. дней' }}
              </span>
            </div>
            <div class="h-8 w-px bg-white/30"></div>
            <div class="text-center">
              <span class="text-[9px] text-white/70 uppercase tracking-widest block font-bold">Тариф за 1 кг</span>
              <span class="text-xl sm:text-2xl font-black text-white">${{ kazakhstanTariff ? kazakhstanTariff.price_per_kg : 12 }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tech fixed tariffs -->
    <div class="mb-12">
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">📱 Фиксированные тарифы на технику</h2>
          <p class="text-gray-500 text-sm mt-1">Доставка электроники осуществляется по фиксированной ставке за единицу</p>
        </div>
      </div>
      
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div v-for="tech in techTariffs" :key="tech.name" 
          class="bg-white p-5 rounded-2xl border border-gray-150 text-center hover:border-primary-300 hover:shadow-sm transition-all flex flex-col justify-between">
          <div>
            <span class="text-3xl block mb-2">{{ tech.icon }}</span>
            <h3 class="font-bold text-gray-800 text-sm leading-tight mb-1">{{ tech.name }}</h3>
            <p class="text-[10px] text-gray-400 leading-tight" v-if="tech.sub">{{ tech.sub }}</p>
          </div>
          <div class="mt-4">
            <span class="text-xl font-extrabold text-primary">{{ tech.price }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Rules and Guidelines -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
      <!-- Rounding & Volume Cargo -->
      <div class="space-y-6">
        <div class="card p-6 border border-gray-150">
          <div class="flex gap-4">
            <span class="text-3xl">⚖️</span>
            <div>
              <h3 class="font-bold text-lg text-gray-900 mb-2">Правила расчёта веса</h3>
              <p class="text-sm text-gray-600 leading-relaxed mb-2">
                • Вес <strong>до 1 кг округляется до 1 кг</strong>: даже если посылка весит меньше 1 кг, она считается как 1 кг (например, 0.25 кг → 1 кг). Вес <strong>от 1 кг и выше</strong> считается по точному фактическому весу (например, 2.55 кг × $15 = $38.25).
              </p>
              <p class="text-sm text-gray-600 leading-relaxed">
                • Для оптовых партий от 100 кг и от 1000 кг действуют сниженные базовые тарифы.
              </p>
            </div>
          </div>
        </div>

        <div class="card p-6 border border-gray-150">
          <div class="flex gap-4">
            <span class="text-3xl">📦</span>
            <div>
              <h3 class="font-bold text-lg text-gray-900 mb-2">Объемный вес (Крупногабаритные товары)</h3>
              <p class="text-sm text-gray-600 leading-relaxed mb-3">
                Некоторые товары из-за своих размеров рассчитываются по объемному весу (если он превышает фактический). К ним относятся:
              </p>
              <div class="grid grid-cols-2 gap-2 text-xs text-gray-700">
                <div class="flex items-center gap-1.5">• Телевизоры</div>
                <div class="flex items-center gap-1.5">• Стиральные машины</div>
                <div class="flex items-center gap-1.5">• Пианино и муз. установки</div>
                <div class="flex items-center gap-1.5">• Большие тренажеры</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Payment & Important Notes -->
      <div class="space-y-6">
        <div class="card p-6 border border-gray-150">
          <div class="flex gap-4">
            <span class="text-3xl">💳</span>
            <div>
              <h3 class="font-bold text-lg text-gray-900 mb-3">Способы оплаты</h3>
              <ul class="space-y-2.5 text-sm text-gray-600">
                <li class="flex items-center gap-2">
                  <span class="text-primary font-bold">✔</span> Наличными при получении (в Душанбе)
                </li>
                <li class="flex items-center gap-2">
                  <span class="text-primary font-bold">✔</span> Банковский перевод (по согласованию)
                </li>
                <li class="flex items-center gap-2">
                  <span class="text-primary font-bold">✔</span> Оплата через Zelle / CashApp (только для клиентов из США)
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div class="card p-6 border border-gray-150 bg-gray-50 border-dashed">
          <div class="flex gap-4">
            <span class="text-3xl">📌</span>
            <div>
              <h3 class="font-bold text-lg text-gray-900 mb-2">Важно знать</h3>
              <p class="text-sm text-gray-600 leading-relaxed mb-3">
                Указанные тарифы включают доставку в города <strong>Душанбе</strong> и <strong>Худжанд</strong>. При необходимости отправки в другие регионы возможны дополнительные транспортные расходы.
              </p>
              <RouterLink to="/calculator" class="btn btn-primary w-full no-underline justify-center text-center">
                Перейти в калькулятор
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { tariffsAPI } from '@/api/index.js'

export default {
  name: 'PricingPage',
  data() {
    return {
      tariffsList: []
    }
  },
  computed: {
    directionsPricing() {
      if (this.tariffsList.length === 0) {
        // Local fallbacks if backend is empty/loading
        return [
          { country: 'США', flag: '🇺🇸', time: '4-9 раб. дней', price: '$16', note: 'Прямые рейсы из Нью-Йорка и Филадельфии еженедельно. Обычный груз до 100 кг. От 100 кг – $15, от 1000 кг – $11.' },
          { country: 'Германия', flag: '🇩🇪', time: '2-6 раб. дней', price: '$12', note: 'Сборные грузы со всей Европы через склад в Мюнхене.' },
          { country: 'Испания', flag: '🇪🇸', time: '7-14 раб. дней', price: '$12', note: 'Доставка посылок и товаров из Испании транзитом через Европу.' },
          { country: 'Италия', flag: '🇮🇹', time: '7-14 раб. дней', price: '$12', note: 'Прямые поставки брендовой одежды и обуви из Италии.' }
        ]
      }

      return this.tariffsList.map(t => {
        const flag = this.countryFlag(t.country)
        const basePrice = parseFloat(t.price_per_kg)
        const discount100 = Math.max(1, basePrice - 1)
        const discount1000 = Math.max(1, basePrice - 5)
        return {
          country: t.country,
          flag,
          time: t.delivery_time || '5-10 раб. дней',
          price: `$${basePrice}`,
          note: `Прямые авиарейсы еженедельно. Обычный груз до 100 кг. От 100 кг – $${discount100}, от 1000 кг – $${discount1000}. Минимальная стоимость – $${t.minimum_charge || 0}.`
        }
      })
    },

    techRates() {
      // Find USA tariff or first active tariff that has tech_rates
      const usa = this.tariffsList.find(t => t.country.toLowerCase().includes('usa') || t.country.toLowerCase().includes('сша'))
      const fallback = this.tariffsList[0]
      const selected = usa || fallback

      const defaults = {
        macbook: 100,
        laptop: 100,
        iphone: 100,
        watch: 30,
        ipad: 70,
        airpods: 20,
        meta_glasses: 20,
        airpods_max: 25,
        ebook: 15
      }

      if (selected && selected.tech_rates && typeof selected.tech_rates === 'object') {
        return { ...defaults, ...selected.tech_rates }
      }
      return defaults
    },

    techTariffs() {
      const tr = this.techRates
      return [
        { icon: '💻', name: 'MacBook', sub: 'меньше 3кг', price: `$${tr.macbook}` },
        { icon: '💻', name: 'Ноутбук', sub: 'меньше 3кг', price: `$${tr.laptop}` },
        { icon: '📱', name: 'iPhone', price: `$${tr.iphone}` },
        { icon: '⌚', name: 'Apple / Smart Watch', price: `$${tr.watch}` },
        { icon: '📟', name: 'iPad', price: `$${tr.ipad}` },
        { icon: '🎧', name: 'AirPods', price: `$${tr.airpods}` },
        { icon: '🕶️', name: 'Meta Очки', price: `$${tr.meta_glasses}` },
        { icon: '🎧', name: 'AirPods Max', price: `$${tr.airpods_max}` },
        { icon: '📖', name: 'E-book', price: `$${tr.ebook}` },
        { icon: '🎮', name: 'PlayStation 5 / Xbox', sub: 'по согласованию', price: 'по весу' }
      ]
    },

    activeBaseRate() {
      const usa = this.tariffsList.find(t => t.country.toLowerCase().includes('usa') || t.country.toLowerCase().includes('сша'))
      const fallback = this.tariffsList[0]
      const selected = usa || fallback
      return selected ? parseFloat(selected.price_per_kg) : 16
    },
    kazakhstanTariff() {
      return this.tariffsList.find(t => t.country.toLowerCase().includes('kazakhstan') || t.country.toLowerCase().includes('казахстан'))
    }
  },
  methods: {
    countryFlag(country) {
      const c = country.toLowerCase()
      if (c.includes('usa') || c.includes('сша')) return '🇺🇸'
      if (c.includes('germany') || c.includes('германи')) return '🇩🇪'
      if (c.includes('uk') || c.includes('англия') || c.includes('великобрита')) return '🇬🇧'
      if (c.includes('spain') || c.includes('испани')) return '🇪🇸'
      if (c.includes('italy') || c.includes('итали')) return '🇮🇹'
      if (c.includes('kazakhstan') || c.includes('казахстан')) return '🇰🇿'
      return '🌍'
    }
  },
  async mounted() {
    try {
      const r = await tariffsAPI.getPublic()
      this.tariffsList = r.data?.data || r.data || []
    } catch (e) {
      console.error('Failed to load tariffs:', e)
    }
  }
}
</script>

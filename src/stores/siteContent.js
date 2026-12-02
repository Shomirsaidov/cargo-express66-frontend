import { defineStore } from 'pinia'
import { settingsAPI } from '@/api/index.js'

/**
 * Single source of truth for editable site content.
 *
 * Everything an administrator can change (contact phones, warehouse addresses,
 * FAQ, About-page texts, footer) lives in the Supabase `settings` table and is
 * fetched once from the public endpoint. The defaults below mirror the seed in
 * `backend/scripts/migration_site_content.sql`, so the site still renders
 * correctly if a key is missing or the request fails.
 */

const DEFAULT_CONTACTS = {
  usa: {
    label: 'Связь в США',
    flag: '🇺🇸',
    phone: '+1 (518) 528-4810',
    phone_raw: '+15185284810',
    note: 'Звонки, сообщения, WhatsApp/Telegram'
  },
  tajikistan: {
    label: 'Связь в Таджикистане (Душанбе)',
    flag: '🇹🇯',
    phones: [
      { display: '+992 929 74 44 99', raw: '+992929744499' },
      { display: '+992 927 78 40 86', raw: '+992927784086' }
    ],
    note: 'Поддержка клиентов, выдача посылок'
  },
  email: 'info@cargo66.com',
  working_hours: 'Пн–Сб, 09:00–19:00'
}

const DEFAULT_LOCATIONS = [
  {
    icon: '🗽',
    name: 'New York Office',
    address: '1729 73rd Street, Brooklyn, NY 11204',
    phone: '+1 (646) 740-7752',
    phone_raw: '+16467407752',
    desc: 'Склад приёма посылок в Бруклине.',
    badge: '',
    highlight: false,
    is_active: true,
    sort_order: 1
  },
  {
    icon: '🏛️',
    name: 'Washington, D.C. & Virginia',
    address: '9411 Lee Hwy Apt G9, Fairfax, VA 22031',
    phone: '+1 (518) 528-4810',
    phone_raw: '+15185284810',
    desc: 'Склад обслуживания клиентов в регионе Вирджиния / Вашингтон.',
    badge: '',
    highlight: false,
    is_active: true,
    sort_order: 2
  },
  {
    icon: '🔔',
    name: 'Philadelphia collection point',
    address: '1811 Rhawn St, Philadelphia, PA 19111',
    phone: '+1 (267) 746-8442',
    phone_raw: '+12677468442',
    desc: 'Пункт приема посылок в Пенсильвании. Весь собранный груз отправляется в Делавэр раз в неделю по четвергам.',
    badge: 'Новый пункт',
    highlight: false,
    is_active: true,
    sort_order: 3
  },
  {
    icon: '🛡️',
    name: 'Delaware Main Warehouse',
    address: '1680 Porter Rd, Suite A-3, Bear, DE 19701',
    phone: '+1 (518) 528-4810',
    phone_raw: '+15185284810',
    desc: 'Безналоговый склад в штате Делавэр. Указывайте именно этот адрес при заказе из любых интернет-магазинов США.',
    badge: 'Обязательный для онлайн-покупок',
    highlight: true,
    is_active: true,
    sort_order: 4
  }
]

const DEFAULT_FAQ = [
  {
    q: 'Как узнать адрес склада в США?',
    a: 'Адреса наших складов приема в США указаны в разделе «Контакты». Для интернет-покупок используйте безналоговый склад в штате Делавэр: 1680 Porter Rd, Suite A-3, Bear, DE 19701, указав свой ID клиента.'
  },
  {
    q: 'Сколько стоит доставка?',
    a: 'Стоимость доставки обычного груза по весу составляет: до 100 кг – $16/кг, от 100 кг – $15/кг, от 1000 кг – $11/кг. Для техники действуют фиксированные тарифы (например, MacBook/ноутбуки/iPhone – $100, iPad – $70, AirPods – $20, часы – $30).'
  },
  {
    q: 'Как долго идёт посылка?',
    a: 'Доставка из США занимает 6-10 рабочих дней, из Германии — 7-14 рабочих дней. Сроки зависят от расписания авиарейсов и скорости таможенного оформления.'
  },
  {
    q: 'Как рассчитывается вес и округление?',
    a: 'Стоимость считается не по точному весу: вес всегда округляется в большую сторону до целого килограмма. Даже если посылка весит меньше 1 кг, она считается как 1 кг (например, 0.4 кг → 1 кг, 1.2 кг → 2 кг, 2.8 кг → 3 кг).'
  },
  {
    q: 'Как отследить посылку?',
    a: 'Вы можете ввести трек-номер на странице отслеживания или отслеживать все свои посылки в личном кабинете после регистрации.'
  },
  {
    q: 'Что нельзя отправлять?',
    a: 'Запрещены оружие, боеприпасы, лекарства без рецепта, опасные жидкости, литиевые аккумуляторы отдельно от приборов, алкоголь и табачные изделия. Полный список смотрите на странице Условий.'
  },
  {
    q: 'Есть ли страхование?',
    a: 'Да, вы можете застраховать вашу посылку. Стоимость страховки составляет 2% от объявленной ценности товара. Это гарантирует возмещение в случае утери груза.'
  }
]

const DEFAULT_ABOUT = {
  hero_title: 'О компании Cargo Express 66',
  hero_subtitle: 'Надёжный партнёр для международной доставки с 2024 года',
  mission_title: 'Наша миссия',
  mission_text: 'Сделать международные покупки доступными для каждого жителя Таджикистана. Мы упрощаем процесс доставки из США и Германии, обеспечивая надёжность, прозрачность и доступные цены.',
  home_mission_text: 'Сделать международные покупки доступными и простыми для каждого жителя Таджикистана. Мы берем на себя все заботы по логистике, оформлению документов и надежной транспортировке ваших посылок из США и Европы. Вы просто покупаете — мы бережно доставляем.',
  directions_title: 'Наши направления',
  directions: [
    { flag: '🇺🇸', title: 'США → Таджикистан', time: '6-10 рабочих дней' },
    { flag: '🇩🇪', title: 'Германия → Таджикистан', time: '7-14 рабочих дней' }
  ],
  stats_title: 'Наши показатели',
  stats: [
    { value: '10K+', label: 'Клиентов' },
    { value: '50K+', label: 'Посылок' },
    { value: '99.5%', label: 'Надёжность' },
    { value: '2 года', label: 'Опыта' }
  ],
  advantages_title: 'Наши преимущества',
  advantages: ['Фото посылки на складе', 'Страхование грузов', 'Личный кабинет 24/7', 'Оплата при получении'],
  reliability_title: 'Надежность и гарантии',
  reliability_text: 'Мы гарантируем 100% сохранность ваших посылок. Каждое отправление отслеживается на всех этапах пути: от прибытия на наш склад в США или Европе до момента выдачи в Таджикистане. Все грузы застрахованы, а наша служба поддержки всегда готова ответить на любые вопросы.',
  warehouses_title: 'Наши склады приема',
  warehouses: ['Нью-Йорк, США', 'Делавэр, США', 'Мюнхен, Германия', 'Мадрид, Испания']
}

const DEFAULT_FOOTER = {
  description: 'Международная доставка посылок из США, Германии, Испании и Италии в Таджикистан. Быстро, надёжно и по выгодным ценам.',
  copyright: '© 2024 Cargo Express 66. All rights reserved.',
  tagline: 'Tajikistan · USA · Germany'
}

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

/** Recursively fill gaps in `incoming` from `defaults`. Arrays are replaced when non-empty. */
const mergeDefaults = (defaults, incoming) => {
  if (!isPlainObject(incoming)) return defaults
  const out = { ...defaults }
  for (const [key, value] of Object.entries(incoming)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      if (value.length > 0) out[key] = value
    } else if (isPlainObject(value)) {
      out[key] = mergeDefaults(isPlainObject(defaults[key]) ? defaults[key] : {}, value)
    } else {
      out[key] = value
    }
  }
  return out
}

const asArray = (value, fallback) => (Array.isArray(value) && value.length > 0 ? value : fallback)

export const useSiteContentStore = defineStore('siteContent', {
  state: () => ({
    loaded: false,
    loading: false,
    error: null,
    settings: {}
  }),

  getters: {
    companyName: (state) => state.settings.company_name || 'Cargo Express 66',

    contacts: (state) => mergeDefaults(DEFAULT_CONTACTS, state.settings.site_contacts),

    locations: (state) => asArray(state.settings.site_locations, DEFAULT_LOCATIONS)
      .filter((loc) => loc && loc.is_active !== false)
      .slice()
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),

    faq: (state) => asArray(state.settings.site_faq, DEFAULT_FAQ),

    about: (state) => mergeDefaults(DEFAULT_ABOUT, state.settings.site_about),

    footer: (state) => mergeDefaults(DEFAULT_FOOTER, state.settings.site_footer)
  },

  actions: {
    async load(force = false) {
      if (this.loading) return
      if (this.loaded && !force) return

      this.loading = true
      this.error = null
      try {
        const response = await settingsAPI.getPublic()
        this.settings = response.data?.data || {}
        this.loaded = true
      } catch (err) {
        // Non-fatal: public pages fall back to the built-in defaults above.
        this.error = err?.message || 'Failed to load site content'
        console.warn('[siteContent] falling back to defaults:', this.error)
      } finally {
        this.loading = false
      }
    },

    /** Drop cached content and fetch again (used after the admin saves). */
    async refresh() {
      this.loaded = false
      await this.load(true)
    }
  }
})

export {
  DEFAULT_CONTACTS,
  DEFAULT_LOCATIONS,
  DEFAULT_FAQ,
  DEFAULT_ABOUT,
  DEFAULT_FOOTER,
  mergeDefaults,
  asArray
}

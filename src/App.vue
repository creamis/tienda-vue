<script setup lang="ts">
import { ref } from 'vue'

const isCustomer = ref(null) // true (ya es de Orange) o false (nuevo)
const clientType = ref(null) // 'particular' o 'empresa'
const surveyCompleted = ref(false)
const sondeo = ref({
  servicios: '',
  compania: '',
  personas: '',
  contenidos: '',
  gasto: '',
  dolor: '',
  dispositivo: '',
  movilActual: ''
})
const serviceType = ref(null) // 'Fibra + Móvil + TV', etc.

// New state for offer selection and modal
const selectedMainPackage = ref(null) // Stores the selected main package details
const additionalLines = ref([
  { id: 1, name: 'Línea 60GB', description: 'Minutos ilimitados y 60GB de datos', price: 10, quantity: 0 },
  { id: 2, name: 'Línea Ilimitada', description: 'Minutos y datos ilimitados', price: 16, quantity: 0 }
])
const showSummaryModal = ref(false)
const showObjectionHandling = ref(false) // New state for the objection handling step
const showCrossSellingStep = ref(false) // New state for the cross-selling step
const showFarewellStep = ref(false) // New state for the final farewell step
const showClosingStep = ref(false) // New state for the final closing step

import { computed } from 'vue'

// Computed properties for price calculations
const totalAdditionalLinesPrice = computed(() => {
  return additionalLines.value.reduce((sum, line) => sum + (line.price * line.quantity), 0)
})

// Computed factor based on current company selection
const discountFactor = computed(() => {
  return sondeo.value.compania === 'otros' ? 0.5 : 0.7
})

// Function to apply discount based on company
const applyXcross = (price) => {
  const discounted = price * discountFactor.value
  return discounted.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// New functions for package and additional line selection
const selectMainPackageOption = (packageDetails) => {
  selectedMainPackage.value = packageDetails
}

const updateAdditionalLineQuantity = (lineId, quantity) => {
  const line = additionalLines.value.find(l => l.id === lineId)
  if (line) {
    line.quantity = Math.max(0, parseInt(quantity) || 0) // Ensure quantity is non-negative integer
  }
}

const totalBasePrice = computed(() => {
  if (!selectedMainPackage.value) return '0,00'
  const basePrice = selectedMainPackage.value.basePrice + totalAdditionalLinesPrice.value
  return basePrice.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
})

const totalDiscountedPrice = computed(() => {
  if (!selectedMainPackage.value) return '0,00'

  // Apply dynamic discount (30% or 50%) ONLY to the main package price
  const mainPackageDiscounted = selectedMainPackage.value.basePrice * discountFactor.value;
  // Add the undiscounted additional lines price
  const finalDiscountedTotal = mainPackageDiscounted + totalAdditionalLinesPrice.value;

  return finalDiscountedTotal.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
})

const totalSavings = computed(() => {
  if (!selectedMainPackage.value) return '0,00'
  // Savings is only applied to the main package according to the logic
  const savings = selectedMainPackage.value.basePrice * (1 - discountFactor.value)
  return savings.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
})

const openSummaryModal = () => {
  showSummaryModal.value = true
}

// Renamed and modified to proceed to objection handling
const confirmOfferAndProceed = () => {
  showSummaryModal.value = false
  showObjectionHandling.value = true
}

const proceedToClosing = () => {
  showObjectionHandling.value = false
  showClosingStep.value = true
}

const proceedToCrossSelling = () => {
  showClosingStep.value = false
  showCrossSellingStep.value = true
}

const proceedToFarewell = () => {
  showCrossSellingStep.value = false
  showFarewellStep.value = true
}

// Original reset function, now called when finalizing sale
const reset = () => {
  isCustomer.value = null
  clientType.value = null
  surveyCompleted.value = false
  serviceType.value = null
  selectedMainPackage.value = null // Reset package selection
  additionalLines.value.forEach(line => line.quantity = 0) // Reset additional lines
  showSummaryModal.value = false // Ensure modal is closed
  showObjectionHandling.value = false // Reset objection handling step
  showCrossSellingStep.value = false // Reset cross-selling step
  showFarewellStep.value = false // Reset farewell step
  showClosingStep.value = false // Reset closing step
  sondeo.value = { // Reset sondeo data
    servicios: '',
    compania: '',
    personas: '',
    contenidos: '',
    gasto: '',
    dolor: '',
    dispositivo: '',
    movilActual: ''
  }
}

const selectCustomerStatus = (status) => {
  isCustomer.value = status
}

const selectClientType = (type) => {
  clientType.value = type
}

const selectService = (service) => {
  serviceType.value = service
}

const completeSurvey = () => {
  surveyCompleted.value = true
}
</script>




<template>
  <div class="min-h-screen">
    <header class="bg-black p-5 text-white shadow-lg">
      <div class="container mx-auto flex justify-between items-center">
        <div class="flex items-center gap-4">
          <div class="h-10 w-10 bg-orange-main flex-shrink-0"></div>
          <h1 class="text-2xl font-bold m-0 tracking-tighter uppercase">Orange <span class="font-light"></span></h1>
        </div>
        <span class="text-[10px] bg-orange-main px-2 py-1 font-bold uppercase">Uso Interno</span>
      </div>
    </header>
    
    <main class="container mx-auto p-6 max-w-5xl">
      <!-- Paso 0: ¿Ya es cliente? -->
      <template v-if="!showObjectionHandling && !showClosingStep && !showCrossSellingStep && !showFarewellStep">
      <div v-if="isCustomer === null" class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="md:col-span-2 bg-orange-50 border-l-4 border-orange-main p-8 mb-4">
          <h2 class="text-xl font-black text-black uppercase tracking-tight mb-4 flex items-center gap-2">
            <span>🧡</span> Protocolo de Bienvenida
          </h2>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm text-gray-700">
            <li class="flex gap-3">
              <span class="font-bold text-orange-main">1.</span> Acoge de pie y acércate al cliente.
            </li>
            <li class="flex gap-3">
              <span class="font-bold text-orange-main">2.</span> Sonrisa y saludo audible: el cliente debe notar nuestra atención.
            </li>
            <li class="flex gap-3">
              <span class="font-bold text-orange-main">3.</span> Indica siempre tu nombre y pregunta el suyo.
            </li>
            <li class="flex gap-3">
              <span class="font-bold text-orange-main">4.</span> Gestiona el orden en caso de que haya cola de espera.
            </li>
          </ul>
        </div>

        <button 
          @click="selectCustomerStatus(false)"
          class="group bg-white p-12 rounded-none shadow-sm border-b-4 border-transparent hover:border-orange-main transition-all duration-200 text-center"
        >
          <div class="flex justify-center mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-gray-300 group-hover:text-orange-main transition-colors"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>
          </div>
          <h3 class="text-2xl font-bold text-gray-800 uppercase tracking-tight">Soy nuevo</h3>
          <p class="text-gray-500 mt-2 italic">Quiero ver ofertas para nuevas altas</p>
        </button>

        <button 
          @click="selectCustomerStatus(true)"
          class="group bg-white p-12 rounded-none shadow-sm border-b-4 border-transparent hover:border-orange-main transition-all duration-200 text-center"
        >
          <div class="flex justify-center mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-gray-300 group-hover:text-orange-main transition-colors"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>
          </div>
          <h3 class="text-2xl font-bold text-gray-800 uppercase tracking-tight">Ya soy cliente</h3>
          <p class="text-gray-500 mt-2 italic">Quiero gestionar mis servicios o renovar</p>
        </button>
      </div>

      <!-- Paso 1: Tipo de Cliente -->
      <div v-if="isCustomer !== null && !clientType" class="text-center my-12 animate-fade-in">
        <h2 class="text-3xl font-black text-gray-900 mb-2 italic uppercase">Identificación</h2>
        <p class="text-gray-500 uppercase tracking-widest text-sm font-bold">
          Estado: <span class="text-orange-main">{{ isCustomer ? 'Cliente Orange' : 'Nuevo Cliente' }}</span>
        </p>
      </div>

      <div v-if="isCustomer !== null && !clientType" class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <!-- Opción Particular -->
        <button 
          @click="selectClientType('particular')"
          class="group bg-white p-12 rounded-none shadow-sm border-b-4 border-transparent hover:border-orange-main transition-all duration-200 text-center"
        >
          <div class="flex justify-center mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-gray-300 group-hover:text-orange-main transition-colors"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </div>
          <h3 class="text-2xl font-bold text-gray-800">Particular</h3>
          <p class="text-gray-500 mt-2 italic">Residencial, individual y familias</p>
        </button>

        <!-- Opción Empresa -->
        <button 
          @click="selectClientType('empresa')"
          class="group bg-white p-12 rounded-none shadow-sm border-b-4 border-transparent hover:border-orange-main transition-all duration-200 text-center"
        >
          <div class="flex justify-center mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-gray-300 group-hover:text-orange-main transition-colors"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M8 10h.01"/><path d="M16 10h.01"/><path d="M8 14h.01"/><path d="M16 14h.01"/></svg>
          </div>
          <h3 class="text-2xl font-bold text-gray-800">Empresa</h3>
          <p class="text-gray-500 mt-2 italic">Autónomos, Medianas y Grandes Empresas</p>
        </button>

        <div class="md:col-span-2 mt-4 text-center">
          <button @click="isCustomer = null" class="text-gray-400 hover:text-black uppercase text-xs font-bold tracking-widest transition-colors">
            ← Volver al inicio
          </button>
        </div>
      </div>

      <!-- Paso 1.5: Sondeo (Nuevo + Particular) -->
      <div v-if="isCustomer === false && clientType === 'particular' && !surveyCompleted" class="animate-fade-in">
        <div class="text-center my-12">
          <h2 class="text-3xl font-bold text-slate-800 mb-2 tracking-tight">Sondeo de Necesidades</h2>
          <p class="text-gray-500 uppercase tracking-widest text-sm font-bold">Cualificación del cliente particular</p>
        </div>

        <div class="bg-white p-10 rounded-3xl shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 border border-slate-100">
          <div class="flex flex-col gap-3">
            <label class="text-xs font-bold uppercase text-slate-400 tracking-widest">1. ¿Qué servicios tienes actualmente?</label>
            <input v-model="sondeo.servicios" type="text" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-main outline-none transition-all" placeholder="Ej: Fibra + 2 líneas">
          </div>
          <div class="flex flex-col gap-3">
            <label class="text-xs font-bold uppercase text-slate-400 tracking-widest">2. Compañía actual</label>
            <select v-model="sondeo.compania" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-main outline-none transition-all appearance-none">
              <option value="" disabled selected>Selecciona una opción</option>
              <option value="movistar-masmovil">Movistar - Grupo +O</option>
              <option value="otros">Otros</option>
            </select>
          </div>
          <div class="flex flex-col gap-3">
            <label class="text-xs font-bold uppercase text-slate-400 tracking-widest">3. ¿Cuántos sois en casa / negocio?</label>
            <input v-model="sondeo.personas" type="text" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-main outline-none transition-all" placeholder="Nº de personas/líneas">
          </div>
          <div class="flex flex-col gap-3">
            <label class="text-xs font-bold uppercase text-slate-400 tracking-widest">4. Plataformas / Fútbol / Deportes</label>
            <input v-model="sondeo.contenidos" type="text" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-main outline-none transition-all" placeholder="Netflix, Disney, LALIGA...">
          </div>
          <div class="flex flex-col gap-3">
            <label class="text-xs font-bold uppercase text-slate-400 tracking-widest">5. ¿Cuánto pagas actualmente?</label>
            <input v-model="sondeo.gasto" type="text" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-main outline-none transition-all" placeholder="Gasto mensual estimado">
          </div>
          <div class="flex flex-col gap-3">
            <label class="text-xs font-bold uppercase text-slate-400 tracking-widest">6. ¿Con qué no estás contento?</label>
            <input v-model="sondeo.dolor" type="text" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-main outline-none transition-all" placeholder="Motivos de insatisfacción">
          </div>
          <div class="flex flex-col gap-3">
            <label class="text-xs font-bold uppercase text-slate-400 tracking-widest">7. ¿Qué dispositivo quieres?</label>
            <input v-model="sondeo.dispositivo" type="text" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-main outline-none transition-all" placeholder="Smartphone, tablet, etc.">
          </div>
          <div class="flex flex-col gap-3">
            <label class="text-xs font-bold uppercase text-slate-400 tracking-widest">8. ¿Qué harás con tu móvil actual?</label>
            <input v-model="sondeo.movilActual" type="text" class="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-main outline-none transition-all" placeholder="Venta, segunda mano, renove...">
          </div>

          <div class="md:col-span-2 mt-8 flex flex-col md:flex-row gap-4 items-center justify-between border-t pt-8">
            <button @click="clientType = null" class="text-gray-400 hover:text-black uppercase text-xs font-bold tracking-widest transition-colors">
              ← Volver a identificación
            </button>
            <button 
              @click="completeSurvey"
              class="bg-orange-main text-white px-12 py-4 rounded-2xl font-bold shadow-lg shadow-orange-900/10 hover:bg-black transition-all transform hover:scale-105 uppercase text-xs tracking-[0.2em] w-full md:w-auto"
            >
              Finalizar Sondeo
            </button>
          </div>
        </div>
      </div>

      <!-- Paso 2: Selección de Servicios -->
      <div 
        v-if="clientType && !serviceType && (isCustomer || clientType === 'empresa' || surveyCompleted)" 
        class="animate-fade-in"
      >
        <div class="text-center my-12">
          <h2 class="text-3xl font-bold text-slate-800 mb-2 tracking-tight">
            {{ isCustomer ? 'Tus Servicios' : 'Nuestras Ofertas' }}
          </h2>
          <p class="text-gray-500 uppercase tracking-widest text-sm font-bold">
            Perfil: <span class="text-orange-main">{{ clientType }}</span>
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            @click="selectService('Fibra + Móvil + Televisión')"
            class="group bg-white p-6 border-b-4 border-transparent hover:border-orange-main shadow-sm flex items-center gap-4 transition-all text-left"
          >
            <div class="flex gap-1 text-gray-400 group-hover:text-orange-main transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="15" x="2" y="3" rx="2"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>
            </div>
            <span class="text-xl font-bold">Fibra + Móvil + Televisión</span>
          </button>

          <button 
            @click="selectService('Fibra + Móvil')"
            class="group bg-white p-6 border-b-4 border-transparent hover:border-orange-main shadow-sm flex items-center gap-4 transition-all text-left"
          >
            <div class="flex gap-1 text-gray-400 group-hover:text-orange-main transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
            </div>
            <span class="text-xl font-bold">Fibra + Móvil</span>
          </button>

          <button 
            @click="selectService('Solo Móvil')"
            class="group bg-white p-6 border-b-4 border-transparent hover:border-orange-main shadow-sm flex items-center gap-4 transition-all text-left"
          >
            <div class="text-gray-400 group-hover:text-orange-main transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
            </div>
            <span class="text-xl font-bold">Solo Móvil</span>
          </button>

          <button 
            @click="selectService('Solo Fibra')"
            class="group bg-white p-6 border-b-4 border-transparent hover:border-orange-main shadow-sm flex items-center gap-4 transition-all text-left"
          >
            <div class="text-gray-400 group-hover:text-orange-main transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>
            </div>
            <span class="text-xl font-bold">Solo Fibra</span>
          </button>

          <!-- Solo mostramos Renove si ya es cliente de Orange -->
          <button 
            v-if="isCustomer"
            @click="selectService('Oferta Renove')"
            class="group bg-white p-6 border-b-4 border-transparent hover:border-orange-main shadow-sm flex items-center gap-4 transition-all text-left md:col-span-2"
          >
            <div class="text-gray-400 group-hover:text-orange-main transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="m15 10-3-3-3 3"/><path d="m9 14 3 3 3-3"/></svg>
            </div>
            <span class="text-xl font-bold">Oferta Renove</span>
          </button>
        </div>

        <div class="mt-8 text-center">
          <button @click="clientType = null" class="text-gray-400 hover:text-black uppercase text-xs font-bold tracking-widest transition-colors">
            ← Volver a identificación
          </button>
        </div>
      </div>

      <!-- Paso 3: Catálogo de Ofertas (Particular - Fibra+Móvil+TV) -->
      <div v-if="clientType === 'particular' && serviceType === 'Fibra + Móvil + Televisión'" class="mt-12 animate-fade-in">
        <div class="text-center mb-10">
          <h2 class="text-3xl font-bold text-slate-800 mb-2 tracking-tight">Catálogo Fútbol + Series</h2>
          <p class="text-gray-500 uppercase tracking-widest text-sm font-bold">Ofertas con <span class="text-orange-main">{{ sondeo.compania === 'otros' ? '50%' : '30%' }} xcross</span> aplicado</p>
        </div>
        <p v-if="sondeo.compania === 'otros'" class="text-center text-green-600 font-bold mb-6 uppercase text-xs tracking-widest bg-green-50 py-2 rounded-full border border-green-100 max-w-xs mx-auto">¡Descuento Especial 50%!</p>
        <div class="flex flex-col gap-6 mb-12">
          <!-- Paquete 1: 1 Línea -->
          <div class="bg-white rounded-3xl border border-slate-100 p-0 shadow-sm flex flex-col md:flex-row hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 group overflow-hidden">
            <div class="p-8 md:w-1/4 flex flex-col justify-center bg-slate-50/50">
              <div class="mb-4">
                <span class="bg-white text-slate-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-slate-100 shadow-sm">1 Línea Móvil</span>
              </div>
              <h3 class="text-2xl font-bold text-slate-800 tracking-tight">Fibra 600 Mbps</h3>
              <p class="text-[10px] text-slate-400 uppercase font-bold mt-1 tracking-tight">+10€/mes por Fibra 1Gbps</p>
            </div>
            
            <div class="p-8 md:w-5/12 flex flex-col justify-center">
              <ul class="text-[11px] space-y-3 text-slate-600 font-medium">
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-main"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
                  <span>Móvil llamadas y datos ilimitados</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400"><rect width="20" height="15" x="2" y="3" rx="2"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>
                  <span>TV 90+ canales + Skyshowtime</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-main"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                  <span class="font-bold text-slate-800">Todo el Fútbol + DAZN</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
                  <span>Netflix, Prime, Disney o Max</span>
                </li>
              </ul>
            </div>

            <div class="p-8 md:w-1/3 flex flex-col justify-center">
              <div class="space-y-4">
                <button
                  @click="selectMainPackageOption({ type: 'Fútbol + Series', name: 'Fibra 600 Mbps + 1 Línea Móvil', platforms: '1 Plataforma', basePrice: 107, hasFootball: true })"
                  :class="{'border-orange-500 ring-2 ring-orange-100 bg-orange-50/20': selectedMainPackage && selectedMainPackage.basePrice === 107 && selectedMainPackage.platforms === '1 Plataforma'}"
                  class="flex justify-between items-center p-4 rounded-2xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/10 transition-all duration-200 w-full text-left"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400 tracking-wider">1 Plataforma</span>
                  <div class="text-right">
                    <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">107 €</p>
                    <p class="text-2xl font-bold text-slate-800 tracking-tighter">{{ applyXcross(107) }}€</p>
                  </div>
                </button>
                <button
                  @click="selectMainPackageOption({ type: 'Fútbol + Series', name: 'Fibra 600 Mbps + 1 Línea Móvil', platforms: '2 Plataformas', basePrice: 112, hasFootball: true })"
                  :class="{'border-orange-500 ring-2 ring-orange-100 bg-orange-50/20': selectedMainPackage && selectedMainPackage.basePrice === 112 && selectedMainPackage.platforms === '2 Plataformas'}"
                  class="flex justify-between items-center p-4 rounded-2xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/10 transition-all duration-200 w-full text-left"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400 tracking-wider">2 Plataformas</span>
                  <div class="text-right">
                    <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">112 €</p>
                    <p class="text-2xl font-bold text-slate-800 tracking-tighter">{{ applyXcross(112) }}€</p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Paquete 2: 2 Líneas -->
          <div class="bg-white rounded-3xl border border-slate-100 p-0 shadow-sm flex flex-col md:flex-row hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 group overflow-hidden">
            <div class="p-8 md:w-1/4 flex flex-col justify-center bg-slate-50/50">
              <div class="mb-4">
                <span class="bg-white text-slate-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-slate-100 shadow-sm">2 Líneas Móviles</span>
              </div>
              <h3 class="text-2xl font-bold text-slate-800 tracking-tight">Fibra 1 Gbps</h3>
            </div>
            
            <div class="p-8 md:w-5/12 flex flex-col justify-center">
              <ul class="text-[11px] space-y-3 text-slate-600 font-medium">
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-main"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
                  <span>2 Móviles ilimitados</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400"><rect width="20" height="15" x="2" y="3" rx="2"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>
                  <span>TV 90+ canales + Skyshowtime</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-main"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                  <span class="font-bold text-slate-800">Todo el Fútbol + DAZN</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
                  <span>Plataformas elegibles</span>
                </li>
              </ul>
            </div>

            <div class="p-8 md:w-1/3 flex flex-col justify-center">
              <div class="space-y-2">
                <button
                  @click="selectMainPackageOption({ type: 'Fútbol + Series', name: 'Fibra 1 Gbps + 2 Líneas Móviles', platforms: '1 Plataforma', basePrice: 127, hasFootball: true })"
                  :class="{'border-orange-500 ring-2 ring-orange-100 bg-orange-50/20': selectedMainPackage && selectedMainPackage.basePrice === 127 && selectedMainPackage.platforms === '1 Plataforma'}"
                  class="flex justify-between items-center p-3 rounded-2xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/10 transition-all duration-200 w-full"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400">1 Plat.</span>
                  <div class="text-right">
                    <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">127 €</p>
                    <p class="text-lg font-bold text-slate-800 tracking-tighter">{{ applyXcross(127) }}€</p>
                  </div>
                </button>
                <button
                  @click="selectMainPackageOption({ type: 'Fútbol + Series', name: 'Fibra 1 Gbps + 2 Líneas Móviles', platforms: '2 Plataformas', basePrice: 132, hasFootball: true })"
                  :class="{'border-orange-500 ring-2 ring-orange-100 bg-orange-50/20': selectedMainPackage && selectedMainPackage.basePrice === 132 && selectedMainPackage.platforms === '2 Plataformas'}"
                  class="flex justify-between items-center p-3 rounded-2xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/10 transition-all duration-200 w-full"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400">2 Plat.</span>
                  <div class="text-right">
                    <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">132 €</p>
                    <p class="text-lg font-bold text-slate-800 tracking-tighter">{{ applyXcross(132) }}€</p>
                  </div>
                </button>
                <button
                  @click="selectMainPackageOption({ type: 'Fútbol + Series', name: 'Fibra 1 Gbps + 2 Líneas Móviles', platforms: '3 Plataformas + DAZN', basePrice: 143, hasFootball: true })"
                  :class="{'border-orange-500 ring-2 ring-orange-100 bg-orange-50/20': selectedMainPackage && selectedMainPackage.basePrice === 143 && selectedMainPackage.platforms === '3 Plataformas + DAZN'}"
                  class="flex justify-between items-center p-3 rounded-2xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/10 transition-all duration-200 w-full"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400 leading-none">3 Plat +<br>DAZN</span>
                  <div class="text-right">
                    <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">143 €</p>
                    <p class="text-lg font-bold text-slate-800 tracking-tighter">{{ applyXcross(143) }}€</p>
                  </div>
                </button>
                <button
                  @click="selectMainPackageOption({ type: 'Fútbol + Series', name: 'Fibra 1 Gbps + 2 Líneas Móviles', platforms: '4 Plataformas + DAZN', basePrice: 158, hasFootball: true })"
                  :class="{'border-orange-500 ring-2 ring-orange-100 bg-orange-50/20': selectedMainPackage && selectedMainPackage.basePrice === 158 && selectedMainPackage.platforms === '4 Plataformas + DAZN'}"
                  class="flex justify-between items-center p-3 rounded-2xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/10 transition-all duration-200 w-full"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400 leading-none">4 Plat +<br>DAZN</span>
                  <div class="text-right">
                    <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">158 €</p>
                    <p class="text-lg font-bold text-slate-800 tracking-tighter">{{ applyXcross(158) }}€</p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Paquete 3: 4 Líneas -->
          <div class="bg-white rounded-3xl border border-slate-100 p-0 shadow-sm flex flex-col md:flex-row hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 group overflow-hidden">
            <div class="p-8 md:w-1/4 flex flex-col justify-center bg-slate-50/50">
              <div class="mb-4">
                <span class="bg-white text-slate-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-slate-100 shadow-sm">4 Líneas Móviles</span>
              </div>
              <h3 class="text-2xl font-bold text-slate-800 tracking-tight">Fibra 1 Gbps</h3>
            </div>
            
            <div class="p-8 md:w-5/12 flex flex-col justify-center">
              <ul class="text-[11px] space-y-3 text-slate-600 font-medium">
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-main"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
                  <span>4 Móviles ilimitados</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-main"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                  <span class="font-bold text-slate-800">Infinity HomeBox</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400"><rect width="20" height="15" x="2" y="3" rx="2"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>
                  <span>TV 90+ canales + Skyshowtime</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-orange-main"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                  <span class="font-bold text-slate-800">Todo el Fútbol + DAZN</span>
                </li>
              </ul>
            </div>

            <div class="p-8 md:w-1/3 flex flex-col justify-center">
              <div class="space-y-4">
                <button
                  @click="selectMainPackageOption({ type: 'Fútbol + Series', name: 'Fibra 1 Gbps + 4 Líneas Móviles', platforms: '3 Plataformas', basePrice: 163, hasFootball: true, hasHomeBox: true })"
                  :class="{'border-orange-500 ring-2 ring-orange-100 bg-orange-50/20': selectedMainPackage && selectedMainPackage.basePrice === 163 && selectedMainPackage.platforms === '3 Plataformas'}"
                  class="flex justify-between items-center p-4 rounded-2xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/10 transition-all duration-200 w-full"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400 tracking-wider">3 Plataformas</span>
                  <div class="text-right">
                    <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">163 €</p>
                    <p class="text-2xl font-bold text-slate-800 tracking-tighter">{{ applyXcross(163) }}€</p>
                  </div>
                </button>
                <button
                  @click="selectMainPackageOption({ type: 'Fútbol + Series', name: 'Fibra 1 Gbps + 4 Líneas Móviles', platforms: '4 Plataformas', basePrice: 178, hasFootball: true, hasHomeBox: true })"
                  :class="{'border-orange-500 ring-2 ring-orange-100 bg-orange-50/20': selectedMainPackage && selectedMainPackage.basePrice === 178 && selectedMainPackage.platforms === '4 Plataformas'}"
                  class="flex justify-between items-center p-4 rounded-2xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/10 transition-all duration-200 w-full"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400 tracking-wider">4 Plataformas</span>
                  <div class="text-right">
                    <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">178 €</p>
                    <p class="text-2xl font-bold text-slate-800 tracking-tighter">{{ applyXcross(178) }}€</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="selectedMainPackage" class="text-center mt-10">
          <p class="text-sm text-gray-600">Paquete principal seleccionado: <span class="font-bold text-orange-main">{{ selectedMainPackage.name }} ({{ selectedMainPackage.platforms }})</span></p>
        </div>


        <!-- SECCIÓN CINE + SERIES -->
        <div class="text-center mt-20 mb-10 border-t border-slate-200 pt-20">
          <h2 class="text-3xl font-bold text-slate-800 mb-2 tracking-tight">Catálogo Cine + Series</h2>
          <p class="text-gray-500 uppercase tracking-widest text-sm font-bold">Ofertas con <span class="text-orange-main">{{ sondeo.compania === 'otros' ? '50%' : '30%' }} xcross</span> aplicado</p>
        </div>
        <p v-if="sondeo.compania === 'otros'" class="text-center text-green-600 font-bold mb-6 uppercase text-xs tracking-widest bg-green-50 py-2 rounded-full border border-green-100 max-w-xs mx-auto">¡Descuento Especial 50%!</p>

        <div class="flex flex-col gap-6 mb-12">
          <!-- Paquete 1 Cine + Series: 1 Línea -->
          <div class="bg-white rounded-3xl border border-slate-100 p-0 shadow-sm flex flex-col md:flex-row hover:shadow-xl transition-all duration-300 group overflow-hidden">
            <div class="p-8 md:w-1/4 flex flex-col justify-center bg-blue-50/20">
              <div class="mb-4">
                <span class="bg-white text-blue-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-blue-100 shadow-sm">1 Línea Móvil</span>
              </div>
              <h3 class="text-2xl font-bold text-slate-800 tracking-tight">Fibra 600 Mbps</h3>
            </div>
            
            <div class="p-8 md:w-5/12 flex flex-col justify-center">
              <ul class="text-[11px] space-y-3 text-slate-600 font-medium">
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
                  <span>Móvil llamadas y datos ilimitados</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400"><rect width="20" height="15" x="2" y="3" rx="2"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>
                  <span>TV 90+ canales + Skyshowtime</span>
                </li>
                <li class="flex items-center gap-3">
                  
                </li>
              </ul>
            </div>

            <div class="p-8 md:w-1/3 flex flex-col justify-center">
              <button
                @click="selectMainPackageOption({ type: 'Cine + Series', name: 'Fibra 600 Mbps + 1 Línea Móvil', platforms: '1 Plataforma', basePrice: 71 })"
                :class="{'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20': selectedMainPackage && selectedMainPackage.basePrice === 71 && selectedMainPackage.platforms === '1 Plataforma'}"
                class="flex justify-between items-center p-6 rounded-2xl border border-slate-100 hover:border-blue-300 transition-all duration-200 w-full"
              >
                <span class="text-[10px] font-bold uppercase text-slate-400 tracking-wider">1 Plataforma</span>
                <div class="text-right">
                  <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">71 €</p>
                  <p class="text-3xl font-bold text-slate-800 tracking-tighter">{{ applyXcross(71) }}€</p>
                </div>
              </button>
            </div>
          </div>


          <!-- Paquete 2 Cine + Series: 2 Líneas -->
          <div class="bg-white rounded-3xl border border-slate-100 p-0 shadow-sm flex flex-col md:flex-row hover:shadow-xl transition-all duration-300 group overflow-hidden">
            <div class="p-8 md:w-1/4 flex flex-col justify-center bg-blue-50/20">
              <div class="mb-4">
                <span class="bg-white text-blue-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-blue-100 shadow-sm">2 Líneas Móviles</span>
              </div>
              <h3 class="text-2xl font-bold text-slate-800 tracking-tight">Fibra 1 Gbps</h3>
            </div>
            
            <div class="p-8 md:w-5/12 flex flex-col justify-center">
              <ul class="text-[11px] space-y-3 text-slate-600 font-medium">
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-500"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
                  <span>2 Móviles ilimitados</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400"><rect width="20" height="15" x="2" y="3" rx="2"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>
                  <span>TV 90+ canales + Skyshowtime</span>
                </li>
              </ul>
            </div>

            <div class="p-8 md:w-1/3 flex flex-col justify-center">
              <div class="space-y-2">
                <button
                  v-for="(price, index) in [91, 96, 101, 116]" :key="index"
                  @click="selectMainPackageOption({ type: 'Cine + Series', name: 'Fibra 1 Gbps + 2 Líneas Móviles', platforms: `${index + 1} Plataforma${index > 0 ? 's' : ''}`, basePrice: price })"
                  :class="{'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20': selectedMainPackage && selectedMainPackage.basePrice === price && selectedMainPackage.platforms === `${index + 1} Plataforma${index > 0 ? 's' : ''}`}"
                  class="flex justify-between items-center p-3 rounded-2xl border border-slate-100 hover:border-blue-300 transition-all duration-200 w-full"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400">{{ index + 1 }} Plat.</span>
                  <div class="text-right">
                    <p class="text-[8px] font-bold text-slate-300 uppercase tracking-tighter line-through">{{ price }}€</p>
                    <p class="text-lg font-bold text-slate-800 tracking-tighter">{{ applyXcross(price) }}€</p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Paquete 3 Cine + Series: 4 Líneas -->
          <div class="bg-white rounded-3xl border border-slate-100 p-0 shadow-sm flex flex-col md:flex-row hover:shadow-xl transition-all duration-300 group overflow-hidden">
            <div class="p-8 md:w-1/4 flex flex-col justify-center bg-blue-50/20">
              <div class="mb-4">
                <span class="bg-white text-blue-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-blue-100 shadow-sm">4 Líneas Móviles</span>
              </div>
              <h3 class="text-2xl font-bold text-slate-800 tracking-tight">Fibra 1 Gbps</h3>
            </div>
            
            <div class="p-8 md:w-5/12 flex flex-col justify-center">
              <ul class="text-[11px] space-y-3 text-slate-600 font-medium">
                <li class="flex items-center gap-3 text-blue-600">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                  <span>4 Móviles ilimitados</span>
                  <span class="font-bold">Infinity HomeBox Incluido</span>
                </li>
                <li class="flex items-center gap-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-400"><rect width="20" height="15" x="2" y="3" rx="2"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>
                  <span>TV 90+ canales + Skyshowtime</span>
                </li>
              </ul>
            </div>

            <div class="p-8 md:w-1/3 flex flex-col justify-center">
              <div class="space-y-4">
                <button
                  v-for="(price, index) in [121, 136]" :key="index"
                  @click="selectMainPackageOption({ type: 'Cine + Series', name: 'Fibra 1 Gbps + 4 Líneas Móviles', platforms: `${index + 3} Plataformas`, basePrice: price, hasHomeBox: true })"
                  :class="{'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20': selectedMainPackage && selectedMainPackage.basePrice === price && selectedMainPackage.platforms === `${index + 3} Plataformas`}"
                  class="flex justify-between items-center p-4 rounded-2xl border border-slate-100 hover:border-blue-300 transition-all duration-200 w-full"
                >
                  <span class="text-[10px] font-bold uppercase text-slate-400 tracking-wider">{{ index + 3 }} Plataformas</span>
                  <div class="text-right">
                    <p class="text-[9px] font-bold text-slate-300 uppercase tracking-tighter line-through">{{ price }}€</p>
                    <p class="text-2xl font-bold text-slate-800 tracking-tighter">{{ applyXcross(price) }}€</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- SECCIÓN LÍNEAS ADICIONALES -->
        <div v-if="selectedMainPackage" class="mt-20 border-t border-slate-200 pt-10 mb-10 animate-fade-in">
          <h2 class="text-2xl font-bold text-slate-800 mb-6 text-center tracking-tight">Líneas Móviles Adicionales</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-[11px]">
            <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex justify-between items-center">
              <div>
                <p class="font-bold text-slate-800 uppercase text-sm tracking-tight">Línea 60GB</p>
                <p class="text-slate-500 font-medium">Minutos ilimitados + 60GB de datos</p>
              </div>
              <div class="flex items-center gap-4">
                <label class="text-[9px] font-bold text-slate-400 uppercase">Cant.</label>
                <select
                  v-model="additionalLines[0].quantity"
                  class="bg-slate-50 border border-slate-100 rounded-lg px-3 py-1 outline-none focus:ring-2 focus:ring-orange-100"
                >
                  <option v-for="n in 6" :key="n-1" :value="n-1">{{ n-1 }}</option>
                </select>
                <p class="text-2xl font-bold text-slate-800 tracking-tighter">{{ additionalLines[0].price }}€</p>
              </div>
            </div>
            <div class="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex justify-between items-center">
              <div>
                <p class="font-bold text-slate-800 uppercase text-sm tracking-tight">Línea Ilimitada</p>
                <p class="text-slate-500 font-medium">Minutos y datos ilimitados</p>
              </div>
              <div class="flex items-center gap-4">
                <label class="text-[9px] font-bold text-slate-400 uppercase">Cant.</label>
                <select
                  v-model="additionalLines[1].quantity"
                  class="bg-slate-50 border border-slate-100 rounded-lg px-3 py-1 outline-none focus:ring-2 focus:ring-orange-100"
                >
                  <option v-for="n in 6" :key="n-1" :value="n-1">{{ n-1 }}</option>
                </select>
                <p class="text-2xl font-bold text-slate-800 tracking-tighter">{{ additionalLines[1].price }}€</p>
              </div>
            </div>
          </div>
        </div>

        <div v-if="selectedMainPackage" class="text-center mt-10">
          <button
            @click="openSummaryModal"
            class="bg-orange-main text-white px-12 py-5 rounded-3xl font-bold shadow-xl shadow-orange-900/10 hover:bg-black transition-all transform hover:scale-105 uppercase text-xs tracking-[0.2em]"
          >
            Ver Resumen de Oferta
          </button>
        </div>

        <div class="bg-black text-white p-4 mb-12 text-center">
          <p class="text-[10px] font-bold uppercase tracking-[0.3em]">
            Plataformas disponibles: <span class="text-orange-main">Netflix · Amazon Prime · Disney+ · Max</span>
          </p>
        </div>
      </div>

      <!-- Modal de Resumen de Oferta -->
      <div v-if="showSummaryModal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
        <div class="bg-white px-10 py-16 rounded-[3rem] shadow-2xl max-w-lg w-full relative border border-slate-100 max-h-[90vh] overflow-y-auto my-8">
          <button @click="showSummaryModal = false" class="absolute top-8 right-8 text-gray-400 hover:text-gray-800 z-10">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          
          <div class="text-center mb-8">
            <h3 class="text-2xl font-bold text-slate-800 tracking-tight">Propuesta de Valor</h3>
            <p class="text-slate-400 text-sm mt-1">¿Qué te parece esta configuración para tu hogar?</p>
          </div>

          <div class="space-y-6">
            <!-- Paso 1: Beneficios -->
            <div class="bg-orange-50/50 p-6 rounded-3xl border border-orange-100">
              <p class="text-[10px] font-bold text-orange-main uppercase tracking-widest mb-3">Beneficios Exclusivos</p>
              <p class="text-sm text-slate-700 font-medium mb-4 italic">"Con este servicio vas a disfrutar de..."</p>
              <p class="text-[11px] text-slate-600 flex items-center gap-2">
                <span class="text-orange-main font-bold">✓</span> Máxima velocidad con {{ selectedMainPackage?.name.split('+')[0] }} para todos tus dispositivos.
              </p>
              <p class="text-[11px] text-slate-600 flex items-center gap-2">
                <span class="text-orange-main font-bold">✓</span> Tranquilidad total con datos ilimitados en tus líneas móviles.
              </p>
              <p class="text-[11px] text-slate-600 flex items-center gap-2">
                <span class="text-orange-main font-bold">✓</span> El mejor entretenimiento: 90 canales y tus plataformas favoritas ({{ selectedMainPackage?.platforms }}).
              </p>
              <p class="text-[11px] text-slate-800 font-bold flex items-center gap-2">
                <span class="text-orange-main font-bold">✓</span> Instalación y equipamiento GRATUITOS
              </p>
              <p v-if="selectedMainPackage?.hasFootball" class="text-[11px] text-slate-800 font-bold flex items-center gap-2">
                <span class="text-orange-main font-bold">✓</span> TODO EL FÚTBOL (LALIGA, Champions) + DAZN
              </p>
              <p v-if="selectedMainPackage?.hasHomeBox" class="text-[11px] text-slate-800 font-bold flex items-center gap-2">
                <span class="text-orange-main font-bold">✓</span> Descodificador Infinity HomeBox incluido
              </p>
            </div>

            <!-- Paso 2: Desglose y Promociones -->
            <div class="border-y border-slate-100 py-6">
              <div class="flex justify-between items-start mb-4">
                <div>
                  <p class="text-sm font-bold text-slate-800">{{ selectedMainPackage?.name }}</p>
                  <p class="text-[10px] text-slate-400 font-bold uppercase">Promoción {{ sondeo.compania === 'otros' ? 'Especial 50%' : 'Xcross 30%' }} aplicada</p>
                </div>
                <p class="text-lg font-bold text-slate-800">{{ applyXcross(selectedMainPackage?.basePrice) }}€</p>
              </div>

              <div v-if="totalAdditionalLinesPrice > 0" class="space-y-1 mb-4">
                <div v-for="line in additionalLines" :key="line.id">
                  <div v-if="line.quantity > 0" class="flex justify-between items-center text-[11px] text-slate-500">
                    <span>{{ line.quantity }} x {{ line.name }}</span>
                    <span>{{ line.quantity * line.price }}€</span>
                  </div>
                </div>
              </div>

              <!-- Ahorro Total -->
              <div class="bg-green-50 p-4 rounded-2xl flex justify-between items-center border border-green-100">
                <span class="text-green-700 text-xs font-bold uppercase tracking-wider">Tu Ahorro Mensual:</span>
                <span class="text-green-700 font-black">- {{ totalSavings }}€/mes</span>
              </div>
            </div>

            <!-- Paso 3: Precio Final Conjunto -->
            <div class="text-center pt-2">
              <p class="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Precio Final Conjunto</p>
              <div class="text-5xl font-black text-slate-900 tracking-tighter mb-2">
                {{ totalDiscountedPrice }}<span class="text-lg text-slate-400 ml-1">€/mes</span>
              </div>
              <p class="text-xs text-slate-500 font-medium">IVA y cuota de línea incluidos</p>
            </div>
          </div>

          <div class="mt-10 text-center flex flex-col gap-4">
            <button
              @click="confirmOfferAndProceed"
              class="bg-orange-main text-white px-12 py-5 rounded-[2rem] font-bold shadow-xl shadow-orange-900/20 hover:bg-black transition-all transform hover:scale-105 uppercase text-xs tracking-[0.2em]"
            >
              Confirmar Venta
            </button>
            <button @click="showSummaryModal = false" class="text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-widest">
              Seguir ajustando configuración
            </button>
          </div>
        </div>
      </div>
      </template>

      <!-- New section: Dudas y Objeciones -->
      <div v-if="showObjectionHandling" class="animate-fade-in mt-12 p-10 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-slate-800 tracking-tight">Dudas y Objeciones</h2>
          <p class="text-slate-500 text-sm mt-1">Guía para el cierre de venta</p>
        </div>

        <div class="space-y-8">
          <!-- Sección Dudas -->
          <div>
            <h3 class="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span class="bg-blue-100 p-2 rounded-xl text-blue-600">❓</span> Dudas: "¿Qué no te ha quedado claro?"
            </h3>
            <div class="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 text-slate-700 text-sm">
              <p class="mb-2">Es crucial que el cliente no se vaya con ninguna pregunta sin resolver. Anímale a expresar cualquier inquietud sobre la oferta, los servicios, la instalación o el proceso de portabilidad.</p>
              <ul class="list-disc list-inside space-y-1">
                <li>**Escucha activa:** Deja que el cliente hable sin interrupciones.</li>
                <li>**Claridad:** Responde de forma sencilla y directa, evitando tecnicismos.</li>
                <li>**Reafirma:** "Entiendo tu pregunta sobre X. Te lo explico de nuevo..."</li>
                <li>**Confianza:** Proyecta seguridad en la información que proporcionas.</li>
              </ul>
            </div>
          </div>

          <!-- Sección Objeciones Ficticias -->
          <div>
            <h3 class="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span class="bg-yellow-100 p-2 rounded-xl text-yellow-600">🤔</span> Objeciones "Ficticias"
            </h3>
            <div class="bg-yellow-50/50 p-6 rounded-2xl border border-yellow-100 text-slate-700 text-sm">
              <p class="font-bold mb-2">"Lo quiero pensar" / "Lo tengo que consultar"</p>
              <p class="mb-2">Estas objeciones suelen esconder una duda no expresada o la necesidad de una última reafirmación. No las aceptes sin más.</p>
              <ul class="list-disc list-inside space-y-1">
                <li>**Profundiza:** "¿Hay algo en particular que te haga dudar?"</li>
                <li>**Reafirma valor:** "Entiendo que quieras pensarlo, es una decisión importante. ¿Hay algún punto de la oferta que no te haya convencido del todo o que te gustaría revisar?"</li>
                <li>**Urge suavemente:** "Las promociones son por tiempo limitado, y me gustaría asegurarme de que no te pierdas esta oportunidad."</li>
                <li>**Ofrece ayuda:** "Si tienes que consultarlo, ¿hay algo que pueda prepararte para que la conversación sea más fácil?"</li>
              </ul>
            </div>
          </div>

          <!-- Sección Objeciones Reales -->
          <div>
            <h3 class="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span class="bg-red-100 p-2 rounded-xl text-red-600">💸</span> Objeciones "Reales"
            </h3>
            <div class="bg-red-50/50 p-6 rounded-2xl border border-red-100 text-slate-700 text-sm">
              <p class="font-bold mb-2">"Es caro" / "No quiero permanencia"</p>
              <p class="mb-2">Estas objeciones son directas y requieren una respuesta sólida y basada en el valor.</p>
              <ul class="list-disc list-inside space-y-1">
                <li>**"Es caro":**
                  <ul class="list-circle list-inside ml-4">
                    <li>**Rebate con valor:** "Entiendo que el precio pueda parecer elevado, pero estamos hablando de un servicio premium con [menciona 2-3 beneficios clave de la oferta]. Si comparamos lo que obtienes con lo que pagas en tu compañía actual, ¿no crees que la diferencia de precio se justifica por la calidad y los contenidos?"</li>
                    <li>**Cuantifica el ahorro:** "Además, con el descuento de X% que te aplicamos, estás ahorrando Y€ al mes, lo que a lo largo del año supone Z€."</li>
                  </ul>
                </li>
                <li>**"No quiero permanencia":**
                  <ul class="list-circle list-inside ml-4">
                    <li>**Enfócate en el beneficio:** "La permanencia es una garantía para nosotros de que vas a disfrutar de todos estos beneficios a un precio exclusivo. Piensa que, a cambio de este compromiso, te estamos ofreciendo [menciona un beneficio grande, ej: el móvil a 0€, el descuento del 50%, la instalación gratuita]. ¿No crees que vale la pena por todo lo que ganas?"</li>
                    <li>**Flexibilidad:** "Además, la permanencia es solo en la parte de fibra y televisión, las líneas móviles son totalmente flexibles."</li>
                  </ul>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div class="mt-10 text-center">
          <button
            @click="proceedToClosing"
            class="bg-orange-main text-white px-12 py-5 rounded-[2rem] font-bold shadow-xl shadow-orange-900/20 hover:bg-black transition-all transform hover:scale-105 uppercase text-xs tracking-[0.2em]"
          >
            Dudas resueltas: Ir al Cierre
          </button>
        </div>
      </div>

      <!-- New section: Cierre de Venta -->
      <div v-if="showClosingStep" class="animate-fade-in mt-12 p-10 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
        <div class="text-center mb-10">
          <h2 class="text-3xl font-bold text-slate-800 tracking-tight">Cierre de Venta</h2>
          <p class="text-slate-500 text-sm mt-1">Selecciona la técnica de cierre más adecuada</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Cierre Directo -->
          <div class="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
            <span class="text-[10px] font-bold text-orange-main uppercase tracking-widest mb-2 block">Cierre Directo</span>
            <p class="text-slate-700 font-medium">"Dame tu DNI y documento bancario y te lo llevas ya."</p>
          </div>

          <!-- Cierre Alternativa -->
          <div class="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
            <span class="text-[10px] font-bold text-orange-main uppercase tracking-widest mb-2 block">Cierre por Alternativa</span>
            <div class="space-y-2 text-slate-700 font-medium">
              <p>"¿Lo quieres con 256GB o 512GB de almacenamiento?"</p>
              <p>"¿Lo prefieres en 24 o 48 cuotas sin intereses?"</p>
            </div>
          </div>

          <!-- Cierre Amarre -->
          <div class="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
            <span class="text-[10px] font-bold text-orange-main uppercase tracking-widest mb-2 block">Cierre de Amarre</span>
            <p class="text-slate-700 font-medium">"Mantienes tu número actual, ¿verdad?"</p>
          </div>

          <!-- Cierre Imaginario -->
          <div class="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
            <span class="text-[10px] font-bold text-orange-main uppercase tracking-widest mb-2 block">Cierre Imaginario</span>
            <p class="text-slate-700 font-medium italic">
              "Cuando salgas de trabajar vienes a por la nueva SIM, al día siguiente la pones y listo. Por la tarde ya podrás ver el partido de Champions."
            </p>
          </div>
        </div>

        <div class="mt-12 pt-8 border-t border-slate-100 text-center flex flex-col items-center gap-6">
          <button
            @click="proceedToCrossSelling"
            class="bg-orange-main text-white px-12 py-5 rounded-[2rem] font-bold shadow-xl shadow-orange-900/20 hover:bg-black transition-all transform hover:scale-105 uppercase text-xs tracking-[0.2em]"
          >
            Venta Confirmada: Ir a Venta Cruzada
          </button>
        </div>
      </div>

      <!-- New section: Venta Cruzada -->
      <div v-if="showCrossSellingStep" class="animate-fade-in mt-12 p-10 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
        <div class="text-center mb-10">
          <h2 class="text-3xl font-bold text-slate-800 tracking-tight">Venta Cruzada</h2>
          <p class="text-slate-500 text-sm mt-1">Oportunidades adicionales para el cliente</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Orange Energía -->
          <div class="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
            <div class="flex items-center gap-3 mb-3">
              <span class="bg-orange-100 p-2 rounded-xl text-orange-main">⚡</span>
              <span class="text-lg font-bold text-slate-800">Orange Energía</span>
            </div>
            <p class="text-slate-700 font-medium mb-2">"¿Conoces los descuentos que te podemos añadir con Orange Energía?"</p>
            <ul class="list-disc list-inside text-sm text-slate-600">
              <li>Descuentos adicionales en tu factura de luz.</li>
              <li>Energía 100% renovable.</li>
              <li>Gestión sencilla desde la app.</li>
            </ul>
          </div>

          <!-- Orange Alarma -->
          <div class="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
            <div class="flex items-center gap-3 mb-3">
              <span class="bg-red-100 p-2 rounded-xl text-red-600">🚨</span>
              <span class="text-lg font-bold text-slate-800">Orange Alarma</span>
            </div>
            <p class="text-slate-700 font-medium mb-2">"¿Cómo proteges tu hogar/familia actualmente?"</p>
            <ul class="list-disc list-inside text-sm text-slate-600">
              <li>Protección 24/7 con conexión a CRA.</li>
              <li>Cámaras de videovigilancia.</li>
              <li>Control desde tu móvil.</li>
            </ul>
          </div>

          <!-- Promoción Fibra Segunda Vivienda -->
          <div class="md:col-span-2 p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-orange-200 transition-colors">
            <div class="flex items-center gap-3 mb-3">
              <span class="bg-blue-100 p-2 rounded-xl text-blue-600">🏠</span>
              <span class="text-lg font-bold text-slate-800">Fibra Segunda Vivienda</span>
            </div>
            <p class="text-slate-700 font-medium mb-2">"¿Tienes una segunda residencia? Podemos ofrecerte fibra a un precio especial."</p>
            <ul class="list-disc list-inside text-sm text-slate-600">
              <li>Conecta tu segunda vivienda con la mejor fibra.</li>
              <li>Precios exclusivos para clientes Orange.</li>
            </ul>
          </div>
        </div>

        <div class="mt-12 pt-8 border-t border-slate-100 text-center flex flex-col items-center gap-6">
          
          <button
            @click="proceedToFarewell"
            class="bg-orange-main text-white px-12 py-5 rounded-[2rem] font-bold shadow-xl shadow-orange-900/20 hover:bg-black transition-all transform hover:scale-105 uppercase text-xs tracking-[0.2em]"
          >
            Venta Cruzada Finalizada: Ir a Despedida
          </button>
        </div>
      </div>

      <!-- New section: Despedida -->
      <div v-if="showFarewellStep" class="animate-fade-in mt-12 p-10 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
        <div class="text-center mb-10">
          <h2 class="text-3xl font-bold text-slate-800 tracking-tight">Despedida</h2>
          <p class="text-slate-500 text-sm mt-1">Cierre formal y fidelización</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Documentación -->
          <div class="p-8 rounded-3xl bg-slate-50 border border-slate-100">
            <span class="text-[10px] font-bold text-orange-main uppercase tracking-widest mb-4 block">1. Oferta Personalizada</span>
            <p class="text-sm text-slate-600 mb-4">Entrega la propuesta final para que el cliente la tenga siempre a mano.</p>
            <div class="flex gap-3">
              <button class="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></svg> Imprimir
              </button>
              <button class="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg> Enviar Email
              </button>
            </div>
          </div>

          <!-- Contacto -->
          <div class="p-8 rounded-3xl bg-slate-50 border border-slate-100">
            <span class="text-[10px] font-bold text-orange-main uppercase tracking-widest mb-4 block">2. Tus Datos de Contacto</span>
            <div class="bg-white p-4 rounded-2xl border border-slate-100 text-sm">
              <p class="font-bold text-slate-800 tracking-tight italic">"Cualquier duda que tengas, aquí tienes mi contacto directo para ayudarte."</p>
            </div>
          </div>

          <!-- Agenda y Consentimiento -->
          <div class="p-8 rounded-3xl bg-slate-50 border border-slate-100">
            <span class="text-[10px] font-bold text-orange-main uppercase tracking-widest mb-4 block">3. Agenda y Oportunidades</span>
            <p class="text-sm text-slate-700 font-medium italic mb-2">"Agendamos la instalación ahora mismo."</p>
            <p class="text-[11px] text-slate-500">Pide consentimiento para contactar en el futuro sobre las oportunidades detectadas.</p>
          </div>

          <!-- Reseña -->
          <div class="p-8 rounded-3xl bg-orange-50 border border-orange-100">
            <span class="text-[10px] font-bold text-orange-main uppercase tracking-widest mb-4 block">4. Valoración</span>
            <p class="text-sm text-slate-800 font-bold mb-2">"¿Te vas contento?"</p>
            <p class="text-xs text-slate-600 mb-3 italic">"Me ayudas mucho si pones una reseña sobre mi atención hoy."</p>
            <div class="flex gap-1 text-orange-400">
              <svg v-for="i in 5" :key="i" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            </div>
          </div>

          <!-- Protocolo Acompañamiento -->
          <div class="md:col-span-2 p-10 rounded-3xl bg-slate-900 text-white text-center">
            <div class="flex justify-center mb-4">
              <div class="bg-slate-800 p-3 rounded-2xl">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-orange-main"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
            </div>
            <h4 class="text-xl font-bold mb-2 tracking-tight italic">Protocolo de Salida</h4>
            <p class="text-slate-400 text-sm">Sal del puesto de activación, levántate y acompaña al cliente a la salida. Despídete invitándole a su próxima visita.</p>
          </div>
        </div>

        <div class="mt-12 text-center">
          <button
            @click="reset"
            class="bg-slate-900 text-white px-12 py-5 rounded-[2rem] font-bold shadow-xl shadow-slate-900/20 hover:bg-orange-main transition-all transform hover:scale-105 uppercase text-xs tracking-[0.2em]"
          >
            Cerrar Proceso y Nueva Consulta
          </button>
        </div>
      </div>

      <!-- Resumen de Selección (Paso previo a ofertas) -->
      <div v-if="isCustomer !== null && clientType && serviceType && !showObjectionHandling && !showClosingStep && !showCrossSellingStep && !showFarewellStep" class="mt-12 p-10 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-500 uppercase text-[10px] font-bold tracking-[0.2em]">Configuración Seleccionada</p>
            <h2 class="text-2xl font-bold text-slate-800 tracking-tight mt-2">
              <span :class="isCustomer ? 'text-orange-main' : 'text-blue-500'">
                {{ isCustomer ? 'Cliente' : 'Nuevo' }}
              </span>
              <span class="text-gray-300 mx-2">|</span>
              {{ clientType }} 
            </h2>
          </div>
        </div>
        
        <div class="mt-10 flex gap-4">
          <button 
            class="bg-slate-100 text-slate-600 px-10 py-4 rounded-2xl font-bold hover:bg-orange-main hover:text-white transition-all uppercase text-xs tracking-[0.2em] flex-1"
            @click="reset"
          >
            Nueva Consulta
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<template>
  <div>
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900">Reportes</h1>
      <p class="text-gray-600">Análisis y resumen del negocio</p>
    </div>

    <!-- Selección de fecha -->
    <div class="card mb-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label class="form-label">Fecha del Reporte</label>
          <input v-model="selectedDate" type="date" class="form-input" />
        </div>
        <div>
          <button @click="loadReporte" class="btn-primary w-full">
            Generar Reporte
          </button>
        </div>
        <div>
          <button
            @click="exportarReporte"
            class="btn-secondary w-full"
            :disabled="!reporte"
          >
            Exportar PDF
          </button>
        </div>
        <div>
          <button
            @click="imprimirReporte"
            class="btn-success w-full"
            :disabled="!reporte"
          >
            Imprimir
          </button>
        </div>
      </div>
    </div>

    <!-- Reporte generado -->
    <div v-if="reporte" class="space-y-6" id="reporte-content">
      <!-- Resumen general -->
      <div class="card">
        <h2 class="text-xl font-bold mb-4">
          📊 Resumen General - {{ formatDate(reporte.fecha) }}
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-blue-50 p-4 rounded-lg">
            <h3 class="font-semibold text-blue-800">Citas</h3>
            <p class="text-2xl font-bold text-blue-900">
              {{ reporte.resumen.totalCitas }}
            </p>
            <div class="text-sm text-blue-600 space-y-1">
              <p>Completadas: {{ reporte.resumen.citasCompletadas }}</p>
              <p>Programadas: {{ reporte.resumen.citasProgramadas }}</p>
              <p>Canceladas: {{ reporte.resumen.citasCanceladas }}</p>
            </div>
          </div>

          <div class="bg-green-50 p-4 rounded-lg">
            <h3 class="font-semibold text-green-800">Ingresos por Citas</h3>
            <p class="text-2xl font-bold text-green-900">
              ${{ reporte.resumen.ingresosCitas }}
            </p>
            <p class="text-sm text-green-600">
              De {{ reporte.resumen.citasCompletadas }} citas completadas
            </p>
          </div>

          <div class="bg-yellow-50 p-4 rounded-lg">
            <h3 class="font-semibold text-yellow-800">Ventas</h3>
            <p class="text-2xl font-bold text-yellow-900">
              {{ reporte.resumen.totalVentas }}
            </p>
            <p class="text-xl font-semibold text-yellow-800">
              ${{ reporte.resumen.ingresosVentas }}
            </p>
          </div>

          <div class="bg-purple-50 p-4 rounded-lg">
            <h3 class="font-semibold text-purple-800">Ingresos Totales</h3>
            <p class="text-3xl font-bold text-purple-900">
              ${{ reporte.resumen.ingresosTotal }}
            </p>
            <p class="text-sm text-purple-600">Citas + Ventas</p>
          </div>
        </div>
      </div>

      <!-- Citas del día -->
      <div class="card">
        <h2 class="text-xl font-bold mb-4">📅 Citas del Día</h2>

        <div
          v-if="reporte.citas.length === 0"
          class="text-gray-500 text-center py-8"
        >
          No hubo citas en esta fecha
        </div>

        <div v-else class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Hora</th>
                <th>Cliente</th>
                <th>Barbero</th>
                <th>Servicios</th>
                <th>Estado</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="cita in reporte.citas" :key="cita._id">
                <td class="font-medium">{{ cita.hora }}</td>
                <td>
                  <div>
                    <p class="font-medium">{{ cita.cliente.nombre }}</p>
                    <p class="text-sm text-gray-600">
                      {{ cita.cliente.telefono }}
                    </p>
                  </div>
                </td>
                <td>{{ cita.barbero.nombre }}</td>
                <td>
                  <div class="space-y-1">
                    <span
                      v-for="servicio in cita.servicios"
                      :key="servicio._id"
                      class="block text-sm"
                    >
                      {{ servicio.servicio.nombre }}
                    </span>
                  </div>
                </td>
                <td>
                  <span
                    :class="{
                      'bg-yellow-100 text-yellow-800':
                        cita.estado === 'programada',
                      'bg-green-100 text-green-800':
                        cita.estado === 'completada',
                      'bg-red-100 text-red-800': cita.estado === 'cancelada',
                    }"
                    class="px-2 py-1 text-xs rounded-full"
                  >
                    {{ cita.estado }}
                  </span>
                </td>
                <td class="font-bold text-green-600">${{ cita.total }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Ventas del día -->
      <div class="card">
        <h2 class="text-xl font-bold mb-4">🛒 Ventas del Día</h2>

        <div
          v-if="reporte.ventas.length === 0"
          class="text-gray-500 text-center py-8"
        >
          No hubo ventas en esta fecha
        </div>

        <div v-else class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Hora</th>
                <th>Cliente</th>
                <th>Productos</th>
                <th>Cantidad</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="venta in reporte.ventas" :key="venta._id">
                <td>{{ formatTime(venta.fecha) }}</td>
                <td>
                  <div>
                    <p class="font-medium">{{ venta.cliente.nombre }}</p>
                    <p class="text-sm text-gray-600">
                      {{ venta.cliente.telefono }}
                    </p>
                  </div>
                </td>
                <td>
                  <div class="space-y-1">
                    <div
                      v-for="producto in venta.productos"
                      :key="producto._id"
                      class="text-sm"
                    >
                      {{ producto.producto.nombre }}
                      <span class="text-gray-600"
                        >({{ producto.cantidad }}x)</span
                      >
                    </div>
                  </div>
                </td>
                <td class="font-medium">
                  {{ venta.productos.reduce((sum, p) => sum + p.cantidad, 0) }}
                </td>
                <td class="font-bold text-green-600">${{ venta.total }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Estadísticas -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Servicios más solicitados -->
        <div class="card">
          <h3 class="text-lg font-bold mb-4">🏆 Servicios Más Solicitados</h3>

          <div
            v-if="reporte.estadisticas.serviciosMasSolicitados.length === 0"
            class="text-gray-500"
          >
            Sin datos disponibles
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="(servicio, index) in reporte.estadisticas
                .serviciosMasSolicitados"
              :key="servicio.nombre"
              class="flex justify-between items-center p-3 bg-gray-50 rounded"
            >
              <div>
                <span class="font-medium"
                  >{{ index + 1 }}. {{ servicio.nombre }}</span
                >
                <p class="text-sm text-gray-600">{{ servicio.count }} veces</p>
              </div>
              <div class="text-right">
                <p class="font-bold text-green-600">${{ servicio.ingresos }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Productos más vendidos -->
        <div class="card">
          <h3 class="text-lg font-bold mb-4">📦 Productos Más Vendidos</h3>

          <div
            v-if="reporte.estadisticas.productosMasVendidos.length === 0"
            class="text-gray-500"
          >
            Sin datos disponibles
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="(producto, index) in reporte.estadisticas
                .productosMasVendidos"
              :key="producto.nombre"
              class="flex justify-between items-center p-3 bg-gray-50 rounded"
            >
              <div>
                <span class="font-medium"
                  >{{ index + 1 }}. {{ producto.nombre }}</span
                >
                <p class="text-sm text-gray-600">
                  {{ producto.cantidad }} unidades
                </p>
              </div>
              <div class="text-right">
                <p class="font-bold text-green-600">${{ producto.ingresos }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Barberos más activos -->
        <div class="card">
          <h3 class="text-lg font-bold mb-4">✂️ Barberos Más Activos</h3>

          <div
            v-if="reporte.estadisticas.barberosMasActivos.length === 0"
            class="text-gray-500"
          >
            Sin datos disponibles
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="(barbero, index) in reporte.estadisticas
                .barberosMasActivos"
              :key="barbero.nombre"
              class="flex justify-between items-center p-3 bg-gray-50 rounded"
            >
              <div>
                <span class="font-medium"
                  >{{ index + 1 }}. {{ barbero.nombre }}</span
                >
                <p class="text-sm text-gray-600">{{ barbero.citas }} citas</p>
              </div>
              <div class="text-right">
                <p class="font-bold text-green-600">${{ barbero.ingresos }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Estado de carga -->
    <div v-if="loading" class="text-center py-12">
      <div
        class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"
      ></div>
      <p class="mt-2 text-gray-600">Generando reporte...</p>
    </div>

    <!-- Sin datos -->
    <div v-if="!reporte && !loading" class="text-center py-12">
      <div class="text-gray-400 text-6xl mb-4">📊</div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        Selecciona una fecha
      </h3>
      <p class="text-gray-600">
        Elige una fecha para generar el reporte diario
      </p>
    </div>
  </div>
</template>

<script>
import api from '../services/api';

export default {
  name: 'Reportes',
  data() {
    return {
      // Obtener fecha actual en zona horaria de Bolivia
      selectedDate: (() => {
        const hoy = new Date();
        const fechaBolivia = new Date(
          hoy.toLocaleString('en-US', { timeZone: 'America/La_Paz' })
        );
        return fechaBolivia.toISOString().split('T')[0];
      })(),
      reporte: null,
      loading: false,
    };
  },
  async mounted() {
    await this.loadReporte();
  },
  methods: {
    async loadReporte() {
      if (!this.selectedDate) return;

      this.loading = true;
      try {
        const response = await api.get(`/reportes/diario/${this.selectedDate}`);
        this.reporte = response.data;
      } catch (error) {
        console.error('Error cargando reporte:', error);
        if (error.response?.status === 404) {
          this.reporte = {
            fecha: this.selectedDate,
            resumen: {
              totalCitas: 0,
              citasCompletadas: 0,
              citasCanceladas: 0,
              citasProgramadas: 0,
              totalVentas: 0,
              ingresosCitas: 0,
              ingresosVentas: 0,
              ingresosTotal: 0,
            },
            citas: [],
            ventas: [],
            estadisticas: {
              serviciosMasSolicitados: [],
              productosMasVendidos: [],
              barberosMasActivos: [],
            },
          };
        } else {
          alert('Error cargando reporte');
        }
      } finally {
        this.loading = false;
      }
    },

    exportarReporte() {
      // Funcionalidad básica de exportación
      const content = document.getElementById('reporte-content');
      if (content) {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
          <html>
            <head>
              <title>Reporte ${this.formatDate(this.reporte.fecha)}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .card { margin-bottom: 20px; padding: 15px; border: 1px solid #ddd; }
                table { width: 100%; border-collapse: collapse; margin: 10px 0; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f5f5f5; }
                .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; }
                .bg-blue-50, .bg-green-50, .bg-yellow-50, .bg-purple-50 { 
                  background-color: #f8f9fa; 
                  padding: 15px; 
                  border-radius: 8px; 
                  margin: 10px 0;
                }
              </style>
            </head>
            <body>
              ${content.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    },

    imprimirReporte() {
      this.exportarReporte();
    },

    formatDate(dateString) {
      if (!dateString) return '-';

      const datePart = dateString.split('T')[0];

      const [year, month, day] = datePart.split('-');
      if (!year || !month || !day) return 'Fecha inválida';

      const fecha = new Date(`${year}-${month}-${day}T12:00:00`);
      return fecha.toLocaleDateString('es-BO', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    },

    formatTime(dateString) {
      const fecha = new Date(dateString);
      return fecha.toLocaleTimeString('es-BO', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/La_Paz',
      });
    },
  },
};
</script>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
}
</style>

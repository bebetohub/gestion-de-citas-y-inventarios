const express = require('express');
const router = express.Router();
const Cita = require('../models/Cita');
const Venta = require('../models/Venta');

// Reporte diario
router.get('/diario/:fecha', async (req, res) => {
  try {
    const fecha = new Date(req.params.fecha + 'T00:00:00');
    const fechaInicio = new Date(fecha);
    fechaInicio.setMinutes(fechaInicio.getMinutes() - fechaInicio.getTimezoneOffset());
    fechaInicio.setHours(0, 0, 0, 0);
    const fechaFin = new Date(fecha);
    fechaFin.setMinutes(fechaFin.getMinutes() - fechaFin.getTimezoneOffset());
    fechaFin.setHours(23, 59, 59, 999);

    // Obtener citas del día
    const citas = await Cita.find({
      fecha: {
        $gte: fechaInicio,
        $lte: fechaFin
      }
    })
    .populate('cliente', 'nombre telefono')
    .populate('barbero', 'nombre')
    .populate('servicios.servicio', 'nombre')
    .sort({ hora: 1 });

    // Obtener ventas del día
    const ventas = await Venta.find({
      fecha: {
        $gte: fechaInicio,
        $lte: fechaFin
      }
    })
    .populate('cliente', 'nombre telefono')
    .populate('productos.producto', 'nombre')
    .sort({ fecha: -1 });

    // Calcular totales
    const totalCitas = citas.length;
    const citasCompletadas = citas.filter(c => c.estado === 'completada').length;
    const citasCanceladas = citas.filter(c => c.estado === 'cancelada').length;
    const citasProgramadas = citas.filter(c => c.estado === 'programada').length;

    const totalVentas = ventas.length;
    const ingresosCitas = citas
      .filter(c => c.estado === 'completada')
      .reduce((sum, cita) => sum + cita.total, 0);
    const ingresosVentas = ventas.reduce((sum, venta) => sum + venta.total, 0);
    const ingresosTotal = ingresosCitas + ingresosVentas;

    // Servicios más solicitados
    const serviciosStats = {};
    citas.forEach(cita => {
      cita.servicios.forEach(servicio => {
        const nombre = servicio.servicio.nombre;
        if (!serviciosStats[nombre]) {
          serviciosStats[nombre] = { count: 0, ingresos: 0 };
        }
        serviciosStats[nombre].count++;
        serviciosStats[nombre].ingresos += servicio.precio;
      });
    });

    // Productos más vendidos
    const productosStats = {};
    ventas.forEach(venta => {
      venta.productos.forEach(producto => {
        const nombre = producto.producto.nombre;
        if (!productosStats[nombre]) {
          productosStats[nombre] = { cantidad: 0, ingresos: 0 };
        }
        productosStats[nombre].cantidad += producto.cantidad;
        productosStats[nombre].ingresos += producto.subtotal;
      });
    });

    // Barberos más activos
    const barberosStats = {};
    citas.forEach(cita => {
      const nombre = cita.barbero.nombre;
      if (!barberosStats[nombre]) {
        barberosStats[nombre] = { citas: 0, ingresos: 0 };
      }
      barberosStats[nombre].citas++;
      if (cita.estado === 'completada') {
        barberosStats[nombre].ingresos += cita.total;
      }
    });

    const reporte = {
      fecha: fecha.toISOString().split('T')[0],
      resumen: {
        totalCitas,
        citasCompletadas,
        citasCanceladas,
        citasProgramadas,
        totalVentas,
        ingresosCitas,
        ingresosVentas,
        ingresosTotal
      },
      citas,
      ventas,
      estadisticas: {
        serviciosMasSolicitados: Object.entries(serviciosStats)
          .map(([nombre, data]) => ({ nombre, ...data }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5),
        productosMasVendidos: Object.entries(productosStats)
          .map(([nombre, data]) => ({ nombre, ...data }))
          .sort((a, b) => b.cantidad - a.cantidad)
          .slice(0, 5),
        barberosMasActivos: Object.entries(barberosStats)
          .map(([nombre, data]) => ({ nombre, ...data }))
          .sort((a, b) => b.citas - a.citas)
      }
    };

    res.json(reporte);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reporte de ventas por rango de fechas
router.get('/ventas/:fechaInicio/:fechaFin', async (req, res) => {
  try {
    const fechaInicio = new Date(req.params.fechaInicio + 'T00:00:00');
    fechaInicio.setMinutes(fechaInicio.getMinutes() - fechaInicio.getTimezoneOffset());
    fechaInicio.setHours(0, 0, 0, 0);
    const fechaFin = new Date(req.params.fechaFin + 'T00:00:00');
    fechaFin.setMinutes(fechaFin.getMinutes() - fechaFin.getTimezoneOffset());
    fechaFin.setHours(23, 59, 59, 999);

    const ventas = await Venta.find({
      fecha: {
        $gte: fechaInicio,
        $lte: fechaFin
      }
    })
    .populate('cliente', 'nombre telefono')
    .populate('productos.producto', 'nombre')

    const totalVentas = ventas.length;
    const ingresos = ventas.reduce((sum, venta) => sum + venta.total, 0);

    res.json({
      fechaInicio: fechaInicio.toISOString().split('T')[0],
      fechaFin: fechaFin.toISOString().split('T')[0],
      totalVentas,
      ingresos,
      ventas
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reporte de citas por rango de fechas
router.get('/citas/:fechaInicio/:fechaFin', async (req, res) => {
  try {
    const fechaInicio = new Date(req.params.fechaInicio + 'T00:00:00');
    fechaInicio.setMinutes(fechaInicio.getMinutes() - fechaInicio.getTimezoneOffset());
    fechaInicio.setHours(0, 0, 0, 0);
    const fechaFin = new Date(req.params.fechaFin + 'T00:00:00');
    fechaFin.setMinutes(fechaFin.getMinutes() - fechaFin.getTimezoneOffset());
    fechaFin.setHours(23, 59, 59, 999);

    const citas = await Cita.find({
      fecha: {
        $gte: fechaInicio,
        $lte: fechaFin
      }
    })
    .populate('cliente', 'nombre telefono')
    .populate('barbero', 'nombre')
    .populate('servicios.servicio', 'nombre')
    .sort({ fecha: -1, hora: 1 });

    const totalCitas = citas.length;
    const citasCompletadas = citas.filter(c => c.estado === 'completada').length;
    const ingresos = citas
      .filter(c => c.estado === 'completada')
      .reduce((sum, cita) => sum + cita.total, 0);

    res.json({
      fechaInicio: fechaInicio.toISOString().split('T')[0],
      fechaFin: fechaFin.toISOString().split('T')[0],
      totalCitas,
      citasCompletadas,
      ingresos,
      citas
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
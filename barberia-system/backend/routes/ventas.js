const express = require('express');
const router = express.Router();
const Venta = require('../models/Venta');
const Producto = require('../models/Producto');

// Obtener todas las ventas
router.get('/', async (req, res) => {
  try {
    const ventas = await Venta.find()
      .populate('cliente', 'nombre telefono')
      .populate('productos.producto', 'nombre')
      .sort({ fecha: -1 });
    
    res.json(ventas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener ventas por fecha
router.get('/fecha/:fecha', async (req, res) => {
  try {
    // Crear fecha en zona horaria local
    const fecha = new Date(req.params.fecha + 'T00:00:00');
    const fechaInicio = new Date(fecha);
    fechaInicio.setHours(0, 0, 0, 0);
    // Ajustar a zona horaria local
    fechaInicio.setMinutes(fechaInicio.getMinutes() - fechaInicio.getTimezoneOffset());
    
    const fechaFin = new Date(fecha);
    fechaFin.setHours(23, 59, 59, 999);
    // Ajustar a zona horaria local
    fechaFin.setMinutes(fechaFin.getMinutes() - fechaFin.getTimezoneOffset());

    const ventas = await Venta.find({
      fecha: {
        $gte: fechaInicio,
        $lte: fechaFin
      }
    })
    .populate('cliente', 'nombre telefono')
    .populate('productos.producto', 'nombre')
    .sort({ fecha: -1 });
    
    res.json(ventas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crear nueva venta
router.post('/', async (req, res) => {
  try {
    const { cliente, productos } = req.body;

    // Verificar que el cliente existe
    const clienteExiste = await require('../models/Cliente').findById(cliente);
    if (!clienteExiste) {
      return res.status(400).json({ error: 'Cliente no encontrado' });
    }

    // Verificar stock disponible
    for (const item of productos) {
      const producto = await Producto.findById(item.producto);
      if (!producto) {
        return res.status(400).json({ error: `Producto no encontrado: ${item.producto}` });
      }
      if (producto.stock < item.cantidad) {
        return res.status(400).json({ 
          error: `Stock insuficiente para ${producto.nombre}. Stock disponible: ${producto.stock}` 
        });
      }
    }

    // Calcular total
    let total = 0;
    const productosVenta = [];
    
    for (const item of productos) {
      const producto = await Producto.findById(item.producto);
      const subtotal = item.cantidad * item.precio;
      total += subtotal;
      
      productosVenta.push({
        producto: item.producto,
        cantidad: item.cantidad,
        precio: item.precio,
        subtotal: subtotal
      });

      // Actualizar stock
      producto.stock -= item.cantidad;
      await producto.save();
    }

    // Crear fecha en zona horaria local
    const fechaLocal = new Date();
    fechaLocal.setMinutes(fechaLocal.getMinutes() - fechaLocal.getTimezoneOffset());

    const venta = new Venta({
      cliente,
      productos: productosVenta,
      total,
      fecha: fechaLocal
    });

    await venta.save();
    
    await venta.populate([
      { path: 'cliente', select: 'nombre telefono' },
      { path: 'productos.producto', select: 'nombre' }
    ]);
    
    res.status(201).json(venta);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Obtener venta por ID
router.get('/:id', async (req, res) => {
  try {
    const venta = await Venta.findById(req.params.id)
      .populate('cliente', 'nombre telefono')
      .populate('productos.producto', 'nombre');
    
    if (!venta) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }
    res.json(venta);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
const mongoose = require('mongoose');

const ventaSchema = new mongoose.Schema(
  {
    cliente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cliente',
      required: true,
    },
    productos: [
      {
        producto: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Producto',
          required: true,
        },
        cantidad: {
          type: Number,
          required: true,
        },
        precio: {
          type: Number,
          required: true,
        },
        subtotal: {
          type: Number,
          required: true,
        },
      },
    ],
    total: {
      type: Number,
      required: true,
    },
    fecha: {
      type: Date,
      default: () => {
        const fechaLocal = new Date();
        fechaLocal.setMinutes(
          fechaLocal.getMinutes() - fechaLocal.getTimezoneOffset()
        );
        return fechaLocal;
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Venta', ventaSchema);

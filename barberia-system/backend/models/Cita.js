const mongoose = require('mongoose');

const citaSchema = new mongoose.Schema(
  {
    cliente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cliente',
      required: true,
    },
    barbero: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Barbero',
      required: true,
    },
    servicios: [
      {
        servicio: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Servicio',
          required: true,
        },
        precio: {
          type: Number,
          required: true,
        },
      },
    ],
    fecha: {
      type: Date,
      required: true,
    },
    hora: {
      type: String,
      required: true,
    },
    estado: {
      type: String,
      enum: ['programada', 'completada', 'cancelada'],
      default: 'programada',
    },
    notas: {
      type: String,
    },
    total: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Cita', citaSchema);

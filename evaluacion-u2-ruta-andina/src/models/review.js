const mongoose = require("mongoose");

// Reseña de una reserva: vive en MongoDB, pero apunta a datos de PostgreSQL (ver docs/ERD_poliglota.png)
const reviewSchema = new mongoose.Schema(
  {
    bookingId: {
      type: Number,
      required: [true, "La reserva es obligatoria"],
      unique: true,
    },
    userId: { type: Number, required: [true, "El usuario es obligatorio"] },
    travelerName: { type: String, required: [true, "El nombre del viajero es obligatorio"] },
    tour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tour",
      required: [true, "El tour es obligatorio"],
    },
    rating: {
      type: Number,
      required: [true, "La calificación es obligatoria"],
      min: [1, "La calificación mínima es 1"],
      max: [5, "La calificación máxima es 5"],
      validate: {
        validator: Number.isInteger,
        message: "La calificación debe ser un número entero",
      },
    },
    comment: {
      type: String,
      maxlength: [300, "El comentario no puede superar 300 caracteres"],
    },
    tags: [
      {
        type: String,
        enum: {
          values: ["guia-experto", "puntual", "paisajes", "seguro", "caro"],
          message: "La etiqueta {VALUE} no es válida",
        },
      },
    ],
  },
  { timestamps: true }, // createdAt y updatedAt automáticos
);

reviewSchema.index({ tour: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);

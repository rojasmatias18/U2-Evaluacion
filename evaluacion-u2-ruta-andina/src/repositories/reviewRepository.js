// REPOSITORIO de reseñas · MongoDB
// Es el ÚNICO archivo que usa el modelo Review: la sintaxis de MongoDB ($in, sort, skip, limit) solo se escribe aquí.
const Review = require("../models/review");

const create = (data) => Review.create(data);
const findByBooking = (bookingId) => Review.findOne({ bookingId });

const findPageByTour = (tourId, { sortField, sortOrder, skip, limit }) =>
  Review.find({ tour: tourId })
    .select("-__v -userId")
    .sort({ [sortField]: sortOrder, _id: sortOrder })
    .skip(skip)
    .limit(limit);

const countByTour = (tourId) => Review.countDocuments({ tour: tourId });

module.exports = { create, findByBooking, findPageByTour, countByTour };

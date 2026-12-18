const bookingRepository = require("../repositories/bookingRepository");
const reviewRepository = require("../repositories/reviewRepository");
const tourRepository = require("../repositories/tourRepository");
const httpError = require("../utils/httpError");

// POST /api/reviews: crear en MongoDB validando PostgreSQL
const createReview = async (userId, { bookingId, rating, comment, tags } = {}) => {
  const booking = await bookingRepository.findByIdWithUser(bookingId);
  if (!booking) throw httpError(404, "La reserva no existe");
  if (booking.userId !== userId) throw httpError(403, "La reserva no es tuya");
  if (!booking.tourId) throw httpError(409, "La reserva no tiene tour");

  const existing = await reviewRepository.findByBooking(booking.id);
  if (existing) throw httpError(409, "Esta reserva ya tiene una reseña");

  return reviewRepository.create({
    bookingId: booking.id,
    userId,
    travelerName: booking.user.name,
    tour: booking.tourId,
    rating,
    comment,
    tags,
  });
};

// GET /api/tours/:id/reviews?page=1&limit=10&sort=-createdAt
const SORTABLE_FIELDS = ["createdAt", "rating"];
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// "2" → 2; vacío → valor por defecto; "0", "-1", "abc" → 400
const toPositiveInt = (value, name, fallback) => {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw httpError(400, `${name} debe ser un entero positivo`);
  return n;
};

const listTourReviews = async (tourId, query = {}) => {
  if (!tourRepository.isValidId(tourId)) throw httpError(400, "Id de tour inválido");
  if (!(await tourRepository.existsById(tourId))) throw httpError(404, "El tour no existe");

  const page = toPositiveInt(query.page, "page", 1);
  const limit = Math.min(toPositiveInt(query.limit, "limit", DEFAULT_LIMIT), MAX_LIMIT);
  const sort = query.sort ?? "-createdAt";
  const descending = typeof sort === "string" && sort.startsWith("-");
  const sortField = descending ? sort.slice(1) : sort;
  if (!SORTABLE_FIELDS.includes(sortField)) {
    throw httpError(400, "Solo se puede ordenar por: createdAt, rating");
  }

  const sortOrder = descending ? -1 : 1;
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    reviewRepository.findPageByTour(tourId, { sortField, sortOrder, skip, limit }),
    reviewRepository.countByTour(tourId),
  ]);
  return { data, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { createReview, listTourReviews };

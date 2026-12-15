import { Router } from 'express';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createSkillOffer,
  rateBooking,
} from '../engine/domainEngine.js';
import { getState, resetState, saveState } from '../services/skillswapRepository.js';
import { isDatabaseConnected } from '../config/db.js';

const router = Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'skillswap-backend',
    storage: isDatabaseConnected() ? 'mongodb-atlas' : 'in-memory',
    timestamp: new Date().toISOString(),
  });
});

router.get(
  '/state',
  asyncHandler(async (req, res) => {
    const state = await getState();
    res.json(state);
  })
);

router.get(
  '/members',
  asyncHandler(async (req, res) => {
    const state = await getState();
    res.json(state.members);
  })
);

router.get(
  '/skills',
  asyncHandler(async (req, res) => {
    const state = await getState();
    res.json(state.skills);
  })
);

router.post(
  '/skills',
  asyncHandler(async (req, res) => {
    const current = await getState();
    const result = createSkillOffer(current, req.body);
    await saveState(result.state);
    res.status(201).json(result);
  })
);

router.post(
  '/bookings',
  asyncHandler(async (req, res) => {
    const current = await getState();
    const result = bookSession(current, req.body);
    await saveState(result.state);
    res.status(201).json(result);
  })
);

router.post(
  '/bookings/:id/cancel',
  asyncHandler(async (req, res) => {
    const current = await getState();
    const result = cancelBooking(current, {
      bookingId: req.params.id,
      learnerId: req.body.learnerId,
    });
    await saveState(result.state);
    res.json(result);
  })
);

router.post(
  '/bookings/:id/complete',
  asyncHandler(async (req, res) => {
    const current = await getState();
    const result = completeBooking(current, {
      bookingId: req.params.id,
      mentorId: req.body.mentorId,
    });
    await saveState(result.state);
    res.json(result);
  })
);

router.post(
  '/bookings/:id/rate',
  asyncHandler(async (req, res) => {
    const current = await getState();
    const result = rateBooking(current, {
      bookingId: req.params.id,
      learnerId: req.body.learnerId,
      score: req.body.score,
      comment: req.body.comment,
    });
    await saveState(result.state);
    res.json(result);
  })
);

router.post(
  '/demo/reset',
  asyncHandler(async (req, res) => {
    const fresh = await resetState();
    res.json(fresh);
  })
);

export default router;

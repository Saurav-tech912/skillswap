import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/server.js';
import { getState, saveState } from '../src/services/skillswapRepository.js';

async function withServer(fn) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('Backend REST API full lifecycle with 4 demo members and 10 initial credits each', async () => {
  await withServer(async (baseUrl) => {
    const health = await fetch(`${baseUrl}/health`).then((r) => r.json());
    assert.equal(health.ok, true);

    await fetch(`${baseUrl}/demo/reset`, { method: 'POST' });

    const initialState = await fetch(`${baseUrl}/state`).then((r) => r.json());
    assert.equal(initialState.members.length, 4);
    assert.deepEqual(
      initialState.members.map((m) => m.name),
      ['SAURAV KUMAR', 'Maya Lin', "Liam O'Connor", 'Sofia Alvarez']
    );
    for (const m of initialState.members) {
      assert.equal(m.credits, 10);
    }
    assert.equal(initialState.skills.length, 14);

    // Book a slot via API as SAURAV KUMAR (mem-1)
    const bookRes = await fetch(`${baseUrl}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ learnerId: 'mem-1', skillId: 'skill-5', slotId: 'slot-5-1' }),
    });
    assert.equal(bookRes.status, 201);
    const booked = await bookRes.json();
    assert.equal(booked.booking.learnerId, 'mem-1');
    assert.equal(booked.booking.learnerName, 'SAURAV KUMAR');

    // Reject self-booking with 400
    const selfRes = await fetch(`${baseUrl}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ learnerId: 'mem-1', skillId: 'skill-1', slotId: 'slot-1-1' }),
    });
    assert.equal(selfRes.status, 400);

    // Cancel booking -> 100% refund
    const cancelRes = await fetch(`${baseUrl}/bookings/${booked.booking.id}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ learnerId: 'mem-1' }),
    });
    assert.equal(cancelRes.status, 200);
    const cancelled = await cancelRes.json();
    assert.equal(cancelled.refundAmount, 2);

    // Book skill-1 as mem-3, move its startTime to 1h ago in repository, then complete & rate
    const book2Res = await fetch(`${baseUrl}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ learnerId: 'mem-3', skillId: 'skill-1', slotId: 'slot-1-1' }),
    });
    assert.equal(book2Res.status, 201);
    const booked2 = await book2Res.json();

    const current = await getState();
    const pastIso = new Date(Date.now() - 3600000).toISOString();
    await saveState({
      ...current,
      bookings: current.bookings.map((b) =>
        b.id === booked2.booking.id ? { ...b, startTime: pastIso } : b
      ),
    });

    const completeRes = await fetch(`${baseUrl}/bookings/${booked2.booking.id}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mentorId: 'mem-1' }),
    });
    assert.equal(completeRes.status, 200);
    const completed = await completeRes.json();
    assert.equal(completed.creditsEarned, 3);

    // Duplicate completion rejected with 409
    const dupComplete = await fetch(`${baseUrl}/bookings/${booked2.booking.id}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mentorId: 'mem-1' }),
    });
    assert.equal(dupComplete.status, 409);

    // Rate completed session as mem-3
    const rateRes = await fetch(`${baseUrl}/bookings/${booked2.booking.id}/rate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ learnerId: 'mem-3', score: 5, comment: 'Excellent!' }),
    });
    assert.equal(rateRes.status, 200);

    // Reset restores clean seed
    const resetRes = await fetch(`${baseUrl}/demo/reset`, { method: 'POST' }).then((r) => r.json());
    assert.equal(resetRes.bookings.length, 0);
    assert.equal(resetRes.members.find((m) => m.id === 'mem-1').credits, 10);
  });
});

import { isDatabaseConnected } from '../config/db.js';
import { Member } from '../models/Member.js';
import { SkillOffer } from '../models/SkillOffer.js';
import { Booking } from '../models/Booking.js';
import { Transaction } from '../models/Transaction.js';
import { Counter } from '../models/Counter.js';
import { createInitialSeedData } from '../seed/seedData.js';

let memoryState = createInitialSeedData();

function stripMongoFields(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj._id;
  delete obj.__v;
  delete obj.createdAtDB;
  return obj;
}

export async function getState() {
  if (!isDatabaseConnected()) {
    return memoryState;
  }

  const [members, skills, bookings, transactions, counter] = await Promise.all([
    Member.find().lean(),
    SkillOffer.find().lean(),
    Booking.find().sort({ createdAt: -1 }).lean(),
    Transaction.find().sort({ createdAt: -1 }).lean(),
    Counter.findOne({ key: 'booking' }).lean(),
  ]);

  if (members.length === 0) {
    return resetState();
  }

  return {
    activeMemberId: members[0]?.id || 'mem-1',
    nextBookingSequence: counter?.seq || 1007,
    members: members.map(stripMongoFields),
    skills: skills.map(stripMongoFields),
    bookings: bookings.map(stripMongoFields),
    transactions: transactions.map(stripMongoFields),
  };
}

export async function saveState(nextState) {
  if (!isDatabaseConnected()) {
    memoryState = nextState;
    return nextState;
  }

  await Promise.all([
    Member.deleteMany({}),
    SkillOffer.deleteMany({}),
    Booking.deleteMany({}),
    Transaction.deleteMany({}),
    Counter.findOneAndUpdate(
      { key: 'booking' },
      { seq: nextState.nextBookingSequence },
      { upsert: true }
    ),
  ]);

  await Promise.all([
    Member.insertMany(nextState.members),
    SkillOffer.insertMany(nextState.skills),
    Booking.insertMany(nextState.bookings),
    Transaction.insertMany(nextState.transactions),
  ]);

  return nextState;
}

export async function resetState() {
  const fresh = createInitialSeedData();
  await saveState(fresh);
  return fresh;
}

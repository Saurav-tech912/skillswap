import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  apiRequest,
  isApiModeEnabled,
  loadLocalState,
  resetLocalState,
  saveLocalState,
} from '../services/storageService.js';
import {
  bookSession as engineBookSession,
  cancelBooking as engineCancelBooking,
  completeBooking as engineCompleteBooking,
  createSkillOffer as engineCreateSkillOffer,
  rateBooking as engineRateBooking,
} from '../engine/skillswapEngine.js';

const SkillSwapContext = createContext(null);

export function SkillSwapProvider({ children }) {
  const [state, setState] = useState(() => loadLocalState());
  const [loading, setLoading] = useState(isApiModeEnabled());
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    if (!isApiModeEnabled()) return;
    let active = true;
    (async () => {
      try {
        const remote = await apiRequest('/state');
        if (active && remote?.members) {
          setState((prev) => ({
            ...remote,
            activeMemberId: prev.activeMemberId || remote.activeMemberId || remote.members[0]?.id,
          }));
          setApiConnected(true);
        }
      } catch (err) {
        console.warn('API unavailable, using localStorage state:', err.message);
        toast.error('Backend unreachable — running in local demo mode');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isApiModeEnabled() || !apiConnected) {
      saveLocalState(state);
    }
  }, [state, apiConnected]);

  const activeMember = useMemo(
    () => state.members.find((m) => m.id === state.activeMemberId) || state.members[0],
    [state.members, state.activeMemberId]
  );

  const switchMember = (memberId) => {
    const target = state.members.find((m) => m.id === memberId);
    if (!target) {
      toast.error('Selected demo member does not exist.');
      return;
    }
    setState((prev) => {
      const next = { ...prev, activeMemberId: memberId };
      if (!isApiModeEnabled() || !apiConnected) saveLocalState(next);
      return next;
    });
    toast.success(`Switched to ${target.name}`);
  };

  const resetDemo = async () => {
    if (isApiModeEnabled() && apiConnected) {
      try {
        const fresh = await apiRequest('/demo/reset', { method: 'POST' });
        setState({ ...fresh, activeMemberId: fresh.members[0]?.id || 'mem-1' });
        toast.success('Demo database reset to initial sample data.');
        return;
      } catch (err) {
        toast.error(err.message);
        return;
      }
    }
    const fresh = resetLocalState();
    setState(fresh);
    toast.success('Demo data restored to original sample state.');
  };

  const runLocalMutation = (executor, successMessageBuilder) => {
    try {
      const result = executor(state);
      saveLocalState(result.state);
      setState(result.state);
      toast.success(successMessageBuilder(result));
      return { ok: true, ...result };
    } catch (err) {
      toast.error(err.message);
      return { ok: false, error: err.message };
    }
  };

  const bookSession = async (skillId, slotId) => {
    if (isApiModeEnabled() && apiConnected) {
      try {
        const res = await apiRequest('/bookings', {
          method: 'POST',
          body: JSON.stringify({ learnerId: activeMember.id, skillId, slotId }),
        });
        setState((prev) => ({ ...res.state, activeMemberId: prev.activeMemberId }));
        toast.success(`Session booked! ID: ${res.booking.id}`);
        return { ok: true, booking: res.booking };
      } catch (err) {
        toast.error(err.message);
        return { ok: false, error: err.message };
      }
    }

    return runLocalMutation(
      (curr) => engineBookSession(curr, { learnerId: activeMember.id, skillId, slotId }),
      (res) => `Booked! Booking ID: ${res.booking.id}`
    );
  };

  const cancelBooking = async (bookingId) => {
    if (isApiModeEnabled() && apiConnected) {
      try {
        const res = await apiRequest(`/bookings/${bookingId}/cancel`, {
          method: 'POST',
          body: JSON.stringify({ learnerId: activeMember.id }),
        });
        setState((prev) => ({ ...res.state, activeMemberId: prev.activeMemberId }));
        toast.success(`Booking cancelled. Refunded ${res.refundAmount} credit(s).`);
        return { ok: true, refundAmount: res.refundAmount };
      } catch (err) {
        toast.error(err.message);
        return { ok: false, error: err.message };
      }
    }

    return runLocalMutation(
      (curr) => engineCancelBooking(curr, { bookingId, learnerId: activeMember.id }),
      (res) =>
        `Session cancelled (${res.percentage}% policy). Refunded ${res.refundAmount} credit(s).`
    );
  };

  const completeBooking = async (bookingId) => {
    if (isApiModeEnabled() && apiConnected) {
      try {
        const res = await apiRequest(`/bookings/${bookingId}/complete`, {
          method: 'POST',
          body: JSON.stringify({ mentorId: activeMember.id }),
        });
        setState((prev) => ({ ...res.state, activeMemberId: prev.activeMemberId }));
        toast.success(`Session completed! Earned +${res.creditsEarned} credit(s).`);
        return { ok: true };
      } catch (err) {
        toast.error(err.message);
        return { ok: false, error: err.message };
      }
    }

    return runLocalMutation(
      (curr) => engineCompleteBooking(curr, { bookingId, mentorId: activeMember.id }),
      (res) => `Session completed! +${res.creditsEarned} credit(s) added to your wallet.`
    );
  };

  const rateBooking = async (bookingId, score, comment) => {
    if (isApiModeEnabled() && apiConnected) {
      try {
        const res = await apiRequest(`/bookings/${bookingId}/rate`, {
          method: 'POST',
          body: JSON.stringify({ learnerId: activeMember.id, score, comment }),
        });
        setState((prev) => ({ ...res.state, activeMemberId: prev.activeMemberId }));
        toast.success('Thanks for rating your mentor!');
        return { ok: true };
      } catch (err) {
        toast.error(err.message);
        return { ok: false, error: err.message };
      }
    }

    return runLocalMutation(
      (curr) => engineRateBooking(curr, { bookingId, learnerId: activeMember.id, score, comment }),
      () => 'Thank you! Your rating updated the mentor score.'
    );
  };

  const createSkillOffer = async (offerInput) => {
    if (isApiModeEnabled() && apiConnected) {
      try {
        const res = await apiRequest('/skills', {
          method: 'POST',
          body: JSON.stringify({ ...offerInput, mentorId: activeMember.id }),
        });
        setState((prev) => ({ ...res.state, activeMemberId: prev.activeMemberId }));
        toast.success(`Published "${res.skill.title}" to Marketplace!`);
        return { ok: true, skill: res.skill };
      } catch (err) {
        toast.error(err.message);
        return { ok: false, error: err.message };
      }
    }

    return runLocalMutation(
      (curr) => engineCreateSkillOffer(curr, { ...offerInput, mentorId: activeMember.id }),
      (res) => `Published "${res.skill.title}" to Marketplace!`
    );
  };

  const value = {
    state,
    setState,
    loading,
    apiConnected,
    activeMember,
    members: state.members,
    skills: state.skills,
    bookings: state.bookings,
    transactions: state.transactions,
    switchMember,
    resetDemo,
    bookSession,
    cancelBooking,
    completeBooking,
    rateBooking,
    createSkillOffer,
  };

  return <SkillSwapContext.Provider value={value}>{children}</SkillSwapContext.Provider>;
}

export function useSkillSwap() {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) {
    throw new Error('useSkillSwap must be used inside SkillSwapProvider');
  }
  return ctx;
}

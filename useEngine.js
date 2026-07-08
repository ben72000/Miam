/**
 * useEngine — le SEUL pont entre l'interface et le moteur.
 * L'UI ne connaît ni le scoring, ni les poids, ni la persistance.
 */

import { useState, useMemo, useCallback } from "react";
import {
  getVerdict, getContext,
  emptySignals, recordRejection, recordValidation, learningLevel,
  planWeek,
} from "../engine/index.js";
import { RECIPES } from "../data/recipes.js";
import { loadSignals, saveSignals, loadStock, saveStock } from "../storage/persistence.js";

export function useEngine() {
  const ctx = useMemo(() => getContext(), []);
  const [mood, setMoodState] = useState(null);
  const [excluded, setExcluded] = useState([]);
  const [constraints, setConstraints] = useState({}); // Niveau 2 — vide = silencieux
  const [stock, setStock] = useState(() => loadStock()); // Niveau 3 — vide = silencieux
  const [signals, setSignals] = useState(() => loadSignals(emptySignals));

  const ranked = useMemo(
    () => getVerdict(RECIPES, { ctx, mood, signals, excluded, constraints, stock }),
    [ctx, mood, signals, excluded, constraints, stock]
  );

  const persist = useCallback((next) => { setSignals(next); saveSignals(next); }, []);

  const reject = useCallback((recipe) => {
    persist(recordRejection(signals, recipe));
    setExcluded((e) => (e.length >= RECIPES.length - 3 ? [recipe.id] : [...e, recipe.id]));
  }, [signals, persist]);

  const validate = useCallback((recipe) => {
    persist(recordValidation(signals, recipe));
  }, [signals, persist]);

  const promote = useCallback((currentTopId) => {
    setExcluded((e) => [...e, currentTopId]);
  }, []);

  const setMood = useCallback((m) => setMoodState((cur) => (cur === m ? null : m)), []);

  // Niveau 2 : activer/désactiver une contrainte. value=null → on la retire (redevient silencieuse).
  const setConstraint = useCallback((key, value) => {
    setConstraints((c) => {
      const next = { ...c };
      if (value == null || value === false) delete next[key];
      else next[key] = value;
      return next;
    });
  }, []);

  const clearConstraints = useCallback(() => setConstraints({}), []);

  // Niveau 3 : ajouter/retirer un ingrédient du stock (un tap).
  const toggleStock = useCallback((id) => {
    setStock((s) => {
      const next = s.includes(id) ? s.filter((x) => x !== id) : [...s, id];
      saveStock(next);
      return next;
    });
  }, []);

  const clearStock = useCallback(() => { setStock([]); saveStock([]); }, []);

  // Niveau 3 avancé : générer une semaine en un tap. Aucun paramètre requis.
  const generatePlan = useCallback((batchMode = false) =>
    planWeek(RECIPES, { ctx, signals, stock, days: 5, batchMode }),
    [ctx, signals, stock]);

  return {
    ctx,
    top: ranked[0],
    alternatives: ranked.slice(1, 3),
    allViolate: ranked.allViolate,
    mood, setMood,
    constraints, setConstraint, clearConstraints,
    stock, toggleStock, clearStock,
    generatePlan,
    reject, validate, promote,
    learning: learningLevel(signals),
    recipeCount: RECIPES.length,
  };
}

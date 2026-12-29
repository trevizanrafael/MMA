import { createContext, useContext } from 'react';
import type { Slot } from '../../services/storage/careerRepository';

/** Espaço da carreira aberta: os links para lutadores, eventos e lutas dependem dele. */
export const SlotContext = createContext<Slot>(1);
export const useSlot = () => useContext(SlotContext);

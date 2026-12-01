export interface AbsenceCounter {
  unjustified: number; // >= 0
  justified: number;   // >= 0
}

export interface ModuleAbsence {
  moduleName: string;
  td: AbsenceCounter;
  tp: AbsenceCounter;
}

export type AbsenceMap = Record<string, ModuleAbsence>;

export const DEFAULT_ABSENCE_COUNTER: AbsenceCounter = {
  unjustified: 0,
  justified: 0,
};

export const createDefaultModuleAbsence = (moduleName: string): ModuleAbsence => ({
  moduleName,
  td: { unjustified: 0, justified: 0 },
  tp: { unjustified: 0, justified: 0 },
});

import type { StrategyCopy } from 'bober-core/strategy/view';

/** Every word of the `custom:bober-terminal` dashboard. */
export const TERMINAL_COPY: StrategyCopy = {
  prompt: 'bober@home:~$',
  homeTitle: 'Home',
  otherName: 'Other',
  homeCommand: 'status',
  groupCommand: (id) => `ls ${id}`,
  sections: {
    controls: 'CONTROLS',
    climate: 'CLIMATE',
    fansVacuums: 'FANS / VACUUMS',
    covers: 'COVERS',
    sensors: 'SENSORS',
    cameras: 'CAMERAS',
  },
  climateTitle: (name) => name.toUpperCase(),
  entityCount: (n) => `${n} ${n === 1 ? 'entity' : 'entities'}`,
  areaSummary: (active, count) => `${active} on · ${count}`,
  noDevices: {
    title: 'NO.DEVICES',
    body: 'add devices or areas in Home Assistant, then reload this dashboard',
  },
};

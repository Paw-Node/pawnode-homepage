/**
 * Services that are shown at the top of the services tab, in this order, and
 * do not come from Kitsune. Add a line to add one.
 */
export type ManualService = {
  url: string;
  description: string;
};

export const MANUAL_SERVICES: ManualService[] = [
  {
    url: "https://pterodactyl-panel.pawnode.co",
    description: "gameserver hosting panel",
  },
];

/** What the side rail and its expanded sidebar show. */

import type { ReactNode } from "react";

/** The academy whose logo heads the rail. */
export interface RailAcademy {
  name: string;
  logo: string | null;
}

/** One window as the rail and the sidebar show it. */
export interface RailWindow {
  id: string;
  /** The window's name, shown beside its icon in the sidebar. */
  label: string;
  /** The window's title: the name and tooltip of its icon button in the rail. */
  title: string;
  icon: ReactNode;
}
